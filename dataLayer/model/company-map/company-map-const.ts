// Mirrors the C# constants of api-server's db-model. Keep in sync with the server.

/** db_model.UserManagement.UserStatus */
export const MapUserStatus = {
  JustCreated: 0,
  Active: 1,
  Suspended: 13,
  Archived: 14,
} as const;

/** db_model.Gps.GpsDeviceStatus */
export const MapDeviceStatus = {
  Active: 1,
  MobileLogOutInactive: 12,
  Inactive: 13,
} as const;

/** db_model.Map.GpsDeviceMapStatus: whether the map shows a device. */
export const MapStateStatus = {
  Invisible: 0,
  Visible: 1,
} as const;

/** db_model.Map.GpsDeviceActivityStatus: what a device is doing. */
export const MapActivityStatus = {
  Unknown: 0,
  Driving: 1,
  Idle: 2,
  Stopped: 3,
  Walking: 5,
  Running: 6,
  OnBicycle: 7,
} as const;

/** Activity statuses that mean the device is moving (the heading arrow is shown only for these). */
export const MOVING_ACTIVITY_STATUSES: readonly number[] = [
  MapActivityStatus.Driving,
  MapActivityStatus.Walking,
  MapActivityStatus.Running,
  MapActivityStatus.OnBicycle,
];

/** Mirrors `db_model.Gps.GpsAssetType`: what a device is on. */
export const MapAssetType = {
  Phone: 1,
  Car: 2,
  Pickup: 3,
  Truck: 4,
  Van: 5,
  Bus: 6,
  Motorcycle: 7,
  Trailer: 8,
  Equipment: 9,
  Other: 10,
} as const;
