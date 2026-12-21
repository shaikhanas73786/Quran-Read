import assert from 'node:assert/strict';
import {
  buildPaaraOwnerMap,
  computeCycleInfo,
  computeFractionFromRuku,
  computeQuickRuku,
  getBasePaaraForCyclePaara,
  getPersonPaareForCycle,
  posMod,
} from '../src/utils/cycle.ts';
import { formatPaaraList, formatPaaraSummaryLabel } from '../src/utils/format.ts';
import type { PersonConfig } from '../src/types/index.ts';

const BASE_PEOPLE: PersonConfig[] = [
  { id: 'kashifa', name: 'Kashifa', order: 1, paaraCount: 5, basePara: [1, 2, 3, 4, 5] },
  { id: 'lubna', name: 'Lubna', order: 2, paaraCount: 2, basePara: [6, 7] },
  { id: 'anas', name: 'Anas', order: 3, paaraCount: 2, basePara: [8, 9] },
  { id: 'umar', name: 'Umar', order: 4, paaraCount: 5, basePara: [10, 11, 12, 13, 14] },
  { id: 'sara', name: 'Sara', order: 5, paaraCount: 1, basePara: [15] },
  { id: 'khadija', name: 'Khadija', order: 6, paaraCount: 2, basePara: [16, 17] },
  { id: 'aamena', name: 'Aamena', order: 7, paaraCount: 3, basePara: [18, 19, 20] },
  { id: 'sauda', name: 'Sauda', order: 8, paaraCount: 2, basePara: [21, 22] },
  { id: 'rahela', name: 'Rahela', order: 9, paaraCount: 3, basePara: [23, 24, 25] },
  { id: 'javeriya', name: 'Javeriya', order: 10, paaraCount: 5, basePara: [26, 27, 28, 29, 30] },
];

// 1. Positive modulo sanity
assert.equal(posMod(-1, 30), 29);
assert.equal(posMod(-7, 30), 23);
assert.equal(posMod(37, 30), 7);
assert.equal(posMod(0, 30), 0);

// 2. Total paare == 30 in cycle 1
const c1OwnerMap = buildPaaraOwnerMap(BASE_PEOPLE, 1);
assert.equal(c1OwnerMap.size, 30);
assert.equal(BASE_PEOPLE.reduce((a, p) => a + p.paaraCount, 0), 30);

// 3. Cycle 2 matches exact reference from prompt:
// Kashifa 8-12, Lubna 13-14, Anas 15-16, Umar 17-21, Sara 22, Khadija 23-24, Aamena 25-27, Sauda 28-29, Rahela 30,1,2, Javeriya 3-7
const expectedCycle2: Record<string, number[]> = {
  kashifa: [8, 9, 10, 11, 12],
  lubna: [13, 14],
  anas: [15, 16],
  umar: [17, 18, 19, 20, 21],
  sara: [22],
  khadija: [23, 24],
  aamena: [25, 26, 27],
  sauda: [28, 29],
  rahela: [30, 1, 2],
  javeriya: [3, 4, 5, 6, 7],
};

for (const person of BASE_PEOPLE) {
  const got = getPersonPaareForCycle(person, 2);
  assert.deepEqual(got, expectedCycle2[person.id], `Mismatch for ${person.name} in cycle 2`);
  assert.equal(got.length, person.paaraCount);
}

// 4. Verify inverse formula q = ((p - 1 - 7 * (c - 1)) mod 30) + 1 agrees with forward map
for (let c = 1; c <= 10; c++) {
  const ownerMap = buildPaaraOwnerMap(BASE_PEOPLE, c);
  assert.equal(ownerMap.size, 30);
  const seen = new Set<number>();
  for (const person of BASE_PEOPLE) {
    const list = getPersonPaareForCycle(person, c);
    for (const p of list) {
      assert.equal(ownerMap.get(p)?.id, person.id, `Inverse mismatch cycle=${c} paara=${p}`);
      seen.add(p);
    }
  }
  assert.equal(seen.size, 30, `Every paara 1..30 must appear once in cycle ${c}`);
  // Spot check formula for cycle 2, paara 30 -> base 23 (Rahela)
  if (c === 2) {
    assert.equal(getBasePaaraForCyclePaara(30, 2), 23);
    assert.equal(getBasePaaraForCyclePaara(1, 2), 24);
    assert.equal(getBasePaaraForCyclePaara(2, 2), 25);
  }
}

// 5. Nobody gets the same paara in two consecutive cycles
for (let c = 1; c <= 20; c++) {
  for (const person of BASE_PEOPLE) {
    const prev = new Set(getPersonPaareForCycle(person, c));
    const next = getPersonPaareForCycle(person, c + 1);
    for (const p of next) {
      assert.equal(prev.has(p), false, `${person.name} repeated paara ${p} in cycles ${c} -> ${c + 1}`);
    }
  }
}

// 6. Ruku math & quick fractions
assert.equal(computeQuickRuku(16, 0.25), 4);
assert.equal(computeQuickRuku(16, 0.5), 8);
assert.equal(computeQuickRuku(16, 0.75), 12);
assert.equal(computeQuickRuku(16, 1), 16);
assert.equal(computeQuickRuku(15, 0.25), 4); // round(3.75) = 4
assert.equal(computeQuickRuku(15, 0.5), 8);  // round(7.5) = 8
assert.equal(computeQuickRuku(15, 0.75), 11); // round(11.25) = 11
assert.equal(computeFractionFromRuku(7, 16), 7 / 16);
assert.equal(computeFractionFromRuku(20, 16), 1);
assert.equal(computeFractionFromRuku(-3, 16), 0);

// 7. 12-day cycle IST math (using exact IST timestamps)
// 2026-12-01 00:30 IST = 2026-11-30 19:00 UTC
const d1 = computeCycleInfo('2026-12-01', new Date('2026-11-30T19:00:00Z'));
assert.equal(d1.cycleNumber, 1);
assert.equal(d1.dayInCycle, 1);
assert.equal(d1.daysLeft, 12);

// Day 10 -> 3 days left (red warning threshold!)
const d10 = computeCycleInfo('2026-12-01', new Date('2026-12-10T06:00:00Z'));
assert.equal(d10.cycleNumber, 1);
assert.equal(d10.dayInCycle, 10);
assert.equal(d10.daysLeft, 3);

// Day 12 -> 1 day left
const d12 = computeCycleInfo('2026-12-01', new Date('2026-12-12T12:00:00Z'));
assert.equal(d12.cycleNumber, 1);
assert.equal(d12.dayInCycle, 12);
assert.equal(d12.daysLeft, 1);

// Day 13 -> Cycle 2, Day 1, 12 days left
const d13 = computeCycleInfo('2026-12-01', new Date('2026-12-13T00:00:00Z'));
assert.equal(d13.cycleNumber, 2);
assert.equal(d13.dayInCycle, 1);
assert.equal(d13.daysLeft, 12);

// 8. Paara formatting (including wrap-around lists)
assert.equal(formatPaaraList([8, 9, 10, 11, 12]), '8-12');
assert.equal(formatPaaraList([30, 1, 2]), '30, 1, 2');
assert.equal(formatPaaraList([15]), '15');
assert.equal(formatPaaraSummaryLabel([15]), 'Paara 15');
assert.equal(formatPaaraSummaryLabel([30, 1, 2]), 'Paare 30, 1, 2');

console.log('All cycle, rotation, ruku, formatting, and IST date tests PASSED ✓');
