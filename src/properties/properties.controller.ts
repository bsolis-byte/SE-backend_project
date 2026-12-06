import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CurrentUser, RequestUser } from '../common/current-user.decorator';
import { CreatePropertyDto, SearchPropertiesDto, UpdatePropertyDto } from './dto';
import { PropertiesService } from './properties.service';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly properties: PropertiesService) {}
  @Get()
  search(@Query() filters: SearchPropertiesDto) { return this.properties.search(filters); }
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.properties.findOne(id); }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner','admin')
  create(@CurrentUser() user: RequestUser, @Body() dto: CreatePropertyDto) {
    return this.properties.create(user.userId, dto);
  }
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner','admin')
  update(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: RequestUser, @Body() dto: UpdatePropertyDto) {
    return this.properties.update(id, user.userId, user.role, dto);
  }
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner','admin')
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: RequestUser) {
    return this.properties.remove(id, user.userId, user.role);
  }
}
