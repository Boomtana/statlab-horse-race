import { HORSES, OUTCOME_COUNT, getTheoreticalProbability, getOutcomePairs } from '../lib/probability'
import { formatNumber, formatPercent } from '../lib/format'
import type { ExperimentState } from '../lib/simulation'
import { HorseNumber } from './RaceTrack'
import { Icon } from './Icon'

interface ChartProps {
  experiment: ExperimentState
  revealed: boolean
  onInspect: (horse: number) => void
}

export function DistributionChart({ experiment, revealed, onInspect }: ChartProps) {
  const { counts, total } = experiment
  const data = HORSES.map(horse => ({
    horse, empirical: total ? counts[horse - 1] / total : 0, theory: getTheoreticalProbability(horse),
  }))
  // Small samples can produce one very tall bar. Always leave room up to 100%.
  const maximum = Math.max(0.20, ...data.map(item => item.empirical))
  const step = Math.ceil(maximum * 100 / 4 / 5) * 5
  const top = step * 4
  return <section className="panel distribution" aria-labelledby="distribution-title">
    <div className="panel-heading"><div className="heading-with-icon"><span className="icon-tile mint"><Icon name="chart"/></span><h2 id="distribution-title">การแจกแจงของผลรวม</h2></div>
      <span className="status-tag">ทอย <strong data-testid="experiment-total">{formatNumber(total)}</strong> ครั้ง</span></div>
    <div className="legend"><span><i className="legend-sample"/>ความถี่สัมพัทธ์</span>{revealed && <span><i className="legend-theory"/>ความน่าจะเป็นทางทฤษฎี</span>}</div>
    <div className="chart-scroll" tabIndex={0} role="region" aria-label="กราฟแท่งของผลรวม 1 ถึง 12 เลื่อนแนวนอนได้">
      <div className="chart">
        <div className="chart-axis" aria-hidden="true">{[4, 3, 2, 1, 0].map(n => <span key={n}>{n * step}%</span>)}</div>
        <div className="chart-plot">
          <div className="chart-grid" aria-hidden="true">{[0, 1, 2, 3, 4].map(n => <i key={n}/>)}</div>
          {data.map(({ horse, empirical, theory }) => <button type="button" className="bar-column" key={horse} onClick={() => onInspect(horse)}
            aria-label={`ผลรวม ${horse} ${total ? `ความถี่สัมพัทธ์ ${formatPercent(empirical)}` : 'ยังไม่มีข้อมูลการทดลอง'}${revealed ? ` ทฤษฎี ${formatPercent(theory)}` : ''} ดูคู่แต้ม`}>
            <span className="bar-group"><i className="bar-sample" style={{ height: `${empirical * 10000 / top}%` }}/>
              {revealed && <i className="bar-theory" style={{ height: `${theory * 10000 / top}%` }}/>}</span>
            <b>{horse}</b>
          </button>)}
        </div>
      </div>
    </div>
    <div className="x-axis">ผลรวมแต้มลูกเต๋า (x)</div>
    <div className="chart-note">{!total ? 'เริ่มทอยเพื่อดูกราฟจากข้อมูลของเรา' : !revealed ? 'กด “เฉลยแนวคิด” เพื่อเพิ่มแท่งความน่าจะเป็นทางทฤษฎี' : 'แตะผลรวมในกราฟเพื่อสำรวจคู่แต้ม'}</div>
  </section>
}

function formatDifference(value: number): { text: string; tone: '' | 'diff-positive' | 'diff-negative' } {
  const rounded = Number(value.toFixed(4))
  if (rounded > 0) return { text: `+${rounded.toFixed(4)}`, tone: 'diff-positive' }
  if (rounded < 0) return { text: rounded.toFixed(4), tone: 'diff-negative' }
  return { text: '0.0000', tone: '' }
}

export function FrequencyTable({ experiment: { counts, total }, revealed, onInspect }: ChartProps) {
  const rows = HORSES.map(horse => {
    const count = counts[horse - 1]
    const empirical = total ? count / total : 0
    const pairs = getOutcomePairs(horse).length
    const theory = getTheoreticalProbability(horse)
    const diff = total ? theory - empirical : 0
    return { horse, count, empirical, pairs, theory, diff }
  })
  const totalAbsDiff = total ? rows.reduce((sum, row) => sum + Math.abs(row.diff), 0) : 0
  return <section className="panel table-panel" aria-labelledby="frequency-title">
    <div className="panel-heading"><div className="heading-with-icon"><span className="icon-tile neutral"><Icon name="table"/></span><h2 id="frequency-title">ตารางผลการทดลอง</h2></div></div>
    <div className="table-scroll" tabIndex={0} role="region" aria-label="ตารางความถี่ของผลรวม">
      <table><thead><tr><th scope="col">ผลรวม x</th><th scope="col">จำนวนครั้ง</th><th scope="col">ความถี่สัมพัทธ์</th>{revealed && <><th scope="col">P(X = x)</th><th scope="col" className="diff-header" title="P(X = x) - ความถี่สัมพัทธ์">ผลต่างความน่าจะเป็น<br/>ตามทฤษฎี</th></>}</tr></thead>
        <tbody>{rows.map(({ horse, count, empirical, pairs, theory, diff }) => {
          const formattedDiff = total ? formatDifference(diff) : null
          return <tr key={horse}>
            <th scope="row"><button type="button" className="table-horse" onClick={() => onInspect(horse)} aria-label={`ดูคู่แต้มของม้า ${horse}`}><HorseNumber horse={horse}/></button></th>
            <td>{formatNumber(count)}</td><td>{total ? empirical.toFixed(4) : '–'}</td>
            {revealed && <>
              <td>{pairs}/{OUTCOME_COUNT} <span className="theory-decimal">({theory.toFixed(4)})</span></td>
              <td className={formattedDiff?.tone || undefined}>{formattedDiff ? formattedDiff.text : '–'}</td>
            </>}
          </tr>
        })}</tbody>
        <tfoot><tr><th scope="row">รวม</th><td>{formatNumber(total)}</td><td>{total ? '1.0000' : '–'}</td>{revealed && <><td>{OUTCOME_COUNT}/{OUTCOME_COUNT} (1.0000)</td><td>{total ? <><span className="diff-abs-total" title="ผลรวมค่าสัมบูรณ์ของผลต่างแต่ละแถว">Σ|ผลต่าง| {totalAbsDiff.toFixed(4)}</span><span className="diff-signed-total" title="ผลรวมเชิงพีชคณิตของผลต่างแต่ละแถว">0.0000</span></> : '–'}</td></>}</tr></tfoot>
      </table>
    </div>
  </section>
}
