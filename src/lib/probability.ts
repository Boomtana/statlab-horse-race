export const HORSES: readonly number[] = Array.from({ length: 12 }, (_, index) => index + 1)
export const OUTCOME_COUNT = 36

export function getOutcomePairs(sum: number): Array<[number, number]> {
  const pairs: Array<[number, number]> = []
  for (let first = 1; first <= 6; first += 1) {
    const second = sum - first
    if (Number.isInteger(second) && second >= 1 && second <= 6) pairs.push([first, second])
  }
  return pairs
}

export function getTheoreticalProbability(sum: number): number {
  return getOutcomePairs(sum).length / OUTCOME_COUNT
}
