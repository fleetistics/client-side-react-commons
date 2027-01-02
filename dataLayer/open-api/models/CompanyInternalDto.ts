/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompanyNoteDto } from './CompanyNoteDto';
import type { CompanyPersonChoiceDto } from './CompanyPersonChoiceDto';
import type { CompanyTagDto } from './CompanyTagDto';
export type CompanyInternalDto = {
    Tags?: Array<CompanyTagDto>;
    TagSuggestions?: Array<string>;
    Issues?: Array<string>;
    Notes?: Array<CompanyNoteDto>;
    NoteCount?: number;
    CanNotify?: boolean;
    NotifyChoices?: Array<CompanyPersonChoiceDto>;
};

