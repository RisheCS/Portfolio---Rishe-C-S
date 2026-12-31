import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import lottie from 'lottie-web'
import animation from './robot-peek.json'
import { AuricPeekHead3D } from '../AuricRobot3D'
import type { Theme } from '../themes'
import './RobotPeek.css'

// frame ranges inside robot-peek.json
const ARRIVE: [number, number] = [0, 25]
const TALK: [number, number] = [90, 138] // mouth moving
const pawAssets = animation.assets as unknown as Array<{ id: string; p?: string }>
const leftPaw = pawAssets.find(asset => asset.id === 'img_0')?.p
const rightPaw = pawAssets.find(asset => asset.id === 'img_1')?.p

type PawPalette = { edge: number[]; metal: number[]; light: number[] }
function readThemeColor(stage: HTMLElement, token: string) {
  const swatch = document.createElement('span')
  swatch.style.color = `var(${token})`
  swatch.style.position = 'absolute'
  swatch.style.visibility = 'hidden'
  stage.append(swatch)
  const color = getComputedStyle(swatch).color
  swatch.remove()
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3)
}

function recolorPaw(source: string, palette: PawPalette) {
  return new Promise<string>(resolve => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) return resolve(source)
      ctx.drawImage(image, 0, 0)
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < pixels.data.length; i += 4) {
        const luminance = (pixels.data[i] * .2126 + pixels.data[i + 1] * .7152 + pixels.data[i + 2] * .0722 - 28) / 205
        const tone = Math.max(0, Math.min(1, luminance))
        const start = tone < .58 ? palette.edge : palette.metal
        const end = tone < .58 ? palette.metal : palette.light
        const mix = tone < .58 ? tone / .58 : (tone - .58) / .42
        for (let channel = 0; channel < 3; channel++) {
          pixels.data[i + channel] = Math.round(start[channel] + (end[channel] - start[channel]) * mix)
        }
      }
      ctx.putImageData(pixels, 0, 0)
      resolve(canvas.toDataURL('image/png'))
    }
    image.onerror = () => resolve(source)
    image.src = source
  })
}

export function RobotPeek({ speaking = false, theme }: { speaking?: boolean; theme: Theme }) {
  const host = useRef<HTMLDivElement>(null)
  const animationHost = useRef<HTMLDivElement>(null)
  const headHost = useRef<HTMLDivElement>(null)
  const [hands, setHands] = useState<[string | undefined, string | undefined]>([undefined, undefined])

  useEffect(() => {
    const stage = document.querySelector<HTMLElement>('.robot-stage')
    if (!stage || !leftPaw || !rightPaw) return
    let active = true
    setHands([undefined, undefined])
    const palette = {
      edge: readThemeColor(stage, '--robot-edge'),
      metal: readThemeColor(stage, '--robot-metal'),
      light: readThemeColor(stage, '--robot-metal-light'),
    }
    void Promise.all([recolorPaw(leftPaw, palette), recolorPaw(rightPaw, palette)]).then(next => {
      if (active) setHands(next)
    })
    return () => { active = false }
  }, [theme])

  useEffect(() => {
    const container = host.current
    const playerContainer = animationHost.current
    if (!container || !playerContainer) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lottieData = structuredClone(animation)
    const blank = 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="430" height="400"/%3E'
    const imageAssets = lottieData.assets as unknown as Array<{ id: string; p?: string }>
    for (const asset of imageAssets) {
      if (['img_3', 'img_4', 'talk_a', 'talk_b'].includes(asset.id)) asset.p = blank
    }
    const player = lottie.loadAnimation({
      container: playerContainer,
      renderer: 'svg',
      loop: true,
      autoplay: false,
      animationData: lottieData,
    })

    let isSpeaking = container.dataset.speaking === 'true'
    let arrived = false
    const idle = () => {
      player.loop = false
      player.goToAndStop(30, true)
    }
    const talk = () => {
      player.loop = true
      // This segment changes only the mouth; the head and hands stay still.
      player.playSegments(TALK, true)
    }
    const complete = () => {
      if (!arrived) {
        arrived = true
        container.dataset.arrived = 'true'
        isSpeaking ? talk() : idle()
      }
    }
    const start = () => {
      if (still) {
        arrived = true
        container.dataset.arrived = 'true'
        isSpeaking ? talk() : idle()
      } else {
        player.loop = false
        player.playSegments(ARRIVE, true)
      }
    }
    player.addEventListener('complete', complete)
    player.addEventListener('DOMLoaded', start)
    const observer = new MutationObserver(() => {
      const next = container.dataset.speaking === 'true'
      if (next !== isSpeaking) {
        isSpeaking = next
        if (arrived) next ? talk() : idle()
      }
    })
    observer.observe(container, { attributes: true, attributeFilter: ['data-speaking'] })

    return () => {
      observer.disconnect()
      player.removeEventListener('complete', complete)
      player.removeEventListener('DOMLoaded', start)
      player.destroy()
    }
  }, [])

  useEffect(() => {
    const container = host.current
    const target = headHost.current
    if (theme === 'auric' || theme === 'obsidian') return
    const stage = document.querySelector<HTMLElement>('.robot-stage')
    const sourceSvg = stage?.querySelector<SVGSVGElement>('.robot-art')
    const sourceHead = sourceSvg?.querySelector<SVGGElement>('.robot-head')
    if (!container || !target || !stage || !sourceSvg || !sourceHead) return

    const stageStyle = getComputedStyle(stage)
    for (const token of ['--robot-light', '--robot-metal-light', '--robot-metal', '--robot-edge', '--robot-trim']) {
      container.style.setProperty(token, stageStyle.getPropertyValue(token))
    }

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '0 0 350 300')
    svg.setAttribute('preserveAspectRatio', 'none')
    svg.setAttribute('aria-hidden', 'true')
    const defs = sourceSvg.querySelector('defs')
    if (defs) svg.append(defs.cloneNode(true))
    const head = sourceHead.cloneNode(true) as SVGGElement
    const placement = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    placement.setAttribute('transform', 'translate(0 85) translate(175 150) scale(.9) translate(-175 -150)')
    placement.append(head)
    svg.append(placement)
    if (container.dataset.arrived === 'true' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.style.animation = 'none'
    target.replaceChildren(svg)
  }, [theme])

  useLayoutEffect(() => {
    const container = host.current
    const panel = document.querySelector<HTMLElement>('.assistant-panel')
    if (!container || !panel) return
    const place = () => {
      const panelRect = panel.getBoundingClientRect()
      const style = getComputedStyle(container)
      const leftOffset = Number.parseFloat(style.getPropertyValue('--peek-left')) || 0
      const topOffset = Number.parseFloat(style.getPropertyValue('--peek-top')) || 0
      container.style.left = `${panelRect.left + leftOffset}px`
      container.style.top = `${panelRect.top + topOffset}px`
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(panel)
    window.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [])

  useEffect(() => {
    const container = host.current
    if (container) container.dataset.speaking = String(speaking)
  }, [speaking])

  return <div ref={host} className="robot-peek" data-speaking={speaking} aria-hidden="true">
    <div ref={animationHost} className="robot-peek-art" />
    {theme === 'auric' || theme === 'obsidian'
      ? <div className="robot-peek-theme-head" aria-hidden="true"><AuricPeekHead3D speaking={speaking} finish={theme === 'obsidian' ? 'obsidian' : 'pearl'} /></div>
      : <div ref={headHost} className="robot-peek-theme-head" aria-hidden="true" />}
    {hands[0] && <img className="robot-peek-paw robot-peek-paw-left" src={hands[0]} alt="" />}
    {hands[1] && <img className="robot-peek-paw robot-peek-paw-right" src={hands[1]} alt="" />}
  </div>
}
