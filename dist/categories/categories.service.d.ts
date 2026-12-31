import { Model } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { Product } from '../inventory/schemas/product.schema';
export declare class CategoriesService {
    private readonly categoryModel;
    private readonly productModel;
    constructor(categoryModel: Model<Category>, productModel: Model<Product>);
    create(dto: CreateCategoryDto): Promise<CategoryDocument>;
    findAll(): Promise<any[]>;
    findOne(id: string): Promise<CategoryDocument>;
    update(id: string, dto: UpdateCategoryDto): Promise<CategoryDocument>;
    findOrCreateByName(name: string): Promise<CategoryDocument>;
    remove(id: string): Promise<void>;
}
