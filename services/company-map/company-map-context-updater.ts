import {
  MapDeviceStatus,
  MapStateStatus,
  MapUserStatus,
  MOVING_ACTIVITY_STATUSES,
} from '@/client-side.Commons/dataLayer/model/company-map/company-map-const';
import type { CompanyMapContextDelta } from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
import type {
  CompanyMapChangeFlags,
  CompanyMapContext,
  CompanyMapItem,
  CompanyMapUserItem,
} from './company-map-context';

export function createEmptyCompanyMapContext(): CompanyMapContext {
  return { DbLastUpdate: 0, MemberSetHash: undefined, Users: new Map(), Devices: new Map(), States: new Map(), WeatherAlerts: new Map(), WeatherAlertDevices: new Map() };
}

/** Removes a user, their phones and those phones' states. */
function removeUser(context: CompanyMapContext, userId: number): void {
  context.Users.delete(userId);
  context.Devices.forEach((device, deviceId) => {
    if (device.UserId === userId) {
      context.Devices.delete(deviceId);
      context.States.delete(deviceId);
    }
  });
}

/**
 * Applies one answer of POST /api/company/map-context to the context, in place, in the order the server spec fixes:
 * users, devices, states, the member list, then the cursor. The caller replaces the context by an empty one before a
 * delta with DoReloadAll. Returns what changed.
 */
export function applyCompanyMapDelta(context: CompanyMapContext, delta: CompanyMapContextDelta): CompanyMapChangeFlags {
  const flags: CompanyMapChangeFlags = { items: false, users: false, alerts: false, protocolError: false };

  // A member list and its hash always travel together.
  const hasMemberIds = delta.MemberIds !== undefined && delta.MemberIds !== null;
  const hasMemberHash = delta.MemberSetHash !== undefined && delta.MemberSetHash !== null;
  if (hasMemberIds !== hasMemberHash) {
    flags.protocolError = true;
    return flags;
  }

  delta.Users?.forEach((user) => {
    if (user.StatusId !== MapUserStatus.Active) {
      if (context.Users.has(user.Id)) {
        removeUser(context, user.Id);
        flags.users = true;
        flags.items = true;
      }
      return;
    }
    context.Users.set(user.Id, user);
    flags.users = true;
    flags.items = true; // a rename changes the label of the user's marker
  });

  delta.Devices?.forEach((device) => {
    if (device.StatusId !== MapDeviceStatus.Active) {
      context.Devices.delete(device.Id);
      context.States.delete(device.Id);
    } else {
      context.Devices.set(device.Id, device);
    }
    flags.items = true;
  });

  delta.DeviceMapStates?.forEach((state) => {
    // Hidden by privacy or switched off: no marker, so nothing to keep.
    if (state.IsHidden || state.StatusId !== MapStateStatus.Visible) context.States.delete(state.GpsDeviceId);
    else context.States.set(state.GpsDeviceId, state);
    flags.items = true;
  });

  if (hasMemberIds) {
    const members = new Set(delta.MemberIds);
    [...context.Users.keys()].forEach((userId) => {
      if (!members.has(userId)) {
        removeUser(context, userId);
        flags.users = true;
        flags.items = true;
      }
    });
    context.MemberSetHash = delta.MemberSetHash;
  }

  // Weather alerts (v2): rows first, then removals, so an alert that is both changed and removed in one answer ends removed. A removed alert takes its stays with it.
  delta.WeatherAlerts?.forEach((alert) => {
    context.WeatherAlerts.set(alert.Id, alert);
    flags.alerts = true;
  });
  delta.RemovedWeatherAlertIds?.forEach((id) => {
    if (context.WeatherAlerts.delete(id)) flags.alerts = true;
    context.WeatherAlertDevices.forEach((stay, stayId) => {
      if (stay.WeatherAlertId === id) {
        context.WeatherAlertDevices.delete(stayId);
        flags.alerts = true;
      }
    });
  });
  delta.WeatherAlertDevices?.forEach((stay) => {
    context.WeatherAlertDevices.set(stay.Id, stay);
    flags.alerts = true;
  });
  delta.RemovedWeatherAlertDeviceIds?.forEach((id) => {
    if (context.WeatherAlertDevices.delete(id)) flags.alerts = true;
  });

  context.DbLastUpdate = delta.DbLastUpdate;
  return flags;
}

function shallowEqual<T extends object>(a: T, b: T): boolean {
  const keys = Object.keys(a) as (keyof T)[];
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((key) => a[key] === b[key]);
}

/**
 * Builds the markers: one per Active device that has a drawn state (and, for a phone, an Active user). Objects that
 * did not change are reused from `previous`, and the previous array itself is returned when nothing changed at all, so
 * a map layer can diff by reference and update only the markers that moved.
 */
export function buildCompanyMapItems(context: CompanyMapContext, previous: CompanyMapItem[]): CompanyMapItem[] {
  const previousById = new Map(previous.map((item) => [item.Id, item]));
  const items: CompanyMapItem[] = [];
  context.Devices.forEach((device, deviceId) => {
    if (device.StatusId !== MapDeviceStatus.Active) return;
    const state = context.States.get(deviceId);
    // Hidden states never get this far (the delta applier drops them); a state without a position cannot be drawn.
    if (!state || state.Latitude == null || state.Longitude == null) return;
    const user = device.UserId === undefined || device.UserId === null ? undefined : context.Users.get(device.UserId);
    if (device.UserId !== undefined && device.UserId !== null && !user) return; // a phone whose user is not a member
    const moving = state.ActivityStatusId !== undefined && MOVING_ACTIVITY_STATUSES.includes(state.ActivityStatusId);
    const next: CompanyMapItem = {
      Id: deviceId,
      UserId: user?.Id,
      Kind: user ? 'user' : 'device',
      Label: user ? user.DisplayName : device.Name?.trim() || device.SerialNumber,
      Latitude: state.Latitude,
      Longitude: state.Longitude,
      Heading: moving && state.Dir !== undefined && state.Dir !== null ? state.Dir : undefined,
      Speed: state.Speed,
      ActivityStatusId: state.ActivityStatusId,
      AssetTypeId: device.AssetTypeId,
      TypeId: device.TypeId,
      IconKey: user?.IconKeyOnMap,
      WarningFlags: state.WarningFlags || undefined, // absent or 0: none
      LatestUpdate: state.LatestUpdate,
    };
    const old = previousById.get(deviceId);
    items.push(old && shallowEqual(old, next) ? old : next);
  });
  items.sort((a, b) => a.Id - b.Id);
  const unchanged = items.length === previous.length && items.every((item, i) => item === previous[i]);
  return unchanged ? previous : items;
}

/** The members for lists and search, with the same identity rules as the items. */
export function buildCompanyMapUsers(
  context: CompanyMapContext,
  items: CompanyMapItem[],
  previous: CompanyMapUserItem[],
): CompanyMapUserItem[] {
  const deviceByUser = new Map<number, number>();
  items.forEach((item) => {
    if (item.UserId !== undefined) deviceByUser.set(item.UserId, item.Id);
  });
  const previousById = new Map(previous.map((entry) => [entry.User.Id, entry]));
  const users: CompanyMapUserItem[] = [];
  context.Users.forEach((user, userId) => {
    const next: CompanyMapUserItem = { User: user, DeviceId: deviceByUser.get(userId) };
    const old = previousById.get(userId);
    users.push(old && old.User === next.User && old.DeviceId === next.DeviceId ? old : next);
  });
  users.sort((a, b) => a.User.DisplayName.localeCompare(b.User.DisplayName) || a.User.Id - b.User.Id);
  const unchanged = users.length === previous.length && users.every((entry, i) => entry === previous[i]);
  return unchanged ? previous : users;
}
