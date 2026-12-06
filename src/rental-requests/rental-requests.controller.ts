import { BadRequestException, Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CurrentUser, RequestUser } from '../common/current-user.decorator';
import { RentalRequestsService } from './rental-requests.service';

class RequestDto { message?: string; }
class DecisionDto { status!: 'accepted'|'rejected'; }
@Controller('rental-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RentalRequestsController {
  constructor(private readonly service: RentalRequestsService) {}
  @Post(':propertyId') @Roles('tenant')
  create(@CurrentUser() user: RequestUser, @Param('propertyId', ParseIntPipe) id: number, @Body() dto: RequestDto) {
    if (dto.message !== undefined && (typeof dto.message !== 'string' || dto.message.length > 1000)) {
      throw new BadRequestException('Message must be a string of at most 1000 characters');
    }
    return this.service.create(user.userId, id, dto.message);
  }
  @Get('mine') @Roles('tenant')
  mine(@CurrentUser() user: RequestUser) { return this.service.mine(user.userId); }
  @Get('incoming') @Roles('owner','admin')
  incoming(@CurrentUser() user: RequestUser) { return this.service.incoming(user.userId, user.role); }
  @Patch(':id/decision') @Roles('owner','admin')
  decide(@CurrentUser() user: RequestUser, @Param('id', ParseIntPipe) id: number, @Body() dto: DecisionDto) {
    if (dto.status !== 'accepted' && dto.status !== 'rejected') {
      throw new BadRequestException('Status must be accepted or rejected');
    }
    return this.service.decide(user.userId, user.role, id, dto.status);
  }
}
