// SessionStart hook. startup/clear: a handoff written as a brief becomes this session's brief to confirm.
// compact: re-anchor on the brief and the Definition of done, since rules slip after compaction.
import fs from 'node:fs';
import path from 'node:path';
import { readEvent, load, save, context, config, root, stateDir, BRIEF } from './workflow-lib.mjs';

const ev = await readEvent();
const cfg = config();
const s = load(ev.session_id);
const read = f => { try { return fs.readFileSync(path.join(root(), f), 'utf8'); } catch { return ''; } };

if (ev.source === 'compact') {
  const brief = read(BRIEF);
  context('SessionStart', [
    'Context was just compacted. Before the next edit: re-read the Definition of done in CLAUDE.md and the rules for the files you are touching.',
    brief ? `The approved brief (${BRIEF}):\n${brief.slice(0, 4000)}` : 'No brief file exists for this work.',
  ].join('\n'));
  process.exit(0);
}

const handoff = read(cfg.handoffFile);
if (s.brief === 'none' && /done\s*=/i.test(handoff)) {
  fs.mkdirSync(stateDir(), { recursive: true });
  fs.writeFileSync(path.join(root(), BRIEF), handoff);
  s.brief = 'shown';
  save(ev.session_id, s);
  context('SessionStart', `The handoff in ${cfg.handoffFile} is written as a brief and saved to ${BRIEF}. If ${cfg.person}'s first message continues that work, show them its Goal, Done = and Next step in 4 lines and ask for "go". If they ask for something else, write a new brief.`);
}
