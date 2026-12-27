import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'

const skills = ['C#', '.NET', 'React', 'TypeScript', 'SQL', 'Python', 'APIs', 'Git', 'NLP', 'Azure', 'Postgres', 'Java', 'Flask', 'RAG']
let W = 480
const H = 620
type Platform = { x: number; y: number; skill?: number }
type Flight = { x: number; y: number; vx: number; vy: number; camera: number; peak: number; platforms: Platform[]; collected: Set<number>; fuel: number }
type Status = 'ready' | 'playing' | 'paused' | 'lost' | 'won'

function newFlight(): Flight {
  const center = W / 2
  const platforms: Platform[] = [{ x: center - 52, y: 555 }]
  let x = center - 52
  for (let i = 0; i < 60; i++) {
    x = Math.max(16, Math.min(W - 121, x + Math.sin(i * 2.1 + 1) * 125))
    platforms.push({ x, y: 485 - i * 86, skill: i < 14 ? i : undefined })
  }
  return { x: center, y: 520, vx: 0, vy: -8, camera: 0, peak: 0, platforms, collected: new Set(), fuel: 100 }
}

function suit(ctx: CanvasRenderingContext2D, x: number, y: number, thrust: boolean, time: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1.3, 1.3)
  const armor = ctx.createLinearGradient(-20, -30, 18, 24)
  armor.addColorStop(0, '#ff9a58')
  armor.addColorStop(.28, '#c93e27')
  armor.addColorStop(.6, '#8a251e')
  armor.addColorStop(1, '#ef6740')
  const gold = ctx.createLinearGradient(-10, -25, 10, 20)
  gold.addColorStop(0, '#fff2ab')
  gold.addColorStop(.45, '#e4aa45')
  gold.addColorStop(1, '#946024')
  const plate = (points: number[][], color: string | CanvasGradient) => {
    ctx.beginPath()
    points.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#59241d'; ctx.lineWidth = 1.4; ctx.stroke()
  }
  if (thrust) {
    for (const dx of [-10, 10]) {
      const length = 25 + Math.sin(time * 24 + dx) * 7
      const glow = ctx.createRadialGradient(dx, 29, 1, dx, 29, 17)
      glow.addColorStop(0, '#68eaffaa'); glow.addColorStop(1, '#38cfff00')
      ctx.fillStyle = glow; ctx.fillRect(dx-17, 12, 34, 34)
      plate([[dx-4,21],[dx+4,21],[dx+2,27+length],[dx-3,30+length]], '#38cfff')
      plate([[dx-2,21],[dx+2,21],[dx,29+length/2]], '#e3ffff')
    }
  }
  plate([[-13,7],[-2,7],[-3,22],[-13,24]], gold)
  plate([[2,7],[13,7],[13,24],[3,22]], gold)
  plate([[-17,-12],[-23,-6],[-22,8],[-16,10],[-11,-6]], armor)
  plate([[17,-12],[23,-6],[22,8],[16,10],[11,-6]], armor)
  plate([[-14,-13],[0,-18],[14,-13],[12,5],[0,12],[-12,5]], armor)
  plate([[-9,-12],[0,-15],[9,-12],[7,-3],[0,1],[-7,-3]], gold)
  ctx.fillStyle = '#8df5ff'; ctx.shadowColor = '#42dfff'; ctx.shadowBlur = 10
  ctx.beginPath(); ctx.arc(0,-7,4,0,Math.PI*2); ctx.fill(); ctx.shadowBlur = 0
  plate([[-10,-28],[0,-32],[10,-28],[11,-17],[5,-12],[-5,-12],[-11,-17]], armor)
  plate([[-7,-26],[0,-28],[7,-26],[6,-18],[0,-15],[-6,-18]], gold)
  ctx.fillStyle = '#b8fbff'; ctx.fillRect(-7,-24,5,2); ctx.fillRect(2,-24,5,2)
  ctx.strokeStyle = '#ffbb78'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(-10,-1); ctx.lineTo(-5,5); ctx.lineTo(0,7); ctx.lineTo(5,5); ctx.lineTo(10,-1); ctx.stroke()
  ctx.restore()
}

function draw(ctx: CanvasRenderingContext2D, f: Flight, time: number, thrust: boolean) {
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#81b9d3'
  for (let i=0;i<100;i++) {
    const y = ((i*97 + f.camera*.22) % H + H) % H
    ctx.globalAlpha = .25 + (i%4)*.12
    ctx.fillRect((i*173)%W,y,i%3+1,i%3+1)
  }
  ctx.globalAlpha = 1
  ctx.strokeStyle = '#81c6e222'; ctx.lineWidth = 1
  for (let x=0;x<W;x+=40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke() }
  for (const p of f.platforms) {
    const y = p.y + f.camera
    if (y < -50 || y > H+20) continue
    ctx.fillStyle = '#c24b3b'; ctx.fillRect(p.x,y,105,7)
    ctx.fillStyle = '#ffc773'; ctx.fillRect(p.x,y,105,2)
    ctx.fillStyle = '#752b29'; ctx.fillRect(p.x+8,y+7,89,4)
    if (p.skill !== undefined && !f.collected.has(p.skill)) {
      const cx=p.x+52, cy=y-22+Math.sin(time*2+p.skill)*3
      ctx.fillStyle='#1a516b'; ctx.strokeStyle='#78eaff'; ctx.lineWidth=1.5
      ctx.beginPath(); ctx.arc(cx,cy,13,0,Math.PI*2); ctx.fill(); ctx.stroke()
      ctx.fillStyle='#bdf8ff'; ctx.font='bold 9px monospace'; ctx.textAlign='center'; ctx.fillText(skills[p.skill],cx,cy+3)
    }
  }
  suit(ctx, f.x, f.y+f.camera, thrust || f.vy<0, time)
}

export function FlightGame({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const flight = useRef(newFlight())
  const keys = useRef(new Set<string>())
  const state = useRef<Status>('ready')
  const [status, setStatus] = useState<Status>('ready')
  const [stats, setStats] = useState({ altitude: 0, skills: 0, fuel: 100 })
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem('flight-best') || 0) || 0 } catch { return 0 } })
  const change = (s: Status) => { state.current = s; setStatus(s); keys.current.clear() }
  function start() {
    flight.current = newFlight()
    setStats({ altitude: 0, skills: 0, fuel: 100 })
    change('playing')
  }
  useEffect(() => {
    const el = dialog.current
    const previous = document.activeElement as HTMLElement | null
    const resize = () => {
      const previousWidth = W
      W = Math.max(300, Math.round(window.innerWidth / window.innerHeight * H))
      if (canvas.current) canvas.current.width = W
      if (state.current === 'ready') flight.current = newFlight()
      else if (previousWidth !== W) {
        const f = flight.current
        const scale = W / previousWidth
        f.x = Math.max(24, Math.min(W - 24, f.x * scale))
        f.platforms.forEach(p => { p.x = Math.max(0, Math.min(W - 105, p.x * scale)) })
      }
    }
    resize()
    window.addEventListener('resize', resize)
    el?.showModal()
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('resize', resize); el?.close(); document.body.style.overflow = oldOverflow; previous?.focus() }
  }, [])
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    let frame = 0, last = 0, lastHud = 0
    const loop = (ms: number) => {
      const dt = last ? Math.min((ms-last)/16.67, 2) : 1
      last = ms
      const f = flight.current
      const k = keys.current
      if (state.current === 'playing') {
        const left=k.has('ArrowLeft')||k.has('a'), right=k.has('ArrowRight')||k.has('d')
        f.vx += ((right?1:0)-(left?1:0))*0.65*dt
        f.vx *= Math.pow(.86,dt); f.vx = Math.max(-6,Math.min(6,f.vx))
        f.x = Math.max(24,Math.min(W-24,f.x+f.vx*dt))
        const boost = (k.has(' ')||k.has('ArrowUp')||k.has('w')) && f.fuel > 0
        f.fuel = Math.max(0, Math.min(100, f.fuel + (boost ? -1.2 : .35)*dt))
        const oldFeet = f.y+23
        f.vy += (boost ? -.42 : .29)*dt
        f.vy = Math.max(-9,Math.min(10,f.vy))
        f.y += f.vy*dt
        for (const p of f.platforms) {
          if (f.vy > 0 && oldFeet <= p.y && f.y+23 >= p.y && f.x+13 >= p.x && f.x-13 <= p.x+105) {
            f.y=p.y-23; f.vy=-8.5; f.fuel=100
          }
          if (p.skill !== undefined && Math.abs(f.x-(p.x+52))<23 && Math.abs(f.y-(p.y-22))<32) f.collected.add(p.skill)
        }
        f.peak = Math.max(f.peak, Math.round((520-f.y)/5))
        f.camera = Math.max(f.camera, 230-f.y)
        if (f.collected.size === skills.length) change('won')
        else if (f.y+f.camera > H+40 || f.camera > 5200) change('lost')
        if (state.current !== 'playing') {
          try { const record = Math.max(Number(localStorage.getItem('flight-best')||0)||0,f.peak); localStorage.setItem('flight-best',String(record)); setBest(record) } catch { /* Storage unavailable */ }
        }
        if (ms-lastHud>100 || state.current !== 'playing') {
          setStats({ altitude: f.peak, skills: f.collected.size, fuel: Math.round(f.fuel) }); lastHud=ms
        }
      }
      draw(ctx,f,ms/1000,state.current === 'playing' && (f.vy<0 || k.has(' ') || k.has('ArrowUp') || k.has('w')))
      frame=requestAnimationFrame(loop)
    }
    frame=requestAnimationFrame(loop)
    const down = (e: KeyboardEvent) => {
      const key=e.key.length===1 ? e.key.toLowerCase() : e.key
      if (['ArrowLeft','ArrowRight','ArrowUp',' ','a','d','w'].includes(key)) {
        if (state.current === 'playing') { e.preventDefault(); keys.current.add(key) }
      }
      if (key === 'p' && !e.repeat) {
        if (state.current === 'playing') change('paused')
        else if (state.current === 'paused') change('playing')
      }
    }
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.length===1 ? e.key.toLowerCase() : e.key)
    const blur = () => { keys.current.clear(); if (state.current === 'playing') change('paused') }
    window.addEventListener('keydown',down); window.addEventListener('keyup',up); window.addEventListener('blur',blur)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('keydown',down); window.removeEventListener('keyup',up); window.removeEventListener('blur',blur) }
  }, [])
  const touchKey = (key: string, active: boolean) => { if (active) keys.current.add(key); else keys.current.delete(key) }
  return <dialog ref={dialog} className="flight-dialog" onCancel={e => { e.preventDefault(); onClose() }} aria-label="Armor Ascend game">
    <canvas ref={canvas} className="flight-world" width={W} height={H} aria-label="Vertical flight game" />
    <div className="flight-console">
      <div className="flight-console-head">
        <span className="flight-kicker">ARMOR ASCEND</span>
        <span>ALT {stats.altitude} m</span><span>SKILLS {stats.skills}/14</span><span>FUEL {stats.fuel}%</span>
        <button onClick={onClose}>Exit</button>
      </div>
      {status !== 'playing' && <div className="flight-message" role="status">
        <strong>{status === 'ready' ? 'Flight ready' : status === 'paused' ? 'Flight paused' : status === 'won' ? 'Mission complete' : 'Flight ended'}</strong>
        <span>{status === 'ready' ? 'Climb and collect skills' : `Best ${best} m`}</span>
        <button onClick={status === 'paused' ? () => change('playing') : start}>{status === 'ready' ? 'Start flight' : status === 'paused' ? 'Resume' : 'Fly again'}</button>
      </div>}
      <div className="flight-controls">
        {([['ArrowLeft','Left'],['ArrowRight','Right'],[' ','Boost']] as const).map(([key,label]) => <button key={key} aria-label={label}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); touchKey(key,true) }}
          onPointerUp={() => touchKey(key,false)} onPointerCancel={() => touchKey(key,false)}>{label}</button>)}
        {status === 'playing' && <button onClick={() => change('paused')}>Pause</button>}
      </div>
      <p className="flight-help">A / D to move · Space to boost · P to pause</p>
    </div>
  </dialog>
}
