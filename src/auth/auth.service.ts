import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../database/database.service';


@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService, private readonly jwt: JwtService) {}


  async register(name: string, email: string, password: string, requestedRole?: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const [existing] = await this.db.query<any[]>(
      'SELECT id FROM users WHERE email = ?',
      [normalizedEmail],
    );
    if (existing.length) throw new ConflictException('Email is already registered');


    const dbRole =
      requestedRole === 'landlord' || requestedRole === 'owner' ? 'owner' : 'tenant';


    const hash = await bcrypt.hash(password, 12);
    const [result] = await this.db.query<any>(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name.trim(), normalizedEmail, hash, dbRole],
    );


    const user = {
      id: result.insertId,
      name: name.trim(),
      email: normalizedEmail,
      role: dbRole,
    };


    const access_token = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });


    return {
      access_token,
      token_type: 'Bearer',
      user,
    };
  }


  async login(email: string, password: string) {
    const [rows] = await this.db.query<any[]>(
      'SELECT id, name, email, password_hash, role FROM users WHERE email = ?',
      [email.trim().toLowerCase()],
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const access_token = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return {
      access_token,
      token_type: 'Bearer',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}