"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveBranch = resolveBranch;
exports.requireBranch = requireBranch;
exports.assertBranchAccess = assertBranchAccess;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("mongoose");
function resolveBranch(user, requested) {
    if (requested && !(0, mongoose_1.isValidObjectId)(requested)) {
        throw new common_1.BadRequestException('"branch" must be a branch id');
    }
    if (user.branch) {
        if (requested && requested !== user.branch.id) {
            throw new common_1.ForbiddenException('You can only access your own branch');
        }
        return user.branch.id;
    }
    return requested;
}
function requireBranch(user, requested) {
    const branch = resolveBranch(user, requested);
    if (!branch) {
        throw new common_1.BadRequestException('"branch" is required');
    }
    return branch;
}
function assertBranchAccess(user, recordBranch, notFound) {
    if (user.branch && String(recordBranch) !== user.branch.id) {
        throw notFound();
    }
}
//# sourceMappingURL=branch-scope.js.map