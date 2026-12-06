import type { UserSessionInfoDto } from "@/client-side.Commons/dataLayer/open-api";
import { CompanyConsts } from "@/client-side.Commons/dataLayer/model/company/company-consts";

export class UserSessionContext {
    public static AssignUserId( userId: number) {
        this.mUserId = userId;
    }
    public static AssignUserSessionInfo(userSessionInfo: UserSessionInfoDto) {
        this.mUserSessionInfo = userSessionInfo;
    }
    public static get CompanyId(): number|undefined {
        return this.mUserSessionInfo?.CompanyId;
    }
    /** True when the user belongs to a real (non-public) company: CompanyId > PublicCompanyId. */
    public static get HasCompany(): boolean {
        return (this.CompanyId ?? 0) > CompanyConsts.PublicCompanyId;
    }
    public static get UserId(): number {
        return this.mUserSessionInfo?.UserId??this.mUserId;
    }
    public static get UserSessionInfo(): UserSessionInfoDto | undefined {
        return this.mUserSessionInfo;
    }

    private static mUserId: number;
    private static mUserSessionInfo?:UserSessionInfoDto

}