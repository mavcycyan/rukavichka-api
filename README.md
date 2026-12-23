# Rukavichka API

REST API: NestJS 12 (ESM), PostgreSQL, Sequelize, Swagger. Node.js 22+ (`nvm use`).

**Live demo:** https://rukavichka.onrender.com, Swagger: https://rukavichka-api.onrender.com/api/docs. The free plan sleeps when idle, so the first request can take about a minute.

```bash
pnpm install
cp .development.example.env .development.env   # fill in the database and PRIVATE_KEY
pnpm migrate                                   # creates and updates the tables
pnpm seed                                      # demo data, into an empty database only
pnpm start:dev                                 # http://localhost:5000, docs: /api/docs
```

Production: fill in `.production.env` or set the same variables in the environment, then `pnpm build && pnpm migrate:prod && pnpm start:prod`.

## Database

Tables come only from migrations in `src/database/migrations/`, the app doesn't create them and doesn't start while a migration is pending.
A change of a model needs a new migration: a file named by date, `2027-01-15-01-what-changes.ts`, with `up` and `down`.
`pnpm migrate:down` takes the last migration back.

`pnpm seed` fills a new database with the demo data of the front end (`src/database/seed-data/`), before the first start of the app.
Accounts: `admin/admin123`, `director/director123`, `trainer1/trainer123`, `trainer2/trainer123`, `buh/buh123`, `student/student123`. It refuses a database with users and never runs in production.
Dates move to today: payments, salaries and start dates by whole months, attendance and absences by whole weeks.

`DEMO_RESET=true` is only for the public demo: once a day (Kyiv time) **all data is deleted** and replaced with the demo data. The check runs at the start and every 10 minutes, the day of the last reset is in the table `demo_reset`. Never set it for a real club.

## Structure

```
src/config/      env files, database connection
src/common/      response format, errors
src/access/      roles and rules (access.config.ts), the guard and decorators
src/auth/        login, JWT
src/groups/      groups and their trainers
src/users/       users, salary history
src/payments/    monthly payments of students
src/attendance/  attendance marks of students
src/holidays/    holidays
src/inventory/   inventory categories and items
src/staff/       absences of personnel, salaries by month, leave balances
src/<name>/      one module per resource
```

## Access

Code checks an action on a resource (`@Access('user', 'update')`), never a role name.
Roles and rules are in `src/access/access.config.ts`. A route without an access decorator answers 403.
