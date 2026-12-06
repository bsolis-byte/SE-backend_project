import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class PreferencesService {
  constructor(private readonly db: DatabaseService) {}
  async get(userId: number) {
    const [rows] = await this.db.query<any[]>('SELECT * FROM tenant_preferences WHERE tenant_id = ?', [userId]);
    if (!rows[0]) throw new NotFoundException('Preference profile not found; save one first');
    return rows[0];
  }
  async save(userId: number, dto: any) {
    await this.db.query(
      `INSERT INTO tenant_preferences
      (tenant_id,preferred_location,maximum_budget,preferred_property_type,minimum_bedrooms,
       preferred_duration_months,furnished_preference)
       VALUES (?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE preferred_location=VALUES(preferred_location),
       maximum_budget=VALUES(maximum_budget), preferred_property_type=VALUES(preferred_property_type),
       minimum_bedrooms=VALUES(minimum_bedrooms), preferred_duration_months=VALUES(preferred_duration_months),
       furnished_preference=VALUES(furnished_preference)`,
      [userId, dto.preferred_location ?? null, dto.maximum_budget ?? null,
       dto.preferred_property_type ?? null, dto.minimum_bedrooms ?? null,
       dto.preferred_duration_months ?? null, dto.furnished_preference ?? 'any'],
    );
    return this.get(userId);
  }
}
