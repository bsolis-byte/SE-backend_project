
import {
  Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards, ForbiddenException,
} from '@nestjs/common';

import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { CurrentUser, RequestUser } from '../common/current-user.decorator';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  // GET LOGGED-IN USER
  @Get('me')
  me(@CurrentUser() user: RequestUser) {
    return this.users.findPublicById(user.userId);
  }

  // GET ALL USERS - ADMIN ONLY
  @Get()
  @Roles('admin')
  findAll() {
    return this.users.findAll();
  }

  // GET USER BY ID - ADMIN OR ACCOUNT OWNER
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: RequestUser,
  ) {
    if (user.role !== 'admin' && user.userId !== id) {
      throw new ForbiddenException(
        'You can only access your own account',
      );
    }

    return this.users.findPublicById(id);
  }

  // CREATE USER - ADMIN ONLY
  @Post()
  @Roles('admin')
  create(
    @Body()
    body: {
      name: string;
      email: string;
      password: string;
      role?: 'tenant' | 'owner' | 'admin';
    },
  ) {
    return this.users.createUser(
      body.name,
      body.email,
      body.password,
      body.role || 'tenant',
    );
  }

  // UPDATE USER - ADMIN OR ACCOUNT OWNER
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: any,
    @CurrentUser() user: RequestUser,
  ) {
    if (user.role !== 'admin' && user.userId !== id) {
      throw new ForbiddenException(
        'You can only update your own account',
      );
    }

    // Non-admin users cannot change their assigned role.
    if (user.role !== 'admin' && body.role !== undefined) {
      throw new ForbiddenException(
        'You cannot change your own role',
      );
    }

    return this.users.updateUser(id, body);
  }

  // DELETE USER - ADMIN ONLY
  @Delete(':id')
  @Roles('admin')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.users.deleteUser(id);
  }
}
