import type { AccessConfig } from './policy.js';

// The only place where role names are written.
//
// rules: { resource: { action: [who, ...] } }
//   who:   'role'         this role, all records
//          'role:scope'   this role, a part of the records. What a scope means is written in the service
//          '*'            any logged in user ('*:scope' works too)
//
// Denied by default: no rule means only superRole gets in.

export const accessConfig: AccessConfig = {
  // passes every check
  superRole: 'root',

  // role -> role_id
  roles: {
    root: 1,
    director: 2,
    trainer: 3,
    student: 4,
    accountant: 5,
    staff: 6,
  },

  // what the code asks about a role instead of its name
  kinds: {
    student: ['student'],
    trainer: ['trainer'],
    personnel: ['director', 'trainer', 'accountant', 'staff'],
    mustLogIn: ['root', 'director', 'trainer', 'accountant'],
    neverLogsIn: ['staff'],
  },

  // self: the own record; group: students of the trainer's own groups; students: users of the kind "student";
  // members: students and personnel; salary: only the salary of personnel
  scopes: ['self', 'group', 'students', 'members', 'salary'],

  rules: {
    user: {
      list: ['director', 'trainer:group', 'accountant:students'],
      read: ['director', 'trainer:group', 'accountant:members', 'student:self'],
      create: ['director'],
      update: ['director', 'accountant:salary'],
      notes: ['director', 'trainer:group'],
      activity: ['director'],
    },
    group: {
      read: ['*'],
      create: ['director'],
      update: ['director'],
    },
    payment: {
      list: ['director', 'accountant', 'student:self'],
      update: ['director', 'accountant'],
    },
    attendance: {
      list: ['director', 'accountant', 'trainer:group', 'student:self'],
      stats: ['director', 'trainer:group'],
      update: ['director', 'trainer:group'],
    },
    holiday: {
      read: ['*'],
      create: ['director'],
      delete: ['director'],
    },
    staff: {
      read: ['director', 'accountant'],
      update: ['director', 'accountant'],
    },
    inventory: {
      read: ['director'],
      create: ['director'],
      update: ['director'],
      delete: ['director'],
    },
    // nodenest:rules
  },
};
