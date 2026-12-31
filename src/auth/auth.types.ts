/** The user attached to each authenticated request. */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: {
    id: string;
    name: string;
    /** System roles (Admin) implicitly have every permission. */
    isSystem: boolean;
    permissions: string[];
  };
  /** The branch this user is limited to; null means all branches. */
  branch: { id: string; name: string } | null;
}

export interface JwtPayload {
  sub: string;
}
