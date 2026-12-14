import { useCallback, useEffect, useRef, useState } from 'react'
import { ConceptPanel, Help, HorseDetails } from './components/Concepts'
import { DiceDisplay } from './components/DiceDisplay'
import { DistributionChart, FrequencyTable } from './components/DistributionChart'
import { Icon, Logo } from './components/Icon'
import { RaceDashboard } from './components/RaceDashboard'
import { RaceTrack } from './components/RaceTrack'
import { rollTwoDice } from './lib/dice'
import { formatNumber } from './lib/format'
import { appendRaceRound, type RaceRoundRecord, type ReflectionAnswers } from './lib/history'
import { HORSES } from './lib/probability'
import { applyExperimentRolls, applyRollToRace, createExperiment, createRace } from './lib/simulation'

type Mode = 'race' | 'experiment' | 'dashboard'
const ANIMATION_MS = 220
const AUTO_DELAY_MS = 420

export default function App() {
  const [mode, setMode] = useState<Mode>('race')
  const [race, setRace] = useState(() => createRace())
  const [raceId, setRaceId] = useState(1)
  const [raceHistory, setRaceHistory] = useState<readonly RaceRoundRecord[]>([])
  const [studentId, setStudentId] = useState('')
  const [answers, setAnswers] = useState<ReflectionAnswers>({})
  const [experiment, setExperiment] = useState(createExperiment)
  const [prediction, setPrediction] = useState<number | null>(null)
  const [reason, setReason] = useState('')
  const [raceTheory, setRaceTheory] = useState(false)
  const [experimentTheory, setExperimentTheory] = useState(false)
  const [auto, setAuto] = useState(false)
  const [animation, setAnimation] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [rolling, setRolling] = useState(false)
  const [detail, setDetail] = useState<number | 'help' | null>(null)
  const [lastBatch, setLastBatch] = useState(0)
  const animationTimer = useRef<number | null>(null)
  const autoTimer = useRef<number | null>(null)
  const autoActive = useRef(false)
  const recordedRaceId = useRef<number | null>(null)
  const canRace = prediction !== null && reason.trim().length > 0 && race.winner === null
  const predictionLocked = race.total > 0 || auto

  const clearAnimation = useCallback(() => {
    if (animationTimer.current !== null) window.clearTimeout(animationTimer.current)
    animationTimer.current = null
    setRolling(false)
  }, [])

  const stopAuto = useCallback(() => {
    autoActive.current = false
    if (autoTimer.current !== null) window.clearTimeout(autoTimer.current)
    autoTimer.current = null
    setAuto(false)
  }, [])

  useEffect(() => () => {
    if (animationTimer.current !== null) window.clearTimeout(animationTimer.current)
    if (autoTimer.current !== null) window.clearTimeout(autoTimer.current)
  }, [])

  const animateRoll = useCallback(() => {
    if (!animation) return
    if (animationTimer.current !== null) window.clearTimeout(animationTimer.current)
    setRolling(true)
    animationTimer.current = window.setTimeout(clearAnimation, ANIMATION_MS)
  }, [animation, clearAnimation])

  const advanceRace = useCallback(() => {
    if (!canRace || animationTimer.current !== null) return
    const roll = rollTwoDice()
    setRace(previous => applyRollToRace(previous, roll))
    animateRoll()
  }, [canRace, animateRoll])

  // One pending timeout per committed roll. A winner never schedules a new throw.
  useEffect(() => {
    if (!auto || mode !== 'race') return
    if (race.winner !== null) {
      stopAuto()
      return
    }
    autoTimer.current = window.setTimeout(() => {
      autoTimer.current = null
      if (!autoActive.current) return
      if (animationTimer.current !== null) clearAnimation()
      advanceRace()
    }, AUTO_DELAY_MS)
    return () => {
      if (autoTimer.current !== null) window.clearTimeout(autoTimer.current)
      autoTimer.current = null
    }
  }, [auto, mode, race.total, race.winner, advanceRace, clearAnimation, stopAuto])

  // Record each completed race once, even under React StrictMode double-invocation.
  useEffect(() => {
    if (race.winner === null || prediction === null) return
    if (recordedRaceId.current === raceId) return
    recordedRaceId.current = raceId
    setRaceHistory(previous => appendRaceRound(previous, {
      predicted: prediction,
      winner: race.winner!,
      rolls: race.total,
      finish: race.finish,
      reason,
    }))
  }, [race.winner, race.total, race.finish, prediction, reason, raceId])

  function toggleAuto() {
    if (autoActive.current) { stopAuto(); return }
    if (!canRace || animationTimer.current !== null) return
    autoActive.current = true
    setAuto(true)
    advanceRace()
  }

  function changeMode(next: Mode) {
    if (next === mode) return
    stopAuto()
    clearAnimation()
    setMode(next)
  }

  function resetRace() {
    stopAuto()
    clearAnimation()
    setRace(createRace(race.finish))
    setRaceId(id => id + 1)
    setPrediction(null)
    setReason('')
    setRaceTheory(false)
  }

  function resetExperiment() {
    clearAnimation()
    setExperiment(createExperiment())
    setExperimentTheory(false)
    setLastBatch(0)
  }

  function experimentRolls(count: number) {
    if (animationTimer.current !== null) return
    const rolls = Array.from({ length: count }, () => rollTwoDice())
    setExperiment(previous => applyExperimentRolls(previous, rolls))
    setLastBatch(count)
    if (count === 1) animateRoll()
  }

  function openDetail(value: number | 'help') {
    const revealed = mode === 'experiment' ? experimentTheory : raceTheory
    if (typeof value === 'number' && !revealed) return
    stopAuto()
    setDetail(value)
  }

  return <div className={animation ? 'app' : 'app no-motion'}>
    <a href="#activity" className="skip-link">ข้ามไปยังกิจกรรม</a>
    <header className="topbar"><div className="topbar-inner">
      <div className="brand"><Logo/><span className="wordmark" lang="en">StatLab</span><span className="brand-divider"/><span className="brand-th">ห้องทดลองสถิติ</span></div>
      <div className="header-controls">
        <button type="button" role="switch" aria-checked={animation} aria-label="แอนิเมชัน" className="motion-control" onClick={() => { clearAnimation(); setAnimation(!animation) }}>
          <span className={'switch' + (animation ? ' on' : '')}><i/></span><span>แอนิเมชัน</span></button>
        <span className="control-divider"/>
        <button className="help-button" type="button" onClick={() => openDetail('help')}><Icon name="help" size={17}/> วิธีเล่น</button>
      </div>
    </div></header>
    <main className="page">
      <section className="hero" aria-labelledby="hero-title"><div className="hero-art" aria-hidden="true"/><div className="hero-content">
        <span className="subject-tag"><Icon name="book" size={15}/> คณิตศาสตร์ ม.6</span>
        <h1 id="hero-title">สนามม้าความน่าจะเป็น</h1>
        <p>สำรวจตัวแปรสุ่มแบบไม่ต่อเนื่อง<br className="mobile-break"/> ผ่านผลรวมของลูกเต๋า 2 ลูก</p>
      </div></section>
      <nav className="mode-bar" aria-label="โหมดกิจกรรม" id="activity">
        <button type="button" className={mode === 'race' ? 'selected' : ''} aria-pressed={mode === 'race'} onClick={() => changeMode('race')}><Icon name="flag" size={20}/> แข่งม้า</button>
        <button type="button" className={mode === 'experiment' ? 'selected' : ''} aria-pressed={mode === 'experiment'} onClick={() => changeMode('experiment')}><Icon name="flasks" size={20}/> ทดลองการทอย</button>
        <button type="button" className={mode === 'dashboard' ? 'selected' : ''} aria-pressed={mode === 'dashboard'} onClick={() => changeMode('dashboard')}><Icon name="trophy" size={20}/> สรุปผลการแข่ง{raceHistory.length > 0 && <span className="mode-badge">{formatNumber(raceHistory.length)}</span>}</button>
      </nav>
      {mode === 'race' ? <div className="activity-grid race-layout">
        <RaceTrack race={race} predicted={prediction} auto={auto} onInspect={raceTheory ? openDetail : undefined} onFinishChange={finish => { if (!predictionLocked) setRace(createRace(finish)) }}/>
        <aside className="sidebar" aria-label="ทำนายและควบคุมการแข่งขัน">
          <section className="panel prediction"><div className="panel-heading"><div className="heading-with-icon"><span className="icon-tile peach"><Icon name="target"/></span><h2>ทายผลก่อนแข่ง</h2></div></div>
            <div className="field"><label htmlFor="pick">ม้าที่คิดว่าจะชนะ</label><div className="select-wrap"><select id="pick" value={prediction ?? ''} disabled={predictionLocked} onChange={event => setPrediction(event.target.value ? Number(event.target.value) : null)}>
              <option value="">เลือกหมายเลขม้า</option>{HORSES.map(horse => <option value={horse} key={horse}>ม้าหมายเลข {horse}</option>)}
              </select><Icon name="chevron" size={16}/></div></div>
            <div className="field"><label htmlFor="reason">เหตุผลที่เลือก</label><textarea id="reason" rows={2} maxLength={280} value={reason} disabled={predictionLocked} onChange={event => setReason(event.target.value)} placeholder="ฉันคิดว่าม้าตัวนี้จะชนะ เพราะ…"/></div>
          </section>
          <section className="panel control-panel"><div className="panel-heading"><div className="heading-with-icon"><span className="icon-tile mint"><Icon name="dice"/></span><h2>ทอยลูกเต๋า</h2></div></div>
            <DiceDisplay roll={race.lastRoll} rolling={rolling} race/>
            {race.winner !== null && <div className="winner" role="status"><Icon name="trophy" size={26}/><div><strong>ม้าหมายเลข {race.winner} ชนะ!</strong><span>ถึงเส้นชัยใน {formatNumber(race.total)} ครั้ง · {race.winner === prediction ? 'ทายถูกแล้ว' : `คุณทายม้า ${prediction}`}</span></div></div>}
            <button className="primary-button" type="button" disabled={!canRace || rolling || auto} onClick={() => { if (!autoActive.current) advanceRace() }}><Icon name="dice" size={18}/> ทอย 1 ครั้ง</button>
            <button className="outline-button auto-button" type="button" disabled={!auto && (!canRace || rolling)} onClick={toggleAuto}><Icon name={auto ? 'pause' : 'play'} size={16}/>{auto ? 'หยุดอัตโนมัติ' : 'แข่งอัตโนมัติ'}</button>
            {!predictionLocked && !canRace && <p className="control-hint">เลือกม้าและเขียนเหตุผลเพื่อเริ่มทอย</p>}
            <button className="text-button reset-button" type="button" onClick={resetRace}><Icon name="reset" size={15}/> เริ่มการแข่งขันใหม่</button>
          </section>
        </aside>
      </div> : mode === 'experiment' ? <div className="activity-grid experiment-layout">
        <div className="data-column"><DistributionChart experiment={experiment} revealed={experimentTheory} onInspect={openDetail}/><FrequencyTable experiment={experiment} revealed={experimentTheory} onInspect={openDetail}/></div>
        <aside className="sidebar" aria-label="ควบคุมการทดลอง">
          <section className="panel experiment-controls"><div className="panel-heading"><div className="heading-with-icon"><span className="icon-tile peach"><Icon name="flasks"/></span><h2>ทดลองการทอย</h2></div></div>
            <p className="section-intro">เลือกจำนวนครั้งที่ต้องการทอย ข้อมูลแต่ละชุดจะสะสมในกราฟและตาราง</p>
            <DiceDisplay roll={experiment.lastRoll} rolling={rolling}/>
            <button type="button" className="primary-button" disabled={rolling} onClick={() => experimentRolls(1)}><Icon name="dice" size={18}/> ทอย 1 ครั้ง</button>
            <div className="batch-buttons">{[10, 100, 1000].map(n => <button key={n} className="outline-button" disabled={rolling} type="button" onClick={() => experimentRolls(n)}>จำลอง {formatNumber(n)} ครั้ง</button>)}</div>
            {lastBatch > 0 && <p className="batch-message" role="status"><Icon name="check" size={15}/> บันทึกครบ {formatNumber(lastBatch)} ครั้งในชุดล่าสุด</p>}
            <button type="button" className="text-button reset-button" disabled={!experiment.total} onClick={resetExperiment}><Icon name="reset" size={15}/> ล้างข้อมูลการทดลอง</button>
          </section>
          <section className="panel compare-panel"><div className="heading-with-icon"><span className="icon-tile yellow"><Icon name="book"/></span><h2>เทียบกับทฤษฎี</h2></div>
            <p>{experiment.total ? 'เปรียบเทียบความถี่สัมพัทธ์กับโอกาสที่ผลรวมแต่ละค่าจะออกในการทอยหนึ่งครั้ง' : 'ทอยอย่างน้อย 1 ครั้ง แล้วเปิดเฉลยเพื่อเพิ่มค่าทฤษฎีในกราฟ'}</p>
            <button type="button" className="outline-button" disabled={!experiment.total} aria-pressed={experimentTheory} onClick={() => setExperimentTheory(!experimentTheory)}><Icon name={experiment.total ? 'book' : 'lock'} size={16}/>{experimentTheory ? 'ซ่อนเฉลย' : 'เฉลยแนวคิด'}</button>
          </section>
        </aside>
      </div> : <RaceDashboard history={raceHistory} studentId={studentId} answers={answers}
        onStudentIdChange={setStudentId} onAnswerChange={(id, value) => setAnswers(previous => ({ ...previous, [id]: value }))}
        onInspect={raceTheory ? openDetail : undefined} onClear={() => setRaceHistory([])} onGoToRace={() => changeMode('race')}/>}
      {mode === 'race' && <ConceptPanel rolled={race.total > 0} revealed={raceTheory}
        onToggle={() => setRaceTheory(!raceTheory)} onInspect={openDetail}/>}
    </main>
    <footer className="site-footer"><span><Logo/><b lang="en">StatLab</b></span><span className="footer-author">จัดทำโดย คุณครูธนกร  กลางประพันธ์ (ครูโรงเรียนศรีธาตุพิทยาคม)</span><span>คณิตศาสตร์ ม.6 · ตัวแปรสุ่มแบบไม่ต่อเนื่อง</span></footer>
    {detail === 'help' && <Help onClose={() => setDetail(null)}/>}
    {typeof detail === 'number' && <HorseDetails horse={detail} onClose={() => setDetail(null)}/>}
  </div>
}
