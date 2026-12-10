import { HORSES } from './probability.ts'

export interface RaceRoundRecord {
  readonly round: number
  readonly predicted: number
  readonly winner: number
  readonly correct: boolean
  readonly rolls: number
  readonly finish: number
  readonly reason: string
}

export interface RaceRoundInput {
  readonly predicted: number
  readonly winner: number
  readonly rolls: number
  readonly finish: number
  readonly reason: string
}

export interface RaceSummary {
  readonly totalRounds: number
  readonly correctCount: number
  readonly accuracy: number | null
  readonly topWinners: readonly number[]
  readonly topWinCount: number
  readonly winCounts: readonly number[]
  readonly predictionCounts: readonly number[]
}

export function appendRaceRound(
  history: readonly RaceRoundRecord[],
  input: RaceRoundInput,
): RaceRoundRecord[] {
  const record: RaceRoundRecord = {
    round: history.length + 1,
    predicted: input.predicted,
    winner: input.winner,
    correct: input.predicted === input.winner,
    rolls: input.rolls,
    finish: input.finish,
    reason: input.reason.trim(),
  }
  return [...history, record]
}

export function summarizeRaceHistory(history: readonly RaceRoundRecord[]): RaceSummary {
  const winCounts = HORSES.map(() => 0)
  const predictionCounts = HORSES.map(() => 0)
  let correctCount = 0

  for (const item of history) {
    if (item.correct) correctCount += 1
    if (item.winner >= 1 && item.winner <= HORSES.length) winCounts[item.winner - 1] += 1
    if (item.predicted >= 1 && item.predicted <= HORSES.length) predictionCounts[item.predicted - 1] += 1
  }

  const topWinCount = Math.max(0, ...winCounts)
  const topWinners = topWinCount > 0
    ? HORSES.filter(horse => winCounts[horse - 1] === topWinCount)
    : []

  return {
    totalRounds: history.length,
    correctCount,
    accuracy: history.length > 0 ? correctCount / history.length : null,
    topWinners,
    topWinCount,
    winCounts,
    predictionCounts,
  }
}

function escapeCsvCell(value: string | number): string {
  let text = String(value)
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`
  if (/[",\r\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`
  return text
}

export function buildHistoryCsv(history: readonly RaceRoundRecord[]): string {
  const headers = [
    'รอบที่',
    'ม้าที่เลือกทาย',
    'ม้าที่ชนะ',
    'ผลการทาย',
    'จำนวนครั้งที่ทอย',
    'ระยะเส้นชัย (ช่อง)',
    'เหตุผลที่เลือก',
  ]
  const rows = history.map(item => [
    item.round,
    item.predicted,
    item.winner,
    item.correct ? 'ทายถูก' : 'ทายไม่ถูก',
    item.rolls,
    item.finish,
    item.reason,
  ])
  const lines = [headers, ...rows].map(row => row.map(escapeCsvCell).join(','))
  return '\uFEFF' + lines.join('\r\n') + '\r\n'
}
