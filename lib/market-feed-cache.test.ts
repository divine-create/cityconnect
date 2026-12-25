import { test } from 'node:test';
import assert from 'node:assert';
import { SharedFeedCache } from './market-feed-cache';

test('a cached market feed never returns another resident\'s address', async () => {
  const cache = new SharedFeedCache<{ products: string[] }>(60_000);
  let loads = 0;
  const load = async () => {
    loads += 1;
    return { products: ['rice'] };
  };
  const visit = (address: string | null) => cache.get('calabar-All', load, async () => ({ defaultAddress: address }));

  assert.strictEqual((await visit('12 Marian Road')).defaultAddress, '12 Marian Road');
  assert.strictEqual((await visit(null)).defaultAddress, null);
  assert.strictEqual((await visit('5 Watt Market')).defaultAddress, '5 Watt Market');
  assert.strictEqual(loads, 1, 'the shared part is still cached');
});

test('clearing a city leaves other cities cached', async () => {
  const cache = new SharedFeedCache<{ n: number }>(60_000);
  let n = 0;
  const visit = async (key: string) => (await cache.get(key, async () => ({ n: ++n }), async () => ({}))).n;

  assert.deepStrictEqual([await visit('calabar-All'), await visit('lagos-All')], [1, 2]);
  cache.clear('calabar');
  assert.deepStrictEqual([await visit('calabar-All'), await visit('lagos-All')], [3, 2]);
});
