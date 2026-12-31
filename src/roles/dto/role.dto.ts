import { PartialType } from '@nestjs/mapped-types';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ALL_PERMISSIONS } from '../../auth/permissions';

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  @ArrayUnique()
  @IsIn(ALL_PERMISSIONS, {
    each: true,
    message: 'Unknown permission: $value. See GET /roles/permissions',
  })
  permissions: string[];
}

export class UpdateRoleDto extends PartialType(CreateRoleDto) {}
