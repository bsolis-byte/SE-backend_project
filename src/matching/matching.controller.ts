import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CurrentUser, RequestUser } from '../common/current-user.decorator';

@Controller('matching')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('tenant')
export class MatchingController {
  @Get('recommendations')
  recommendations(@CurrentUser() _user: RequestUser) { return []; }
}
