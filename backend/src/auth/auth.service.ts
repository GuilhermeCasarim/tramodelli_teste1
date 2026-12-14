import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  // Hash gerado em memória para a senha padrão "admin123"
  private readonly adminEmail = 'admin@loja.com';
  private readonly adminPasswordHash = bcrypt.hashSync('admin123', 10);

  constructor(private readonly jwtService: JwtService) {}

  async login(email: string, password: string) {
    const isEmailValid = email === this.adminEmail;
    const isPasswordValid = bcrypt.compareSync(password, this.adminPasswordHash);

    if (!isEmailValid || !isPasswordValid) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const payload = { sub: 'admin-1', email: this.adminEmail, role: 'ADMIN' };

    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        email: this.adminEmail,
        role: 'ADMIN',
      },
    };
  }
}