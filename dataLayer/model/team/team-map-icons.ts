// Map icons a member can pick for themselves (TeamMemberUser.IconKey). 0 / unset = Default.
// Values are stored on the server, so never renumber - only append.
export enum UserOnMapIcon {
  Default = 0,
  Atv = 1,
  Bearcat = 2,
  Bike = 3,
  Boat = 4,
  Cruiser = 5,
  Foot = 6,
  Helicopter = 7,
  K9 = 8,
  Motorcycle = 9,
  Segway = 10,
  Swat = 11,
  Undercover = 12,
}

export const USER_ON_MAP_ICON_LABELS: Record<UserOnMapIcon, string> = {
  [UserOnMapIcon.Default]: 'Default',
  [UserOnMapIcon.Atv]: 'ATV',
  [UserOnMapIcon.Bearcat]: 'Bearcat',
  [UserOnMapIcon.Bike]: 'Bike',
  [UserOnMapIcon.Boat]: 'Boat',
  [UserOnMapIcon.Cruiser]: 'Cruiser',
  [UserOnMapIcon.Foot]: 'Foot',
  [UserOnMapIcon.Helicopter]: 'Helicopter',
  [UserOnMapIcon.K9]: 'K-9',
  [UserOnMapIcon.Motorcycle]: 'Motorcycle',
  [UserOnMapIcon.Segway]: 'Segway',
  [UserOnMapIcon.Swat]: 'SWAT',
  [UserOnMapIcon.Undercover]: 'Undercover',
};
