/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { NotificationChannelDto } from './NotificationChannelDto';
import type { NotificationFiguresDto } from './NotificationFiguresDto';
import type { NotificationMemberDto } from './NotificationMemberDto';
export type NotificationSettingsDto = {
    Version: string;
    EmailAvailable?: boolean;
    Channels: Array<NotificationChannelDto>;
    Members: Array<NotificationMemberDto>;
    Figures: NotificationFiguresDto;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ChangedDate?: number;
    ChangedByName?: string;
};

