import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { Product } from '../inventory/schemas/product.schema';
import { escapeRegex } from '../common/escape-regex';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<Category>,
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
  ) {}

  async create(dto: CreateCategoryDto): Promise<CategoryDocument> {
    try {
      return await this.categoryModel.create(dto);
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  /** Each category includes how many products it has. */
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

  async findOne(id: string): Promise<CategoryDocument> {
    const category = await this.categoryModel.findById(id).exec();
    if (!category) throw new NotFoundException(`Category ${id} not found`);
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<CategoryDocument> {
    try {
      const category = await this.categoryModel
        .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
        .exec();
      if (!category) throw new NotFoundException(`Category ${id} not found`);
      return category;
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  /** Case-insensitive lookup by name; creates the category if missing (imports). */
  async findOrCreateByName(name: string): Promise<CategoryDocument> {
    const trimmed = name.trim();
    const existing = await this.categoryModel
      .findOne({ name: new RegExp(`^${escapeRegex(trimmed)}$`, 'i') })
      .exec();
    return existing ?? this.categoryModel.create({ name: trimmed });
  }

  async remove(id: string): Promise<void> {
    const inUse = await this.productModel.countDocuments({ category: id });
    if (inUse > 0) {
      throw new BadRequestException(
        `${inUse} product(s) are in this category; move them first`,
      );
    }
    const res = await this.categoryModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException(`Category ${id} not found`);
  }
}

function mapDuplicate(err: unknown): unknown {
  if ((err as { code?: number })?.code === 11000) {
    return new ConflictException('A category with this name already exists');
  }
  return err;
}
