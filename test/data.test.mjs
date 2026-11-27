import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

async function source(name) {
  return JSON.parse(await readFile(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));
}

test('旧批次和逐笔回执的资金单位与迁接子账户可核对', async () => {
  const [links, instructions, balances, partner] = await Promise.all(
    ['account-links', 'instructions', 'balances', 'partner'].map(source));
  assert.equal(links.filter((x) => x.oldAccount === '09').length, 3);
  assert.ok(balances.every((x) => links.some((record) => x.link === record.link && x.snapshotAt === record.cutAt)));
  for (const batch of partner.feeds['old-batch']) {
    for (const row of batch.entries) {
      const instruction = instructions.find((x) => x.id === row.id);
      assert.equal(instruction.currency, row.currency);
      assert.ok(Number.isSafeInteger(row.paid) && row.paid <= instruction.amount);
    }
  }
  assert.ok(partner.feeds['new-clearing'].every((row) =>
    instructions.some((item) => row.id === item.id && item.ledger === 'new')));
});
