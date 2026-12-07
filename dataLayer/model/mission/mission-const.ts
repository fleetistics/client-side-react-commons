export enum MissionMediaGroupKey {
    SuspectPhoto = 1
}

/** Mirrors db_model.Missions.MissionPrimaryTargetUserStatus on the server. Keep in sync with the C# constants. */
export const MissionPrimaryTargetUserStatus = {
    Active: 1,
    /** The target was removed: the server sends the row with no TargetUserId. */
    Cancelled: 2,
} as const
