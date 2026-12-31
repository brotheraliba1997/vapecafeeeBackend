import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { RequirePermissions } from '../auth/decorators';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Post()
  @RequirePermissions('category.manage')
  create(@Body() dto: CreateCategoryDto) {
    return this.categories.create(dto);
  }

  @Get()
  @RequirePermissions('category.read')
  findAll() {
    return this.categories.findAll();
  }

  @Get(':id')
  @RequirePermissions('category.read')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.categories.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('category.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categories.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('category.manage')
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.categories.remove(id);
  }
}
