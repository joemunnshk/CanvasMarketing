// Checks the card data. Run after every data change; the Claude Code hook runs it after each edit.
// Exits 0 with a note if the data files don't exist yet.
import { existsSync, readFileSync } from 'node:fs';

const quiet = process.argv.includes('--quiet');
const cardsPath = 'apps/web/src/data/cards.json';
if (!existsSync(cardsPath)) {
  if (!quiet) console.log('No cards.json yet. Nothing to check.');
  process.exit(0);
}

const cards = JSON.parse(readFileSync(cardsPath, 'utf8'));
const errors = [];
const ids = new Set();

for (const c of cards) {
  const label = c.id || c.name || '(no id)';
  if (!c.id) errors.push(`${label}: missing id`);
  else if (ids.has(c.id)) errors.push(`${label}: duplicate id`);
  ids.add(c.id);
  if (!c.name) errors.push(`${label}: missing name`);
  if (c.source === 'manual' && !(c.sources?.length)) errors.push(`${label}: manual card with no source link`);
  for (const p of c.parallels ?? []) {
    if (!p.name) errors.push(`${label}: parallel with no name`);
    if (p.printRun != null && !(Number.isInteger(p.printRun) && p.printRun >= 0)) {
      errors.push(`${label}: ${p.name} has an invalid print run (${p.printRun})`);
    }
  }
  if (c.totalPrinted != null && c.parallels) {
    const sum = c.parallels.reduce((s, p) => s + (p.printRun ?? 0), 0);
    if (sum !== c.totalPrinted) errors.push(`${label}: total ${c.totalPrinted} doesn't match sum of parallels ${sum}`);
  }
}

if (errors.length) {
  console.error(`Data check failed (${errors.length}):\n- ` + errors.join('\n- '));
  process.exit(2);
}
if (!quiet) console.log(`Data check passed: ${cards.length} cards.`);
