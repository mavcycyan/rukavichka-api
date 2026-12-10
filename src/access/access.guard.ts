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
import { AccessContext } from './policy.js';
import { policy } from './project-policy.js';

// Global: runs on every route, finds the user by the token and checks the route's rule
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
    if (rule.type === 'loggedIn') {
      return true;
    }

    const access = AccessContext.create(
      policy,
      req.user,
      rule.resource,
      rule.action,
    );
    if (!access) {
      throw new ForbiddenException();
    }
    req.access = access;
    return true;
  }
}
