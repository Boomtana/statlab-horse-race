import type { CSSProperties } from 'react'
import { HORSES } from '../lib/probability'
import { MAX_FINISH, MIN_FINISH, type RaceState } from '../lib/simulation'
import { formatNumber } from '../lib/format'
import { Icon } from './Icon'

const silks = ['#ac4f40', '#426f9c', '#85682a', '#31775e', '#7d5e97', '#a05b34', '#427543', '#367a87', '#945677', '#856731', '#476f81', '#775d89']

interface HorseNumberProps {
  horse: number
  onInspect?: (horse: number) => void
  label?: string
}

export function HorseNumber({ horse, onInspect, label }: HorseNumberProps) {
  const number = <span className="horse-number" style={{ '--silk': silks[horse - 1] } as CSSProperties}>{horse}</span>
  if (!onInspect) return number
  return <button type="button" className="table-horse" onClick={() => onInspect(horse)}
    aria-label={label ?? `ดูคู่แต้มของม้า ${horse}`}>{number}</button>
}

export function HorseSprite({ horse }: { horse: number }) {
  return <span aria-hidden="true" className="horse-sprite" style={{ backgroundPosition: `center ${(horse - 1) * 100 / 11}%` }} />
}

interface RaceTrackProps {
  race: RaceState
  predicted: number | null
  auto: boolean
  onInspect?: (horse: number) => void
  onFinishChange: (finish: number) => void
}

export function RaceTrack({ race, predicted, auto, onInspect, onFinishChange }: RaceTrackProps) {
  const status = race.winner ? 'จบการแข่งขัน' : auto ? 'แข่งอัตโนมัติ' : race.total ? 'กำลังแข่งขัน' : 'รอเริ่มแข่ง'
  const interval = race.finish > 16 ? 5 : race.finish > 12 ? 2 : 1
  const ticks = Array.from({ length: race.finish + 1 }, (_, value) => value)
    .filter(value => value % interval === 0 || value === race.finish)
    .filter(value => value === race.finish || race.finish - value >= Math.max(1, interval / 2))
  return <section className="panel track-panel" aria-labelledby="track-title">
    <div className="panel-heading track-heading">
      <div className="heading-with-icon"><span className="icon-tile mint"><Icon name="flag" /></span><h2 id="track-title">สนามแข่งขัน</h2></div>
      <span className="status-tag" role="status"><span className={'status-dot' + (auto ? ' live' : '')} />{status}</span>
    </div>
    <div className="track-scroll" tabIndex={0} role="region" aria-label="สนามม้า 12 ลู่ เลื่อนซ้ายขวาเพื่อดูเส้นชัย">
      <div className="track-board" style={{ '--finish': race.finish, minWidth: Math.max(370, 112 + 27 * race.finish) } as CSSProperties}>
        <div className="track-captions"><span>ลู่</span><span>จุดเริ่มต้น</span><span><Icon name="flag" size={13}/> เส้นชัย</span></div>
        <div className="lanes">
          {HORSES.map(horse => {
            const position = race.positions[horse - 1]
            const chosen = predicted === horse
            const moved = race.lastRoll?.sum === horse
            return <button type="button" key={horse} disabled={!onInspect} onClick={() => onInspect?.(horse)}
              aria-label={`ม้าหมายเลข ${horse} อยู่ช่อง ${position} จาก ${race.finish}${chosen ? ' ม้าที่ทาย' : ''}${onInspect ? ' ดูคู่แต้ม' : ''}`}
              className={`lane${moved ? ' last-move' : ''}${chosen ? ' is-picked' : ''}`}>
              <span className="lane-label"><HorseNumber horse={horse}/></span>
              <span className="lane-course"><span className="lane-grid" />
                <span className="horse-position" style={{ left: `${position * 100 / race.finish}%` }}><HorseSprite horse={horse}/></span>
              </span>
            </button>
          })}
        </div>
        <div className="track-scale" aria-hidden="true"><div>{ticks.map(tick => <span key={tick} style={{ left: `${tick * 100 / race.finish}%` }}>{tick}</span>)}</div></div>
      </div>
    </div>
    <div className="track-instruction"><Icon name={onInspect ? 'cursor' : 'lock'} size={16}/>
      <span>{onInspect ? 'แตะลู่ม้าเพื่อดูคู่แต้มที่ทำให้ม้าตัวนั้นเดิน' : 'หลังทอย กด “เฉลยแนวคิด” เพื่อเปิดดูคู่แต้มของม้าแต่ละตัว'}</span>
    </div>
    <div className="track-footer">
      <div className="finish-setting"><span><Icon name="flag" size={16}/> ระยะเส้นชัย</span>
        <div className="stepper">
          <button type="button" aria-label="ลดระยะเส้นชัย" disabled={race.total > 0 || auto || race.finish === MIN_FINISH} onClick={() => onFinishChange(race.finish - 1)}><Icon name="minus" size={14}/></button>
          <output aria-live="polite">{race.finish} ช่อง</output>
          <button type="button" aria-label="เพิ่มระยะเส้นชัย" disabled={race.total > 0 || auto || race.finish === MAX_FINISH} onClick={() => onFinishChange(race.finish + 1)}><Icon name="plus" size={14}/></button>
        </div>
      </div>
      <div className="roll-tally"><Icon name="dice" size={16}/> ทอยแล้ว <strong data-testid="race-total">{formatNumber(race.total)}</strong> ครั้ง</div>
    </div>
  </section>
}
