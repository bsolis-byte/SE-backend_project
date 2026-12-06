import { BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { PositionsService } from './positions.service';

class CreatePositionDto {
  position_code!: string;
  position_name!: string;
}
class UpdatePositionDto {
  position_code?: string;
  position_name?: string;
}

function validateField(value: unknown, name: string, maxLength: number, optional = false): void {
  if (optional && value === undefined) return;
  if (typeof value !== 'string' || value.length < 1 || value.length > maxLength) {
    throw new BadRequestException(`${name} must be a string between 1 and ${maxLength} characters`);
  }
}

@Controller('positions')
export class PositionsController {
  constructor(private readonly positions: PositionsService) {}
  @Get() findAll() { return this.positions.findAll(); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.positions.findOne(id); }
  @Post() create(@Body() dto: CreatePositionDto) {
    validateField(dto?.position_code, 'position_code', 40);
    validateField(dto?.position_name, 'position_name', 120);
    return this.positions.create(dto.position_code, dto.position_name);
  }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePositionDto) {
    validateField(dto?.position_code, 'position_code', 40, true);
    validateField(dto?.position_name, 'position_name', 120, true);
    return this.positions.update(id, dto.position_code, dto.position_name);
  }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.positions.remove(id); }
}
