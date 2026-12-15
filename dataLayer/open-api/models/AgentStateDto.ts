/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AgentBalanceDto } from './AgentBalanceDto';
import type { AgentQueryDto } from './AgentQueryDto';
import type { AgentRunRowDto } from './AgentRunRowDto';
import type { AgentSkillDto } from './AgentSkillDto';
export type AgentStateDto = {
    Balance: AgentBalanceDto;
    QuestionsThisMonth: number;
    Skills: Array<AgentSkillDto>;
    Queries: Array<AgentQueryDto>;
    SavingsPrompts: Array<string>;
    Recent: Array<AgentRunRowDto>;
    FuelPricePerGallon: number;
    DefaultFuelPricePerGallon: number;
    CanAdminister: boolean;
    NewSkillTemplate: string;
    MaxSkillMdLength: number;
};

