import { useSyncExternalStore } from 'react';
import type { MapIconConfig, MapIconConfigRow } from '@/client-side.Commons/dataLayer/model/map-icons/map-icon-config';
import { createMapIconResolver, type MapIconResolver } from './map-icon-resolver';

/** What one load gives back: the HTTP status (0 = no answer) and, for a 200, the configuration. */
export type MapIconConfigTransportResult = { status: number; body?: MapIconConfig };
export type MapIconConfigTransport = () => Promise<MapIconConfigTransportResult>;

export type MapIconConfigStatus = 'idle' | 'loading' | 'ready' | 'unavailable' | 'error';

type ChangeListener = () => void;
type Group = 'config' | 'status';

const RETRY_BASE_MS = 15000;
const RETRY_MAX_MS = 300000;

const NO_ICONS: MapIconResolver<MapIconConfigRow> = () => null;

/**
 * Holds the icon configuration of the signed-in user's company (GET /api/company/map-icons/config, server spec
 * companyMapIcons_spec.md section 6.1) and the resolver built from it. Renderer-free: the map layer reads it through the hooks
 * below. It does not poll. It loads when started, and again when the company map context tells it that the server's
 * `IconConfigVersion` differs from the `ConfigVersion` it holds (`NoteServerVersion`), so a change an admin makes shows within
 * one context poll. `CompanyMapContextService` starts it, stops it and feeds it the versions.
 *
 * A failed load keeps what is already held and is retried on its own with a growing delay (15 s, doubling up to 5 min), because
 * the server does not push anything while the client's version is merely missing. A 403 or 410 means this user or company has no
 * map: it stops there until the next Start.
 */
export class MapIconConfigService {
  /** Loads the configuration now. Called when the map starts. */
  public static Start(): void {
    this.getInstance().start();
  }

  /** Drops the configuration and stops retrying. */
  public static Stop(): void {
    this.getInstance().stop();
  }

  /** The version the server's context says is current. Loads again when it differs from the one held; `undefined` is ignored. */
  public static NoteServerVersion(version: string | null | undefined): void {
    this.getInstance().noteServerVersion(version);
  }

  /** Test seam: replaces the transport. Pass nothing to restore the real one. */
  public static SetTransport(transport?: MapIconConfigTransport): void {
    this.getInstance().mTransport = transport;
  }

  /** The `ConfigVersion` held, to send as `IconConfigVersion` with the next context request; undefined before the first load. */
  public static get VersionSnapshot(): string | undefined { return this.getInstance().mConfig?.ConfigVersion; }
  public static get ConfigSnapshot(): MapIconConfig | undefined { return this.getInstance().mConfig; }
  /** Answers null for everything until a configuration is loaded. Changes identity only when the configuration changes. */
  public static get ResolverSnapshot(): MapIconResolver<MapIconConfigRow> { return this.getInstance().mResolver; }
  public static get StatusSnapshot(): MapIconConfigStatus { return this.getInstance().mStatus; }

  public static Subscribe(group: Group, listener: ChangeListener): () => void {
    return this.getInstance().subscribe(group, listener);
  }

  private start(): void {
    if (this.mStarted) return;
    this.mStarted = true;
    this.mRunId++;
    this.mFailures = 0;
    this.mWanted = undefined;
    this.setStatus('loading');
    void this.load();
  }

  private stop(): void {
    this.mStarted = false;
    this.mRunId++;
    this.mInFlight = false;
    this.mFailures = 0;
    this.mWanted = undefined;
    this.clearRetryTimer();
    if (this.mConfig) {
      this.mConfig = undefined;
      this.mResolver = NO_ICONS;
      this.notify('config');
    }
    this.setStatus('idle');
  }

  private noteServerVersion(version: string | null | undefined): void {
    if (!this.mStarted || !version || this.mStatus === 'unavailable') return;
    if (version === this.mConfig?.ConfigVersion) {
      this.mWanted = undefined;
      return;
    }
    if (this.mInFlight) {
      this.mWanted = version; // the running load may bring it; if not, one more follows
      return;
    }
    void this.load(); // also cuts a retry delay short: the server is plainly reachable
  }

  private async load(): Promise<void> {
    if (!this.mStarted || this.mInFlight) return;
    this.mInFlight = true;
    this.clearRetryTimer();
    const runId = this.mRunId;
    let result: MapIconConfigTransportResult;
    try {
      result = await this.transport()();
    } catch (error) {
      console.error('MapIconConfigService::load transport threw', error);
      result = { status: 0 };
    }
    if (runId !== this.mRunId) return; // stopped (or restarted) while waiting
    this.mInFlight = false;

    if (result.status === 403 || result.status === 410) {
      this.mWanted = undefined;
      this.setStatus('unavailable');
      return;
    }
    if (result.status === 200 && result.body) {
      this.mFailures = 0;
      this.apply(result.body);
      this.setStatus('ready');
      // A newer version was announced while this one was loading: fetch once more (the next announcement asks again if it is still ahead).
      const wanted = this.mWanted;
      this.mWanted = undefined;
      if (wanted && wanted !== this.mConfig?.ConfigVersion) void this.load();
      return;
    }
    console.warn(`MapIconConfigService::load failed [${result.status}]`);
    this.mFailures++;
    this.setStatus(this.mConfig ? 'ready' : 'error'); // what we hold still draws
    this.scheduleRetry();
  }

  /** Keeps the held objects (and so their identity) when the version did not change. */
  private apply(config: MapIconConfig): void {
    if (this.mConfig && this.mConfig.ConfigVersion === config.ConfigVersion) return;
    this.mConfig = config;
    this.mResolver = createMapIconResolver(config.Rows);
    this.notify('config');
  }

  private scheduleRetry(): void {
    if (!this.mStarted || this.mRetryTimer !== null) return;
    const delay = Math.min(RETRY_BASE_MS * 2 ** (this.mFailures - 1), RETRY_MAX_MS);
    this.mRetryTimer = setTimeout(() => {
      this.mRetryTimer = null;
      void this.load();
    }, delay);
  }

  private clearRetryTimer(): void {
    if (this.mRetryTimer !== null) {
      clearTimeout(this.mRetryTimer);
      this.mRetryTimer = null;
    }
  }

  private setStatus(status: MapIconConfigStatus): void {
    if (this.mStatus === status) return;
    this.mStatus = status;
    this.notify('status');
  }

  private transport(): MapIconConfigTransport {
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
  private mInFlight = false;
  private mFailures = 0;
  /** A version the context announced while a load was running. */
  private mWanted?: string;
  private mTransport?: MapIconConfigTransport;
  private mRetryTimer: ReturnType<typeof setTimeout> | null = null;
  private mConfig?: MapIconConfig;
  private mResolver: MapIconResolver<MapIconConfigRow> = NO_ICONS;
  private mStatus: MapIconConfigStatus = 'idle';
  private mListeners: Record<Group, Set<ChangeListener>> = { config: new Set(), status: new Set() };

  private static getInstance(): MapIconConfigService {
    if (!this._instance) this._instance = new MapIconConfigService();
    return this._instance;
  }
  private static _instance?: MapIconConfigService;
}

/** The real transport: the RTK Query endpoint through the shared store. Loaded on first use. */
const defaultTransport: MapIconConfigTransport = async () => {
  const [{ store }, { fetchMapIconConfig }, { getErrorStatus }] = await Promise.all([
    import('@/client-side.Commons/dataLayer/core/store'),
    import('@/client-side.Commons/dataLayer/api/company/mapIconsApi'),
    import('@/client-side.Commons/dataLayer/core/apiError'),
  ]);
  try {
    return { status: 200, body: await fetchMapIconConfig(store.dispatch) };
  } catch (error) {
    return { status: getErrorStatus(error) ?? 0 };
  }
};

/** The loaded configuration (categories with their sizes and anchors, and the rows with their files), or undefined before the first load. */
export function useMapIconConfig(): MapIconConfig | undefined {
  return useSyncExternalStore(
    (onChange) => MapIconConfigService.Subscribe('config', onChange),
    () => MapIconConfigService.ConfigSnapshot,
  );
}

/** Which row an item's marker uses: `resolve(category, kind, state)`. Its identity changes only when the configuration changes. */
export function useMapIconResolver(): MapIconResolver<MapIconConfigRow> {
  return useSyncExternalStore(
    (onChange) => MapIconConfigService.Subscribe('config', onChange),
    () => MapIconConfigService.ResolverSnapshot,
  );
}

export function useMapIconConfigStatus(): MapIconConfigStatus {
  return useSyncExternalStore(
    (onChange) => MapIconConfigService.Subscribe('status', onChange),
    () => MapIconConfigService.StatusSnapshot,
  );
}
