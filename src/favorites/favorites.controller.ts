import { Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CurrentUser, RequestUser } from '../common/current-user.decorator';
import { FavoritesService } from './favorites.service';
@Controller('favorites')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('tenant')
export class FavoritesController {
  constructor(private readonly service: FavoritesService) {}
  @Get() list(@CurrentUser() user: RequestUser) { return this.service.list(user.userId); }
  @Post(':propertyId') add(@CurrentUser() user: RequestUser, @Param('propertyId', ParseIntPipe) id: number) { return this.service.add(user.userId, id); }
  @Delete(':propertyId') remove(@CurrentUser() user: RequestUser, @Param('propertyId', ParseIntPipe) id: number) { return this.service.remove(user.userId, id); }
}
