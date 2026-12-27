# Blood Bank Management System

![Express](https://img.shields.io/badge/Express-16324f?style=flat) ![EJS](https://img.shields.io/badge/EJS-126e65?style=flat) ![MySQL](https://img.shields.io/badge/MySQL-455a79?style=flat)

A classroom demo of donor and recipient registration with a blood group dashboard.

![Blood Bank Management System homepage](docs/preview.jpg)

## Getting started

Use synthetic records only. Configure MySQL with `donors`, `recipients` and `blood_donations` tables. The repository does not include migrations. Set `DB_USER`, `DB_PASSWORD`, `SESSION_SECRET`, `ADMIN_USERNAME` and `ADMIN_PASSWORD` in your shell. Defaults are `127.0.0.1`, database `blooddb` and port 4200. Sessions are stored in memory.

Use Node.js 24 and Bun.

```sh
bun install --frozen-lockfile
bun run start
```
