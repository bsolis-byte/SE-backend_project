import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';


const parseBoolean = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null || value === '') return value;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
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


const normalizePropertyType = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const v = value.trim().toLowerCase();
  if (v === 'condo') return 'condominium';
  if (v === 'townhouse' || v === 'boardinghouse') return 'house';
  if (v === 'studio') return 'room';
  if (['room', 'apartment', 'house', 'condominium', 'other'].includes(v)) return v;
  return 'other';
};


export class CreatePropertyDto {
  @IsString()
  @MinLength(2)
  @MaxLength(180)
  title!: string;


  @IsOptional()
  @IsString()
  description?: string;


  @IsString()
  @MinLength(2)
  @MaxLength(180)
  location!: string;


  @IsOptional()
  @Transform(normalizePropertyType)
  @IsIn(['room', 'apartment', 'house', 'condominium', 'other'])
  property_type?: string;


  @IsOptional()
  @Transform(normalizePropertyType)
  @IsIn(['room', 'apartment', 'house', 'condominium', 'other'])
  type?: string;


  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  monthly_rent?: number;


  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  price?: number;


  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(30)
  bedrooms?: number;


  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(30)
  bathrooms?: number;


  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(120)
  rental_duration_months?: number;


  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(120)
  minTermMonths?: number;


  @IsOptional()
  @Transform(parseBoolean)
  @IsBoolean()
  furnished?: boolean;


  @IsOptional()
  @Transform(parseStringArray)
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];


  @IsOptional()
  @IsString()
  city?: string;


  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  areaSqm?: number;


  @IsOptional()
  @Transform(parseBoolean)
  @IsBoolean()
  petFriendly?: boolean;


  @IsOptional()
  @IsString()
  landlordName?: string;


  @IsOptional()
  @IsString()
  landlordEmail?: string;


  @IsOptional()
  @IsString()
  image?: string;
}


export class UpdatePropertyDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(180) title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() @MinLength(2) @MaxLength(180) location?: string;
  @IsOptional() @Transform(normalizePropertyType) @IsIn(['room', 'apartment', 'house', 'condominium', 'other']) property_type?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.01) monthly_rent?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(30) bedrooms?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(30) bathrooms?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(120) rental_duration_months?: number;
  @IsOptional() @Transform(parseBoolean) @IsBoolean() furnished?: boolean;
  @IsOptional() @Transform(parseStringArray) @IsArray() @IsString({ each: true }) amenities?: string[];
  @IsOptional() @IsIn(['available', 'reserved', 'occupied']) availability_status?: string;
}


export class SearchPropertiesDto {
  @IsOptional() @IsString() location?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) min_rent?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) max_rent?: number;
  @IsOptional() @IsIn(['room', 'apartment', 'house', 'condominium', 'other']) property_type?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) bedrooms?: number;
}