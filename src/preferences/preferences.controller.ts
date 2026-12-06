import { BadRequestException, Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CurrentUser, RequestUser } from '../common/current-user.decorator';

interface PreferencesService {
  get(userId: RequestUser['userId']): unknown;
  save(userId: RequestUser['userId'], dto: PreferenceDto): unknown;
}

class PreferenceDto {
  preferred_location?: string;
  maximum_budget?: number;
  preferred_property_type?: string;
  minimum_bedrooms?: number;
  preferred_duration_months?: number;
  furnished_preference?: string;
}

function validatePreferenceDto(value: PreferenceDto): PreferenceDto {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new BadRequestException('Invalid preferences');
  }
  const dto = { ...value };
  if (dto.preferred_location !== undefined && typeof dto.preferred_location !== 'string') {
    throw new BadRequestException('preferred_location must be a string');
  }
  if (dto.preferred_property_type !== undefined && !['room', 'apartment', 'house', 'condominium', 'other'].includes(dto.preferred_property_type)) {
    throw new BadRequestException('preferred_property_type is invalid');
  }
  if (dto.furnished_preference !== undefined && !['any', 'furnished', 'unfurnished'].includes(dto.furnished_preference)) {
    throw new BadRequestException('furnished_preference is invalid');
  }

  for (const field of ['maximum_budget', 'minimum_bedrooms', 'preferred_duration_months'] as const) {
    const input = dto[field];
    if (input !== undefined) {
      const number = Number(input);
      if (!Number.isFinite(number)) throw new BadRequestException(`${field} must be a number`);
      dto[field] = number;
    }
  }
  if (dto.maximum_budget !== undefined && dto.maximum_budget < 0) {
    throw new BadRequestException('maximum_budget must be at least 0');
  }
  if (dto.minimum_bedrooms !== undefined && (!Number.isInteger(dto.minimum_bedrooms) || dto.minimum_bedrooms < 0 || dto.minimum_bedrooms > 30)) {
    throw new BadRequestException('minimum_bedrooms must be an integer between 0 and 30');
  }
  if (dto.preferred_duration_months !== undefined && (!Number.isInteger(dto.preferred_duration_months) || dto.preferred_duration_months < 1 || dto.preferred_duration_months > 120)) {
    throw new BadRequestException('preferred_duration_months must be an integer between 1 and 120');
  }
  return dto;
}
@Controller('preferences')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('tenant')
export class PreferencesController {
  constructor(private readonly service: PreferencesService) {}
  @Get('me') get(@CurrentUser() user: RequestUser) { return this.service.get(user.userId); }
  @Put('me') save(@CurrentUser() user: RequestUser, @Body() dto: PreferenceDto) { return this.service.save(user.userId, validatePreferenceDto(dto)); }
}
