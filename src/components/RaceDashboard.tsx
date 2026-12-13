import { useState } from 'react'
import { formatNumber, formatPercent } from '../lib/format'
import {
  buildHistoryCsv, REFLECTION_QUESTIONS, summarizeRaceHistory,
  type QuestionId, type RaceRoundRecord, type ReflectionAnswers,
} from '../lib/history'
import { Icon } from './Icon'
import { HorseNumber } from './RaceTrack'

interface RaceDashboardProps {
  history: readonly RaceRoundRecord[]
  studentId: string
  answers: ReflectionAnswers
  onStudentIdChange: (value: string) => void
  onAnswerChange: (id: QuestionId, value: string) => void
  onInspect?: (horse: number) => void
  onClear: () => void
  onGoToRace: () => void
}

function downloadCsv(csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'statlab-race-history.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function RaceDashboard({
  history, studentId, answers, onStudentIdChange, onAnswerChange, onInspect, onClear, onGoToRace,
}: RaceDashboardProps) {
  const summary = summarizeRaceHistory(history)
  const [attemptedExport, setAttemptedExport] = useState(false)
  const missingStudentId = attemptedExport && !studentId.trim()
  const hasData = history.length > 0 || Object.values(answers).some(answer => answer.trim().length > 0)

  return <div className="dashboard">
    <section className="summary-grid" aria-label="สรุปภาพรวมการแข่งขัน">
      <article className="panel summary-card">
        <div className="summary-card-head">
          <span className="icon-tile mint"><Icon name="flag" size={18}/></span>
          <span className="summary-label">รอบที่แข่งจบ</span>
        </div>
        <strong className="summary-value" data-testid="dashboard-rounds">{formatNumber(summary.totalRounds)} รอบ</strong>
        <p className="summary-sub">{summary.totalRounds ? 'บันทึกอัตโนมัติทุกครั้งที่มีม้าเข้าเส้นชัย' : 'ยังไม่มีรอบที่แข่งจบ'}</p>
      </article>
      <article className="panel summary-card">
        <div className="summary-card-head">
          <span className="icon-tile peach"><Icon name="target" size={18}/></span>
          <span className="summary-label">ทายถูกทั้งหมด</span>
        </div>
        <strong className="summary-value" data-testid="dashboard-correct">
          {summary.totalRounds ? `${formatNumber(summary.correctCount)} / ${formatNumber(summary.totalRounds)} รอบ` : '–'}
        </strong>
        <p className="summary-sub">{summary.accuracy !== null ? `คิดเป็น ${formatPercent(summary.accuracy)}` : 'รอผลการแข่งขันรอบแรก'}</p>
      </article>
      <article className="panel summary-card">
        <div className="summary-card-head">
          <span className="icon-tile yellow"><Icon name="trophy" size={18}/></span>
          <span className="summary-label">ม้าที่ชนะบ่อยสุด</span>
        </div>
        <div className="summary-value top-winners" data-testid="dashboard-top-winners">
          {summary.topWinners.length > 0 ? summary.topWinners.map(horse => (
            <HorseNumber key={horse} horse={horse} onInspect={onInspect}/>
          )) : <strong>–</strong>}
        </div>
        <p className="summary-sub">
          {summary.topWinCount > 0
            ? `${summary.topWinners.length > 1 ? 'ชนะเท่ากัน' : 'ชนะ'} ${formatNumber(summary.topWinCount)} รอบ`
            : 'ยังไม่มีผู้ชนะ'}
        </p>
      </article>
    </section>

    <section className="panel table-panel dashboard-history" aria-labelledby="dashboard-history-title">
      <div className="panel-heading dashboard-heading">
        <div className="heading-with-icon">
          <span className="icon-tile neutral"><Icon name="table"/></span>
          <h2 id="dashboard-history-title">บันทึกผลการแข่งแต่ละรอบ</h2>
        </div>
        <button type="button" className="text-button clear-history-button" disabled={history.length === 0} onClick={onClear}>
          <Icon name="reset" size={15}/> ล้างประวัติ
        </button>
      </div>

      {history.length === 0 ? (
        <div className="dashboard-empty">
          <p>เลือกม้า เขียนเหตุผล และแข่งให้จบหนึ่งรอบ ผลการแข่งขันจะปรากฏที่นี่</p>
          <button type="button" className="primary-button" onClick={onGoToRace}>
            <Icon name="flag" size={18}/> ไปหน้าแข่งม้า
          </button>
        </div>
      ) : (
        <div className="table-scroll" tabIndex={0} role="region" aria-label="ตารางบันทึกผลการแข่งขันแต่ละรอบ">
          <table className="history-table">
            <thead>
              <tr>
                <th scope="col">รอบที่</th>
                <th scope="col">ม้าที่เลือก</th>
                <th scope="col">ม้าที่ชนะ</th>
                <th scope="col">จำนวนทอย</th>
                <th scope="col" className="reason-col">เหตุผลที่เลือก</th>
              </tr>
            </thead>
            <tbody>
              {history.map(item => (
                <tr key={item.round}>
                  <td><strong>{formatNumber(item.round)}</strong></td>
                  <td>
                    <HorseNumber horse={item.predicted} onInspect={onInspect} label={`ดูคู่แต้มของม้าที่เลือก หมายเลข ${item.predicted}`}/>
                  </td>
                  <td>
                    <div className="winner-cell">
                      <HorseNumber horse={item.winner} onInspect={onInspect} label={`ดูคู่แต้มของม้าที่ชนะ หมายเลข ${item.winner}`}/>
                      <span className={'result-badge ' + (item.correct ? 'is-correct' : 'is-miss')}>
                        {item.correct ? 'ทายถูก' : 'ทายไม่ถูก'}
                      </span>
                    </div>
                  </td>
                  <td className="rolls-cell">
                    <strong>{formatNumber(item.rolls)} ครั้ง</strong>
                    <span className="rolls-finish">เส้นชัย {formatNumber(item.finish)} ช่อง</span>
                  </td>
                  <td className="reason-cell">{item.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>

    <form className="panel reflection-panel" aria-labelledby="reflection-title" onSubmit={event => {
      event.preventDefault()
      if (hasData) downloadCsv(buildHistoryCsv(history, studentId, answers))
    }}>
      <div className="panel-heading">
        <div className="heading-with-icon">
          <span className="icon-tile yellow"><Icon name="bulb"/></span>
          <h2 id="reflection-title">คำถามชวนคิดหลังแข่ง</h2>
        </div>
      </div>
      <div className="reflection-questions">
        {REFLECTION_QUESTIONS.map(({ id, prompt }) => (
          <label key={id} className="reflection-question">
            <span><strong>{id}</strong> {prompt}</span>
            <textarea id={`answer-${id}`} rows={3} value={answers[id] ?? ''}
              onChange={event => onAnswerChange(id, event.target.value)}/>
          </label>
        ))}
      </div>
      <div className="export-controls">
        <div className="field">
          <label htmlFor="student-id">เลขประจำตัวนักเรียน</label>
          <input id="student-id" type="text" inputMode="numeric" autoComplete="off" required
            pattern={'.*\\S.*'} value={studentId} onChange={event => onStudentIdChange(event.target.value)}
            aria-invalid={missingStudentId || undefined} aria-describedby={missingStudentId ? 'student-id-error' : undefined}
            onInvalid={event => {
              event.preventDefault()
              setAttemptedExport(true)
              event.currentTarget.focus()
            }}/>
          {missingStudentId && <p id="student-id-error" role="alert">กรุณากรอกเลขประจำตัวนักเรียนก่อนส่งออก CSV</p>}
        </div>
        <button type="submit" className="outline-button export-button" disabled={!hasData}>
          <Icon name="download" size={16}/> ส่งออก CSV
        </button>
      </div>
    </form>
  </div>
}
