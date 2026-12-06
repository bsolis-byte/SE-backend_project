import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
@Injectable()
export class FavoritesService {
  constructor(private readonly db: DatabaseService) {}
  async add(userId: number, propertyId: number) {
    const [p] = await this.db.query<any[]>('SELECT id FROM properties WHERE id=?', [propertyId]);
    if (!p[0]) throw new NotFoundException('Property not found');
    await this.db.query('INSERT IGNORE INTO favorites (tenant_id,property_id) VALUES (?,?)', [userId, propertyId]);
    return { message: 'Property saved to favorites' };
  }
  async remove(userId: number, propertyId: number) {
    await this.db.query('DELETE FROM favorites WHERE tenant_id=? AND property_id=?', [userId, propertyId]);
    return { message: 'Favorite removed' };
  }
  async list(userId: number) {
    const [rows] = await this.db.query<any[]>(
      `SELECT p.* FROM favorites f JOIN properties p ON p.id=f.property_id
       WHERE f.tenant_id=? ORDER BY f.created_at DESC`, [userId],
    );
    return rows;
  }
}
