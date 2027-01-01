/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AgentAnswerDto } from './AgentAnswerDto';
import type { AgentBalanceDto } from './AgentBalanceDto';
import type { AgentSkillRefDto } from './AgentSkillRefDto';
import type { AgentSourceDto } from './AgentSourceDto';
export type AgentResultDto = {
    RunId?: number;
    Mode: string;
    Label: string;
    Question?: string;
    Credits: number;
    Answer?: AgentAnswerDto;
    Skills: Array<AgentSkillRefDto>;
    Sources: Array<AgentSourceDto>;
    Followups: Array<string>;
    Balance?: AgentBalanceDto;
    CreationDate: number;
};

