import { Types } from 'mongoose';
import type { AuthUser } from '../auth/auth.types';
export declare function resolveBranch(user: AuthUser, requested?: string): string | undefined;
export declare function requireBranch(user: AuthUser, requested?: string): string;
export declare function assertBranchAccess(user: AuthUser, recordBranch: Types.ObjectId | string | undefined | null, notFound: () => Error): void;
