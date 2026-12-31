import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { AssistantState } from './assistant/types'

export type RobotFinish = 'pearl' | 'obsidian'

const FINISHES = {
  pearl: { shell: 0xf4f5f9, shellRoughness: 0.2, joint: 0x17181e, glowTrim: false, env: 1 },
  obsidian: { shell: 0x0b0c10, shellRoughness: 0.24, joint: 0x1a1b21, glowTrim: true, env: 0.45 },
}

type Props = {
  finish?: RobotFinish
  headOnly?: boolean
  miniPet?: boolean
  sleeping?: boolean
  waking?: boolean
  flying?: boolean
  flightDirRef?: { current: { dx: number; dy: number } }
  waving: boolean
  assistantState: AssistantState
  look: { x: number; y: number; tilt: number }
  onOpen: () => void
}

function createEnvironment(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color(0x0d1018)

  const addPanel = (color: number, intensity: number, pos: [number, number, number], scale: [number, number, number]) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    mesh.position.set(...pos)
    mesh.scale.set(...scale)
    mesh.lookAt(0, 0, 0)
    envScene.add(mesh)
  }

  addPanel(0xffffff, 3.2, [-4, 6, 5], [8, 6, 1])
  addPanel(0xffe1a6, 2.6, [5, 3, 4], [6, 5, 1])
  addPanel(0xc8dcff, 1.4, [0, -5, 4], [10, 4, 1])
  addPanel(0xffcb66, 1.8, [0, 4, -6], [9, 5, 1])

  const target = pmrem.fromScene(envScene, 0.04)
  pmrem.dispose()
  envScene.traverse(obj => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose()
        ; (obj.material as THREE.Material).dispose()
    }
  })
  return target
}

function drawFaceTexture(ctx: CanvasRenderingContext2D, blink: number, speaking: boolean, time: number) {
  const w = ctx.canvas.width
  const h = ctx.canvas.height
  ctx.clearRect(0, 0, w, h)

  const drawGlow = (fn: () => void) => {
    ctx.save()
    ctx.strokeStyle = '#ff9d1c'
    ctx.shadowColor = '#ffb738'
    ctx.shadowBlur = 24
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    fn()
    ctx.restore()

    ctx.save()
    ctx.strokeStyle = '#ffe58f'
    ctx.shadowColor = '#ffd257'
    ctx.shadowBlur = 8
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    fn()
    ctx.restore()
  }

  // Eye and mouth placement measured on the mockup
  const eyeRx = w * 0.09
  const eyeRy = Math.max(4, w * 0.082 * (1 - blink * 0.92))
  const eyeY = h * 0.52

  drawGlow(() => {
    ctx.lineWidth = 21
    for (const x of [0.232, 0.768]) {
      ctx.beginPath()
      ctx.ellipse(w * x, eyeY, eyeRx, eyeRy, 0, Math.PI * 1.04, Math.PI * 1.96)
      ctx.stroke()
    }
  })

  const mouthPulse = speaking ? 0.5 + 0.5 * Math.sin(time * 0.016) : 0
  drawGlow(() => {
    ctx.lineWidth = 17
    ctx.beginPath()
    if (speaking) {
      ctx.ellipse(w * 0.52, h * 0.7, w * 0.062, 9 + mouthPulse * 13, 0, 0, Math.PI * 2)
    } else {
      ctx.arc(w * 0.52, h * 0.71 - 60, 60, Math.PI * 0.23, Math.PI * 0.77)
    }
    ctx.stroke()
  })
}

function createChestEmblemTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#07080c'
  ctx.fillRect(0, 0, 256, 256)

  const drawA = () => {
    ctx.beginPath()
    ctx.moveTo(128, 58)
    ctx.lineTo(196, 188)
    ctx.lineTo(164, 188)
    ctx.lineTo(128, 116)
    ctx.lineTo(92, 188)
    ctx.lineTo(60, 188)
    ctx.closePath()
    ctx.rect(108, 156, 44, 17)
  }

  ctx.shadowColor = '#ffbe44'
  ctx.shadowBlur = 18
  ctx.fillStyle = '#ffd35c'
  drawA()
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createCapeTexture(finish: RobotFinish) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 384
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = finish === 'obsidian' ? '#0e1017' : '#f4f5f9'
  ctx.fillRect(0, 0, 256, 384)

  // Broad metallic gold outline along left, right, and bottom edges
  const border = 26
  const grad = ctx.createLinearGradient(0, 0, 256, 384)
  grad.addColorStop(0, '#ffe394')
  grad.addColorStop(0.5, '#e09d24')
  grad.addColorStop(1, '#b87612')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, border, 384)
  ctx.fillRect(256 - border, 0, border, 384)
  ctx.fillRect(0, 384 - border * 1.15, 256, border * 1.15)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createFloorGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 124)
  grad.addColorStop(0, 'rgba(245, 190, 79, 0.38)')
  grad.addColorStop(0.5, 'rgba(245, 190, 79, 0.12)')
  grad.addColorStop(1, 'rgba(245, 190, 79, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function AuricPeekHead3D({ speaking, finish = 'pearl' }: { speaking: boolean; finish?: RobotFinish }) {
  return (
    <AuricRobot3D
      finish={finish}
      headOnly
      waving={false}
      assistantState={speaking ? 'speaking' : 'idle'}
      look={{ x: 0, y: 0, tilt: 0 }}
      onOpen={() => { }}
    />
  )
}

export function AuricRobot3D({ finish = 'pearl', headOnly = false, miniPet = false, sleeping = false, waking = false, flying = false, flightDirRef, waving, assistantState, look, onOpen }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({ waving, sleeping, waking, flying, flightDirRef, assistantState, look })
  stateRef.current = { waving, sleeping, waking, flying, flightDirRef, assistantState, look }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch (err) {
      console.error('Failed to initialize 3D robot WebGLRenderer:', err)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.outputColorSpace = THREE.SRGBColorSpace
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const envTarget = createEnvironment(renderer)
    scene.environment = envTarget.texture

    const camera = new THREE.PerspectiveCamera(32, headOnly ? 1 : 360 / 370, 0.1, 100)
    camera.position.set(0, headOnly ? 0 : 0.1, headOnly ? 6.8 : 7.7)
    camera.lookAt(0, headOnly ? 0 : -0.02, 0)

    const disposables: Array<{ dispose: () => void }> = [envTarget]
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    // Lighting
    scene.add(new THREE.AmbientLight(0xfff6e8, 0.7))
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3)
    keyLight.position.set(-2.8, 4.5, 5.2)
    scene.add(keyLight)

    const goldRim = new THREE.DirectionalLight(0xffcb66, 1.9)
    goldRim.position.set(3.8, 1.8, -2.2)
    scene.add(goldRim)

    const coolFill = new THREE.DirectionalLight(0xbcd6ff, 0.85)
    coolFill.position.set(2.8, -1.5, 3.8)
    scene.add(coolFill)

    // Materials
    const style = FINISHES[finish]
    const shell = track(new THREE.MeshPhysicalMaterial({
      color: style.shell, roughness: style.shellRoughness, metalness: 0.08,
      clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: style.env,
    }))
    const gold = track(new THREE.MeshStandardMaterial({ color: 0xdc9a24, roughness: 0.26, metalness: 0.96 }))
    const joint = track(new THREE.MeshStandardMaterial({ color: style.joint, roughness: 0.38, metalness: 0.55 }))
    const glass = track(new THREE.MeshPhysicalMaterial({
      color: 0x04060b, roughness: 0.05, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.3,
    }))
    glass.envMap = envTarget.texture
    // Unlit and not tone mapped, so the light strips stay as bright as in the mockup
    const glow = track(new THREE.MeshBasicMaterial({ color: 0xffe896, toneMapped: false }))
    shell.envMap = envTarget.texture
    // Seam lights: solid gold on the pearl shell, lit on the obsidian shell
    const seam = style.glowTrim ? glow : gold

    // Outlines and positions below are pixel coordinates traced on the 1024x1536 mockup
    type Pt = [number, number]
    const PX = 340
    const CAM = 7.7
    // Corrects for perspective so a point at depth z still lands on its mockup pixel
    const at = (px: number, py: number, z = 0) => {
      const k = (CAM - z) / CAM
      return new THREE.Vector3(((px - 560) / PX) * k, 0.1 + ((1385 - py) / PX - 1.72 - 0.1) * k, z)
    }
    const UP = new THREE.Vector3(0, 1, 0)
    const FRONT = new THREE.Vector3(0, 0, 1)

    const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, pos?: THREE.Vector3) => {
      const mesh = new THREE.Mesh(track(geo), mat)
      if (pos) mesh.position.copy(pos)
      parent.add(mesh)
      return mesh
    }
    const ball = (parent: THREE.Object3D, mat: THREE.Material, pos: THREE.Vector3, rx: number, ry = rx, rz = rx) => {
      const mesh = add(parent, new THREE.SphereGeometry(1, 36, 26), mat, pos)
      mesh.scale.set(rx, ry, rz)
      return mesh
    }
    const tube = (parent: THREE.Object3D, mat: THREE.Material, points: THREE.Vector3[], radius: number, closed = false) =>
      add(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), points.length * 12, radius, 10, closed), mat)
    const ring = (parent: THREE.Object3D, mat: THREE.Material, pos: THREE.Vector3, axis: THREE.Vector3, radius: number, thick: number) => {
      const mesh = add(parent, new THREE.TorusGeometry(radius, thick, 14, 48), mat, pos)
      mesh.quaternion.setFromUnitVectors(FRONT, axis.clone().normalize())
      return mesh
    }
    const limb = (parent: THREE.Object3D, mat: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => {
      const dir = b.clone().sub(a)
      const len = dir.length()
      const profile = [[0, 0], [0.7, 0.02], [0.93, 0.09], [1, 0.22]].map(([r, v]) => new THREE.Vector2(r * r0, v * len))
      profile.push(...[[1, 0.78], [0.93, 0.91], [0.7, 0.98], [0, 1]].map(([r, v]) => new THREE.Vector2(r * r1, v * len)))
      const mesh = add(parent, new THREE.LatheGeometry(profile, 40), mat, a)
      mesh.quaternion.setFromUnitVectors(UP, dir.normalize())
      return mesh
    }
    const capsule = (parent: THREE.Object3D, mat: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, r: number) => {
      const dir = b.clone().sub(a)
      const mesh = add(parent, new THREE.CapsuleGeometry(r, dir.length(), 10, 24), mat, a.clone().lerp(b, 0.5))
      mesh.quaternion.setFromUnitVectors(UP, dir.normalize())
      return mesh
    }

    // Surface that fills a closed outline. zOf gives depth from (x, y, distance towards the edge 0..1)
    const patch = (outline: THREE.Vector2[], zOf: (x: number, y: number, r: number) => number, uvBox?: number[]) => {
      const RINGS = 22, SEGS = 112
      const curve = new THREE.SplineCurve([...outline, outline[0]])
      const edge = curve.getSpacedPoints(SEGS)
      const mid = edge.slice(0, SEGS).reduce((sum, p) => sum.add(p), new THREE.Vector2()).divideScalar(SEGS)
      const pos: number[] = [], uv: number[] = [], index: number[] = []
      for (let r = 0; r <= RINGS; r++) {
        const t = Math.sin((r / RINGS) * Math.PI / 2) // denser rings near the rounded edge
        for (let i = 0; i <= SEGS; i++) {
          const p = mid.clone().lerp(edge[i % SEGS], t)
          pos.push(p.x, p.y, zOf(p.x, p.y, t))
          if (uvBox) uv.push((p.x - uvBox[0]) / uvBox[2], (p.y - uvBox[1]) / uvBox[3])
          else uv.push(0, 0)
          if (r < RINGS && i < SEGS) {
            const a = r * (SEGS + 1) + i, b = a + SEGS + 1
            index.push(a, b, a + 1, b, b + 1, a + 1)
          }
        }
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      geo.setIndex(index)
      return geo
    }
    // Rounded armour piece whose front silhouette is exactly the traced outline
    const armour = (parent: THREE.Object3D, mat: THREE.Material, pixels: Pt[], z: number, depth: number, n = 3) => {
      const outline = pixels.map(([x, y]) => { const p = at(x, y, z); return new THREE.Vector2(p.x, p.y) })
      // Clockwise outlines would face backwards, so normalise the winding
      if (THREE.ShapeUtils.isClockWise(outline)) outline.reverse()
      const dome = (r: number) => depth * Math.max(0, 1 - r ** n) ** (1 / n)
      const front = patch(outline, (_x, _y, r) => z + dome(r))
      const back = patch(outline, (_x, _y, r) => z - dome(r))
      back.index!.array.reverse()
      const edge = new THREE.SplineCurve([...outline, outline[0]]).getSpacedPoints(112)
      const mid = edge.slice(0, 112).reduce((sum, p) => sum.add(p), new THREE.Vector2()).divideScalar(112)
      for (const half of [front, back]) {
        half.deleteAttribute('uv')
        const smooth = mergeVertices(half, 1e-4)
        smooth.computeVertexNormals()
        add(parent, smooth, mat)
        half.dispose()
      }
      // Point on the front surface under a mockup pixel
      return (px: number, py: number) => {
        const p = at(px, py, z + depth * 0.7)
        const ray = new THREE.Vector2(p.x, p.y).sub(mid)
        let reach = Infinity
        for (let i = 0; i < 112; i++) {
          const a = edge[i].clone().sub(mid), ab = edge[i + 1].clone().sub(edge[i])
          const cross = ray.x * ab.y - ray.y * ab.x
          const t = (a.x * ab.y - a.y * ab.x) / cross, u = (a.x * ray.y - a.y * ray.x) / cross
          if (t > 0 && u >= 0 && u <= 1) reach = Math.min(reach, t)
        }
        const d = Math.min(0.96, 1 / reach)
        p.z = z + depth * (1 - d ** n) ** (1 / n) + 0.004
        return p
      }
    }
    const inlay = (parent: THREE.Object3D, mat: THREE.Material, surface: (px: number, py: number) => THREE.Vector3, pixels: Pt[], radius: number) => {
      const path = new THREE.SplineCurve(pixels.map(([x, y]) => new THREE.Vector2(x, y))).getSpacedPoints(24)
      tube(parent, mat, path.map(p => surface(p.x, p.y)), radius)
    }

    const root = new THREE.Group()
    root.rotation.order = 'YXZ'
    root.position.y = -0.02
    scene.add(root)

    let floorMat: THREE.MeshBasicMaterial | null = null
    if (!headOnly) {
      const floorTex = track(createFloorGlowTexture())
      floorMat = track(new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false }))
      const floorGlow = add(root, new THREE.PlaneGeometry(2.9, 1.1), floorMat, new THREE.Vector3(0, -1.73, 0.05))
      floorGlow.rotation.x = -Math.PI / 2
    }

    // Upper body breathes while the legs stay planted
    const upperBody = new THREE.Group()
    root.add(upperBody)

    if (!headOnly) {
      // --- TORSO ---
      limb(upperBody, joint, at(560, 660), at(560, 570), 0.19, 0.16)
      armour(upperBody, joint, [[466, 835], [560, 820], [654, 835], [654, 900], [618, 950], [560, 968], [502, 950], [466, 900]], -0.02, 0.18)
      const chest = armour(upperBody, shell, [[452, 636], [486, 622], [520, 650], [600, 650], [634, 622], [668, 636], [690, 722], [688, 800], [668, 842], [636, 900], [602, 938], [518, 938], [484, 900], [452, 842], [432, 800], [430, 722]], 0.02, 0.33, 2.6)
      inlay(upperBody, gold, chest, [[484, 628], [522, 654], [560, 660], [598, 654], [636, 628]], 0.02)
      inlay(upperBody, gold, chest, [[432, 812], [478, 876], [520, 928]], 0.024)
      inlay(upperBody, gold, chest, [[600, 928], [642, 876], [688, 812]], 0.024)
      inlay(upperBody, style.glowTrim ? glow : joint, chest, [[456, 666], [466, 712], [442, 800]], 0.005)
      inlay(upperBody, style.glowTrim ? glow : joint, chest, [[664, 666], [654, 712], [678, 800]], 0.005)
      for (const [a, b] of [[[474, 712], [470, 758]], [[646, 712], [650, 758]]] as [Pt, Pt][]) {
        capsule(upperBody, glow, at(...a, 0.34), at(...b, 0.34), 0.012)
      }

      armour(upperBody, shell, [[508, 912], [560, 900], [612, 912], [594, 948], [560, 962], [526, 948]], 0.19, 0.07)

      const emblem = new THREE.Group()
      emblem.position.copy(at(560, 744, 0.37))
      upperBody.add(emblem)
      const emblemTex = track(createChestEmblemTexture())
      add(emblem, new THREE.CircleGeometry(0.155, 48), track(new THREE.MeshBasicMaterial({ map: emblemTex, toneMapped: false })))
      add(emblem, new THREE.TorusGeometry(0.168, 0.026, 16, 56), gold)
      add(emblem, new THREE.TorusGeometry(0.141, 0.013, 8, 56), glow)
    }

    // --- HEAD ---
    const HEAD_Y = headOnly ? -0.82 : at(562, 411).y
    const ROLL = 0.17
    const headGroup = new THREE.Group()
    headGroup.position.set(0, HEAD_Y, 0.02)
    upperBody.add(headGroup)
    // Resting pose: upright and facing forward like the other robots
    const head = new THREE.Group()
    head.rotation.set(0, 0, 0)
    head.scale.setScalar(0.94)
    headGroup.add(head)

    // Traced pixel -> coordinates inside the tilted head
    const onHead = ([px, py]: Pt) => {
      const x = (px - 562) / PX, y = (411 - py) / PX
      return new THREE.Vector2(x * Math.cos(ROLL) - y * Math.sin(ROLL), x * Math.sin(ROLL) + y * Math.cos(ROLL))
    }
    const H = { x: 0.82, y: 0.615, z: 0.6, n: 2.6 }
    const headZ = (x: number, y: number, lift: number) =>
      H.z * Math.max(0, 1 - Math.abs(x / H.x) ** H.n - Math.abs(y / H.y) ** H.n) ** (1 / H.n) + lift

    const skull = new THREE.SphereGeometry(1, 72, 56)
    const sp = skull.attributes.position
    for (let i = 0; i < sp.count; i++) {
      const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i)
      const k = (Math.abs(x) ** H.n + Math.abs(y) ** H.n + Math.abs(z) ** H.n) ** (-1 / H.n)
      sp.setXYZ(i, x * k * H.x, y * k * H.y, z * k * H.z)
    }
    skull.computeVertexNormals()
    add(head, skull, shell)

    const visorOutline = ([[442, 265], [500, 270], [572, 278], [679, 307], [764, 352], [793, 400], [790, 480], [759, 533], [711, 562], [626, 562], [477, 533], [370, 490], [328, 437], [325, 390], [349, 331], [391, 286]] as Pt[]).map(onHead)
    visorOutline.reverse()
    const decal = (lift: number, uvBox?: number[]) => {
      const geo = patch(visorOutline, (x, y) => headZ(x, y, lift), uvBox)
      geo.computeVertexNormals()
      return geo
    }
    const rim = (grow: number, lift: number, radius: number, mat: THREE.Material) => {
      const points = new THREE.SplineCurve([...visorOutline, visorOutline[0]]).getSpacedPoints(90).slice(0, 90)
        .map(p => new THREE.Vector3(p.x * grow, p.y * grow, headZ(p.x * grow, p.y * grow, lift)))
      tube(head, mat, points, radius, true)
    }
    add(head, decal(0.024), glass)
    rim(1.012, 0.028, 0.019, gold)
    rim(0.985, 0.028, 0.009, joint)
    if (style.glowTrim) rim(1.03, 0.042, 0.006, glow)

    const faceCanvas = document.createElement('canvas')
    faceCanvas.width = 512
    faceCanvas.height = 320
    const faceCtx = faceCanvas.getContext('2d')!
    drawFaceTexture(faceCtx, 0, false, 0)
    const faceTex = track(new THREE.CanvasTexture(faceCanvas))
    faceTex.colorSpace = THREE.SRGBColorSpace
    const faceMat = track(new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, depthWrite: false, toneMapped: false }))
    add(head, decal(0.036, [-0.68, -0.43, 1.36, 0.82]), faceMat)

    // Forehead plate with its light bar
    const plate = ([[512, 196], [540, 191], [583, 198], [652, 214], [679, 226], [650, 246], [620, 246], [541, 230], [524, 214]] as Pt[]).map(onHead)
    plate.reverse()
    const plateGeo = patch(plate, (x, y) => headZ(x, y, 0.022))
    plateGeo.computeVertexNormals()
    add(head, plateGeo, gold)
    const bar = ([[554, 223], [633, 237]] as Pt[]).map(onHead).map(p => new THREE.Vector3(p.x, p.y, headZ(p.x, p.y, 0.062)))
    capsule(head, glow, bar[0], bar[1], 0.017)

    // Ear cups
    for (const [dir, pixel] of [[-1, [262, 374]], [1, [852, 470]]] as [number, Pt][]) {
      const c = onHead(pixel)
      const ear = new THREE.Group()
      ear.position.set(c.x, c.y, -0.02)
      ear.rotation.y = dir * 1.08
      head.add(ear)
      const collar = add(ear, new THREE.CylinderGeometry(0.3, 0.31, 0.09, 56), shell, new THREE.Vector3(0, 0, -0.08))
      collar.rotation.x = Math.PI / 2
      const cup = add(ear, new THREE.CylinderGeometry(0.235, 0.265, 0.13, 56), gold, new THREE.Vector3(0, 0, 0.035))
      cup.rotation.x = Math.PI / 2
      add(ear, new THREE.TorusGeometry(0.205, 0.035, 18, 56), gold, new THREE.Vector3(0, 0, 0.1))
      add(ear, new THREE.CircleGeometry(0.185, 48), joint, new THREE.Vector3(0, 0, 0.103))
      add(ear, new THREE.TorusGeometry(0.162, 0.028, 12, 56), glow, new THREE.Vector3(0, 0, 0.11))
    }

    // Antenna blades, traced flat and given a rounded thickness
    const blades: Pt[][] = [
      [[313, 268], [318, 230], [338, 190], [360, 162], [373, 164], [376, 180], [368, 206], [349, 214], [339, 222], [325, 262]],
      [[812, 230], [825, 225], [836, 244], [845, 288], [848, 328], [840, 348], [828, 340], [826, 285], [812, 272]],
    ]
    const stalks: [Pt, Pt][] = [[[336, 285], [358, 212]], [[822, 345], [824, 260]]]
    blades.forEach((pixels, i) => {
      const [a, b] = stalks[i].map(p => { const q = onHead(p); return new THREE.Vector3(q.x, q.y, -0.1) })
      capsule(head, joint, a, b, 0.036)
      const outline = pixels.map(onHead)
      if (THREE.ShapeUtils.isClockWise(outline)) outline.reverse()
      for (const side of [1, -1]) {
        const geo = patch(outline, (_x, _y, r) => -0.07 + side * 0.04 * Math.sqrt(Math.max(0, 1 - r * r)))
        if (side < 0) geo.index!.array.reverse()
        geo.computeVertexNormals()
        add(head, geo, gold)
      }
    })

    // --- ARMS ---
    const segment = (parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, start: number, end: number) => {
      const from = a.clone().lerp(b, start), to = a.clone().lerp(b, end)
      limb(parent, joint, a, b, r0 * 0.6, r0 * 0.6)
      limb(parent, shell, from, to, r0, r1)
      const axis = to.clone().sub(from)
      ring(parent, gold, from.clone().lerp(to, 0.92), axis, r1 * 0.96, 0.038)
      if (style.glowTrim) ring(parent, glow, from.clone().lerp(to, 0.18), axis, r0 * 0.99, 0.008)
    }
    const buildArm = (handMode: 'wave' | 'restRight' | 'restLeft', s: Pt, e: Pt, w: Pt, z: number[]) => {
      const shoulder = at(...s, z[0]), elbow = at(...e, z[1]), wrist = at(...w, z[2])
      const shoulderPivot = new THREE.Group()
      shoulderPivot.position.copy(shoulder)
      upperBody.add(shoulderPivot)
      const toElbow = elbow.clone().sub(shoulder)
      const toWrist = wrist.clone().sub(elbow)
      const out = toElbow.clone().normalize()

      ball(shoulderPivot, joint, new THREE.Vector3(), 0.155)
      ball(shoulderPivot, shell, out.clone().multiplyScalar(0.065), 0.195)
      ring(shoulderPivot, gold, out.clone().multiplyScalar(0.125), out, 0.168, 0.036)
      segment(shoulderPivot, new THREE.Vector3(), toElbow, 0.165, 0.155, 0.28, 0.86)

      const elbowPivot = new THREE.Group()
      elbowPivot.position.copy(toElbow)
      shoulderPivot.add(elbowPivot)
      ball(elbowPivot, joint, new THREE.Vector3(), 0.13)
      segment(elbowPivot, new THREE.Vector3(), toWrist, 0.175, 0.22, 0.12, 0.9)

      const handGroup = new THREE.Group()
      handGroup.position.copy(toWrist)
      elbowPivot.add(handGroup)
      // Hand parts are traced in pixels, then made relative to the wrist
      const rel = (px: number, py: number, depth = z[2]) => at(px, py, depth).sub(wrist)
      ball(handGroup, joint, new THREE.Vector3(), 0.105)
      const fingers: THREE.Group[] = []
      const finger = (base: Pt, tip: Pt, r: number, dz = 0) => {
        const a = rel(...base, z[2]), b = rel(...tip, z[2] + dz)
        const dir = b.clone().sub(a)
        const pivot = new THREE.Group()
        pivot.position.copy(a)
        handGroup.add(pivot)
        fingers.push(pivot)
        const origin = new THREE.Vector3()
        capsule(pivot, joint, origin, dir.clone().multiplyScalar(0.24), r * 0.8)
        capsule(pivot, shell, dir.clone().multiplyScalar(0.25), dir.clone().multiplyScalar(0.56), r)
        capsule(pivot, joint, dir.clone().multiplyScalar(0.52), dir.clone().multiplyScalar(0.72), r * 0.78)
        ring(pivot, gold, dir.clone().multiplyScalar(0.62), dir, r * 0.96, r * 0.24)
        capsule(pivot, shell, dir.clone().multiplyScalar(0.7), dir, r * 0.94)
      }
      if (handMode === 'wave') {
        armour(handGroup, shell, [[118, 615], [141, 589], [230, 578], [265, 620], [250, 660], [205, 688], [160, 686], [135, 655]], z[2], 0.09)
        // armour() works in body space, so shift the palm into the hand's own space
        for (const child of handGroup.children.slice(-2)) child.position.copy(wrist).negate()
        finger([135, 612], [82, 550], 0.05)
        finger([165, 588], [128, 511], 0.052)
        finger([207, 577], [192, 495], 0.052)
        finger([247, 612], [277, 540], 0.053)
        const palmPos = rel(188, 626, z[2] + 0.096)
        add(handGroup, new THREE.TorusGeometry(0.068, 0.017, 14, 40), glow, palmPos)
        const palmHaloTex = track(createFloorGlowTexture())
        const palmHalo = add(handGroup, new THREE.PlaneGeometry(0.22, 0.22), track(new THREE.MeshBasicMaterial({ map: palmHaloTex, transparent: true, depthWrite: false, opacity: 0.75 })), palmPos.clone().setZ(palmPos.z - 0.004))
        palmHalo.rotation.z = 0
      } else if (handMode === 'restRight') {
        armour(handGroup, shell, [[302, 981], [252, 968], [220, 1006], [224, 1051], [267, 1061], [304, 1031]], z[2], 0.105)
        for (const child of handGroup.children.slice(-2)) child.position.copy(wrist).negate()
        finger([310, 1024], [320, 1076], 0.042, 0.04)
        finger([292, 1018], [300, 1083], 0.045, 0.05)
        finger([268, 1041], [270, 1113], 0.048, 0.05)
        finger([244, 1046], [246, 1116], 0.048, 0.02)
        finger([224, 1036], [226, 1093], 0.044)
      } else {
        armour(handGroup, shell, [[818, 981], [868, 968], [900, 1006], [896, 1051], [853, 1061], [816, 1031]], z[2], 0.105)
        for (const child of handGroup.children.slice(-2)) child.position.copy(wrist).negate()
        finger([810, 1024], [800, 1076], 0.042, 0.04)
        finger([828, 1018], [820, 1083], 0.045, 0.05)
        finger([852, 1041], [850, 1113], 0.048, 0.05)
        finger([876, 1046], [874, 1116], 0.048, 0.02)
        finger([896, 1036], [894, 1093], 0.044)
      }
      return { shoulderPivot, elbowPivot, handGroup, fingers }
    }

    // Right arm (viewer's left): relaxed at rest, exact mockup wave arm on hover; left arm relaxed
    let waveArm: ReturnType<typeof buildArm> | null = null
    let restRightArm: ReturnType<typeof buildArm> | null = null
    let restArm: ReturnType<typeof buildArm> | null = null
    let legPivots: THREE.Group[] = []
    let kneePivots: THREE.Group[] = []
    let boosters: THREE.Group[] = []
    let capeMesh: THREE.Mesh | null = null
    let capeBase: Float32Array | null = null
    const applyWavePose = (active: boolean, amount: number, osc: number, t: number) => {
      if (!waveArm || !restRightArm) return
      restRightArm.shoulderPivot.visible = !active
      waveArm.shoulderPivot.visible = active
      if (!active) return
      waveArm.shoulderPivot.rotation.z = (1 - amount) * 0.25 + osc * 0.05 * amount
      waveArm.elbowPivot.rotation.z = osc * 0.22 * amount
      waveArm.handGroup.rotation.z = osc * 0.15 * amount
      waveArm.fingers.forEach((f, idx) => {
        f.rotation.x = Math.sin(t * 7.2 - idx * 0.45) * 0.14 * amount
      })
    }

    if (!headOnly) {
      waveArm = buildArm('wave', [414, 668], [322, 766], [201, 690], [0.04, 0.12, 0.22])
      restRightArm = buildArm('restRight', [412, 686], [348, 828], [274, 976], [0.04, 0.08, 0.14])
      restArm = buildArm('restLeft', [708, 686], [772, 828], [846, 976], [0.04, 0.08, 0.14])
      applyWavePose(false, 0, 0, 0)

      // --- LEGS & FEET ---
      const legs = [
        {
          hip: [505, 925], knee: [462, 1090], ankle: [395, 1290],
          thigh: [[398, 920], [440, 900], [488, 912], [527, 1005], [508, 1055], [478, 1085], [430, 1060], [395, 1050], [386, 985]],
          thighTrim: [[390, 958], [405, 975], [416, 1030]], band: [[478, 915], [500, 960], [527, 1004]],
          shin: [[390, 1092], [440, 1108], [495, 1102], [507, 1165], [504, 1240], [494, 1292], [445, 1250], [400, 1228], [355, 1228], [318, 1248], [322, 1205], [342, 1150], [368, 1102]],
          hem: [[320, 1250], [355, 1228], [400, 1228], [445, 1245], [495, 1296]],
          pad: [[429, 1071], [462, 1077], [472, 1122], [445, 1162], [399, 1151], [394, 1117], [412, 1082]],
          boot: [[285, 1332], [300, 1290], [330, 1255], [360, 1243], [415, 1248], [450, 1275], [477, 1318], [480, 1362], [460, 1365], [442, 1340], [370, 1343], [320, 1337]],
          sole: [[282, 1334], [442, 1341], [459, 1366], [482, 1362], [482, 1310], [500, 1297], [505, 1320], [504, 1355], [460, 1373], [370, 1380], [285, 1373]],
          light: [[312, 1351], [380, 1354]], turn: -0.15,
        },
        {
          hip: [635, 925], knee: [665, 1090], ankle: [697, 1290],
          thigh: [[554, 1002], [610, 970], [660, 925], [694, 935], [696, 990], [680, 1050], [625, 1085], [580, 1075]],
          thighTrim: [[690, 950], [694, 985], [687, 1035]], band: [[555, 1000], [600, 985], [650, 935]],
          shin: [[582, 1098], [640, 1108], [712, 1092], [736, 1150], [750, 1215], [710, 1220], [670, 1245], [620, 1290], [570, 1285], [555, 1225], [557, 1160]],
          hem: [[748, 1217], [710, 1217], [670, 1242], [620, 1292], [575, 1290]],
          pad: [[655, 1064], [692, 1054], [708, 1090], [712, 1140], [672, 1154], [633, 1122]],
          boot: [[633, 1322], [670, 1290], [695, 1250], [735, 1235], [775, 1255], [808, 1300], [818, 1330], [705, 1340], [682, 1362], [633, 1357]],
          sole: [[552, 1287], [565, 1282], [620, 1310], [633, 1315], [633, 1360], [681, 1364], [704, 1342], [818, 1332], [820, 1360], [810, 1370], [720, 1375], [620, 1367], [550, 1352]],
          light: [[773, 1348], [805, 1345]], turn: 0.15,
        },
      ] as const
      // Thick themed shoulder cape with broad gold outline (streams behind shoulders during flight)
      const capeGeo = track(new THREE.BoxGeometry(1.04, 1.52, 0.048, 16, 22, 1))
      capeGeo.translate(0, -0.76, 0)
      capeBase = new Float32Array(capeGeo.attributes.position.array)
      const capeTex = track(createCapeTexture(finish))
      const capeMat = track(new THREE.MeshStandardMaterial({
        map: capeTex,
        roughness: 0.34,
        metalness: finish === 'obsidian' ? 0.35 : 0.18,
      }))
      capeMesh = new THREE.Mesh(capeGeo, capeMat)
      capeMesh.position.set(0, 0.14, -0.25)
      capeMesh.rotation.x = 0.25
      capeMesh.visible = false
      upperBody.add(capeMesh)

      legPivots = []
      kneePivots = []
      boosters = []
      const pts = (list: readonly (readonly [number, number])[]) => list.map(([x, y]) => [x, y] as Pt)
      for (const leg of legs) {
        const hip = at(leg.hip[0], leg.hip[1], -0.04), knee = at(leg.knee[0], leg.knee[1], -0.02), ankle = at(leg.ankle[0], leg.ankle[1], 0)
        const legPivot = new THREE.Group()
        legPivot.position.copy(hip)
        root.add(legPivot)
        legPivots.push(legPivot)
        const legLocal = new THREE.Group()
        legLocal.position.copy(hip).negate()
        legPivot.add(legLocal)

        ball(legLocal, joint, hip, 0.14)
        limb(legLocal, joint, hip, knee, 0.13, 0.11)
        const thigh = armour(legLocal, shell, pts(leg.thigh), 0.02, 0.2)
        inlay(legLocal, gold, thigh, pts(leg.band), 0.025)
        inlay(legLocal, seam, thigh, pts(leg.thighTrim), 0.01)

        const kneePivot = new THREE.Group()
        kneePivot.position.copy(knee)
        legLocal.add(kneePivot)
        kneePivots.push(kneePivot)
        const shinLocal = new THREE.Group()
        shinLocal.position.copy(knee).negate()
        kneePivot.add(shinLocal)

        limb(shinLocal, joint, knee, ankle, 0.13, 0.17)
        const shin = armour(shinLocal, shell, pts(leg.shin), 0.02, 0.25, 2.6)
        inlay(shinLocal, gold, shin, pts(leg.hem), 0.022)
        if (style.glowTrim) inlay(shinLocal, glow, shin, leg.hem.map(([x, y]) => [x, y - 14] as Pt), 0.008)
        armour(shinLocal, gold, pts(leg.pad), 0.27, 0.06, 4)
        armour(shinLocal, shell, pts(leg.boot), 0.08, 0.3, 2.6)
        armour(shinLocal, gold, pts(leg.sole), 0.1, 0.27, 4)
        capsule(shinLocal, glow, at(leg.light[0][0], leg.light[0][1], 0.45), at(leg.light[1][0], leg.light[1][1], 0.45), 0.027)

        // Sole booster flame cone (visible while flying)
        const boosterGroup = new THREE.Group()
        boosterGroup.position.copy(at(leg.ankle[0], leg.ankle[1] + 95, 0.08))
        boosterGroup.visible = false
        shinLocal.add(boosterGroup)
        boosters.push(boosterGroup)
        const outerFlame = add(boosterGroup, new THREE.ConeGeometry(0.14, 0.62, 18), track(new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.78, toneMapped: false })), new THREE.Vector3(0, -0.31, 0))
        outerFlame.rotation.x = Math.PI
        const innerFlame = add(boosterGroup, new THREE.ConeGeometry(0.075, 0.42, 14), glow, new THREE.Vector3(0, -0.21, 0))
        innerFlame.rotation.x = Math.PI
      }
    }

    // Resize & zoom-DPR handling
    const resize = () => {
      const rect = host.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3))
      renderer.setSize(rect.width, rect.height, false)
      camera.aspect = rect.width / rect.height
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    window.addEventListener('resize', resize)

    // Animation loop
    let raf = 0
    let disposed = false
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let lastBlink = -1
    let currentLookX = 0
    let currentLookY = 0
    let currentTilt = 0
    let waveAmount = 0

    const baseGlowColor = new THREE.Color(0xffe896)
    const activeGlowColor = new THREE.Color(0xfff4c2)
    const sleepGlowColor = new THREE.Color(0x8a6b2e)
    let sleepMix = 0
    let flyMix = 0

    const renderFrame = (time: number) => {
      if (disposed) return
      const { waving: isWaving, sleeping: isSleeping, waking: isWaking, flying: isFlying, assistantState: aState, look: targetLook } = stateRef.current
      const t = time * 0.001

      // Smooth sleep & flight transitions
      sleepMix += ((isSleeping ? 1 : 0) - sleepMix) * 0.08
      flyMix += ((isFlying ? 1 : 0) - flyMix) * 0.16

      // Smooth pointer look
      currentLookX += (targetLook.x - currentLookX) * 0.12
      currentLookY += (targetLook.y - currentLookY) * 0.12
      currentTilt += (targetLook.tilt - currentTilt) * 0.12

      if (miniPet && !reducedMotion) {
        camera.position.z = 7.7 + sleepMix * 1.5
        if (isSleeping || sleepMix > 0.02) {
          // Relaxed side-reclining lounging pose (feet on left, head propped up on right)
          root.position.y = -0.02 - sleepMix * 0.52
          root.position.x = sleepMix * -0.08
          root.rotation.z = sleepMix * -1.42
          root.rotation.x = 0
          root.rotation.y = sleepMix * -0.16
          headGroup.rotation.y = sleepMix * 0.14
          headGroup.rotation.x = sleepMix * 0.1
          headGroup.rotation.z = sleepMix * 0.82
          // Bottom leg extended straight; top leg raised & bent at knee with foot on ground
          if (legPivots[1]) legPivots[1].rotation.z = -0.14 * sleepMix
          if (legPivots[0]) legPivots[0].rotation.z = -0.72 * sleepMix
          if (kneePivots[0]) kneePivots[0].rotation.z = 1.22 * sleepMix
        }
        if (!isSleeping && isWaking) {
          // Energetic wake-up hop and head shake
          root.position.x *= 0.75
          root.position.y = -0.02 + Math.abs(Math.sin(t * 14)) * 0.28
          root.rotation.x *= 0.75
          root.rotation.z *= 0.75
          root.rotation.y = Math.sin(t * 16) * 0.16
          headGroup.rotation.x *= 0.8
          headGroup.rotation.y = Math.sin(t * 18) * 0.18
          headGroup.rotation.z = Math.sin(t * 18) * 0.12
        } else if (!isSleeping && sleepMix <= 0.02) {
          // Funny mini-pet look-around, curious head tilt, and periodic little hop
          if (legPivots[0]) legPivots[0].rotation.z = 0
          if (legPivots[1]) legPivots[1].rotation.z = 0
          if (kneePivots[0]) kneePivots[0].rotation.z = 0
          if (kneePivots[1]) kneePivots[1].rotation.z = 0
          const hopCycle = t % 4.6
          const hop = hopCycle > 4.05 ? Math.sin(((hopCycle - 4.05) / 0.55) * Math.PI) : 0
          root.position.x = 0
          root.position.y = -0.02 + hop * 0.24
          root.rotation.x = 0
          root.rotation.z = 0
          root.rotation.y = Math.sin(t * 1.15) * 0.18
          headGroup.rotation.y = currentLookX * 0.28 + Math.sin(t * 1.5) * 0.24
          headGroup.rotation.x = currentLookY * 0.18 + Math.sin(t * 2.3) * 0.08
          headGroup.rotation.z = -currentTilt * 0.018 + Math.sin(t * 1.8) * 0.13
        }
      } else if (!headOnly && !reducedMotion && (isFlying || flyMix > 0.01)) {
        // Horizontal, slightly upward-tilted flight pose that turns smoothly along path bends
        const dir = stateRef.current.flightDirRef?.current ?? { dx: -1, dy: 0 }
        const targetYaw = Math.atan2(dir.dx, 0.28)
        const targetPitch = 1.06 + dir.dy * 0.28
        const targetBank = -dir.dx * dir.dy * 0.48
        camera.position.z = 7.7 + flyMix * 1.8
        root.position.y = -0.02 + flyMix * 0.14
        root.rotation.y += (targetYaw * flyMix - root.rotation.y) * 0.22
        root.rotation.x += (targetPitch * flyMix - root.rotation.x) * 0.22
        root.rotation.z += (targetBank * flyMix - root.rotation.z) * 0.22
        headGroup.rotation.x = -0.78 * flyMix
        headGroup.rotation.y = dir.dx * 0.12 * flyMix
        headGroup.rotation.z = 0
        // Left leg extended straight back; right leg slightly bent & tucked inward
        if (legPivots[1]) {
          legPivots[1].rotation.x = 0.22 * flyMix
          legPivots[1].rotation.z = -0.1 * flyMix
        }
        if (kneePivots[1]) kneePivots[1].rotation.x = 0
        if (legPivots[0]) {
          legPivots[0].rotation.x = -0.32 * flyMix
          legPivots[0].rotation.z = 0.16 * flyMix
        }
        if (kneePivots[0]) kneePivots[0].rotation.x = 0.72 * flyMix
      } else {
        if (!headOnly) {
          camera.position.z = 7.7
          root.position.y = -0.02
          root.rotation.set(0, 0, 0)
          if (legPivots[0]) legPivots[0].rotation.set(0, 0, 0)
          if (legPivots[1]) legPivots[1].rotation.set(0, 0, 0)
          if (kneePivots[0]) kneePivots[0].rotation.set(0, 0, 0)
          if (kneePivots[1]) kneePivots[1].rotation.set(0, 0, 0)
        }
        headGroup.rotation.y = currentLookX * 0.28
        headGroup.rotation.x = currentLookY * 0.18
        headGroup.rotation.z = -currentTilt * 0.018
      }

      if (!reducedMotion) {
        // Subtle breathing & upper body slightly raised in side-reclining pose
        const breathSpeed = isSleeping ? 1.1 : 2.1
        const breathAmp = isSleeping ? 0.028 : 0.022
        upperBody.position.y = Math.sin(t * breathSpeed) * breathAmp
        upperBody.rotation.y = sleepMix > 0.02 ? -0.14 * sleepMix : currentLookX * 0.08
        upperBody.rotation.z = sleepMix > 0.02 ? 0.26 * sleepMix : -currentTilt * 0.005
        headGroup.position.x = sleepMix * 0.1
        headGroup.position.y = HEAD_Y - sleepMix * 0.06 + Math.sin(t * breathSpeed - 0.5) * 0.015

        // Wave only when the cursor is on the robot or waking up (never while flying)
        const targetWave = (isWaving || isWaking) && !isSleeping && !isFlying ? 1 : 0
        waveAmount += (targetWave - waveAmount) * 0.14
        if (waveAmount < 0.002 && targetWave === 0) waveAmount = 0
        const waveOsc = Math.sin(t * (isWaking ? 11 : 7.2))
        applyWavePose((isWaving || isWaking || waveAmount > 0.08) && !isSleeping && !isFlying, waveAmount, waveOsc, t)

        // Flight arms, leg boosters & flowing cape
        if (!miniPet && flyMix > 0.01) {
          // Left arm extended straight out in front of head, hand flat & fingers together
          if (restArm) {
            restArm.shoulderPivot.rotation.x = -2.85 * flyMix
            restArm.shoulderPivot.rotation.z = 0.16 * flyMix
            restArm.elbowPivot.rotation.set(0, 0, 0)
            restArm.handGroup.rotation.set(-0.22 * flyMix, 0, 0)
            restArm.fingers.forEach(f => f.rotation.set(0, 0, 0))
          }
          // Right arm pulled back, elbow bent, hand closed into a fist near hip
          if (restRightArm) {
            restRightArm.shoulderPivot.rotation.x = 0.72 * flyMix
            restRightArm.shoulderPivot.rotation.z = -0.22 * flyMix
            restRightArm.elbowPivot.rotation.set(-0.92 * flyMix, 0, 0)
            restRightArm.fingers.forEach(f => f.rotation.set(0.72 * flyMix, 0, 0))
          }
        } else {
          // Lower arm (right side) propped on elbow touching/supporting head; upper arm (left side) resting near waist
          if (restArm) {
            restArm.shoulderPivot.rotation.z = sleepMix > 0.02 ? 1.58 * sleepMix : Math.sin(t * 2.1 - 0.8) * 0.035
            restArm.shoulderPivot.rotation.x = 0
            restArm.elbowPivot.rotation.z = 1.35 * sleepMix
            restArm.handGroup.rotation.z = 0.25 * sleepMix
            restArm.handGroup.rotation.x = 0
            restArm.fingers.forEach(f => f.rotation.set(0, 0, 0))
          }
          if (restRightArm && restRightArm.shoulderPivot.visible) {
            restRightArm.shoulderPivot.rotation.z = sleepMix > 0.02 ? -0.26 * sleepMix : -Math.sin(t * 2.1 - 0.8) * 0.035
            restRightArm.shoulderPivot.rotation.x = 0.22 * sleepMix
            restRightArm.elbowPivot.rotation.set(0, 0, -0.18 * sleepMix)
            restRightArm.fingers.forEach(f => f.rotation.set(0, 0, 0))
          }
        }

        // Toggle & animate boosters + flowing cape during flight
        const showFlightGear = !miniPet && flyMix > 0.05
        for (const b of boosters) {
          b.visible = showFlightGear
          if (showFlightGear) {
            const flicker = 0.85 + 0.35 * Math.sin(t * 36 + b.position.x * 5)
            b.scale.set(0.9 + 0.15 * flyMix, flicker * flyMix, 0.9 + 0.15 * flyMix)
          }
        }
        if (capeMesh && capeBase) {
          capeMesh.visible = showFlightGear
          if (showFlightGear) {
            const pos = capeMesh.geometry.attributes.position as THREE.BufferAttribute
            for (let i = 0; i < pos.count; i++) {
              const bx = capeBase[i * 3]
              const by = capeBase[i * 3 + 1]
              const bz = capeBase[i * 3 + 2]
              const dist = Math.min(1, Math.max(0, -by / 1.52))
              const wave = Math.sin(t * 14 - dist * 5.2 + bx * 2.5) * 0.13 * dist
              pos.setXYZ(i, bx * (1 + dist * 0.28), by, bz - dist * 0.32 + wave)
            }
            pos.needsUpdate = true
            capeMesh.geometry.computeVertexNormals()
          }
        }

        // Glow pulse when listening, searching, speaking, or waking; dim when sleeping
        if (isSleeping || sleepMix > 0.05) {
          glow.color.copy(baseGlowColor).lerp(sleepGlowColor, sleepMix)
          if (floorMat) floorMat.opacity = 1 - sleepMix * 0.55
        } else if (aState !== 'idle' || isWaking) {
          const pulse = 0.5 + 0.5 * Math.sin(t * (aState === 'speaking' || isWaking ? 8.5 : 4.2))
          glow.color.copy(baseGlowColor).lerp(activeGlowColor, pulse)
          if (floorMat) floorMat.opacity = 0.85 + pulse * 0.3
        } else {
          glow.color.copy(baseGlowColor)
          if (floorMat) floorMat.opacity = 1
        }

        // Eyes closed when sleeping; otherwise blink every ~4s
        const cycle = (t % 4.0)
        const blink = isSleeping ? 1 : (cycle > 3.72 ? Math.sin(((cycle - 3.72) / 0.28) * Math.PI) : 0)
        const speaking = aState === 'speaking' && !isSleeping
        if (blink > 0.01 || lastBlink > 0.01 || speaking || isSleeping) {
          drawFaceTexture(faceCtx, blink, speaking, time)
          faceTex.needsUpdate = true
        }
        lastBlink = blink
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(renderFrame)
    }

    raf = requestAnimationFrame(renderFrame)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      for (const item of disposables) item.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [finish, headOnly])

  return (
    <div
      ref={hostRef}
      className="robot-3d-host"
      role={headOnly ? undefined : 'button'}
      tabIndex={headOnly ? undefined : 0}
      aria-label={headOnly ? undefined : 'Ask Rishe’s 3D robot assistant'}
      onClick={headOnly ? undefined : onOpen}
      onKeyDown={headOnly ? undefined : e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen()
        }
      }}
    />
  )
}
