import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsEmail,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsMongoId()
  role: string;

  /** Branch id to limit this user to; null or omitted = all branches. */
  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsMongoId()
  branch?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

/** Leave password out to keep the current one. */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
