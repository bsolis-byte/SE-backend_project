import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class PositionsService {
  constructor(private readonly db: DatabaseService) {}
  async findAll() {
    const [rows] = await this.db.query<any[]>('SELECT id, position_code, position_name, created_at FROM positions ORDER BY id DESC');
    return rows;
  }
  async findOne(id: number) {
    const [rows] = await this.db.query<any[]>('SELECT id, position_code, position_name, created_at FROM positions WHERE id=?', [id]);
    if (!rows[0]) throw new NotFoundException('Position not found');
    return rows[0];
  }
  async create(code: string, name: string) {
    try {
      const [result] = await this.db.query<any>('INSERT INTO positions (position_code,position_name) VALUES (?,?)', [code,name]);
      return this.findOne(result.insertId);
    } catch (e: any) {
      if (e.code === 'ER_DUP_ENTRY') throw new ConflictException('Position code already exists');
      throw e;
    }
  }
  async update(id: number, code?: string, name?: string) {
    await this.findOne(id);
    const fields: string[] = []; const values: unknown[] = [];
    if (code !== undefined) { fields.push('position_code=?'); values.push(code); }
    if (name !== undefined) { fields.push('position_name=?'); values.push(name); }
    if (fields.length) {
      values.push(id);
      try { await this.db.query(`UPDATE positions SET ${fields.join(',')} WHERE id=?`, values); }
      catch (e: any) { if (e.code === 'ER_DUP_ENTRY') throw new ConflictException('Position code already exists'); throw e; }
    }
    return this.findOne(id);
  }
  async remove(id: number) {
    await this.findOne(id);
    await this.db.query('DELETE FROM positions WHERE id=?', [id]);
    return { message: 'Position deleted', id };
  }
}
