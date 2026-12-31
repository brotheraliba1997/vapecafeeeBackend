import type { AuthUser } from './auth.types';
import type { Permission } from './permissions';
export declare function hasPermission(user: AuthUser, permission: Permission): boolean;
