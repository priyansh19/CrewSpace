# Neon setup for AI Company HS

## Target branch

- Organization: `org-divine-star-31355150`
- Project: `holy-mode-02678699`
- Development branch: `br-young-mountain-bjd5oajg` (`ai-company-hs-dev`)
- Parent branch: `br-wispy-smoke-bjvl73iv` (`production`)

Use the development branch for all schema and application testing. Do not point development or migration commands at `production`.

## CrewSpace database mode

CrewSpace already supports standard PostgreSQL through its `postgres` database mode and the `DATABASE_URL` environment variable. Its database package uses Drizzle ORM and ships ordered SQL migrations in `packages/db/src/migrations`.

Configure the CrewSpace instance with PostgreSQL mode and provide the Neon development branch's pooled connection string as a server-side secret:

```json
{
  "database": {
    "mode": "postgres"
  }
}
```

Set `DATABASE_URL` in the deployment's secret/environment settings. Never commit the connection string to Git, place it in browser code, or paste it into public issues.

## Migration procedure

From the repository root, after the development branch connection is configured:

1. Install the locked dependencies with `pnpm install --frozen-lockfile`.
2. Build the database package and generate/check the current migration bundle as required by the repository scripts.
3. Inspect pending migrations before applying them.
4. Run `pnpm db:migrate` with `DATABASE_URL` pointing only to `ai-company-hs-dev`.
5. Verify the migration state and check the created tables.
6. Start CrewSpace against the same development branch and verify health, sign-in, company creation, and agent provisioning.

Do not apply migrations to `production` until the complete application has passed those checks and the owner explicitly approves promotion.

## Authentication boundary

The Neon-managed authentication tables live in the `neon_auth` schema. CrewSpace's current Drizzle schema defines its own Better Auth tables in the `public` schema. These are separate systems; do not assume that Neon Auth automatically replaces CrewSpace authentication. Keep the existing CrewSpace auth flow unless a deliberate migration is designed and tested.

## Storage and AI providers

A PostgreSQL connection does not configure file storage or AI execution. CrewSpace's storage provider and AI adapters must be configured separately. Keep provider credentials in server-side secret storage, never in Git.
