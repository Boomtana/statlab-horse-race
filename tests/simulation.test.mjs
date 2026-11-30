import test from 'node:test'
import assert from 'node:assert/strict'
import { rollDie, rollTwoDice } from '../src/lib/dice.ts'
import { getOutcomePairs, getTheoreticalProbability, HORSES } from '../src/lib/probability.ts'
import { applyExperimentRolls, applyRollToRace, countExperimentRoll, createExperiment, createRace } from '../src/lib/simulation.ts'

const seven = { die1: 1, die2: 6, sum: 7 }
const twelve = { die1: 6, die2: 6, sum: 12 }
const expected = [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]

test('each die face occupies one sixth of the interval, including the endpoints', () => {
  assert.equal(rollDie(() => 0), 1)
  assert.equal(rollDie(() => 1 - Number.EPSILON), 6)
  for (let face = 1; face <= 6; face++) {
    assert.equal(rollDie(() => (face - 1) / 6), face)
    assert.equal(rollDie(() => (face - 0.5) / 6), face)
  }
})

test('two independent draws produce every ordered pair and only sums 2 through 12', () => {
  const frequencies = HORSES.map(() => 0)
  for (let first = 1; first <= 6; first++) {
    for (let second = 1; second <= 6; second++) {
      const draws = [(first - 0.5) / 6, (second - 0.5) / 6]
      const roll = rollTwoDice(() => draws.shift())
      assert.deepEqual(roll, { die1: first, die2: second, sum: first + second })
      assert.equal(draws.length, 0)
      assert.ok(roll.sum >= 2 && roll.sum <= 12)
      frequencies[roll.sum - 1]++
    }
  }
  assert.deepEqual(frequencies, expected)
})

test('ordered pairs form a partition of all 36 outcomes', () => {
  const groups = HORSES.map(getOutcomePairs)
  assert.deepEqual(groups.map(group => group.length), expected)
  assert.equal(groups.flat().length, 36)
  assert.equal(new Set(groups.flat().map(pair => pair.join(','))).size, 36)
  assert.deepEqual(getOutcomePairs(7), [[1,6],[2,5],[3,4],[4,3],[5,2],[6,1]])
  assert.deepEqual(getOutcomePairs(1), [])
})

test('theoretical probabilities include 0, 6/36 and 1/36, and add to one', () => {
  assert.equal(getTheoreticalProbability(1), 0)
  assert.equal(getTheoreticalProbability(7), 6 / 36)
  assert.equal(getTheoreticalProbability(12), 1 / 36)
  assert.ok(Math.abs(HORSES.map(getTheoreticalProbability).reduce((a,b) => a+b,0) - 1) < 1e-12)
})

test('counts are immutable and impossible sums cannot advance horse 1', () => {
  const original = Object.freeze(createExperiment().counts)
  const next = countExperimentRoll(original, 7)
  assert.equal(original[6], 0)
  assert.deepEqual(next, [0,0,0,0,0,0,1,0,0,0,0,0])
  assert.throws(() => countExperimentRoll(original, 1), RangeError)
})

test('single and batch experiments accumulate every roll even after a horse passes 30', () => {
  const start = createExperiment()
  const first = applyExperimentRolls(start, [twelve])
  const after1000 = applyExperimentRolls(start, Array.from({ length: 1000 }, () => rollTwoDice()))
  assert.equal(after1000.total, 1000)
  assert.equal(after1000.counts.reduce((sum, n) => sum+n, 0), 1000)
  assert.equal(after1000.counts[0], 0)
  const next = applyExperimentRolls(first, Array(1000).fill(seven))
  assert.equal(next.total, 1001)
  assert.equal(next.counts[6], 1000)
  assert.equal(next.counts[11], 1)
  assert.strictEqual(next.lastRoll, seven)
  assert.equal(first.total, 1)
})

test('first horse at the finish wins on that exact roll, even with other horses close', () => {
  for (const finish of [5, 10, 30]) {
    let race = createRace(finish)
    for (let i = 0; i < finish - 1; i++) {
      race = applyRollToRace(race, seven)
      race = applyRollToRace(race, twelve)
      assert.equal(race.winner, null)
    }
    const before = race
    race = applyRollToRace(before, twelve)
    assert.equal(race.winner, 12)
    assert.equal(race.total, 2 * finish - 1)
    assert.equal(before.positions[11], finish - 1)
    assert.equal(race.positions[11], finish)
    assert.equal(race.positions[0], 0)
    assert.strictEqual(applyRollToRace(race, seven), race)
  }
})

test('each reset creates fresh state and leaves the other session untouched', () => {
  const race = applyRollToRace(createRace(8), seven)
  const experiment = applyExperimentRolls(createExperiment(), [twelve, twelve])
  const newRace = createRace(race.finish)
  assert.equal(newRace.finish, 8)
  assert.equal(newRace.total, 0)
  assert.equal(newRace.lastRoll, null)
  assert.equal(experiment.total, 2)
  const newExperiment = createExperiment()
  assert.equal(newExperiment.total, 0)
  assert.equal(newExperiment.lastRoll, null)
  assert.equal(race.total, 1)
  assert.equal(race.positions[6], 1)
  assert.notStrictEqual(newRace.positions, newExperiment.counts)
})

test('default finish is 10, with 5 and 30 as the selectable limits', () => {
  assert.equal(createRace().finish, 10)
  for (const distance of [4, 5.5, 31]) assert.throws(() => createRace(distance), RangeError)
})
