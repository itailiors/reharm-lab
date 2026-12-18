import { serve } from "@hono/node-server";
import { fileURLToPath } from "node:url";

// Load apps/api/.env (Node 22 built-in; no dotenv needed). Must run before explain.ts reads env.
try {
  process.loadEnvFile(fileURLToPath(new URL("../.env", import.meta.url)));
} catch {
  // no .env file: fine if the key comes from the shell or an `ant auth login` profile
}

const { createApp } = await import("./app");
const { MODEL } = await import("./explain");
const { onVolume } = await import("./readQuota");

// DEMO_MODE=true (hosting) or --demo (local, works in every shell)
const demo = process.env.DEMO_MODE === "true" || process.argv.includes("--demo");
// The chord reader's limits. READ_CHART_PUBLIC=true serves it from a demo server too (the hosted reader
// the static demo calls), to the origins in READ_CHART_ORIGINS (comma-separated).
const num = (v: string | undefined, fallback: number) => (v && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : fallback);
const readerPublic = process.env.READ_CHART_PUBLIC === "true";
// the month's spend survives a restart; next to the database, never inside it
const usageFile = process.env.READ_USAGE_FILE || fileURLToPath(new URL("../data/read-usage.json", import.meta.url));
// a hosted reader must keep it on a volume: on the container's own disk a redeploy resets the cap
const usageOnVolume = readerPublic ? onVolume(usageFile) : null;
if (usageOnVolume === false) {
  console.warn(`[read-chart] WARNING: ${usageFile} is not on a mounted volume, so a redeploy resets the monthly cap. Mount a volume there.`);
}
const { app, dbFile } = await createApp({
  demo,
  reader: {
    public: readerPublic,
    usageOnVolume,
    origins: (process.env.READ_CHART_ORIGINS ?? "https://itailiors.github.io").split(",").map((o) => o.trim()).filter(Boolean),
    quota: {
      perVisitorPerDay: num(process.env.READ_PAGES_PER_VISITOR_DAY, 30),
      monthlyUsd: num(process.env.READ_MONTHLY_USD, 5),
      usageFile,
    },
  },
});

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port }, () =>
  console.log(
    demo
      ? `api listening on http://localhost:${port}/api · READ-ONLY DEMO (no database${readerPublic ? "; chord reader ON, limited" : ", no Anthropic calls"})`
      : `api listening on http://localhost:${port}/api · db ${dbFile} · model ${MODEL} · key ${process.env.ANTHROPIC_API_KEY ? "set" : "MISSING"}`,
  ),
);
