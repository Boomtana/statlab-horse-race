import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { getOutcomePairs, getTheoreticalProbability, HORSES, OUTCOME_COUNT } from '../lib/probability'
import { HorseNumber, HorseSprite } from './RaceTrack'
import { Icon } from './Icon'

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const previousFocus = document.activeElement
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true })
    }
  }, [])
  return <dialog ref={ref} className="modal" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="modal-inner"><div className="modal-heading"><h2 id={titleId}>{title}</h2>
      <button type="button" className="square-button" aria-label="ปิดหน้าต่าง" autoFocus onClick={onClose}><Icon name="close"/></button></div>
      {children}
    </div>
  </dialog>
}

export function HorseDetails({ horse, onClose }: { horse: number; onClose: () => void }) {
  const pairs = getOutcomePairs(horse)
  return <Modal title={`สำรวจม้าหมายเลข ${horse}`} onClose={onClose}>
    <div className="horse-detail-top"><div className="detail-sprite"><HorseSprite horse={horse}/></div><div><span>ผลรวมของแต้มลูกเต๋า</span><strong>X = {horse}</strong></div></div>
    <h3>คู่แต้มที่ให้ผลรวม {horse}</h3>
    <p className="muted">ในวงเล็บเรียงแต้มเป็น (ลูกที่ 1, ลูกที่ 2)</p>
    {pairs.length ? <ul className="pair-list">{pairs.map(([a, b]) => <li key={a}>({a}, {b})</li>)}</ul> :
      <p className="empty-pairs">ไม่มีคู่แต้มที่ให้ผลรวม 1 เพราะแต้มต่ำสุดคือ 1 + 1 = 2</p>}
    <div className="probability-result"><span>โอกาสที่ม้า {horse} จะเดินในการทอยหนึ่งครั้ง</span>
      <strong>P(X = {horse}) = {pairs.length}/{OUTCOME_COUNT} <small>{pairs.length === 0 ? '=' : '≈'}</small> {getTheoreticalProbability(horse).toFixed(4)}</strong></div>
    <p className="muted small">ลูกเต๋าอิสระ 2 ลูกให้คู่แต้มแบบมีลำดับ 36 คู่ แต่ละคู่มีโอกาสเท่ากัน</p>
  </Modal>
}

export function Help({ onClose }: { onClose: () => void }) {
  return <Modal title="วิธีเล่น" onClose={onClose}>
    <p>ให้ X เป็นผลรวมของแต้มบนลูกเต๋ามาตรฐาน 2 ลูกที่ทอยอย่างอิสระ แต่ละหน้าออกได้เท่า ๆ กัน</p>
    <h3><Icon name="flag"/> แข่งม้า</h3>
    <ol className="help-list"><li>เลือกม้าที่คิดว่าจะชนะ แล้วเขียนเหตุผลสั้น ๆ</li><li>กำหนดเส้นชัย 5–30 ช่องก่อนเริ่ม หรือใช้ระยะเริ่มต้น 10 ช่อง</li><li>ทอยเองหรือเปิดแข่งอัตโนมัติ ม้าหมายเลขเท่ากับผลรวมเดิน 1 ช่อง ตัวแรกที่ถึงเส้นชัยจะชนะ</li></ol>
    <h3><Icon name="flasks"/> ทดลองการทอย</h3>
    <p>ลองทอย 1 ครั้ง แล้วเพิ่มเป็น 10, 100 หรือ 1,000 ครั้งต่อชุด สังเกตว่ากราฟเปลี่ยนไปอย่างไร กด “เฉลยแนวคิด” เมื่อต้องการเทียบกับทฤษฎีและสำรวจคู่แต้ม</p>
    <h3><Icon name="trophy"/> สรุปผลการแข่ง</h3>
    <p>ดูคำทายและผลแต่ละรอบ ตอบคำถามชวนคิด แล้วกรอกเลขประจำตัวนักเรียนเพื่อส่งออกผลและคำตอบในไฟล์ CSV เดียว</p>
    <p className="help-note">สลับโหมดได้โดยเก็บผลเดิมไว้ การแข่งอัตโนมัติจะพักเมื่อออกจากสนาม</p>
  </Modal>
}

const dieFaces = [1, 2, 3, 4, 5, 6] as const

function RaceTheoryViews({ onInspect }: { onInspect: (horse: number) => void }) {
  const [view, setView] = useState<'distribution' | 'sample-space'>('distribution')

  return <>
    <div className="theory-view-options" role="group" aria-label="เลือกมุมมองทฤษฎี">
      <button type="button" className="outline-button" aria-pressed={view === 'distribution'} onClick={() => setView('distribution')}>
        ตารางความน่าจะเป็น
      </button>
      <button type="button" className="outline-button" aria-pressed={view === 'sample-space'} onClick={() => setView('sample-space')}>
        ปริภูมิตัวอย่าง
      </button>
    </div>
    {view === 'distribution' ? <>
      <h3>การแจกแจงความน่าจะเป็นของ X</h3>
      <p>คู่แต้มแบบมีลำดับทั้ง 36 คู่มีโอกาสเท่ากัน จึงหา P(X = x) ได้จากจำนวนคู่ที่ให้ผลรวม x หารด้วย 36</p>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="ตารางการแจกแจงความน่าจะเป็น"><table>
        <thead><tr><th scope="col">ผลรวม x</th><th scope="col">จำนวนคู่</th><th scope="col">เศษส่วน</th><th scope="col">ทศนิยม (4 ตำแหน่ง)</th></tr></thead>
        <tbody>{HORSES.map(horse => <tr key={horse}><th scope="row"><HorseNumber horse={horse} onInspect={onInspect} label={`สำรวจคู่แต้มของผลรวม ${horse}`}/></th>
          <td>{getOutcomePairs(horse).length}</td><td>{getOutcomePairs(horse).length}/36</td><td>{getTheoreticalProbability(horse).toFixed(4)}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row">รวม</th><td>36</td><td>36/36</td><td>1.0000</td></tr></tfoot>
      </table></div>
    </> : <>
      <h3>ปริภูมิตัวอย่าง (Sample Space)</h3>
      <p>ผลลัพธ์ทั้ง {OUTCOME_COUNT} แบบเขียนเป็น (แต้มลูกที่ 1, แต้มลูกที่ 2) โดยแต่ละแถวมีแต้มลูกที่ 1 เท่ากัน</p>
      <div className="table-scroll sample-space" tabIndex={0} role="region" aria-label="คู่แต้มของลูกเต๋าสองลูก">
        <ul>{dieFaces.map(first => (
          <li key={first}>{dieFaces.map(second => `(${first}, ${second})`).join(', ')}</li>
        ))}</ul>
      </div>
    </>}
  </>
}

export function ConceptPanel({ rolled, revealed, onToggle, onInspect }: {
  rolled: boolean; revealed: boolean; onToggle: () => void; onInspect: (horse: number) => void
}) {
  return <section className="panel concepts" aria-labelledby="concept-title">
    <div className="concept-header"><div className="heading-with-icon"><span className="icon-tile yellow"><Icon name="book"/></span><h2 id="concept-title">เทียบกับทฤษฎี</h2></div>
      <button className="outline-button reveal" type="button" disabled={!rolled} onClick={onToggle} aria-expanded={revealed} aria-controls="theory-section" title={!rolled ? 'ลองทอยอย่างน้อย 1 ครั้งในโหมดนี้ก่อน' : undefined}>
        <Icon name={!rolled ? 'lock' : 'book'} size={16}/>{revealed ? 'ซ่อนเฉลย' : 'เฉลยแนวคิด'}
      </button>
    </div>
    <div className="theory-section" id="theory-section" hidden={!revealed}>
      {revealed && <RaceTheoryViews onInspect={onInspect}/>}
    </div>
    <p className="concept-footnote"><Icon name="help" size={17}/>{revealed ? 'P(X = x) บอกโอกาสที่ผลรวม x จะออกในการทอยหนึ่งครั้ง ส่วนโอกาสที่ม้า x จะชนะการแข่งขันขึ้นอยู่กับผลการทอยหลายครั้งและระยะเส้นชัย' : 'ทอยอย่างน้อย 1 ครั้ง แล้วกด “เฉลยแนวคิด” เพื่อสำรวจผลที่เป็นไปได้ของลูกเต๋าสองลูก'}</p>
  </section>
}
