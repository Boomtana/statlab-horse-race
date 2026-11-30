import type { DiceRoll } from './dice.ts'
import { HORSES } from './probability.ts'

export const MIN_FINISH = 5
export const MAX_FINISH = 30
export const DEFAULT_FINISH = 10

/** Index 0 belongs to horse 1. Each new session receives its own array. */
export function emptyCounts(): number[] {
  return HORSES.map(() => 0)
}

export interface RaceState {
  readonly positions: readonly number[]
  readonly total: number
  readonly finish: number
  readonly lastRoll: DiceRoll | null
  readonly winner: number | null
}

export function createRace(finish = DEFAULT_FINISH): RaceState {
  if (!Number.isInteger(finish) || finish < MIN_FINISH || finish > MAX_FINISH) {
    throw new RangeError('ระยะเส้นชัยต้องเป็นจำนวนเต็มตั้งแต่ 5 ถึง 30 ช่อง')
  }
  return { positions: emptyCounts(), total: 0, finish, lastRoll: null, winner: null }
}

export function countExperimentRoll(previousCounts: readonly number[], sum: number): number[] {
  if (!Number.isInteger(sum) || sum < 2 || sum > 12) {
    throw new RangeError('ผลรวมลูกเต๋าสองลูกต้องเป็นจำนวนเต็มตั้งแต่ 2 ถึง 12')
  }
  return previousCounts.map((count, index) => count + Number(index + 1 === sum))
}

export function applyRollToRace(previousState: RaceState, roll: DiceRoll): RaceState {
  if (previousState.winner !== null) return previousState
  const positions = countExperimentRoll(previousState.positions, roll.sum)
  return {
    ...previousState,
    positions,
    total: previousState.total + 1,
    winner: positions[roll.sum - 1] >= previousState.finish ? roll.sum : null,
    lastRoll: roll,
  }
}

export interface ExperimentState {
  readonly counts: readonly number[]
  readonly total: number
  readonly lastRoll: DiceRoll | null
}

export function createExperiment(): ExperimentState {
  return { counts: emptyCounts(), total: 0, lastRoll: null }
}

/** A batch has no finish line. React receives just one state update for all rolls. */
export function applyExperimentRolls(previous: ExperimentState, rolls: readonly DiceRoll[]): ExperimentState {
  if (rolls.length === 0) return previous
  let counts = previous.counts
  for (const roll of rolls) counts = countExperimentRoll(counts, roll.sum)
  return {
    counts,
    total: previous.total + rolls.length,
    lastRoll: rolls[rolls.length - 1],
  }
}
