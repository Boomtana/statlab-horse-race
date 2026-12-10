import { formatNumber, formatPercent } from '../lib/format'
import { buildHistoryCsv, summarizeRaceHistory, type RaceRoundRecord } from '../lib/history'
import { Icon } from './Icon'
import { HorseNumber } from './RaceTrack'

interface RaceDashboardProps {
  history: readonly RaceRoundRecord[]
  onInspect: (horse: number) => void
  onClear: () => void
  onGoToRace: () => void
}

function downloadCsv(history: readonly RaceRoundRecord[]) {
  const csv = buildHistoryCsv(history)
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

export function RaceDashboard({ history, onInspect, onClear, onGoToRace }: RaceDashboardProps) {
  const summary = summarizeRaceHistory(history)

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
            <button key={horse} type="button" className="table-horse" onClick={() => onInspect(horse)} aria-label={`ดูคู่แต้มของม้า ${horse}`}>
              <HorseNumber horse={horse}/>
            </button>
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
        <div className="dashboard-actions">
          <button type="button" className="outline-button export-button" disabled={history.length === 0} onClick={() => downloadCsv(history)}>
            <Icon name="download" size={16}/> ส่งออก CSV
          </button>
          <button type="button" className="text-button clear-history-button" disabled={history.length === 0} onClick={onClear}>
            <Icon name="reset" size={15}/> ล้างประวัติ
          </button>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="dashboard-empty">
          <p>ยังไม่มีประวัติการแข่งขัน ลองเลือกม้า เขียนเหตุผล และแข่งให้จบอย่างน้อย 1 รอบ แล้วกลับมาดูผลสรุปและคำตอบของแต่ละรอบที่นี่</p>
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
                    <button type="button" className="table-horse" onClick={() => onInspect(item.predicted)} aria-label={`ดูคู่แต้มของม้าที่เลือก หมายเลข ${item.predicted}`}>
                      <HorseNumber horse={item.predicted}/>
                    </button>
                  </td>
                  <td>
                    <div className="winner-cell">
                      <button type="button" className="table-horse" onClick={() => onInspect(item.winner)} aria-label={`ดูคู่แต้มของม้าที่ชนะ หมายเลข ${item.winner}`}>
                        <HorseNumber horse={item.winner}/>
                      </button>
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
  </div>
}
