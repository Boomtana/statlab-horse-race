export interface DiceRoll {
  readonly die1: number
  readonly die2: number
  readonly sum: number
}

// Supplying a random source lets tests enumerate all 36 outcomes deterministically.
export function rollDie(random: () => number = Math.random): number {
  return Math.floor(random() * 6) + 1
}

export function rollTwoDice(random: () => number = Math.random): DiceRoll {
  const die1 = rollDie(random)
  const die2 = rollDie(random)
  return { die1, die2, sum: die1 + die2 }
}
