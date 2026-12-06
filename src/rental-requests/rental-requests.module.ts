import { Module } from '@nestjs/common';
import { RentalRequestsController } from './rental-requests.controller';
@Module({ controllers: [RentalRequestsController] })
export class RentalRequestsModule {}
