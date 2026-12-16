import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreatePropertyDto, SearchPropertiesDto, UpdatePropertyDto } from './dto';

@Injectable()
export class PropertiesService {
  constructor(private readonly db: DatabaseService) {}

  async search(filters: SearchPropertiesDto, includeUnapproved = false) {
    const where: string[] = [];
    const values: unknown[] = [];

    if (!includeUnapproved) {
      where.push("p.approval_status = 'approved'", "p.availability_status = 'available'");
    }
    if (filters.location) {
      where.push('p.location LIKE ?');
      values.push(`%${filters.location}%`);
    }
    if (filters.min_rent !== undefined) {
      where.push('p.monthly_rent >= ?');
      values.push(filters.min_rent);
    }
    if (filters.max_rent !== undefined) {
      where.push('p.monthly_rent <= ?');
      values.push(filters.max_rent);
    }
    if (filters.property_type) {
      where.push('p.property_type = ?');
      values.push(filters.property_type);
    }
    if (filters.bedrooms !== undefined) {
      where.push('p.bedrooms >= ?');
      values.push(filters.bedrooms);
    }

    const sql = `SELECT p.*, u.name AS owner_name, u.email AS owner_email
      FROM properties p
      JOIN users u ON u.id = p.owner_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY p.created_at DESC`;

    const [rows] = await this.db.query<any[]>(sql, values);
    return rows.map((row) => this.normalize(row));
  }

  async findOne(id: number) {
    const [rows] = await this.db.query<any[]>(
      `SELECT p.*, u.name AS owner_name, u.email AS owner_email
       FROM properties p
       JOIN users u ON u.id = p.owner_id
       WHERE p.id = ?`,
      [id],
    );
    if (!rows[0]) throw new NotFoundException('Property not found');
    return this.normalize(rows[0]);
  }

  async create(ownerId: number, dto: CreatePropertyDto) {
    const monthlyRent = Number(dto.monthly_rent ?? dto.price ?? 0);
    if (!monthlyRent || monthlyRent <= 0) {
      throw new BadRequestException('monthly_rent or price must be greater than 0');
    }

    const propertyType = dto.property_type || dto.type || 'apartment';
    const description =
      (dto.description || '').trim() ||
      `${dto.title} located at ${dto.location} in Naga City.`;
    const bedrooms = Number(dto.bedrooms ?? 1);
    const bathrooms = Number(dto.bathrooms ?? 1);
    const durationMonths = Number(dto.rental_duration_months ?? dto.minTermMonths ?? 6);
    const furnished = dto.furnished ? 1 : 0;

    const [result] = await this.db.query<any>(
      `INSERT INTO properties
      (owner_id, title, description, location, property_type, monthly_rent, bedrooms, bathrooms,
       rental_duration_months, furnished, amenities, availability_status, approval_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', 'approved')`,
      [
        ownerId,
        dto.title.trim(),
        description,
        dto.location.trim(),
        propertyType,
        monthlyRent,
        bedrooms,
        bathrooms,
        durationMonths,
        furnished,
        JSON.stringify(dto.amenities ?? ['24/7 Security', 'Fiber Ready', 'Digital Contract']),
      ],
    );
    return this.findOne(result.insertId);
  }

  async update(id: number, userId: number, role: string, dto: UpdatePropertyDto) {
    const current = await this.findOne(id);
    if (role !== 'admin' && current.owner_id !== userId) {
      throw new ForbiddenException('You can only modify your own property');
    }

    const allowed = [
      'title',
      'description',
      'location',
      'property_type',
      'monthly_rent',
      'bedrooms',
      'bathrooms',
      'rental_duration_months',
      'furnished',
      'amenities',
      'availability_status',
    ];
    const updates: string[] = [];
    const values: unknown[] = [];

    for (const key of allowed) {
      const value = (dto as any)[key];
      if (value !== undefined) {
        updates.push(`${key} = ?`);
        values.push(key === 'amenities' ? JSON.stringify(value) : value);
      }
    }

    if (updates.length) {
      values.push(id);
      await this.db.query(
        `UPDATE properties SET ${updates.join(', ')} WHERE id = ?`,
        values,
      );
    }
    return this.findOne(id);
  }

  async remove(id: number, userId: number, role: string) {
    const current = await this.findOne(id);
    if (role !== 'admin' && current.owner_id !== userId) {
      throw new ForbiddenException('You can only delete your own property');
    }
    await this.db.query('DELETE FROM properties WHERE id = ?', [id]);
    return { message: 'Property deleted', id };
  }

  normalize(row: any) {
    let amenities = row.amenities;
    if (typeof amenities === 'string') {
      try {
        amenities = JSON.parse(amenities);
      } catch {
        amenities = [];
      }
    }
    return {
      ...row,
      amenities: amenities ?? [],
      price: Number(row.monthly_rent ?? row.price ?? 0),
      type: row.property_type ?? row.type ?? 'apartment',
      minTermMonths: Number(row.rental_duration_months ?? row.minTermMonths ?? 6),
      landlordName: row.owner_name ?? row.landlordName ?? 'Verified Owner',
      landlordEmail: row.owner_email ?? row.landlordEmail ?? '',
      available: (row.availability_status ?? 'available') === 'available',
    };
  }
}