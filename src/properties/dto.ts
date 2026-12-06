import { Transform, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

const parseBoolean = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null || value === '') return value;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return Boolean(value);
};

const parseStringArray = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null || value === '') return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    return value.split(',').map((item) => item.trim()).filter(Boolean);
  }
  return value;
};

export class CreatePropertyDto {
  @IsString() @MinLength(3) @MaxLength(180) title!: string;
  @IsString() @MinLength(10) description!: string;
  @IsString() @MinLength(2) @MaxLength(180) location!: string;
  @IsIn(['room','apartment','house','condominium','other']) property_type!: string;
  @Type(() => Number)
  @IsNumber() @Min(0.01) monthly_rent!: number;
  @Type(() => Number)
  @IsInt() @Min(0) @Max(30) bedrooms!: number;
  @Type(() => Number)
  @IsInt() @Min(0) @Max(30) bathrooms!: number;
  @Type(() => Number)
  @IsInt() @Min(1) @Max(120) rental_duration_months!: number;
  @IsOptional() @Transform(parseBoolean) @IsBoolean() furnished?: boolean;
  @IsOptional() @Transform(parseStringArray) @IsArray() @IsString({ each: true }) amenities?: string[];
}
export class UpdatePropertyDto {
  @IsOptional() @IsString() @MinLength(3) @MaxLength(180) title?: string;
  @IsOptional() @IsString() @MinLength(10) description?: string;
  @IsOptional() @IsString() @MinLength(2) @MaxLength(180) location?: string;
  @IsOptional() @IsIn(['room','apartment','house','condominium','other']) property_type?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.01) monthly_rent?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(30) bedrooms?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(30) bathrooms?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(120) rental_duration_months?: number;
  @IsOptional() @Transform(parseBoolean) @IsBoolean() furnished?: boolean;
  @IsOptional() @Transform(parseStringArray) @IsArray() @IsString({ each: true }) amenities?: string[];
  @IsOptional() @IsIn(['available','reserved','occupied']) availability_status?: string;
}
export class SearchPropertiesDto {
  @IsOptional() @IsString() location?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) min_rent?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) max_rent?: number;
  @IsOptional() @IsIn(['room','apartment','house','condominium','other']) property_type?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) bedrooms?: number;
}
