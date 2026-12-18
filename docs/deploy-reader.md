# Hosting the chord reader

The live demo on GitHub Pages is static. "📷 Chords from a photo or PDF" works there only when the demo is
built with `VITE_READER_URL` pointing at a hosted copy of the API in reader mode (`DEMO_MODE=true`,
`READ_CHART_PUBLIC=true`). That server stores no pages and no database. It keeps one small file, the
month's estimated spend (`READ_USAGE_FILE`), which must survive restarts and redeploys or the
`READ_MONTHLY_USD` cap ($5) silently starts again at zero.

## Recommendation: Fly.io, one machine with a 1 GB volume

Prices checked 2026-12-18 from search results; the vendors' own pages couldn't be opened from the
session that wrote this, so check them before you sign up.

| Host | Cost at low traffic | Usage file survives restart/redeploy? | Cold start | Verdict |
|---|---|---|---|---|
| **Fly.io** | Free plan: $5 of usage a month (announced 2026-11-23), covering machines and volumes. The machine stops when idle and is billed only while running; a 1 GB volume is about $0.15/month. Expect $0. | **Yes**, a volume mounted at `/data` | About 1–2 s (the app itself boots in 1.2 s, measured) | **Pick this.** |
| Google Cloud Run | Always-free tier: 2 M requests, 180k vCPU-s and 360k GiB-s a month. Needs a billing account. Expect $0. | Only with a Cloud Storage bucket mounted through FUSE. The container's own disk is in memory and is lost. | About 1–3 s | Workable second choice: more setup (project, bucket, IAM, Artifact Registry). |
| Render | Free web service: $0 | **No.** Free services can't have a disk, and the disk is wiped on every spin-down (15 min idle). The cap would reset many times a day. A disk needs a paid instance plus $0.25/GB. | About 1 min after a spin-down | No |
| Railway | Hobby: $5/month minimum (includes $5 usage); volumes $0.15/GB | Yes, with a volume | None (always on) | Works, but costs $5 every month. New sign-ups had to buy a plan first (Nov 2026). |
| Cloudflare Containers | Needs Workers Paid, $5/month | **No.** The container's disk is ephemeral. Keeping the spend would mean moving it to a Durable Object, which is a code change. | A few seconds | No |

CORS is already handled by the app: `READ_CHART_ORIGINS` (default `https://itailiors.github.io`) may call
`POST /api/read-chart` from a browser, and nothing else. Every other write is refused (403).

**Is it persisting?** `GET /api/health` says `"readerUsage": "saved"` only when the file is written to a
mounted volume. `"ephemeral"` means it is on the container's own disk (no volume: a redeploy resets the
cap). `"not saved"` means the path can't be written. The server also prints a WARNING at start for
`ephemeral`.

**Spend guards, in order:** 30 pages per visitor per day (in memory), the `READ_MONTHLY_USD` cap (on the
volume), and the Anthropic Console spending limit, which is the hard stop. Set the Console limit first.
Fly's Pay As You Go has no spending cap of its own; with one machine that sleeps, its usage stays well
inside the free $5.

## What's in the repo

- `apps/api/Dockerfile`: Node 22, installs only the API and theory-core, runs `src/index.ts` with
  `DEMO_MODE=true`, `READ_CHART_PUBLIC=true`, `READ_USAGE_FILE=/data/read-usage.json`, port 8787.
- `fly.toml`: app `reharm-reader` in `fra` (Frankfurt), volume `reader_data` at `/data`, health check on
  `/api/health`, stops when idle and starts on the next request, `shared-cpu-1x` with 512 MB (it idles at
  about 100 MB).
- `.github/workflows/ci.yml`: on `main`, after the e2e suite passes on the demo built without it, the
  Pages copy is rebuilt with the repo variable `VITE_READER_URL` when it is set. The e2e suite never sends
  a page to the real reader, so CI spends nothing. CI also builds the reader image (nothing is pushed or
  deployed).

## Steps for Itai (about 15 minutes)

1. **Anthropic Console:** create a key just for the reader (name it `reharm-reader`) and set the
   organization's monthly spending limit (for example $5) under Billing → Limits.
2. Install `flyctl` (`brew install flyctl`, or see fly.io/docs/flyctl/install) and run `fly auth signup`
   (or `fly auth login`). Fly asks for a card even on the Free plan.
3. From the repo root, create the app without deploying: `fly launch --no-deploy --copy-config`.
   Keep the existing `fly.toml`. If `reharm-reader` is taken, pick another name; it becomes the URL.
4. Create the volume in the same region: `fly volumes create reader_data --region fra --size 1`.
5. Add the key as a secret: `fly secrets set ANTHROPIC_API_KEY=sk-ant-...` (paste it here only, never in a file).
6. Deploy: `fly deploy`.
7. Check it: open `https://reharm-reader.fly.dev/api/health` (your app name). You want
   `"reader": "on"`, `"anthropicKey": "set"` and `"readerUsage": "saved"`. Anything else: stop and look
   at `fly logs`.
8. Keep it to one machine (a second machine would have its own volume and its own $5): `fly scale count 1`.
9. GitHub → reharm-lab → Settings → Secrets and variables → Actions → **Variables** → New repository
   variable: `VITE_READER_URL` = `https://reharm-reader.fly.dev` (no trailing slash needed, no `/api`).
10. Re-run the latest CI run on `main` (Actions → CI → Re-run all jobs), or merge anything, so Pages is
    rebuilt with the variable.
11. On the live demo, open Bring a tune → "📷 Chords from a photo or PDF" and read one page. Then reload
    `/api/health` (still `saved`) and check the spend in the Console a few minutes later.

To turn the reader off: delete the repo variable and re-run CI (the chip disappears), or `fly scale count 0`.
To raise the cap: `READ_MONTHLY_USD` in `fly.toml`, then `fly deploy`.

## Run it locally exactly as on the host

```sh
docker build -f apps/api/Dockerfile -t reharm-reader .
mkdir -p /tmp/reader-data
docker run --rm -p 8790:8787 -v /tmp/reader-data:/data -e ANTHROPIC_API_KEY=sk-ant-fake reharm-reader
curl -s localhost:8790/api/health        # "readerUsage": "saved"
cat /tmp/reader-data/read-usage.json     # {"month":"YYYY-MM","usd":0}
```

With a fake key a real page fails at Anthropic and costs nothing. To exercise a whole read without a key,
point `ANTHROPIC_BASE_URL` at a stub that answers `/v1/messages` with a fixed reading and token usage.
