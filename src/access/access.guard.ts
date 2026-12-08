import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '../auth/auth.service.js';
import { ACCESS_KEY, type AccessRule } from './access.decorators.js';

// Global: runs on every route and finds the user by the token
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const rule = this.reflector.getAllAndOverride<AccessRule | undefined>(
      ACCESS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!rule) {
      throw new ForbiddenException('The route has no access rule');
    }
    if (rule.type === 'open') {
      return true;
    }

    const req = context.switchToHttp().getRequest();
    req.user = await this.authService.getUserByHeader(
      req.headers.authorization,
    );
    if (!req.user) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
