import { useSyncExternalStore } from 'react';
import { UserMessage2UserStatus } from '@/client-side.Commons/dataLayer/model/messages/UserMessage2UserStatus';
/** Mirrors db_model.Messages.UserMessage2UserStatus on the server. Keep in sync with the C# constants. */

import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import { AuthToken, notifyAuthLost } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { UserSessionContext } from '@/client-side.Commons/userSession/userSessionContext';
import { createStandaloneRefreshApi, refreshAccessToken } from '@/client-side.Commons/userSession/userSessionApi';
import { AppStateContext } from '@/client-side.Commons/services/missions/app-state-context';

import { GlobalToast } from '@/client-side.Commons/lib/global-toast';
import { UserEmergencyAlertStatus } from '@/client-side.Commons/dataLayer/model/user/user-emergency-alert-status';
import type { MissionContextDelta } from '@/client-side.Commons/dataLayer/open-api/models/MissionContextDelta';
import type { MissionContextDeltaRequest } from '@/client-side.Commons/dataLayer/open-api/models/MissionContextDeltaRequest';
import type { MissionPrimaryTargetUserDto } from '@/client-side.Commons/dataLayer/open-api/models/MissionPrimaryTargetUserDto';
import type { UserEmergencyAlertDto } from '@/client-side.Commons/dataLayer/open-api/models/UserEmergencyAlertDto';
import type { UserMessageWithReadStatusDto } from '@/client-side.Commons/dataLayer/open-api/models/UserMessageWithReadStatusDto';
import type { MissionContext, MissionContextChangeFlags, MissionMapItem, MissionMemberItem } from './mission-context';
import { applyMissionContextDelta, createEmptyMissionContext } from './mission-context-updater';

type ChangeListener = () => void;
type Group = keyof MissionContextChangeFlags;

const EMPTY_MEMBERS: MissionMemberItem[] = [];
const EMPTY_MAP_ITEMS: MissionMapItem[] = [];
const EMPTY_MESSAGES: UserMessageWithReadStatusDto[] = [];
const FULL_REFRESH_DELAY_MS = 100;
const ALL_CHANGED: MissionContextChangeFlags = { members: true, mapItems: true, messages: true, primaryTarget: true };

/** Assumption: PrivacyMode 0 / no record = location shared; anything else = hidden on the map. */
function isLocationVisible(privacyMode?: number): boolean {
  return !privacyMode;
}

/**
 * Tracks the current mission's context: a full load (POST /api/mission/context with
 * DbLastUpdate 0) followed by periodic delta polling while the app is foregrounded.
 * The server infers the mission from the user, so there is no mission id.
 * Static like TeamContextService - Create() at app start, Start() when a mission is active.
 */
export class MissionContextService {
  public static Create(): void {
    console.log('MissionContextService::Create');
    this.getInstance();
  }

  /** Starts tracking (no-op if already started). */
  public static Start(): void {
    this.getInstance().start();
  }

  /** Stops polling and clears all state. Does not call the MissionGone handler. */
  public static Stop(): void {
    this.getInstance().stop();
  }

  /** Called once after the server answers 410 (no company, or it is closed/inactive) and the
   * service has stopped and cleared its state. The UI uses it to show a toast and navigate away. */
  public static SetOnMissionGone(handler: (() => void) | null): void {
    this.getInstance().mOnMissionGone = handler;
  }

  /** Merges a message the server already accepted (e.g. the sendMessage response) so
   * useMissionMessages updates immediately; the next delta poll dedups it by Id. */
  public static AddMessage(message: UserMessageWithReadStatusDto): void {
    this.getInstance().addMessage(message);
  }

  /** Applies a primary target the server already accepted (the assign response; an empty dto = removed) so the
   * map updates immediately instead of waiting for the next delta poll. */
  public static SetPrimaryTarget(target: MissionPrimaryTargetUserDto): void {
    this.getInstance().setPrimaryTarget(target);
  }

  /** Applies an emergency alert the server already accepted (the create/complete response; a non-Active status removes it)
   * so the team list and map update immediately instead of waiting for the next delta poll. */
  public static SetEmergencyAlert(alert: UserEmergencyAlertDto): void {
    this.getInstance().setEmergencyAlert(alert);
  }

  /** Call when an incremental update could not be applied reliably (e.g. an api response without the expected dto).
   * Queues a request without DbLastUpdate ~100ms later (repeated calls coalesce) so the server answers with the fresh
   * full context, clearing any error left by incremental updates. */
  public static SetFullRefreshIsNeeded(): void {
    this.getInstance().setFullRefreshIsNeeded();
  }

  public static get MembersSnapshot(): MissionMemberItem[] { return this.getInstance().mMembers; }
  public static get MapItemsSnapshot(): MissionMapItem[] { return this.getInstance().mMapItems; }
  public static get MessagesSnapshot(): UserMessageWithReadStatusDto[] { return this.getInstance().mMessages; }
  public static get UnreadMessagesCountSnapshot(): number { return this.getInstance().mUnreadCount; }
  public static get PrimaryTargetSnapshot(): MissionPrimaryTargetUserDto | undefined { return this.getInstance().mContext.PrimaryTarget; }

  public static Subscribe(group: Group, listener: ChangeListener): () => void {
    return this.getInstance().subscribe(group, listener);
  }

  private constructor() {
    AppStateContext.SubscribeIsAppActive(this.handleAppStateChange.bind(this));
  }

  private start(): void {
    if (this.mStarted) return;
    this.mStarted = true;
    void this.load();
  }

  private setFullRefreshIsNeeded(): void {
    if (!this.mStarted || this.mFullRefreshTimer !== null) return;
    this.mFullRefreshTimer = setTimeout(() => {
      this.mFullRefreshTimer = null;
      void this.fullRefresh();
    }, FULL_REFRESH_DELAY_MS);
  }

  private async fullRefresh(): Promise<void> {
    if (!this.mStarted) return;
    if (this.mPollInFlight) { // a poll is running - go again right after it
      this.setFullRefreshIsNeeded();
      return;
    }
    this.mPollInFlight = true;
    try {
      const result = await this.request({}); // no DbLastUpdate -> full snapshot
      if (!this.mStarted) return;
      if (result.status === 410) this.missionGone();
      else if (result.status === 403) this.stop();
      else if (result.status === 200 && result.body) this.applyDelta({ ...result.body, DoReloadAll: true });
    } finally {
      this.mPollInFlight = false;
    }
  }

  private stop(): void {
    if (this.mFullRefreshTimer !== null) {
      clearTimeout(this.mFullRefreshTimer);
      this.mFullRefreshTimer = null;
    }
    this.stopPolling();
    this.mStarted = false;
    this.resetState();
  }

  private addMessage(message: UserMessageWithReadStatusDto): void {
    if (!this.mStarted) return;
    const changed = applyMissionContextDelta(this.mContext, { UserMessages: [message] } as MissionContextDelta);
    this.rebuild(changed);
  }

  private setPrimaryTarget(target: MissionPrimaryTargetUserDto): void {
    if (!this.mStarted) return;
    const changed = applyMissionContextDelta(this.mContext, { MissionPrimaryTargetUser: target } as MissionContextDelta);
    this.rebuild(changed);
  }

  private setEmergencyAlert(alert: UserEmergencyAlertDto): void {
    if (!this.mStarted) return;
    const changed = applyMissionContextDelta(this.mContext, { UserEmergencyAlerts: [alert] } as MissionContextDelta);
    this.rebuild(changed);
  }

  private missionGone(): void {
    console.warn('MissionContextService::missionGone (410)');
    this.stop();
    this.mOnMissionGone?.();
  }

  private resetState(): void {
    this.mContext = createEmptyMissionContext();
    this.mMaxMessageId = 0;
    this.rebuild(ALL_CHANGED);
  }

  private handleAppStateChange(isAppActive: boolean): void {
    if (isAppActive) {
      if (this.mStarted && this.mPollTimer === null) {
        void this.poll();
        this.startPolling();
      }
    } else {
      this.stopPolling();
    }
  }

  private startPolling(): void {
    if (this.mPollTimer !== null || !this.mStarted) return;
    this.mPollTimer = setInterval(() => void this.poll(), APP_CONFIG.TeamContextUpdatePeriodMs);
  }

  private stopPolling(): void {
    if (this.mPollTimer !== null) {
      clearInterval(this.mPollTimer);
      this.mPollTimer = null;
    }
  }

  private async load(): Promise<void> {
    // No DbLastUpdate -> the server answers with a full snapshot (DoReloadAll).
    const result = await this.request({});
    if (!this.mStarted) return;
    if (result.status === 200 && result.body) {
      this.resetState();
      this.applyDelta(result.body);
      if (AppStateContext.GetIsAppActive()) this.startPolling();
    } else {
      console.warn(`MissionContextService::load failed [${result.status}]`);
      if (result.status === 410) this.missionGone();
      else if (result.status === 403) this.stop();
      else if (AppStateContext.GetIsAppActive()) this.startPolling(); // transient failure: polling retries from the current cursor
    }
  }

  private async poll(): Promise<void> {
    if (!this.mStarted || this.mPollInFlight) return;
    this.mPollInFlight = true;
    try {
      // DbLastUpdate is an opaque server cursor - send back exactly as received.
      // Before the first successful load there is no cursor yet: omit it to get a full snapshot.
      const since = this.mContext.DbLastUpdate;
      const result = await this.request(since ? { DbLastUpdate: since } : {});
      if (!this.mStarted) return;
      if (result.status === 410) {
        this.missionGone();
      } else if (result.status === 403) {
        this.stop();
      } else if (result.status === 200 && result.body) {
        this.applyDelta(result.body);
      }
      // 204 = nothing changed
    } finally {
      this.mPollInFlight = false;
    }
  }

  private applyDelta(delta: MissionContextDelta): void {
    // Alerts already present (or arriving in a full load) are not "new" - only toast for fresh ones from others.
    const isFullLoad = !!delta.DoReloadAll || !this.mContext.DbLastUpdate;
    const newAlerts = isFullLoad ? [] : (delta.UserEmergencyAlerts ?? []).filter((a) =>
      a.UserId !== undefined
      && a.UserId !== UserSessionContext.UserId
      && a.StatusId === UserEmergencyAlertStatus.Active
      && this.mContext.Alerts.get(a.UserId)?.Id !== a.Id);
    // Messages: remember the max Id seen; anything above it from others is new (a full load only sets the baseline).
    const prevMaxMessageId = this.mMaxMessageId;
    const deltaMessages = delta.UserMessages ?? [];
    deltaMessages.forEach((m) => { if (m.Id !== undefined && m.Id > this.mMaxMessageId) this.mMaxMessageId = m.Id; });
    const newMessages = isFullLoad ? [] : deltaMessages.filter((m) =>
      m.Id !== undefined && m.Id > prevMaxMessageId && m.UserId !== UserSessionContext.UserId);
    if (delta.DoReloadAll) this.mContext = createEmptyMissionContext();
    const changed = applyMissionContextDelta(this.mContext, delta);
    this.rebuild(delta.DoReloadAll ? ALL_CHANGED : changed);
    newAlerts.forEach((a) => {
      const name = this.mContext.Users.get(a.UserId!)?.DisplayName ?? 'A team member';
      GlobalToast.ShowError(`Emergency alert: ${name}`);
    });
    if (newMessages.length > 2) {
      GlobalToast.ShowSuccess(`${newMessages.length} new messages`);
    } else {
      newMessages.forEach((m) => {
        const name = (m.UserId !== undefined ? this.mContext.Users.get(m.UserId)?.DisplayName : undefined) ?? 'New message';
        GlobalToast.ShowSuccess(m.Message ? `${name}: ${m.Message}` : name);
      });
    }
  }

  private rebuild(changed: MissionContextChangeFlags): void {
    const c = this.mContext;
    if (changed.members) {
      const items: MissionMemberItem[] = [];
      c.UserGpsDeviceIds.forEach((_deviceId, userId) => {
        const user = c.Users.get(userId);
        if (!user) return;
        items.push({
          User: user,
          Alert: c.Alerts.get(userId),
          PrimaryTarget: c.PrimaryTarget?.TargetUserId === userId ? c.PrimaryTarget : undefined,
          LocationPrivacy: c.Privacies.get(userId),
        });
      });
      this.mMembers = items.length ? items : EMPTY_MEMBERS;
      this.notify('members');
    }
    if (changed.mapItems) {
      const items: MissionMapItem[] = [];
      c.GpsStates.forEach((s, deviceId) => {
        const userId = c.GpsDeviceUserIds.get(deviceId);
        if (userId === undefined || s.Latitude === undefined || s.Longitude === undefined) return;
        if (!isLocationVisible(c.Privacies.get(userId)?.PrivacyMode)) return;
        items.push({
          UserId: userId,
          Latitude: s.Latitude,
          Longitude: s.Longitude,
          LatestOnMapUpdate: s.LatestUpdate ?? 0,
          HasAlert: c.Alerts.has(userId),
          HasFocus: c.PrimaryTarget?.TargetUserId === userId,
          Label: c.Users.get(userId)?.DisplayName ?? 'Unknown',
        });
      });
      this.mMapItems = items.length ? items : EMPTY_MAP_ITEMS;
      this.notify('mapItems');
    }
    if (changed.messages) {
      this.mMessages = c.Messages.length ? [...c.Messages] : EMPTY_MESSAGES;
      this.mUnreadCount = c.Messages.filter(
        (m) => m.UserReadStatusId == UserMessage2UserStatus.Unread && m.UserId !== UserSessionContext.UserId,
      ).length;
      this.notify('messages');
    }
    if (changed.primaryTarget) this.notify('primaryTarget');
  }

  private async request(body: MissionContextDeltaRequest): Promise<{ status: number; body?: MissionContextDelta }> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), APP_CONFIG.TeamContextUpdatePeriodMs * 2);
    const attempt = () => fetch(`${APP_CONFIG.BASE_API_URL}mission/context`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${AuthToken.get() ?? ''}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    try {
      let response = await attempt();
      if (response.status === 401) {
        const refreshed = await refreshAccessToken(createStandaloneRefreshApi('missionContext'), {});
        if (!refreshed) {
          notifyAuthLost();
          return { status: 401 };
        }
        response = await attempt();
        if (response.status === 401) notifyAuthLost();
      }
      if (response.status === 204 || !response.ok) return { status: response.status };
      return { status: response.status, body: (await response.json()) as MissionContextDelta };
    } catch (err) {
      console.error(`MissionContextService::request ${controller.signal.aborted ? 'timed out' : 'failed'}`, err);
      return { status: 0 };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private subscribe(group: Group, listener: ChangeListener): () => void {
    this.mListeners[group].add(listener);
    return () => { this.mListeners[group].delete(listener); };
  }

  private notify(group: Group): void {
    this.mListeners[group].forEach((l) => l());
  }

  private mOnMissionGone: (() => void) | null = null;
  private mStarted = false;
  private mPollInFlight = false;
  private mFullRefreshTimer: ReturnType<typeof setTimeout> | null = null;
  private mPollTimer: ReturnType<typeof setInterval> | null = null;
  private mContext: MissionContext = createEmptyMissionContext();
  private mMembers: MissionMemberItem[] = EMPTY_MEMBERS;
  private mMapItems: MissionMapItem[] = EMPTY_MAP_ITEMS;
  private mMessages: UserMessageWithReadStatusDto[] = EMPTY_MESSAGES;
  private mUnreadCount = 0;
  private mMaxMessageId = 0;
  private mListeners: Record<Group, Set<ChangeListener>> = {
    members: new Set(), mapItems: new Set(), messages: new Set(), primaryTarget: new Set(),
  };

  private static getInstance(): MissionContextService {
    if (!this._instance) this._instance = new MissionContextService();
    return this._instance;
  }
  private static _instance?: MissionContextService;
}

export function useMissionMembers(): MissionMemberItem[] {
  return useSyncExternalStore(
    (onChange) => MissionContextService.Subscribe('members', onChange),
    () => MissionContextService.MembersSnapshot,
  );
}

export function useMissionMapItems(): MissionMapItem[] {
  return useSyncExternalStore(
    (onChange) => MissionContextService.Subscribe('mapItems', onChange),
    () => MissionContextService.MapItemsSnapshot,
  );
}

export function useMissionMessages(): UserMessageWithReadStatusDto[] {
  return useSyncExternalStore(
    (onChange) => MissionContextService.Subscribe('messages', onChange),
    () => MissionContextService.MessagesSnapshot,
  );
}

/** Zero when there are no messages or none are unread. */
export function useMissionUnreadMessagesCount(): number {
  return useSyncExternalStore(
    (onChange) => MissionContextService.Subscribe('messages', onChange),
    () => MissionContextService.UnreadMessagesCountSnapshot,
  );
}

export function useMissionPrimartTarget(): MissionPrimaryTargetUserDto | undefined {
  return useSyncExternalStore(
    (onChange) => MissionContextService.Subscribe('primaryTarget', onChange),
    () => MissionContextService.PrimaryTargetSnapshot,
  );
}
