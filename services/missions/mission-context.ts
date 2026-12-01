import type { UserDto } from "@/client-side.Commons/dataLayer/open-api/models/UserDto";
import type { UserEmergencyAlertDto } from "@/client-side.Commons/dataLayer/open-api/models/UserEmergencyAlertDto";
import type { MissionPrimaryTargetUserDto } from "@/client-side.Commons/dataLayer/open-api/models/MissionPrimaryTargetUserDto";
import type { UserLocationPrivacyDto } from "@/client-side.Commons/dataLayer/open-api/models/UserLocationPrivacyDto";
import type { UserMessageWithReadStatusDto } from "@/client-side.Commons/dataLayer/open-api/models/UserMessageWithReadStatusDto";
import type { GpsDeviceMapStateDto } from "@/client-side.Commons/dataLayer/open-api/models/GpsDeviceMapStateDto";

export type MissionMapItem = {
    UserId: number;
    Latitude: number;
    Longitude: number;
    LatestOnMapUpdate: number;
    IconKey?: number;
    HasAlert?: boolean;
    HasFocus?: boolean;
    Label: string;
    Color?: string;
}
export type MissionMemberItem = {
    User: UserDto,
    Alert?: UserEmergencyAlertDto,
    PrimaryTarget?: MissionPrimaryTargetUserDto,
    LocationPrivacy?: UserLocationPrivacyDto
}

/** Internal, mutable state of the mission context. Not exposed to components. */
export type MissionContext = {
    DbLastUpdate: number;
    PrimaryTarget?: MissionPrimaryTargetUserDto;
    Users: Map<number, UserDto>;
    /** userId -> gpsDeviceId, for current members only (-1 = member without a device yet). */
    UserGpsDeviceIds: Map<number, number>;
    /** gpsDeviceId -> userId, inverse of UserGpsDeviceIds. */
    GpsDeviceUserIds: Map<number, number>;
    Privacies: Map<number, UserLocationPrivacyDto>;
    Alerts: Map<number, UserEmergencyAlertDto>;
    GpsStates: Map<number, GpsDeviceMapStateDto>;
    Messages: UserMessageWithReadStatusDto[];
};

export type MissionContextChangeFlags = {
    members: boolean;
    mapItems: boolean;
    messages: boolean;
    primaryTarget: boolean;
};
