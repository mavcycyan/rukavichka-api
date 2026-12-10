import {
  applyDecorators,
  createParamDecorator,
  type ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import type { CurrentUser } from './current-user.js';
import type { AccessContext } from './policy.js';
import { policy } from './project-policy.js';

export const ACCESS_KEY = 'access';

export type AccessRule =
  | { type: 'open' }
  | { type: 'loggedIn' }
  | { type: 'rule'; resource: string; action: string };

const rule = (value: AccessRule) => SetMetadata(ACCESS_KEY, value);

// Every route needs one of these, otherwise the guard answers 403

// By the rules in access.config.ts
export function Access(resource: string, action: string) {
  // a typo in the resource name stops the app at start
  policy.assertResource(resource);
  return applyDecorators(
    rule({ type: 'rule', resource, action }),
    ApiBearerAuth(),
  );
}

// Any logged in user
export const LoggedIn = () =>
  applyDecorators(rule({ type: 'loggedIn' }), ApiBearerAuth());

// No checks: login
export const Open = () => rule({ type: 'open' });

// AccessContext of a route with @Access
export const CurrentAccess = createParamDecorator(
  (_: unknown, context: ExecutionContext): AccessContext =>
    context.switchToHttp().getRequest().access,
);

// The logged in user, null for a guest
export const Me = createParamDecorator(
  (_: unknown, context: ExecutionContext): CurrentUser | null =>
    context.switchToHttp().getRequest().user,
);
