/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AgentActionDto } from './AgentActionDto';
import type { AgentKpiDto } from './AgentKpiDto';
import type { AgentSavingsDto } from './AgentSavingsDto';
export type AgentAnswerDto = {
    Summary: string;
    Kpis: Array<AgentKpiDto>;
    Findings: Array<string>;
    Actions: Array<AgentActionDto>;
    Savings?: AgentSavingsDto;
};

