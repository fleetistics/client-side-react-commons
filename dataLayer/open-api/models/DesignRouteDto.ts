/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DesignRoutePageDto } from './DesignRoutePageDto';
export type DesignRouteDto = {
    Id: number;
    RouteKey: string;
    ComponentId?: number;
    ComponentName: string;
    RouteJsonParameters?: string;
    Pages: Array<DesignRoutePageDto>;
    AreaId?: number;
    AreaName?: string;
    MigrationStage?: number;
    StatusId: number;
    ComponentStatusId?: number;
    ComponentRouteCount: number;
    ParentMenuState: number;
    ParentMenu?: string;
};

