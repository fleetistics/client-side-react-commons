import { useSyncExternalStore } from 'react';
import { AppStateContext } from '@/client-side.Commons/services/missions/app-state-context';
import { MapIconConfigService } from '@/client-side.Commons/services/map-icons/mapIconConfigService';
import type {
  CompanyMapContextDelta,
  CompanyMapContextRequestWithAlerts as CompanyMapContextRequest,
  WeatherAlertDeviceMapDto,
  WeatherAlertMapDto,
} from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
import type {
  CompanyMapChangeFlags,
  CompanyMapContext,
  CompanyMapItem,
  CompanyMapStatus,
  CompanyMapUserItem,
} from './company-map-context';
import {
  applyCompanyMapDelta,
  buildCompanyMapItems,
  buildCompanyMapUsers,
  createEmptyCompanyMapContext,
} from './company-map-context-updater';

/** What one poll gives back: the HTTP status (0 = no answer) and, for a 200, the delta. A 204 has no body. */
export type CompanyMapTransportResult = { status: number; body?: CompanyMapContextDelta };
export type CompanyMapTransport = (request: CompanyMapContextRequest) => Promise<CompanyMapTransportResult>;

type ChangeListener = () => void;
type Group = 'items' | 'users' | 'status' | 'alerts';

const EMPTY_ITEMS: CompanyMapItem[] = [];
const EMPTY_USERS: CompanyMapUserItem[] = [];
const EMPTY_ALERTS: WeatherAlertMapDto[] = [];
const EMPTY_STAYS: WeatherAlertDeviceMapDto[] = [];
const DEFAULT_PERIOD_MS = 5000;
const MAX_BACKOFF_MS = 60000;
const FULL_REFRESH_DELAY_MS = 100;

/**
 * Keeps the company map data of the signed-in user's company: a full load, then delta polling while the app is
 * visible (POST /api/company/map-context, server spec companyMapContext_spec.md). Renderer-free: the map and the
 * lists read it through the hooks below. Independent of the mission context.
 *
 * Start() when the map page opens, Stop() when it closes. Polls are chained (the next is scheduled when the previous
 * has finished), so they never overlap even when the API layer retries.
 *
 * It also runs the icon configuration (`MapIconConfigService`): started and stopped with it, sent the version it holds with every
 * incremental request, and told the `IconConfigVersion` of every answer, so an icon change shows within one poll. While the app is hidden nothing is scheduled; it
 * polls at once when the app is visible again, and the cursor and member hash are kept, so that is one catch-up delta.
 */
export class CompanyMapContextService {
  public static Start(): void {
    this.getInstance().start();
  }

  /** Stops polling and clears all state. */
  public static Stop(): void {
    this.getInstance().stop();
  }

  /** Requests a full reload ~100 ms later (repeated calls coalesce). */
  public static SetFullRefreshIsNeeded(): void {
    this.getInstance().setFullRefreshIsNeeded();
  }

  /** The poll period; the default is 5 s. The app that shows the map sets it from its own config. */
  public static SetPeriodMs(periodMs: number): void {
    this.getInstance().mPeriodMs = periodMs > 0 ? periodMs : DEFAULT_PERIOD_MS;
  }

  /** Test seam: replaces the transport. Pass nothing to restore the real one. */
  public static SetTransport(transport?: CompanyMapTransport): void {
    this.getInstance().mTransport = transport;
  }

  public static get ItemsSnapshot(): CompanyMapItem[] { return this.getInstance().mItems; }
  public static get UsersSnapshot(): CompanyMapUserItem[] { return this.getInstance().mUsers; }
  public static get StatusSnapshot(): CompanyMapStatus { return this.getInstance().mStatus; }
  /** The active weather alerts and the company's vehicles inside them (v2). Both arrays change identity only when something changed. */
  public static get WeatherAlertsSnapshot(): WeatherAlertMapDto[] { return this.getInstance().mAlerts; }
  public static get WeatherAlertDevicesSnapshot(): WeatherAlertDeviceMapDto[] { return this.getInstance().mAlertStays; }

  /**
   * Whether alerts come along with the map context and whether marine ones do (the portal's switch; v2, server plan S4). The flags go with every request; a change takes
   * effect for what changes next, so a change while running asks for a full reload to get the alerts of the new setting at once.
   */
  public static SetWeatherAlertOptions(include: boolean, marine: boolean): void {
    this.getInstance().setAlertOptions(include, marine);
  }

  public static ItemById(id: number): CompanyMapItem | undefined { return this.getInstance().mItemsById.get(id); }

  public static Subscribe(group: Group, listener: ChangeListener): () => void {
    return this.getInstance().subscribe(group, listener);
  }

  private constructor() {
    AppStateContext.SubscribeIsAppActive(this.handleAppStateChange.bind(this));
  }

  private start(): void {
    if (this.mStarted) return;
    this.mStarted = true;
    this.mRunId++;
    this.mFailures = 0;
    this.setStatus('loading');
    MapIconConfigService.Start();
    void this.poll(true);
  }

  private stop(): void {
    this.mStarted = false;
    this.mRunId++;
    this.clearTimers();
    this.mFailures = 0;
    this.resetState();
    MapIconConfigService.Stop();
    this.setStatus('idle');
  }

  /** The server says the map is not available to this user (403) or company (410): stop and clear, and report it. */
  private makeUnavailable(): void {
    this.mStarted = false;
    this.mRunId++;
    this.clearTimers();
    this.mFailures = 0;
    this.resetState();
    MapIconConfigService.Stop();
    this.setStatus('unavailable');
  }

  private setAlertOptions(include: boolean, marine: boolean): void {
    if (include === this.mIncludeAlerts && marine === this.mIncludeMarine) return;
    this.mIncludeAlerts = include;
    this.mIncludeMarine = marine;
    this.setFullRefreshIsNeeded();
  }

  private setFullRefreshIsNeeded(): void {
    if (!this.mStarted || this.mFullRefreshTimer !== null) return;
    this.mFullRefreshTimer = setTimeout(() => {
      this.mFullRefreshTimer = null;
      void this.poll(true);
    }, FULL_REFRESH_DELAY_MS);
  }

  private handleAppStateChange(isAppActive: boolean): void {
    if (!this.mStarted) return;
    if (isAppActive) {
      this.clearPollTimer();
      void this.poll(false); // catch up now; if a poll is running it schedules the next one itself
    } else {
      this.clearPollTimer(); // a poll already running may finish, but schedules nothing while hidden
    }
  }

  /** One request and what follows it. `full` asks for a complete snapshot, otherwise it continues from the cursor. */
  private async poll(full: boolean): Promise<void> {
    if (!this.mStarted) return;
    if (this.mPollInFlight) {
      if (full) this.setFullRefreshIsNeeded(); // go again right after the running poll
      return;
    }
    this.mPollInFlight = true;
    this.clearPollTimer();
    const runId = this.mRunId;
    try {
      const context = this.mContext;
      const request: CompanyMapContextRequest = {};
      // Omitted means yes; only a no is sent.
      if (!this.mIncludeAlerts) request.IncludeWeatherAlerts = false;
      else if (!this.mIncludeMarine) request.IncludeMarine = false;
      if (!full && context.DbLastUpdate) {
        request.DbLastUpdate = context.DbLastUpdate;
        if (context.MemberSetHash) request.MemberSetHash = context.MemberSetHash;
        // The icon configuration we hold: the server answers when it differs, even if no marker changed. Omitted until the first load.
        const iconVersion = MapIconConfigService.VersionSnapshot;
        if (iconVersion) request.IconConfigVersion = iconVersion;
      }
      let result: CompanyMapTransportResult;
      try {
        result = await this.transport()(request);
      } catch (error) {
        console.error('CompanyMapContextService::poll transport threw', error);
        result = { status: 0 };
      }
      if (runId !== this.mRunId) return; // stopped (or restarted) while waiting

      if (result.status === 403 || result.status === 410) {
        this.makeUnavailable();
        return;
      }
      if (result.status === 200 && result.body) {
        this.mFailures = 0;
        this.setStatus('ready');
        this.applyDelta(result.body, full || !context.DbLastUpdate);
        MapIconConfigService.NoteServerVersion(result.body.IconConfigVersion);
      } else if (result.status === 204) {
        this.mFailures = 0;
        this.setStatus('ready');
      } else {
        // No usable answer: keep what we have, show the error state and retry later with a growing delay.
        console.warn(`CompanyMapContextService::poll failed [${result.status}]`);
        this.mFailures++;
        this.setStatus('error');
      }
    } finally {
      this.mPollInFlight = false;
      if (runId === this.mRunId) this.scheduleNext();
    }
  }

  private scheduleNext(): void {
    if (!this.mStarted || this.mPollTimer !== null || !AppStateContext.GetIsAppActive()) return;
    const delay = Math.min(this.mPeriodMs * 2 ** this.mFailures, MAX_BACKOFF_MS);
    this.mPollTimer = setTimeout(() => {
      this.mPollTimer = null;
      void this.poll(false);
    }, delay);
  }

  private applyDelta(delta: CompanyMapContextDelta, replaceAll: boolean): void {
    try {
      if (replaceAll || delta.DoReloadAll) this.mContext = createEmptyCompanyMapContext();
      const flags = applyCompanyMapDelta(this.mContext, delta);
      if (flags.protocolError) {
        console.error('CompanyMapContextService: member list and hash did not come together; reloading');
        this.setFullRefreshIsNeeded();
        return;
      }
      this.rebuild(replaceAll || !!delta.DoReloadAll ? { items: true, users: true, alerts: true, protocolError: false } : flags);
    } catch (error) {
      console.error('CompanyMapContextService::applyDelta failed', error);
      this.mContext = createEmptyCompanyMapContext();
      this.setFullRefreshIsNeeded();
    }
  }

  private rebuild(flags: CompanyMapChangeFlags): void {
    if (flags.items) {
      const next = buildCompanyMapItems(this.mContext, this.mItems);
      if (next !== this.mItems) {
        this.mItems = next.length ? next : EMPTY_ITEMS;
        this.mItemsById = new Map(this.mItems.map((item) => [item.Id, item]));
        this.notify('items');
      }
    }
    if (flags.alerts) {
      const alerts = [...this.mContext.WeatherAlerts.values()].sort((a, b) => a.Id - b.Id);
      this.mAlerts = alerts.length ? alerts : EMPTY_ALERTS;
      const stays = [...this.mContext.WeatherAlertDevices.values()].sort((a, b) => a.Id - b.Id);
      this.mAlertStays = stays.length ? stays : EMPTY_STAYS;
      this.notify('alerts');
    }
    if (flags.users || flags.items) {
      const next = buildCompanyMapUsers(this.mContext, this.mItems, this.mUsers);
      if (next !== this.mUsers) {
        this.mUsers = next.length ? next : EMPTY_USERS;
        this.notify('users');
      }
    }
  }

  private resetState(): void {
    this.mContext = createEmptyCompanyMapContext();
    this.rebuild({ items: true, users: true, alerts: true, protocolError: false });
  }

  private setStatus(status: CompanyMapStatus): void {
    if (this.mStatus === status) return;
    this.mStatus = status;
    this.notify('status');
  }

  private clearPollTimer(): void {
    if (this.mPollTimer !== null) {
      clearTimeout(this.mPollTimer);
      this.mPollTimer = null;
    }
  }

  private clearTimers(): void {
    this.clearPollTimer();
    if (this.mFullRefreshTimer !== null) {
      clearTimeout(this.mFullRefreshTimer);
      this.mFullRefreshTimer = null;
    }
  }

  private transport(): CompanyMapTransport {
    return this.mTransport ?? defaultTransport;
  }

  private subscribe(group: Group, listener: ChangeListener): () => void {
    this.mListeners[group].add(listener);
    return () => { this.mListeners[group].delete(listener); };
  }

  private notify(group: Group): void {
    this.mListeners[group].forEach((l) => l());
  }

  private mStarted = false;
  /** Changes on every Start/Stop, so an answer that arrives after a Stop is ignored. */
  private mRunId = 0;
  private mPollInFlight = false;
  private mFailures = 0;
  private mPeriodMs = DEFAULT_PERIOD_MS;
  private mTransport?: CompanyMapTransport;
  private mPollTimer: ReturnType<typeof setTimeout> | null = null;
  private mFullRefreshTimer: ReturnType<typeof setTimeout> | null = null;
  private mContext: CompanyMapContext = createEmptyCompanyMapContext();
  private mItems: CompanyMapItem[] = EMPTY_ITEMS;
  private mItemsById = new Map<number, CompanyMapItem>();
  private mUsers: CompanyMapUserItem[] = EMPTY_USERS;
  private mStatus: CompanyMapStatus = 'idle';
  private mAlerts: WeatherAlertMapDto[] = EMPTY_ALERTS;
  private mAlertStays: WeatherAlertDeviceMapDto[] = EMPTY_STAYS;
  private mIncludeAlerts = true;
  private mIncludeMarine = true;
  private mListeners: Record<Group, Set<ChangeListener>> = { items: new Set(), users: new Set(), status: new Set(), alerts: new Set() };

  private static getInstance(): CompanyMapContextService {
    if (!this._instance) this._instance = new CompanyMapContextService();
    return this._instance;
  }
  private static _instance?: CompanyMapContextService;
}

/** The real transport: the RTK Query endpoint through the shared store. Loaded on first use. */
const defaultTransport: CompanyMapTransport = async (request) => {
  const [{ store }, { fetchCompanyMapContext }, { getErrorStatus }] = await Promise.all([
    import('@/client-side.Commons/dataLayer/core/store'),
    import('@/client-side.Commons/dataLayer/api/company/companyMapApi'),
    import('@/client-side.Commons/dataLayer/core/apiError'),
  ]);
  try {
    const delta = await fetchCompanyMapContext(store.dispatch, request);
    return delta ? { status: 200, body: delta } : { status: 204 };
  } catch (error) {
    return { status: getErrorStatus(error) ?? 0 };
  }
};

/** The markers for the map layer. Unchanged items keep their object identity. */
export function useCompanyMapItems(): CompanyMapItem[] {
  return useSyncExternalStore(
    (onChange) => CompanyMapContextService.Subscribe('items', onChange),
    () => CompanyMapContextService.ItemsSnapshot,
  );
}

/** The members for lists and search, with the id of their phone's marker if it has one. */
export function useCompanyMapUsers(): CompanyMapUserItem[] {
  return useSyncExternalStore(
    (onChange) => CompanyMapContextService.Subscribe('users', onChange),
    () => CompanyMapContextService.UsersSnapshot,
  );
}

/** One marker, for a popup or side panel: follows live updates and is undefined once the item is gone. */
export function useCompanyMapItem(id: number | undefined): CompanyMapItem | undefined {
  return useSyncExternalStore(
    (onChange) => CompanyMapContextService.Subscribe('items', onChange),
    () => (id === undefined ? undefined : CompanyMapContextService.ItemById(id)),
  );
}

export function useCompanyMapStatus(): CompanyMapStatus {
  return useSyncExternalStore(
    (onChange) => CompanyMapContextService.Subscribe('status', onChange),
    () => CompanyMapContextService.StatusSnapshot,
  );
}

/** The active weather alerts (v2). */
export function useCompanyMapWeatherAlerts(): WeatherAlertMapDto[] {
  return useSyncExternalStore(
    (onChange) => CompanyMapContextService.Subscribe('alerts', onChange),
    () => CompanyMapContextService.WeatherAlertsSnapshot,
  );
}

/** The company's vehicles inside the active alerts (v2): open stays. */
export function useCompanyMapWeatherAlertDevices(): WeatherAlertDeviceMapDto[] {
  return useSyncExternalStore(
    (onChange) => CompanyMapContextService.Subscribe('alerts', onChange),
    () => CompanyMapContextService.WeatherAlertDevicesSnapshot,
  );
}
