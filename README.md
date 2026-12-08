# Рукавичка API

REST API: NestJS 12 (ESM), PostgreSQL, Sequelize, Swagger. Node.js 22+ (`nvm use`).

```bash
pnpm install
cp .development.example.env .development.env   # fill in the database and PRIVATE_KEY
pnpm start:dev                                 # http://localhost:5000, docs: /api/docs
```

Production: fill in `.production.env` or set the same variables in the environment, then `pnpm build && pnpm start:prod`.

## Structure

```
src/config/      env files, database connection
src/common/      response format, errors
src/access/      global guard: a route without an access decorator answers 403
src/auth/        login, JWT
src/users/       users
src/<name>/      one module per resource
```
