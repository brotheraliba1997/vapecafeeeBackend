"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasPermission = hasPermission;
function hasPermission(user, permission) {
    return user.role.isSystem || user.role.permissions.includes(permission);
}
//# sourceMappingURL=has-permission.js.map