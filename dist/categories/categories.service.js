"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const category_schema_1 = require("./schemas/category.schema");
const product_schema_1 = require("../inventory/schemas/product.schema");
const escape_regex_1 = require("../common/escape-regex");
let CategoriesService = class CategoriesService {
    categoryModel;
    productModel;
    constructor(categoryModel, productModel) {
        this.categoryModel = categoryModel;
        this.productModel = productModel;
    }
    async create(dto) {
        try {
            return await this.categoryModel.create(dto);
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    findAll() {
        return this.categoryModel
            .aggregate([
            { $sort: { name: 1 } },
            {
                $lookup: {
                    from: this.productModel.collection.name,
                    localField: '_id',
                    foreignField: 'category',
                    as: 'products',
                },
            },
            { $addFields: { productCount: { $size: '$products' } } },
            { $project: { products: 0 } },
        ])
            .exec();
    }
    async findOne(id) {
        const category = await this.categoryModel.findById(id).exec();
        if (!category)
            throw new common_1.NotFoundException(`Category ${id} not found`);
        return category;
    }
    async update(id, dto) {
        try {
            const category = await this.categoryModel
                .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
                .exec();
            if (!category)
                throw new common_1.NotFoundException(`Category ${id} not found`);
            return category;
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    async findOrCreateByName(name) {
        const trimmed = name.trim();
        const existing = await this.categoryModel
            .findOne({ name: new RegExp(`^${(0, escape_regex_1.escapeRegex)(trimmed)}$`, 'i') })
            .exec();
        return existing ?? this.categoryModel.create({ name: trimmed });
    }
    async remove(id) {
        const inUse = await this.productModel.countDocuments({ category: id });
        if (inUse > 0) {
            throw new common_1.BadRequestException(`${inUse} product(s) are in this category; move them first`);
        }
        const res = await this.categoryModel.findByIdAndDelete(id).exec();
        if (!res)
            throw new common_1.NotFoundException(`Category ${id} not found`);
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], CategoriesService);
function mapDuplicate(err) {
    if (err?.code === 11000) {
        return new common_1.ConflictException('A category with this name already exists');
    }
    return err;
}
//# sourceMappingURL=categories.service.js.map