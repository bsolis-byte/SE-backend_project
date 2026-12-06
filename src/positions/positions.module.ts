import { Module } from '@nestjs/common';
import { PositionsController } from './positions.controller';

@Module({
  controllers: [PositionsController],
  providers: [],
})
export class PositionsModule {}
