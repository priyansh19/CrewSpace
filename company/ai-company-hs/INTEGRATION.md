# AI Company HS — CrewSpace integration

This repository is the user's fork of CrewSpace. The upstream MIT license and attribution are preserved. The upstream application remains intact on `main`.

## Working branch
All company-specific integration work is isolated on `ai-company-hs/integration`.

## Product decisions
- The human owner retains final approval authority.
- Noura is the AI CEO and coordinator; she is not the human owner.
- The team contains 24 Arabic-speaking AI employees.
- Arabic-first, right-to-left UI and mobile usability are required product outcomes.
- CrewSpace remains the primary runtime for agent sessions, memory, tasks, org chart, approvals, audit trail, budgets and the 3D office.

## Company configuration
- `company-definition.json` is the canonical company roster.
- Every employee has a stable ID, Arabic name/title, department, specialty, manager ID, a native CrewSpace role mapping, icon, capabilities and an explicit pending adapter state.
- Every employee has an Arabic `AGENTS.md` instruction bundle under `instructions/<employee-id>/AGENTS.md`.
- CrewSpace native roles are limited to: `ceo`, `cto`, `cmo`, `cfo`, `engineer`, `designer`, `pm`, `qa`, `devops`, `researcher`, and `general`. The custom titles and specialties remain in the company definition; the `crewspaceRole` field maps each person to a supported native role.
- Manager IDs in the company definition are stable company IDs, not database UUIDs. A provisioning step must create managers first and resolve these IDs to the UUIDs returned by CrewSpace before creating reports.

## Runtime integration sequence
1. Create the company record through CrewSpace's authenticated company workflow.
2. Create agents in manager-first order using the native agent API/schema. Do not write directly to PostgreSQL tables.
3. For each agent, select a real supported adapter and configure it with deployment secrets. Until then, adapters intentionally remain unconfigured; do not start heartbeat execution.
4. Upload each Arabic instruction bundle to that agent's managed instructions endpoint. The repository bundles are source templates, not automatically active runtime files.
5. Verify owner membership, CEO delegation permissions, least-privilege grants, approvals, budgets and audit events.
6. Add Arabic RTL localization and the requested mobile/first-person 3D controls as separate changes.
7. Run install, typecheck, build and focused runtime tests in a Node 20+ / pnpm 9.15.4 environment before claiming readiness.

## Infrastructure note
CrewSpace currently uses its Node server and embedded PostgreSQL workflow. Cloudflare D1/R2 are not drop-in replacements. Any Cloudflare deployment requires a deliberate storage/runtime adapter or a separate architecture decision; do not silently replace the working database layer.

## Current status
- Fork confirmed; upstream MIT license retained.
- Integration branch created.
- Company definition contains 24 unique employees and supported native role mappings.
- 24 Arabic instruction source bundles are present.
- Real AI adapters, provider credentials and runtime database records are not configured.
- No build or runtime test has yet been run in this environment.
