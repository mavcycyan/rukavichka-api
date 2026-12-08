import {
  applyDecorators,
  createParamDecorator,
  type ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import type { CurrentUser } from './current-user.js';

export const ACCESS_KEY = 'access';

export type AccessRule = { type: 'open' } | { type: 'loggedIn' };

const rule = (value: AccessRule) => SetMetadata(ACCESS_KEY, value);

// Every route needs one of these, otherwise the guard answers 403

// Any logged in user
export const LoggedIn = () =>
  applyDecorators(rule({ type: 'loggedIn' }), ApiBearerAuth());

// No checks: login
export const Open = () => rule({ type: 'open' });

// The logged in user, null for a guest
export const Me = createParamDecorator(
  (_: unknown, context: ExecutionContext): CurrentUser | null =>
    context.switchToHttp().getRequest().user,
);
