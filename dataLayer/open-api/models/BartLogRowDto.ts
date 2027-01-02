/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type BartLogRowDto = {
    Id: number;
    ConversationId: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate: number;
    IsAction: boolean;
    UserId: number;
    UserName?: string;
    UserEmail?: string;
    CompanyId: number;
    CompanyName?: string;
    Query: string;
    Response: string;
    Source: string;
    Rating?: string;
    ScreenPath?: string;
    TargetLabel?: string;
    TopicId?: string;
    Model?: string;
    InputTokens?: number;
    OutputTokens?: number;
    CorrectionText?: string;
    CorrectionBy?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CorrectionDate?: number;
    CorrectionTrain?: boolean;
    CorrectionCompanyId?: number;
    SupportCaseNumber?: number;
};

