
import {
    Controller,
    Post,
    Get,
    Patch,
    Body,
    Param,
    Query,
    Req,
    UseGuards,
    ParseIntPipe,
    UnauthorizedException
} from '@nestjs/common';

import { Request } from 'express';

import { LocationsService } from './locations.service';

import { LocationDto } from './dto/location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { NearbyLocationDto } from './dto/nearby-location.dto';

import { JwtAuthGuard } from '../common/jwt-auth.guard';

interface AuthenticatedRequest extends Request {
    user: {
        sub?: number | string;
        id?: number | string;
    };
}

@Controller('locations')
@UseGuards(JwtAuthGuard)
export class LocationsController {

    constructor(
        private readonly locationsService: LocationsService
    ) {}

    private getUserId(req: AuthenticatedRequest): number {

        const id = req.user?.sub ?? req.user?.id;

        const userId = Number(id);

        if (!Number.isInteger(userId) || userId <= 0) {
            throw new UnauthorizedException(
                'Invalid authenticated user'
            );
        }

        return userId;
    }

    @Post('me')
    saveUserLocation(
        @Req() req: AuthenticatedRequest,
        @Body() data: LocationDto
    ) {

        const userId = this.getUserId(req);

        return this.locationsService.saveUserLocation(
            userId,
            data
        );
    }

    @Get('me')
    getUserLocation(
        @Req() req: AuthenticatedRequest
    ) {

        const userId = this.getUserId(req);

        return this.locationsService.getUserLocation(
            userId
        );
    }

    @Patch('me')
    updateUserLocation(
        @Req() req: AuthenticatedRequest,
        @Body() data: UpdateLocationDto
    ) {

        const userId = this.getUserId(req);

        return this.locationsService.updateUserLocation(
            userId,
            data
        );
    }

    @Patch('properties/:propertyId')
    updatePropertyLocation(
        @Req() req: AuthenticatedRequest,

        @Param('propertyId', ParseIntPipe)
        propertyId: number,

        @Body() data: LocationDto
    ) {

        const ownerId = this.getUserId(req);

        return this.locationsService.updatePropertyLocation(
            propertyId,
            ownerId,
            data
        );
    }

    @Get('nearby')
    findNearbyProperties(
        @Query() data: NearbyLocationDto
    ) {

        return this.locationsService.findNearbyProperties(
            data
        );
    }

}
