/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ServiceOrderChoiceDto } from './ServiceOrderChoiceDto';
import type { ServiceScheduleRowDto } from './ServiceScheduleRowDto';
export type ServiceOrderOptionsDto = {
    Service: ServiceScheduleRowDto;
    Others: Array<ServiceScheduleRowDto>;
    Orders: Array<ServiceOrderChoiceDto>;
};

