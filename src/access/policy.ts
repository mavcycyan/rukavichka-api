import { ForbiddenException } from '@nestjs/common';
import type { CurrentUser } from './current-user.js';

const ANY = '*';

export type Kind =
  'student' | 'trainer' | 'personnel' | 'mustLogIn' | 'neverLogsIn';
export type Scope =
  'all' | 'self' | 'group' | 'students' | 'members' | 'salary';

export interface AccessConfig {
  superRole: string;
  roles: Record<string, number>;
  kinds: Record<Kind, string[]>;
  scopes: Scope[];
  rules: Record<string, Record<string, string[]>>;
}

// Turns the config into checks. Mistakes in the config stop the app at start.
export class Policy {
  constructor(private readonly config: AccessConfig) {
    const { superRole, roles, kinds, scopes, rules } = config;
    for (const role of [superRole, ...Object.values(kinds).flat()]) {
      if (!Object.hasOwn(roles, role)) {
        throw new Error(`access: "${role}" is not in roles`);
      }
    }
    for (const [resource, actions] of Object.entries(rules)) {
      for (const [action, list] of Object.entries(actions)) {
        for (const entry of list) {
          const [who, scope] = entry.split(':');
          if (
            (who !== ANY && !Object.hasOwn(roles, who)) ||
            (scope !== undefined && !scopes.includes(scope as Scope))
          ) {
            throw new Error(
              `access: wrong entry "${entry}" in ${resource}.${action}`,
            );
          }
        }
      }
    }
  }

  get roleIds(): number[] {
    return Object.values(this.config.roles);
  }

  idOf(role: string): number {
    return this.config.roles[role];
  }

  get superId(): number {
    return this.idOf(this.config.superRole);
  }

  isSuper(roleId: number | undefined): boolean {
    return roleId === this.superId;
  }

  is(kind: Kind, roleId: number): boolean {
    return this.ids(kind).includes(roleId);
  }

  ids(kind: Kind): number[] {
    return this.config.kinds[kind].map((role) => this.idOf(role));
  }

  assertResource(resource: string) {
    if (!Object.hasOwn(this.config.rules, resource)) {
      throw new Error(`access: no rules for "${resource}" in access.config.ts`);
    }
  }

  // null means denied
  resolve(roleId: number, resource: string, action: string): Scope | null {
    this.assertResource(resource);
    if (this.isSuper(roleId)) {
      return 'all';
    }
    const role = Object.keys(this.config.roles).find(
      (name) => this.idOf(name) === roleId,
    );
    const actions = this.config.rules[resource];
    if (!role || !Object.hasOwn(actions, action)) {
      return null;
    }
    // the entry of the role itself is more exact than '*'
    for (const name of [role, ANY]) {
      const entry = actions[action].find((item) => item.split(':')[0] === name);
      if (entry) {
        return (entry.split(':')[1] as Scope | undefined) ?? 'all';
      }
    }
    return null;
  }
}

// What services get: which records are allowed and who is asking
export class AccessContext {
  constructor(
    private readonly policy: Policy,
    readonly user: CurrentUser,
    readonly scope: Scope,
  ) {}

  static create(
    policy: Policy,
    user: CurrentUser,
    resource: string,
    action: string,
  ) {
    const scope = policy.resolve(user.role_id, resource, action);
    return scope && new AccessContext(policy, user, scope);
  }

  get userId() {
    return this.user.id;
  }

  get isSuper() {
    return this.policy.isSuper(this.user.role_id);
  }

  // The same user's access to another resource, for services that touch related records
  for(resource: string, action: string) {
    const other = AccessContext.create(
      this.policy,
      this.user,
      resource,
      action,
    );
    if (!other) {
      throw new ForbiddenException();
    }
    return other;
  }
}
