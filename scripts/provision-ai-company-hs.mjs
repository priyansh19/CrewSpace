#!/usr/bin/env node
import { readFile, resolve } from "node:fs/promises";
import process from "node:process";

const root = resolve(process.cwd(), "company/ai-company-hs");
const manifest = JSON.parse(await readFile(resolve(root, "provisioning-manifest.json"), "utf8"));
const baseUrl = (process.env.CREWSPACE_URL || "http://127.0.0.1:3100").replace(/\/+$/, "");
const token = process.env.CREWSPACE_BOARD_TOKEN;
const existingCompanyId = process.env.CREWSPACE_COMPANY_ID;

if (!token) {
  console.error("Missing CREWSPACE_BOARD_TOKEN. Use a board-user API token; never commit it.");
  process.exit(1);
}

async function api(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const body = await response.text();
  let data;
  try { data = body ? JSON.parse(body) : null; } catch { data = body; }
  if (!response.ok) {
    throw new Error(`${options.method || "GET"} ${path} failed (${response.status}): ${typeof data === "string" ? data : JSON.stringify(data)}`);
  }
  return data;
}

let companyId = existingCompanyId || null;
if (!companyId) {
  const companies = await api("/api/companies");
  const list = Array.isArray(companies) ? companies : (companies.companies || companies.items || []);
  const existing = list.find((item) => item.name === manifest.company.name);
  if (existing) companyId = existing.id;
  else {
    const created = await api("/api/companies", {
      method: "POST",
      body: JSON.stringify(manifest.company),
    });
    companyId = created.id;
  }
}
if (!companyId) throw new Error("Could not resolve company ID from CrewSpace.");

const existingAgentsResponse = await api(`/api/companies/${companyId}/agents`);
const existingAgents = Array.isArray(existingAgentsResponse)
  ? existingAgentsResponse
  : (existingAgentsResponse.agents || existingAgentsResponse.items || []);
const byName = new Map(existingAgents.map((agent) => [agent.name, agent.id]));
const ids = new Map(existingAgents.map((agent) => [agent.name, agent.id]));

for (const employee of manifest.employees) {
  let agentId = byName.get(employee.name);
  if (!agentId) {
    const payload = {
      name: employee.name,
      role: employee.role,
      title: employee.title,
      icon: employee.icon,
      reportsTo: employee.managerId ? ids.get(manifest.employees.find((x) => x.id === employee.managerId)?.name) : null,
      capabilities: employee.capabilities.join(", "),
      adapterType: "process",
      adapterConfig: {},
      runtimeConfig: {},
      budgetMonthlyCents: 0,
      permissions: { canCreateAgents: false },
      metadata: {
        companyEmployeeId: employee.id,
        department: employee.department,
        specialty: employee.specialty,
        adapterConfigured: false,
      },
    };
    if (employee.managerId && !payload.reportsTo) {
      throw new Error(`Manager ${employee.managerId} was not provisioned before ${employee.id}.`);
    }
    const created = await api(`/api/companies/${companyId}/agents`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    agentId = created.id;
    ids.set(employee.name, agentId);
    console.log(`Created ${employee.name}: ${agentId}`);
  } else {
    ids.set(employee.name, agentId);
    console.log(`Exists ${employee.name}: ${agentId}`);
  }

  const instructions = await readFile(resolve(root, "instructions", employee.id, "AGENTS.md"), "utf8");
  await api(`/api/agents/${agentId}/instructions-bundle/file`, {
    method: "PUT",
    body: JSON.stringify({
      path: "AGENTS.md",
      content: instructions,
      clearLegacyPromptTemplate: true,
    }),
  });
  console.log(`Updated instructions: ${employee.name}`);
}

console.log(JSON.stringify({
  success: true,
  companyId,
  employees: manifest.employees.length,
  adapterState: "not configured; agents remain idle",
}, null, 2));
