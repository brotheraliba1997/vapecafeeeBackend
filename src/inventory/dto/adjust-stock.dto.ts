import {
  IsInt,
  IsMongoId,
  IsOptional,
  IsString,
  NotEquals,
} from 'class-validator';

export class AdjustStockDto {
  /** Positive adds stock, negative removes it (e.g. damaged or lost items). */
  @IsInt()
  @NotEquals(0)
  change: number;

  /** Branch to adjust (branch-bound users: their own branch). */
  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
