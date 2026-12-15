// PreToolUse hook (Edit|Write|MultiEdit|NotebookEdit|Bash). Blocks changes until Itai has said "go"
// to a written brief, and records edits so the done gate knows work happened.
import { readEvent, load, save, rel, config, briefGateOff, BRIEF } from './workflow-lib.mjs';

const ev = await readEvent();
const s = load(ev.session_id);
const cfg = config();
const tool = ev.tool_name || '';
const input = ev.tool_input || {};
const target = rel(input.file_path || input.notebook_path || '');

const block = msg => { process.stderr.write(msg + '\n'); process.exit(2); };
const done = () => { save(ev.session_id, s); process.exit(0); };
if (briefGateOff() && s.brief === 'none') s.brief = 'approved';

if (tool === 'Bash' || tool === 'PowerShell') {
  const cmd = String(input.command || '');
  const mutates = /\b(git\s+(commit|push|merge|rebase|reset|cherry-pick|stash\s+pop)|npm\s+(i|install|uninstall)\b|sed\s+-i|Set-Content|Out-File|Remove-Item|\brm\s+-|\bmv\s)/i.test(cmd) || /(^|[^>&2])>{1,2}\s*[\w./\\-]+/.test(cmd.replace(/2>&1|>\s*\/dev\/null|>\s*nul/gi, ''));
  if (mutates && s.brief !== 'approved') block(`No approved brief yet, so this command is blocked: ${cmd.slice(0, 120)}\nWrite the brief to ${BRIEF}, show it to ${cfg.person} and wait for "go". Read-only commands are fine.`);
  if (mutates) s.edits = (s.edits || 0) + 1;
  done();
}

if (target === BRIEF) { if (!s.quick) s.brief = 'shown'; done(); }
if (target.startsWith('.claude/state/')) done();
if (target === cfg.handoffFile) { s.handoffWritten = true; done(); }
if (target.startsWith('..') || target.includes('.claude/projects/') ) done(); // memory or files outside the repo
if (s.brief !== 'approved') block(`No approved brief yet, so editing ${target} is blocked.\nWrite the brief to ${BRIEF}, show it to ${cfg.person} in under 12 lines and wait for "go". (They can start a message with "quick:" to skip briefs for small fixes.)`);
s.edits = (s.edits || 0) + 1;
done();
