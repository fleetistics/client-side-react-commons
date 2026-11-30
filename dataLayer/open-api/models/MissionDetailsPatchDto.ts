/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { InboundUploadedMediaDto } from './InboundUploadedMediaDto';
export type MissionDetailsPatchDto = {
    IncidentName?: string | null;
    Notes?: string | null;
    SubjectName?: string | null;
    Age?: string | null;
    Sex?: string | null;
    Race?: string | null;
    Description?: string | null;
    LastLocation?: string | null;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastSeenDate?: number | null;
    VehicleDescription?: string | null;
    LicensePlate?: string | null;
    Weapons?: string | null;
    UniqueFeatures?: string | null;
    SpecialInstructions?: string | null;
    RallyPoint?: string | null;
    RaidAddress?: string | null;
    TeamLeadName?: string | null;
    TeamLeadPhone?: string | null;
    TeamLeadEmail?: string | null;
    TeamLeadNotes?: string | null;
    RequirePhotoId?: boolean;
    InsertMedias?: Array<InboundUploadedMediaDto>;
    RemoveMediaIds?: Array<number>;
};

