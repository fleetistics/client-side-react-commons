/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompanyJoinCodeDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyJoinCodeDto';
import type { InvitationResultDto } from '@/client-side.Commons/dataLayer/open-api/models/InvitationResultDto';
import type { InviteUserDto } from '@/client-side.Commons/dataLayer/open-api/models/InviteUserDto';
import type { JoinInvitationRowDto } from '@/client-side.Commons/dataLayer/open-api/models/JoinInvitationRowDto';
import type { JoinRequestRowDto } from '@/client-side.Commons/dataLayer/open-api/models/JoinRequestRowDto';
import type { RegenerateCompanyJoinCodeDto } from '@/client-side.Commons/dataLayer/open-api/models/RegenerateCompanyJoinCodeDto';
import type { SetCompanyJoinCodeEnabledDto } from '@/client-side.Commons/dataLayer/open-api/models/SetCompanyJoinCodeEnabledDto';
import type { CancelablePromise } from '@/client-side.Commons/dataLayer/open-api/core/CancelablePromise';
import { OpenAPI } from '@/client-side.Commons/dataLayer/open-api/core/OpenAPI';
import { request as __request } from '@/client-side.Commons/dataLayer/open-api/core/request';
export class CompanyJoinService {
    /**
     * @returns JoinInvitationRowDto OK
     * @throws ApiError
     */
    public static getApiCompanyJoinInvitations(): CancelablePromise<Array<JoinInvitationRowDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company/join/invitations',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns InvitationResultDto Created
     * @throws ApiError
     */
    public static postApiCompanyJoinInvitations(
        requestBody: InviteUserDto,
    ): CancelablePromise<InvitationResultDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/company/join/invitations',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @param invitationId
     * @returns InvitationResultDto OK
     * @throws ApiError
     */
    public static postApiCompanyJoinInvitationsResend(
        invitationId: number,
    ): CancelablePromise<InvitationResultDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/company/join/invitations/{invitationId}/resend',
            path: {
                'invitationId': invitationId,
            },
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @param invitationId
     * @returns InvitationResultDto OK
     * @throws ApiError
     */
    public static postApiCompanyJoinInvitationsRenew(
        invitationId: number,
    ): CancelablePromise<InvitationResultDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/company/join/invitations/{invitationId}/renew',
            path: {
                'invitationId': invitationId,
            },
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @param invitationId
     * @returns void
     * @throws ApiError
     */
    public static deleteApiCompanyJoinInvitations(
        invitationId: number,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/company/join/invitations/{invitationId}',
            path: {
                'invitationId': invitationId,
            },
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @returns CompanyJoinCodeDto OK
     * @throws ApiError
     */
    public static getApiCompanyJoinCompanyCode(): CancelablePromise<CompanyJoinCodeDto> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company/join/company-code',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns CompanyJoinCodeDto OK
     * @throws ApiError
     */
    public static postApiCompanyJoinCompanyCodeRegenerate(
        requestBody: RegenerateCompanyJoinCodeDto,
    ): CancelablePromise<CompanyJoinCodeDto> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/company/join/company-code/regenerate',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                400: `Bad Request`,
                403: `Forbidden`,
            },
        });
    }
    /**
     * @param requestBody
     * @returns CompanyJoinCodeDto OK
     * @throws ApiError
     */
    public static putApiCompanyJoinCompanyCodeEnabled(
        requestBody: SetCompanyJoinCodeEnabledDto,
    ): CancelablePromise<CompanyJoinCodeDto> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/company/join/company-code/enabled',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @returns JoinRequestRowDto OK
     * @throws ApiError
     */
    public static getApiCompanyJoinRequests(): CancelablePromise<Array<JoinRequestRowDto>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/company/join/requests',
            errors: {
                403: `Forbidden`,
            },
        });
    }
    /**
     * @param requestId
     * @returns void
     * @throws ApiError
     */
    public static postApiCompanyJoinRequestsApprove(
        requestId: number,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/company/join/requests/{requestId}/approve',
            path: {
                'requestId': requestId,
            },
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
                409: `Conflict`,
            },
        });
    }
    /**
     * @param requestId
     * @returns void
     * @throws ApiError
     */
    public static postApiCompanyJoinRequestsDeny(
        requestId: number,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/company/join/requests/{requestId}/deny',
            path: {
                'requestId': requestId,
            },
            errors: {
                403: `Forbidden`,
                404: `Not Found`,
                409: `Conflict`,
            },
        });
    }
}
