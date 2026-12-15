// UserPromptSubmit hook. Itai can just talk: this turns every session onto the briefed path.
// - First message with no "Done =" line: Claude must write a brief, show it, and wait for "go".
// - A message that is already a brief (has "Done ="): accepted as the approved brief.
// - "go" / "yes" / "ok" after a brief: opens the edit gate (see brief-gate.mjs).
// - "quick:" at the start, or "skip brief": no brief for this session.
// - A correction once work is under way: fix it, and turn it into a rule or a check the same turn.
import fs from 'node:fs';
import path from 'node:path';
import { readEvent, load, save, context, config, root, stateDir, lastTurn, briefGateOff, BRIEF } from './workflow-lib.mjs';

const ev = await readEvent();
const prompt = String(ev.prompt || '');
const s = load(ev.session_id);
const cfg = config();
const out = [];

const APPROVE = /^\s*(go|go ahead|yes|yep|yeah|ok|okay|approved?|do it|sounds good|looks good|lgtm|ship it|start|כן|יאללה|סבבה|קדימה)\b[\s.!]*/i;
const CORRECTION = /\b(no[,.!]|not (what|right|it)|still (not|wrong|bad|looks|sounds)|again\b|i (said|told you|asked)|didn'?t|doesn'?t (work|look|sound|feel)|wrong|worse|ugly|slop|dog ?shit|confusing|hard to understand|looks the same|same (video|thing)|undo|revert)\b/i;
const HAS_BRIEF = /^\s*[-*]?\s*done\s*=/im;

if (briefGateOff() && s.brief === 'none') {
  s.brief = 'approved';
} else if (/^\s*quick:|skip brief/i.test(prompt)) {
  s.brief = 'approved'; s.quick = true;
  out.push(`${cfg.person} asked for quick mode: no brief this session. Still end any change with "Checked:" and "Not checked:" lines.`);
} else if (APPROVE.test(prompt) && (s.brief === 'shown' || (s.brief === 'none' && /done\s*=/i.test(lastTurn(ev.transcript_path).text)))) {
  // "go" after a brief (written to the file, or only shown in chat)
  s.brief = 'approved';
  const rest = prompt.replace(APPROVE, '').trim();
  out.push(`${cfg.person} approved the brief in ${BRIEF}. Work to it now, without asking again.` + (rest ? ' Fold in what they added after "go".' : ''));
} else if (s.brief === 'none' && HAS_BRIEF.test(prompt)) {
  fs.mkdirSync(stateDir(), { recursive: true });
  fs.writeFileSync(path.join(root(), BRIEF), prompt);
  s.brief = 'approved';
  out.push(`This message is already a brief (it has a "Done =" line), saved to ${BRIEF}. Restate its Goal in one line and start.`);
} else if (s.brief === 'none') {
  out.push([
    `BRIEF FIRST (enforced: edits are blocked until ${cfg.person} says "go").`,
    `${cfg.person} talks the way they think. Do not start building from their words. If this message is only a question, answer it. Otherwise:`,
    '1. Look before asking: CLAUDE.md, ' + cfg.handoffFile + ', the taste/playbook files CLAUDE.md names, `gh pr list` and `git branch -r` for overlapping work.',
    '2. Ask yourself, silently: what would a top professional do here that they did not ask for; what raw material would they start from; which methods and tools; and what, other than you or them, would show the result is right (pstack "sharpen" idea).',
    '3. If pstack is installed (find ~/.claude/plugins/**/pstack/skills/poteto-mode/playbooks/), read the playbook that fits this task (feature, bug-fix, refactoring, prototype, perf) and use its verification steps in "Check".',
    `4. Write the brief to ${BRIEF} (writing it is allowed), under 250 words: Goal (one sentence, their words) / Known / Done = (one line they could check at a glance) / Check (commands, renders, screenshots, what you will look at or listen to) / Not in this round / Questions (max 3, as choices, only what no experiment can settle).`,
    '5. Show it in chat in under 12 lines and end with: Reply "go", or tell me what to change.',
  ].join('\n'));
} else if (s.brief === 'approved' && CORRECTION.test(prompt)) {
  s.corrections = (s.corrections || 0) + 1;
  fs.mkdirSync(stateDir(), { recursive: true });
  fs.appendFileSync(path.join(stateDir(), 'corrections.jsonl'), JSON.stringify({ at: new Date().toISOString(), session: ev.session_id, text: prompt.slice(0, 600) }) + '\n');
  out.push([
    `This reads like a correction from ${cfg.person}. In this same turn:`,
    '1. Fix it.',
    `2. Add it as a "Done =" line in ${BRIEF}.`,
    `3. Make it not happen again, at the highest level that works: a check in a script or test first, otherwise a one-line rule in ${cfg.rulesFile === 'CLAUDE.md' ? 'the taste/playbook file CLAUDE.md names' : cfg.rulesFile}, tagged ITAI ${new Date().toISOString().slice(0, 10)}.`,
    '4. If their message changes the goal, rewrite the brief instead and wait for "go".',
  ].join('\n'));
}
save(ev.session_id, s);
if (out.length) context('UserPromptSubmit', out.join('\n'));
