import test from 'node:test'
import assert from 'node:assert/strict'
import { appendRaceRound, buildHistoryCsv, summarizeRaceHistory } from '../src/lib/history.ts'

test('appendRaceRound creates immutable sequential records and trims reason', () => {
  const empty = Object.freeze([])
  const afterFirst = appendRaceRound(empty, {
    predicted: 7,
    winner: 7,
    rolls: 34,
    finish: 10,
    reason: '  เพราะ 7 มี 6 คู่แต้ม  ',
  })
  assert.equal(empty.length, 0)
  assert.deepEqual(afterFirst, [{
    round: 1,
    predicted: 7,
    winner: 7,
    correct: true,
    rolls: 34,
    finish: 10,
    reason: 'เพราะ 7 มี 6 คู่แต้ม',
  }])

  const afterSecond = appendRaceRound(afterFirst, {
    predicted: 12,
    winner: 6,
    rolls: 41,
    finish: 10,
    reason: 'ชอบเลข 12',
  })
  assert.equal(afterFirst.length, 1)
  assert.equal(afterSecond[1].round, 2)
  assert.equal(afterSecond[1].correct, false)
})

test('summarizeRaceHistory handles empty history, single top winner, and ties', () => {
  const emptySummary = summarizeRaceHistory([])
  assert.equal(emptySummary.totalRounds, 0)
  assert.equal(emptySummary.correctCount, 0)
  assert.equal(emptySummary.accuracy, null)
  assert.deepEqual(emptySummary.topWinners, [])
  assert.equal(emptySummary.topWinCount, 0)

  let history = appendRaceRound([], { predicted: 7, winner: 7, rolls: 30, finish: 10, reason: 'r1' })
  history = appendRaceRound(history, { predicted: 7, winner: 6, rolls: 40, finish: 10, reason: 'r2' })
  const tied = summarizeRaceHistory(history)
  assert.equal(tied.totalRounds, 2)
  assert.equal(tied.correctCount, 1)
  assert.equal(tied.accuracy, 0.5)
  assert.deepEqual(tied.topWinners, [6, 7])
  assert.equal(tied.topWinCount, 1)
  assert.equal(tied.predictionCounts[6], 2)

  history = appendRaceRound(history, { predicted: 8, winner: 7, rolls: 28, finish: 10, reason: 'r3' })
  const single = summarizeRaceHistory(history)
  assert.deepEqual(single.topWinners, [7])
  assert.equal(single.topWinCount, 2)
  assert.equal(single.winCounts[6], 2)
  assert.equal(single.winCounts[5], 1)
})

const csvHeader = '\uFEFFเลขประจำตัวนักเรียน,ประเภทข้อมูล,รอบที่,ม้าที่ทาย,ม้าที่ชนะ,ผลการทาย,จำนวนครั้งที่ทอย,ระยะเส้นชัย (ช่อง),เหตุผลก่อนแข่ง,คำถามชวนคิด,คำตอบนักเรียน'

test('CSV for 00123 includes two races followed by three answers in question order', () => {
  let history = appendRaceRound([], {
    predicted: 7,
    winner: 7,
    rolls: 32,
    finish: 10,
    reason: 'ออกบ่อย, เช่น "1+6"\nและ 2+5',
  })
  history = appendRaceRound(history, {
    predicted: 2,
    winner: 8,
    rolls: 27,
    finish: 5,
    reason: '=SUM(A1:A2)',
  })

  const csv = buildHistoryCsv(history, '00123', {
    Q3: 'เข้าใกล้ค่าทฤษฎี',
    Q1: 'ต่ำสุดคือ "2",\nจึงไม่เดิน',
    Q2: '+มีหลายคู่แต้ม',
  })
  assert.equal(csv, [
    csvHeader,
    '00123,ผลการแข่ง,1,7,7,ทายถูก,32,10,"ออกบ่อย, เช่น ""1+6""\nและ 2+5",,',
    "00123,ผลการแข่ง,2,2,8,ทายไม่ถูก,27,5,'=SUM(A1:A2),,",
    '00123,คำตอบชวนคิด,,,,,,,,Q1,"ต่ำสุดคือ ""2"",\nจึงไม่เดิน"',
    "00123,คำตอบชวนคิด,,,,,,,,Q2,'+มีหลายคู่แต้ม",
    '00123,คำตอบชวนคิด,,,,,,,,Q3,เข้าใกล้ค่าทฤษฎี',
    '',
  ].join('\r\n'))
})

test('CSV omits unanswered questions and accepts answers without race records', () => {
  const csv = buildHistoryCsv([], ' 00123 ', { Q2: 'จากผลที่จดไว้', Q3: '  \n ' })
  assert.equal(csv, csvHeader + '\r\n00123,คำตอบชวนคิด,,,,,,,,Q2,จากผลที่จดไว้\r\n')
  assert.throws(() => buildHistoryCsv([], '   ', { Q1: 'ทดสอบ' }), /เลขประจำตัวนักเรียน/)
})
