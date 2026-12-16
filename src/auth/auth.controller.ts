import { Body, Controller, Post } from '@nestjs/common';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { AuthService } from './auth.service';


class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;


  @IsEmail()
  @MaxLength(190)
  email!: string;


  @IsString()
  @MinLength(6)
  @MaxLength(72)
  password!: string;


  @IsOptional()
  @IsIn(['tenant', 'landlord', 'owner'])
  role?: 'tenant' | 'landlord' | 'owner';
}


class LoginDto {
  @IsEmail()
  email!: string;


  @IsString()
  @MinLength(1)
  password!: string;
}


@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}


  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto.name, dto.email, dto.password, dto.role);
  }


  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }
}