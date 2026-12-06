// Request body of CompanyAdminController's POST company-admin/user-groups. The generated
// UserGroupCreateDto marks every property optional; the server needs a Name and a GroupColor.

/** POST company-admin/user-groups: a new group, optionally with its first members (who must be members of the company). */
export type UserGroupCreate = {
  Name: string;
  Description?: string | null;
  GroupColor: number;
  AddUserIds?: number[];
};
