// Tests for the workflow hooks: brief gate, done gate, prompt router, session brief.
// Run: node --test .claude/hooks/workflow-hooks.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wf-'));
  fs.mkdirSync(path.join(dir, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude', 'workflow.json'), JSON.stringify({ checks: ['run the tests'], judge: ['look at it'] }));
  return dir;
}
const cleanEnv = { ...process.env }; delete cleanEnv.CLAUDE_CODE_REMOTE; delete cleanEnv.CLAUDE_WORKFLOW_GATES;
const run = (dir, hook, ev, extraEnv = {}) => spawnSync(process.execPath, [path.join(here, hook)], { input: JSON.stringify({ session_id: 's1', ...ev }), env: { ...cleanEnv, CLAUDE_PROJECT_DIR: dir, ...extraEnv }, encoding: 'utf8' });
const transcript = (dir, text, tokens = 1000) => {
  const f = path.join(dir, 't.jsonl');
  fs.writeFileSync(f, JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text }], usage: { input_tokens: tokens } } }) + '\n');
  return f;
};
const edit = (dir, file) => run(dir, 'brief-gate.mjs', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, file) } });

test('raw talk gets the brief instructions and edits are blocked', () => {
  const dir = repo();
  const r = run(dir, 'prompt-router.mjs', { prompt: 'the video is kind of confusing, make it better I guess' });
  assert.match(r.stdout, /BRIEF FIRST/);
  assert.equal(edit(dir, 'src/a.ts').status, 2);
});

test('writing the brief is allowed, and "go" opens the gate', () => {
  const dir = repo();
  run(dir, 'prompt-router.mjs', { prompt: 'fix the drums' });
  assert.equal(edit(dir, '.claude/state/brief.md').status, 0);
  assert.equal(edit(dir, 'src/a.ts').status, 2);
  assert.match(run(dir, 'prompt-router.mjs', { prompt: 'go' }).stdout, /approved/);
  assert.equal(edit(dir, 'src/a.ts').status, 0);
});

test('"go" after a brief shown only in chat also opens the gate', () => {
  const dir = repo();
  run(dir, 'prompt-router.mjs', { prompt: 'fix the drums' });
  run(dir, 'prompt-router.mjs', { prompt: 'yes', transcript_path: transcript(dir, 'Goal: x\nDone = drums sound real\nReply "go"') });
  assert.equal(edit(dir, 'src/a.ts').status, 0);
});

test('a message that is already a brief is accepted', () => {
  const dir = repo();
  run(dir, 'prompt-router.mjs', { prompt: 'Goal: x\nDone = the hook reads as a speaker\nCheck: video_check.py' });
  assert.equal(edit(dir, 'src/a.ts').status, 0);
});

test('quick: skips the brief', () => {
  const dir = repo();
  run(dir, 'prompt-router.mjs', { prompt: 'quick: fix the typo in the title' });
  assert.equal(edit(dir, 'src/a.ts').status, 0);
});

test('mutating shell commands wait for the brief, reading ones do not', () => {
  const dir = repo();
  const sh = command => run(dir, 'brief-gate.mjs', { tool_name: 'Bash', tool_input: { command } });
  assert.equal(sh('git status && npm test 2>&1').status, 0);
  assert.equal(sh('git commit -m x').status, 2);
  assert.equal(sh("sed -i 's/a/b/' f.ts").status, 2);
});

test('done gate sends work back without Checked / Not checked lines, once', () => {
  const dir = repo();
  run(dir, 'prompt-router.mjs', { prompt: 'quick: x' });
  edit(dir, 'src/a.ts');
  const r = run(dir, 'done-gate.mjs', { transcript_path: transcript(dir, 'All done!') });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /run the tests/);
  assert.equal(run(dir, 'done-gate.mjs', { transcript_path: transcript(dir, 'All done!') }).status, 0);
});

test('done gate passes a reply that says what was and was not checked', () => {
  const dir = repo();
  run(dir, 'prompt-router.mjs', { prompt: 'quick: x' });
  edit(dir, 'src/a.ts');
  assert.equal(run(dir, 'done-gate.mjs', { transcript_path: transcript(dir, 'Checked: tests 41 pass\nNot checked: sound on a phone') }).status, 0);
});

test('done gate asks for a handoff past the context budget', () => {
  const dir = repo();
  const r = run(dir, 'done-gate.mjs', { transcript_path: transcript(dir, 'hi', 160000) });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /HANDOFF/);
});

test('a correction becomes a rule request and is logged', () => {
  const dir = repo();
  run(dir, 'prompt-router.mjs', { prompt: 'quick: x' });
  const r = run(dir, 'prompt-router.mjs', { prompt: "no, it still looks the same" });
  assert.match(r.stdout, /correction/);
  assert.ok(fs.readFileSync(path.join(dir, '.claude/state/corrections.jsonl'), 'utf8').includes('looks the same'));
});

test('a handoff written as a brief becomes the brief to confirm', () => {
  const dir = repo();
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.writeFileSync(path.join(dir, 'docs/HANDOFF.md'), 'Goal: x\nDone = y\nNext step: z');
  const r = run(dir, 'session-brief.mjs', { source: 'startup' });
  assert.match(r.stdout, /ask for/);
  assert.equal(edit(dir, 'src/a.ts').status, 2);
  run(dir, 'prompt-router.mjs', { prompt: 'go' });
  assert.equal(edit(dir, 'src/a.ts').status, 0);
});

test('cloud sessions skip the brief gate but keep the done gate', () => {
  const dir = repo();
  const env = { CLAUDE_CODE_REMOTE: 'true' };
  assert.equal(run(dir, 'prompt-router.mjs', { prompt: 'make it better' }, env).stdout, '');
  assert.equal(run(dir, 'brief-gate.mjs', { tool_name: 'Edit', tool_input: { file_path: path.join(dir, 'a.ts') } }, env).status, 0);
  assert.equal(run(dir, 'done-gate.mjs', { transcript_path: transcript(dir, 'done') }, env).status, 2);
});

test('a global copy stands aside where the repo has its own hooks', () => {
  const dir = repo();
  fs.mkdirSync(path.join(dir, '.claude', 'hooks'));
  fs.writeFileSync(path.join(dir, '.claude', 'hooks', 'prompt-router.mjs'), '');
  const r = spawnSync(process.execPath, [path.join(here, 'prompt-router.mjs'), '--global'], { input: JSON.stringify({ session_id: 's1', prompt: 'make it better' }), env: { ...cleanEnv, CLAUDE_PROJECT_DIR: dir }, encoding: 'utf8' });
  assert.equal(r.stdout, '');
});
