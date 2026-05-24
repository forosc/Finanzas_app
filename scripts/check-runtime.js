#!/usr/bin/env node

const [nodeMajor, nodeMinor] = process.versions.node.split(".").map(Number);
const userAgent = process.env.npm_config_user_agent ?? "";

const isNodeSupported = nodeMajor === 21 && nodeMinor >= 2;
if (!isNodeSupported) {
  console.error("[runtime-check] Node.js incompatible.");
  console.error("[runtime-check] Required: >=21.2.0 and <22.0.0");
  console.error(`[runtime-check] Current: ${process.versions.node}`);
  process.exit(1);
}

const pnpmMatch = userAgent.match(/pnpm\/(\d+)\.(\d+)\.(\d+)/);
if (!pnpmMatch) {
  console.error("[runtime-check] Usa pnpm para instalar dependencias.");
  console.error("[runtime-check] Ejecuta: pnpm.cmd install");
  process.exit(1);
}

const pnpmMajor = Number(pnpmMatch[1]);
const pnpmMinor = Number(pnpmMatch[2]);
const pnpmPatch = Number(pnpmMatch[3]);
const isPnpmSupported =
  pnpmMajor === 9 &&
  (pnpmMinor > 15 || (pnpmMinor === 15 && pnpmPatch >= 9));

if (!isPnpmSupported) {
  console.error("[runtime-check] pnpm incompatible.");
  console.error("[runtime-check] Required: >=9.15.9 and <10.0.0");
  console.error(`[runtime-check] Current: ${pnpmMajor}.${pnpmMinor}.${pnpmPatch}`);
  process.exit(1);
}

console.log("[runtime-check] Entorno OK (Node y pnpm compatibles).");
