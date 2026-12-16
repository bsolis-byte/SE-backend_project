import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';


import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PropertiesModule } from './properties/properties.module';
import { RentalRequestsModule } from './rental-requests/rental-requests.module';
import { FavoritesModule } from './favorites/favorites.module';
import { MatchingModule } from './matching/matching.module';
import { LocationsModule } from './locations/locations.module';
import { PositionsModule } from './positions/positions.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    PropertiesModule,
    RentalRequestsModule,
    FavoritesModule,
    MatchingModule,
    LocationsModule,
    PositionsModule,
  ],
})
export class AppModule {}