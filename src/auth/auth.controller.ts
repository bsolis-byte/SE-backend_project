
import { Body, Controller, Post } from '@nestjs/common';
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { AuthService } from './auth.service';

// Validates the data sent when creating an account.
class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsEmail()
  @MaxLength(190)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}

// Validates the data sent when logging in.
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

  // POST /auth/register
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(
      dto.name,
      dto.email,
      dto.password,
    );
  }

  // POST /auth/login
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(
      dto.email,
      dto.password,
    );
  }
}
