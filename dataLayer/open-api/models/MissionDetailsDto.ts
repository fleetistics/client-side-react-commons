/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MissionMediaDto } from './MissionMediaDto';
export type MissionDetailsDto = {
    Notes?: string;
    IncidentName?: string;
    SubjectName?: string;
    Age?: string;
    Sex?: string;
    Race?: string;
    Description?: string;
    LastLocation?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastSeenDate?: number;
    VehicleDescription?: string;
    LicensePlate?: string;
    Weapons?: string;
    UniqueFeatures?: string;
    SpecialInstructions?: string;
    RallyPoint?: string;
    RaidAddress?: string;
    TeamLeadName?: string;
    TeamLeadPhone?: string;
    TeamLeadEmail?: string;
    TeamLeadNotes?: string;
    RequirePhotoId?: boolean;
    Medias?: Array<MissionMediaDto>;
};

