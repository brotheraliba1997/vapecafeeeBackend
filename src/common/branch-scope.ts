import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { isValidObjectId, Types } from 'mongoose';
import type { AuthUser } from '../auth/auth.types';

/**
 * Decides which branch a request works on.
 * - Branch-bound users always get their own branch; asking for another is forbidden.
 * - Users without a branch (e.g. Admin) get the requested one, or undefined = all branches.
 */
export function resolveBranch(
  user: AuthUser,
  requested?: string,
): string | undefined {
  if (requested && !isValidObjectId(requested)) {
    throw new BadRequestException('"branch" must be a branch id');
  }
  if (user.branch) {
    if (requested && requested !== user.branch.id) {
      throw new ForbiddenException('You can only access your own branch');
    }
    return user.branch.id;
  }
  return requested;
}

/** Like resolveBranch, but a branch must be known (for writes like a sale). */
export function requireBranch(user: AuthUser, requested?: string): string {
  const branch = resolveBranch(user, requested);
  if (!branch) {
    throw new BadRequestException('"branch" is required');
  }
  return branch;
}

/** Throws 404 when a branch-bound user looks at another branch's record. */
export function assertBranchAccess(
  user: AuthUser,
  recordBranch: Types.ObjectId | string | undefined | null,
  notFound: () => Error,
) {
  if (user.branch && String(recordBranch) !== user.branch.id) {
    throw notFound();
  }
}
