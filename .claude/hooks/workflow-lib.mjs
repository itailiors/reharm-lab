// Shared helpers for the workflow hooks (brief gate, done gate, session brief).
// State lives in .claude/state/ (gitignored), one JSON file per Claude session.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const root = () => process.env.CLAUDE_PROJECT_DIR || process.cwd();
export const stateDir = () => path.join(root(), '.claude', 'state');
export const BRIEF = '.claude/state/brief.md';
// Cloud sessions (Duet threads, routines) are briefed by their caller, and CI-style runs set
// CLAUDE_WORKFLOW_GATES=off: no "go" can come there, so the brief gate stands aside. The done gate stays on.
export const briefGateOff = () => process.env.CLAUDE_WORKFLOW_GATES === 'off' || process.env.CLAUDE_CODE_REMOTE === 'true';

export async function readEvent() {
  // Installed globally (~/.claude/hooks/workflow, run with --global)? A repo that ships its own copy wins.
  if (process.argv.includes('--global') && fs.existsSync(path.join(root(), '.claude', 'hooks', 'prompt-router.mjs'))) process.exit(0);
  let raw = '';
  for await (const c of process.stdin) raw += c;
  try { return JSON.parse(raw || '{}'); } catch { return {}; }
}

export function config() {
  const defaults = {
    handoffFile: 'docs/HANDOFF.md',
    handoffAtTokens: 150000,
    rulesFile: 'CLAUDE.md',
    checks: ['Run the Definition of done in CLAUDE.md'],
    judge: [],
    person: 'Itai',
  };
  let cfg = defaults;
  try { cfg = { ...defaults, ...JSON.parse(fs.readFileSync(path.join(root(), '.claude', 'workflow.json'), 'utf8')) }; } catch {}
  if (cfg.handoffFile.includes('<user>')) {
    let user = 'me';
    try { user = execSync('git config user.name', { cwd: root(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().toLowerCase() || user; } catch {}
    cfg.handoffFile = cfg.handoffFile.replace('<user>', user);
  }
  return cfg;
}

const file = id => path.join(stateDir(), `session-${String(id || 'unknown').replace(/[^\w-]/g, '')}.json`);
export function load(id) {
  try { return JSON.parse(fs.readFileSync(file(id), 'utf8')); }
  catch { return { brief: 'none', edits: 0, checkedAtEdits: 0, handoffNudged: false }; }
}
export function save(id, s) {
  fs.mkdirSync(stateDir(), { recursive: true });
  fs.writeFileSync(file(id), JSON.stringify(s));
}

export const rel = p => path.relative(root(), path.resolve(root(), p || '')).replace(/\\/g, '/');

export function context(event, text) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: text } }));
}

// Last assistant text and context size, read from the session transcript.
export function lastTurn(transcriptPath) {
  let text = '', tokens = 0;
  try {
    const lines = fs.readFileSync(transcriptPath, 'utf8').trim().split('\n');
    for (let i = lines.length - 1; i >= 0 && (!text || !tokens); i--) {
      let e; try { e = JSON.parse(lines[i]); } catch { continue; }
      const m = e.message;
      if (e.type !== 'assistant' || !m) continue;
      if (!tokens && m.usage) {
        const u = m.usage;
        tokens = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
      }
      if (!text && Array.isArray(m.content)) text = m.content.filter(c => c.type === 'text').map(c => c.text).join('\n');
    }
  } catch {}
  return { text, tokens };
}
