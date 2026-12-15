// Stop hook. (1) Work that changed files is not "done" until the reply says what was checked and
// what was not. (2) Past the context budget, write the handoff in brief format before going on.
import { readEvent, load, save, lastTurn, config } from './workflow-lib.mjs';

const ev = await readEvent();
if (ev.stop_hook_active) process.exit(0);
const s = load(ev.session_id);
const cfg = config();
const { text, tokens } = lastTurn(ev.transcript_path);
const block = msg => { save(ev.session_id, s); process.stderr.write(msg + '\n'); process.exit(2); };

const showsBrief = /reply "go"|^\s*[-*]?\s*\**done\s*=/im.test(text); // waiting for "go" on a brief
if ((s.edits || 0) > (s.checkedAtEdits || 0) && !showsBrief) {
  const checked = /^\s*\**checked:?\**/im.test(text);
  const notChecked = /not checked:?/i.test(text);
  if (!(checked && notChecked)) {
    s.checkedAtEdits = s.edits; // nudge once per batch of edits
    block([
      'Not done yet: files changed, but your reply has no "Checked:" and "Not checked:" lines.',
      'Before you finish:',
      ...cfg.checks.map(c => '- ' + c),
      ...(cfg.judge.length ? [`Then judge it the way ${cfg.person} will:`, ...cfg.judge.map(c => '- ' + c)] : []),
      `End the reply with "Checked: <what you ran or looked at, with results>" and "Not checked: <what you could not check, and what ${cfg.person} should look at or listen to>".`,
    ].join('\n'));
  }
  s.checkedAtEdits = s.edits;
}

if (tokens > cfg.handoffAtTokens && !s.handoffWritten && !s.handoffNudged) {
  s.handoffNudged = true;
  block([
    `Context is at about ${Math.round(tokens / 1000)}k tokens, where quality drops and compaction is near.`,
    `Finish the current step, then write ${cfg.handoffFile} as a brief for the next session:`,
    `Goal / Known (what is done, with PRs and files) / Done = / Check / Not in this round / Next step / ${cfg.person}'s notes so far.`,
    `Then tell ${cfg.person} in one line: "I wrote the handoff. Start a fresh session with /clear and it picks up from there."`,
  ].join('\n'));
}
save(ev.session_id, s);
