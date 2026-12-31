"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdatePurchaseDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_purchase_dto_1 = require("./create-purchase.dto");
class UpdatePurchaseDto extends (0, mapped_types_1.PartialType)((0, mapped_types_1.OmitType)(create_purchase_dto_1.CreatePurchaseDto, ['items', 'discount', 'branch'])) {
}
exports.UpdatePurchaseDto = UpdatePurchaseDto;
//# sourceMappingURL=update-purchase.dto.js.map