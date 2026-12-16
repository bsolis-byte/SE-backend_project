import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class UsersService {
  deleteUser(_id: number) {
    throw new Error('Method not implemented.');
  }
  updateUser(_id: number, _body: any) {
    throw new Error('Method not implemented.');
  }
  createUser(_name: string, _email: string, _password: string, _arg3: string) {
    throw new Error('Method not implemented.');
  }
  constructor(private readonly db: DatabaseService) {}
  async findPublicById(id: number) {
    const [rows] = await this.db.query<any[]>(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?', [id],
    );
    if (!rows[0]) throw new NotFoundException('User not found');
    return rows[0];
  }
  async findAll() {
    const [rows] = await this.db.query<any[]>(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC',
    );
    return rows;
  }
}
