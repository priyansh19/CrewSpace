# Provision AI Company HS into CrewSpace

This script provisions the company and its 24 employees through CrewSpace's authenticated HTTP API. It does not write directly to PostgreSQL.

## Requirements
- Node.js 20+
- A running CrewSpace server
- A board-user API bearer token with permission to create companies and agents and manage agent instructions
- A company owner/board user must approve this provisioning operation

## Run
From the repository root:

```bash
export CREWSPACE_URL="http://127.0.0.1:3100"
export CREWSPACE_BOARD_TOKEN="YOUR_BOARD_USER_TOKEN"
node scripts/provision-ai-company-hs.mjs
```

Optional: set `CREWSPACE_COMPANY_ID` to an existing company UUID to skip company lookup/creation.

The script:
1. Reuses an existing company with the exact configured name, or creates it.
2. Creates employees in manager-first order and resolves manager UUIDs.
3. Writes each Arabic `AGENTS.md` using CrewSpace's managed instructions API.
4. Leaves all agents idle with the `process` adapter and empty adapter config. It does not start heartbeat execution or claim that AI is connected.

## Safety
- Never commit the bearer token or place it in source control.
- Run only against your own CrewSpace instance after reviewing the company and agent permissions.
- The script is designed to reuse agents by exact name. Review any existing company with the same name before running.
- Provider setup is a separate step. Configure a supported adapter and its secrets before waking agents.
