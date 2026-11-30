import type { DiceRoll } from '../lib/dice'

const pips: Record<number, readonly number[]> = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
}

function Die({ value, index }: { value?: number; index: number }) {
  return <span className="die" role="img" aria-label={`ลูกที่ ${index} ${value ? `${value} แต้ม` : 'ยังไม่ได้ทอย'}`}>
    {value ? Array.from({ length: 9 }, (_, i) => <i key={i} className={pips[value].includes(i) ? 'pip' : ''} />) : <span className="die-unknown">?</span>}
  </span>
}

export function DiceDisplay({ roll, rolling, race = false }: { roll: DiceRoll | null; rolling: boolean; race?: boolean }) {
  return <div className={'dice-display' + (rolling ? ' rolling' : '')}>
    <div className="dice-equation">
      <Die value={roll?.die1} index={1}/><span aria-hidden="true" className="math-sign">+</span>
      <Die value={roll?.die2} index={2}/><span aria-hidden="true" className="math-sign">=</span>
      <span className="sum-tile" aria-label={`ผลรวม X ${roll?.sum ?? 'ยังไม่มีผล'}`}>{roll?.sum ?? '–'}</span>
    </div>
    <p aria-live="polite">{roll ? <>{roll.die1} + {roll.die2} = <b>{roll.sum}</b>{race && <> · ม้า <b>{roll.sum}</b> เดิน 1 ช่อง</>}</> : 'ทอยลูกเต๋าเพื่อดูผลรวม X'}</p>
  </div>
}
