import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import type { CurrentUser } from '../access/current-user.js';
import { BusinessError } from '../common/api-response.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto } from './dto/login.dto.js';

// The user is read from the database on every request, the token holds only the id
interface JwtPayload {
  sub: number;
  ver: number;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.usersService.findByLogin(dto.login);
    // one message for every reason, so that strangers learn nothing about the account
    if (
      !user?.password_hash ||
      !(await bcrypt.compare(dto.password, user.password_hash)) ||
      !user.canLogIn
    ) {
      throw new BusinessError('Некоректні логін або пароль');
    }
    const payload: JwtPayload = { sub: user.id, ver: user.token_version };
    return {
      user: {
        id: user.id,
        name: user.name,
        login: user.login,
        role_id: user.role_id,
      },
      token: this.jwtService.sign(payload),
    };
  }

  // null for a missing, wrong or expired token and for a user who can't log in any more
  async getUserByHeader(header?: string): Promise<CurrentUser | null> {
    const [type, token] = header?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      return null;
    }
    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify<JwtPayload>(token);
    } catch {
      return null;
    }
    const user = await this.usersService.findForAuth(payload.sub);
    if (!user?.canLogIn || user.token_version !== payload.ver) {
      return null;
    }
    return { id: user.id, role_id: user.role_id };
  }
}
