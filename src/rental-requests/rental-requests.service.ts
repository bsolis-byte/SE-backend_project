import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class RentalRequestsService {
  constructor(private readonly db: DatabaseService) {}

  async create(tenantId: number, propertyId: number, message?: string) {
    const conn = await this.db.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute<any[]>(
        'SELECT id, availability_status, approval_status FROM properties WHERE id=? FOR UPDATE', [propertyId],
      );
      const property = rows[0];
      if (!property) throw new NotFoundException('Property not found');
      if (property.availability_status !== 'available' || property.approval_status !== 'approved') {
        throw new ConflictException('This property is not currently available for requests');
      }
      const [existing] = await conn.execute<any[]>(
        "SELECT id FROM rental_requests WHERE tenant_id=? AND property_id=? AND status='pending'", [tenantId, propertyId],
      );
      if (existing.length) throw new ConflictException('You already have a pending request for this property');
      const [result] = await conn.execute<any>(
        'INSERT INTO rental_requests (tenant_id,property_id,message,status) VALUES (?,?,?,?)',
        [tenantId, propertyId, message ?? null, 'pending'],
      );
      await conn.commit();
      return { id: result.insertId, tenant_id: tenantId, property_id: propertyId, status: 'pending' };
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  async mine(tenantId: number) {
    const [rows] = await this.db.query<any[]>(
      `SELECT r.*, p.title, p.location, p.monthly_rent FROM rental_requests r
       JOIN properties p ON p.id=r.property_id WHERE r.tenant_id=? ORDER BY r.created_at DESC`, [tenantId],
    );
    return rows;
  }

  async incoming(userId: number, role: string) {
    const sql = `SELECT r.*, p.title, p.owner_id, u.name AS tenant_name, u.email AS tenant_email
      FROM rental_requests r JOIN properties p ON p.id=r.property_id
      JOIN users u ON u.id=r.tenant_id ${role === 'admin' ? '' : 'WHERE p.owner_id=?'}
      ORDER BY r.created_at DESC`;
    const [rows] = await this.db.query<any[]>(sql, role === 'admin' ? [] : [userId]);
    return rows;
  }

  async decide(userId: number, role: string, requestId: number, status: 'accepted'|'rejected') {
    const conn = await this.db.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute<any[]>(
        `SELECT r.id,r.status,p.id AS property_id,p.owner_id,p.availability_status
         FROM rental_requests r JOIN properties p ON p.id=r.property_id WHERE r.id=? FOR UPDATE`, [requestId],
      );
      const row = rows[0];
      if (!row) throw new NotFoundException('Rental request not found');
      if (role !== 'admin' && row.owner_id !== userId) throw new ForbiddenException('Not your property request');
      if (row.status !== 'pending') throw new ConflictException('Only pending requests can be decided');
      if (status === 'accepted' && row.availability_status !== 'available') {
        throw new ConflictException('Property is no longer available');
      }
      await conn.execute('UPDATE rental_requests SET status=? WHERE id=?', [status, requestId]);
      if (status === 'accepted') {
        await conn.execute("UPDATE properties SET availability_status='reserved' WHERE id=?", [row.property_id]);
      }
      await conn.commit();
      return { id: requestId, status };
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }
}
