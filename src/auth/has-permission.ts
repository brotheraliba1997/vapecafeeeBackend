import type { AuthUser } from './auth.types';
import type { Permission } from './permissions';

/** For routes where the answer changes what the user sees, not whether they get in. */
export function hasPermission(user: AuthUser, permission: Permission): boolean {
  return user.role.isSystem || user.role.permissions.includes(permission);
}
