
import {
    Injectable,
    BadRequestException,
    NotFoundException
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

import { LocationDto } from './dto/location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { NearbyLocationDto } from './dto/nearby-location.dto';

@Injectable()
export class LocationsService {

    constructor(
        private readonly db: DatabaseService
    ) {}

    // SAVE USER GPS LOCATION
    async saveUserLocation(
        userId: number,
        data: LocationDto
    ) {

        const sql = `
            INSERT INTO user_locations
            (user_id, latitude, longitude)

            VALUES (?, ?, ?)

            ON DUPLICATE KEY UPDATE
                latitude = VALUES(latitude),
                longitude = VALUES(longitude),
                updated_at = CURRENT_TIMESTAMP
        `;

        await this.db.query(
            sql,
            [
                userId,
                data.latitude,
                data.longitude
            ]
        );

        return this.getUserLocation(userId);
    }

    // GET USER GPS LOCATION
    async getUserLocation(userId: number) {

        const sql = `
            SELECT
                user_id,
                latitude,
                longitude,
                created_at,
                updated_at

            FROM user_locations

            WHERE user_id = ?
        `;

        const [rows] = await this.db.query<any[]>(
            sql,
            [userId]
        );

        if (!rows || rows.length === 0) {
            throw new NotFoundException(
                'User GPS location not found'
            );
        }

        return {
            success: true,
            data: rows[0]
        };
    }

    // UPDATE USER GPS LOCATION
    async updateUserLocation(
        userId: number,
        data: UpdateLocationDto
    ) {

        const updates: string[] = [];
        const values: any[] = [];

        if (data.latitude !== undefined) {
            updates.push('latitude = ?');
            values.push(data.latitude);
        }

        if (data.longitude !== undefined) {
            updates.push('longitude = ?');
            values.push(data.longitude);
        }

        if (updates.length === 0) {
            throw new BadRequestException(
                'Provide latitude or longitude'
            );
        }

        updates.push('updated_at = CURRENT_TIMESTAMP');

        const sql = `
            UPDATE user_locations
            SET ${updates.join(', ')}
            WHERE user_id = ?
        `;

        values.push(userId);

        const [result] = await this.db.query<any>(
            sql,
            values
        );

        if (result.affectedRows === 0) {
            throw new NotFoundException(
                'User GPS location not found'
            );
        }

        return this.getUserLocation(userId);
    }

    async updatePropertyLocation(
        propertyId: number,
        ownerId: number,
        data: LocationDto
    ) {

        const sql = `
            UPDATE properties

            SET
                latitude = ?,
                longitude = ?,
                updated_at = CURRENT_TIMESTAMP

            WHERE id = ?
            AND owner_id = ?
        `;

        const [result] = await this.db.query<any>(
            sql,
            [
                data.latitude,
                data.longitude,
                propertyId,
                ownerId
            ]
        );

        if (result.affectedRows === 0) {

            const [property] = await this.db.query<any[]>(
                'SELECT id FROM properties WHERE id = ? AND owner_id = ?',
                [propertyId, ownerId]
            );

            if (!property || property.length === 0) {
                throw new NotFoundException(
                    'Property not found or you do not own this property'
                );
            }
        }

        return {
            success: true,
            message: 'Property GPS location updated successfully',
            propertyId,
            latitude: data.latitude,
            longitude: data.longitude
        };
    }

    async findNearbyProperties(
        data: NearbyLocationDto
    ) {

        const radius = data.radiusKm ?? 5;

        const distanceFormula = `
            (
                6371 * 2 * ASIN(
                    SQRT(
                        POWER(
                            SIN(
                                RADIANS(p.latitude - ?) / 2
                            ), 2
                        )
                        +
                        COS(RADIANS(?))
                        *
                        COS(RADIANS(p.latitude))
                        *
                        POWER(
                            SIN(
                                RADIANS(p.longitude - ?) / 2
                            ), 2
                        )
                    )
                )
            )
        `;

        const sql = `
            SELECT
                p.id,
                p.owner_id,
                p.title,
                p.description,
                p.location,
                p.property_type,
                p.monthly_rent,
                p.bedrooms,
                p.bathrooms,
                p.latitude,
                p.longitude,

                ${distanceFormula} AS distance_km

            FROM properties p

            WHERE
                p.availability_status = 'available'
                AND p.approval_status = 'approved'
                AND p.latitude IS NOT NULL
                AND p.longitude IS NOT NULL

            HAVING distance_km <= ?

            ORDER BY distance_km ASC
        `;

        const [rows] = await this.db.query<any[]>(
            sql,
            [
                data.latitude,
                data.latitude,
                data.longitude,
                radius
            ]
        );

        return {
            success: true,
            message: 'Nearby properties retrieved successfully',
            search: {
                latitude: data.latitude,
                longitude: data.longitude,
                radiusKm: radius
            },
            total: rows.length,
            data: rows
        };
    }

}
