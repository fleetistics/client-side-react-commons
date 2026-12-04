/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { GpsDeviceMapStateDto } from './GpsDeviceMapStateDto';
import type { MissionMemberDto } from './MissionMemberDto';
import type { MissionPrimaryTargetUserDto } from './MissionPrimaryTargetUserDto';
import type { UserDto } from './UserDto';
import type { UserEmergencyAlertDto } from './UserEmergencyAlertDto';
import type { UserLocationPrivacyDto } from './UserLocationPrivacyDto';
import type { UserMessageWithReadStatusDto } from './UserMessageWithReadStatusDto';
export type MissionContextDelta = {
    DbLastUpdate?: number;
    DoReloadAll?: boolean;
    MemberUsers?: Array<MissionMemberDto>;
    MissionPrimaryTargetUser?: MissionPrimaryTargetUserDto;
    Users?: Array<UserDto>;
    UserLocationPrivacies?: Array<UserLocationPrivacyDto>;
    UserEmergencyAlerts?: Array<UserEmergencyAlertDto>;
    UserMessages?: Array<UserMessageWithReadStatusDto>;
    GpsDeviceMapStates?: Array<GpsDeviceMapStateDto>;
};

