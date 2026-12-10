import { useEffect, useId, useRef, type ReactNode } from 'react'
import { getOutcomePairs, getTheoreticalProbability, HORSES, OUTCOME_COUNT } from '../lib/probability'
import { HorseNumber, HorseSprite } from './RaceTrack'
import { Icon } from './Icon'

const questions = [
  ['ทำไมม้า 1 ไม่เดิน?', 'ลูกเต๋าแต่ละลูกมีแต้มต่ำสุด 1 ผลรวมแต้มต่ำสุดจากลูกเต๋า 2 ลูก คือ 1 + 1 = 2 จึงไม่มีคู่แต้มใดให้ผลรวม 1'],
  ['ทำไมม้า 7 เดินบ่อยกว่าม้า 12?', 'ผลรวม 7 เกิดได้ 6 คู่ ได้แก่ (1, 6) (6, 1) (2, 5) (5, 2) (3, 4) (4, 3) และผลรวม 12 เกิดได้เพียงคู่ (6, 6) ม้าหมายเลข 7 จึงมีโอกาสเดินต่อการทอยหนึ่งครั้งมากกว่าม้า 12'],
  ['เมื่อเพิ่มจำนวนครั้งที่ทอย ความถี่สัมพัทธ์เปลี่ยนอย่างไร?', 'เมื่อทอยมากขึ้น ความถี่สัมพัทธ์ของแต่ละผลรวมมีแนวโน้มเข้าใกล้ความน่าจะเป็นทางทฤษฎี ระยะห่างยังเพิ่มขึ้นหรือลดลงได้ในการทอยแต่ละครั้ง'],
]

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
    <p>ลองทอย 1 ครั้ง แล้วเพิ่มเป็น 10, 100 หรือ 1,000 ครั้งต่อชุด เปรียบเทียบกราฟของแต่ละชุดกับทฤษฎีโดยกด “เฉลยแนวคิด” หลังทอย</p>
    <p className="help-note">แตะลู่ม้าหรือผลรวมในกราฟเพื่อดูคู่แต้ม สลับโหมดได้โดยเก็บผลเดิมไว้ การแข่งอัตโนมัติจะพักเมื่อออกจากสนาม</p>
  </Modal>
}

export function ConceptPanel({ rolled, revealed, showDistribution, onToggle, onInspect }: {
  rolled: boolean; revealed: boolean; showDistribution: boolean; onToggle: () => void; onInspect: (horse: number) => void
}) {
  return <section className="panel concepts" aria-labelledby="concept-title">
    <div className="concept-header"><div className="heading-with-icon"><span className="icon-tile yellow"><Icon name="bulb"/></span><h2 id="concept-title">คำถามชวนคิด</h2></div>
      {showDistribution && <button className="outline-button reveal" type="button" disabled={!rolled} onClick={onToggle} aria-expanded={revealed} aria-controls="theory-section" title={!rolled ? 'ลองทอยอย่างน้อย 1 ครั้งในโหมดนี้ก่อน' : undefined}>
        <Icon name={!rolled ? 'lock' : 'book'} size={16}/>{revealed ? 'ซ่อนเฉลย' : 'เฉลยแนวคิด'}
      </button>}
    </div>
    <div className="questions">{questions.map(([q, answer], i) => <div key={q}><span className="q-number">{i + 1}</span><div><h3>{q}</h3>{revealed && <p>{answer}</p>}</div></div>)}</div>
    <div className="theory-section" id="theory-section" hidden={!revealed || !showDistribution}>
      {revealed && showDistribution && <><h3>การแจกแจงความน่าจะเป็นของ X</h3><p>คู่แต้มแบบมีลำดับทั้ง 36 คู่มีโอกาสเท่ากัน จึงหา P(X = x) ได้จากจำนวนคู่ที่ให้ผลรวม x หารด้วย 36</p>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="ตารางการแจกแจงความน่าจะเป็น"><table>
          <thead><tr><th scope="col">ผลรวม x</th><th scope="col">จำนวนคู่</th><th scope="col">เศษส่วน</th><th scope="col">ทศนิยม (4 ตำแหน่ง)</th></tr></thead>
          <tbody>{HORSES.map(horse => <tr key={horse}><th scope="row"><button type="button" className="table-horse" onClick={() => onInspect(horse)} aria-label={`สำรวจคู่แต้มของผลรวม ${horse}`}><HorseNumber horse={horse}/></button></th>
            <td>{getOutcomePairs(horse).length}</td><td>{getOutcomePairs(horse).length}/36</td><td>{getTheoreticalProbability(horse).toFixed(4)}</td></tr>)}</tbody>
          <tfoot><tr><th scope="row">รวม</th><td>36</td><td>36/36</td><td>1.0000</td></tr></tfoot>
        </table></div></>}
    </div>
    <p className="concept-footnote"><Icon name="help" size={17}/>{rolled ? 'P(X = x) บอกโอกาสที่ผลรวม x จะออกในการทอยหนึ่งครั้ง ส่วนโอกาสที่ม้า x จะชนะการแข่งขันขึ้นอยู่กับผลการทอยหลายครั้งและระยะเส้นชัย' : 'ลองทอยอย่างน้อย 1 ครั้งในโหมดนี้ เพื่อเปิดเฉลยแนวคิดและตารางความน่าจะเป็น'}</p>
  </section>
}
