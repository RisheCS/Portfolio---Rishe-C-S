import * as THREE from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { logoDesign } from './logoDesign'
import { themes, type Theme } from './themes'

export type LogoEngine = { setRobot: (value: boolean, immediate?: boolean) => void; setTheme: (theme: Theme) => void; busy: () => boolean; dispose: () => void }

export function createLogoEngine(host: HTMLElement, theme: Theme): LogoEngine {
  let currentTheme = theme
  const isLightTheme = (value: Theme) => ['light', 'ocean', 'terracotta', 'obsidian'].includes(value)
  const color = new THREE.Color(themes.find(item => item.id === theme)!.color)
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(84, 57)
  renderer.setClearColor(0, 0)
  host.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-62, 62, 42, -42, .1, 400)
  camera.position.z = 180
  const logo = new THREE.Group()
  const robot = new THREE.Group()
  scene.add(logo, robot)
  const silver = new THREE.MeshStandardMaterial({ color: isLightTheme(theme) ? 0x71839c : 0xc8d5e7, metalness: .58, roughness: .25, side: THREE.DoubleSide })
  const trim = new THREE.MeshStandardMaterial({ color, metalness: .45, roughness: .25, emissive: color, emissiveIntensity: .45, side: THREE.DoubleSide })
  const materials = [silver, trim]
  scene.add(new THREE.AmbientLight(0xd2e2ff, 1.8))
  const key = new THREE.DirectionalLight(0xffffff, 3.2)
  key.position.set(-40, 65, 90)
  scene.add(key)
  const rim = new THREE.DirectionalLight(color, 2.8)
  rim.position.set(60, 10, 35)
  scene.add(rim)
  const fill = new THREE.DirectionalLight(0x8ab8ff, 1.1)
  fill.position.set(0, -45, 50)
  scene.add(fill)

  // Split the extruded letters into contiguous panels for direct transformation.
  // Clipping preserves the original surface normals and the assembled outline.
  function panelSlices(source: THREE.BufferGeometry, count: number) {
    source.computeBoundingBox()
    const bounds = source.boundingBox!
    const positions = source.getAttribute('position')
    const normals = source.getAttribute('normal')
    type Vertex = { p: THREE.Vector3; n: THREE.Vector3 }
    const clip = (vertices: Vertex[], boundary: number, sign: number) => {
      const result: Vertex[] = []
      for (let i = 0; i < vertices.length; i++) {
        const a = vertices[i], b = vertices[(i + 1) % vertices.length]
        const da = sign * (a.p.x - boundary), db = sign * (b.p.x - boundary)
        if (da >= 0) result.push(a)
        if ((da >= 0) !== (db >= 0)) {
          const t = da / (da - db)
          result.push({ p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize() })
        }
      }
      return result
    }
    return Array.from({ length: count }, (_, slice) => {
      const low = THREE.MathUtils.lerp(bounds.min.x, bounds.max.x, slice / count)
      const high = THREE.MathUtils.lerp(bounds.min.x, bounds.max.x, (slice + 1) / count)
      const p: number[] = [], n: number[] = []
      for (let i = 0; i < positions.count; i += 3) {
        let triangle: Vertex[] = [0, 1, 2].map(j => ({
          p: new THREE.Vector3().fromBufferAttribute(positions, i + j),
          n: new THREE.Vector3().fromBufferAttribute(normals, i + j),
        }))
        triangle = clip(clip(triangle, low, 1), high, -1)
        for (let j = 1; j < triangle.length - 1; j++) {
          for (const v of [triangle[0], triangle[j], triangle[j + 1]]) {
            p.push(v.p.x, v.p.y, v.p.z)
            n.push(v.n.x, v.n.y, v.n.z)
          }
        }
      }
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3))
      return geometry
    })
  }

  for (const [index, part] of logoDesign.entries()) {
    const parsed = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${part.path}"/></svg>`)
    for (const path of parsed.paths) for (const shape of SVGLoader.createShapes(path)) {
      const geo = new THREE.ExtrudeGeometry(shape, { depth: part.kind === 'letter' ? 2.2 : .8, bevelEnabled: true, bevelSize: .28, bevelThickness: .3, bevelSegments: 3, curveSegments: 16 })
      geo.scale(1, -1, 1)
      geo.translate(-62, 42, index * .04)
      const panels = part.kind === 'letter' ? panelSlices(geo, 4) : [geo]
      if (panels[0] !== geo) geo.dispose()
      for (const panel of panels) {
        panel.computeBoundingBox()
        const center = panel.boundingBox!.getCenter(new THREE.Vector3())
        panel.translate(-center.x, -center.y, -center.z)
        const mesh = new THREE.Mesh(panel, part.kind === 'letter' ? silver : trim)
        mesh.position.copy(center)
        mesh.userData.kind = part.kind
        logo.add(mesh)
      }
    }
  }

  // Project the supplied artwork onto a shallow, curved surface. The image
  // retains its original silhouette and lighting at the resting position.
  const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }
  const imageWidth = 116
  const imageHeight = imageWidth * 690 / 1350
  const surface = new THREE.PlaneGeometry(imageWidth, imageHeight, 100, 52)
  const vertices = surface.getAttribute('position') as THREE.BufferAttribute
  const baseVertices = new Float32Array(vertices.array)
  const weights = new Float32Array(vertices.count)
  for (let i = 0; i < vertices.count; i++) {
    const u = baseVertices[i * 3] / imageWidth + .5
    const v = .5 - baseVertices[i * 3 + 1] / imageHeight
    const dome = (x: number, y: number, rx: number, ry: number) =>
      Math.max(0, 1 - ((u - x) / rx) ** 2 - ((v - y) / ry) ** 2)
    baseVertices[i * 3 + 2] = 3 * dome(.23, .32, .23, .4) + 2 * dome(.47, .72, .2, .3) + 2 * dome(.78, .68, .2, .32)
    vertices.setZ(i, baseVertices[i * 3 + 2])
    weights[i] = smooth((u - .48) / .08) * (1 - smooth((u - .69) / .07)) * (1 - smooth((v - .34) / .23))
  }
  vertices.needsUpdate = true
  surface.computeBoundingSphere()
  const texture = new THREE.CanvasTexture(document.createElement('canvas'))
  texture.colorSpace = THREE.SRGBColorSpace
  const artMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: true, side: THREE.DoubleSide, alphaTest: .015, toneMapped: false })
  const artwork = new THREE.Mesh(surface, artMaterial)
  robot.add(artwork)
  let artDisposed = false
  let artReady = false
  const art = new Image()
  function updateArtwork() {
    if (artDisposed || !art.complete || !art.naturalWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = art.naturalWidth
    canvas.height = art.naturalHeight
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(art, 0, 0)
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const rgb = parseInt(themes.find(item => item.id === currentTheme)!.color.slice(1), 16)
    const tint = [(rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255]
    for (let i = 0; i < pixels.data.length; i += 4) {
      const r = pixels.data[i], g = pixels.data[i + 1], b = pixels.data[i + 2]
      const strength = Math.min(1, Math.max(0, (b - r - 18) / 90)) * (currentTheme === 'dark' ? 0 : .9)
      if (strength > 0) {
        const luminance = Math.max(r, g, b)
        for (let c = 0; c < 3; c++) {
          pixels.data[i + c] = pixels.data[i + c] * (1 - strength) + (tint[c] / 255 * luminance) * strength
        }
      }
    }
    ctx.putImageData(pixels, 0, 0)
    texture.image = canvas
    texture.needsUpdate = true
    artReady = true
    schedule()
  }
  art.onload = updateArtwork
  art.src = `${import.meta.env.BASE_URL}reclining-robot.webp`
  function waveArtwork(time: number, amount: number) {
    const angle = Math.sin(time * .0045) * .055 * amount
    const pivotX = imageWidth * (690 / 1350 - .5)
    const pivotY = imageHeight * (.5 - 390 / 690)
    for (let i = 0; i < vertices.count; i++) {
      const x = baseVertices[i * 3], y = baseVertices[i * 3 + 1]
      const a = angle * weights[i]
      const dx = x - pivotX, dy = y - pivotY
      vertices.setXY(i, pivotX + dx * Math.cos(a) - dy * Math.sin(a), pivotY + dx * Math.sin(a) + dy * Math.cos(a))
    }
    vertices.needsUpdate = true
  }
  const fragments = logo.children as THREE.Mesh[]
  const original = fragments.map(mesh => mesh.position.clone())
  const armor = [
    [-6, -8, 10, .085, -.35], [0, -8, 10, .085, -.35],
    [-31, 14, 8, .13, .2], [-18, -4, 7, .11, -.4],
    [22, 1, 6, .12, .7], [39, -12, 7, .12, -.5],
    [4, 9, 6, .1, .5], [22, -21, 6, .1, -.2],
  ]
  let target = 0, progress = 0, frame = 0, previous = 0, disposed = false
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  function draw(now: number) {
    frame = 0
    if (disposed) return
    const dt = previous ? Math.min(45, now - previous) : 16
    previous = now
    progress = reduced ? target : Math.max(0, Math.min(1, progress + Math.sign(target - progress) * dt / 1350))
    if (Math.abs(progress - target) < .001) progress = target
    const deploy = smooth(progress)
    logo.scale.setScalar(.77 + .23 * deploy)
    fragments.forEach((mesh, index) => {
      const destination = mesh.userData.kind === 'letter'
        ? [-3 + original[index].x * .085, -8 + original[index].y * .085, 10, .085, -.35]
        : armor[2 + (index % (armor.length - 2))]
      mesh.position.copy(original[index]).lerp(new THREE.Vector3(destination[0], destination[1], destination[2]), deploy)
      mesh.position.z += Math.sin(deploy * Math.PI) * 5
      mesh.scale.setScalar(THREE.MathUtils.lerp(1, .001, smooth((deploy - .35) / .65)))
      mesh.rotation.z = destination[4] * deploy
      mesh.rotation.y = Math.sin(deploy * Math.PI) * (index % 2 ? -1.4 : 1.4)
    })
    // The portrait is the resting state in the DOM. Keep the old RS meshes out
    // of the transition; the existing timing and robot deployment stay intact.
    logo.visible = false
    robot.visible = artReady && deploy > .01
    robot.scale.setScalar(Math.max(.001, deploy))
    robot.rotation.y = (1 - deploy) * .8
    robot.rotation.z = (1 - deploy) * -.3
    artMaterial.opacity = smooth((deploy - .25) / .75)
    waveArtwork(now, reduced ? 0 : deploy)
    renderer.render(scene, camera)
    if (progress !== target || (target === 1 && !reduced)) frame = requestAnimationFrame(draw)
    else previous = 0
  }
  function schedule() { if (!frame && !disposed) frame = requestAnimationFrame(draw) }
  schedule()
  return {
    setTheme(value) {
      if (value === currentTheme) return
      currentTheme = value
      color.set(themes.find(item => item.id === value)!.color)
      trim.color.copy(color)
      trim.emissive.copy(color)
      silver.color.set(isLightTheme(value) ? 0x71839c : 0xc8d5e7)
      rim.color.copy(color)
      updateArtwork()
      schedule()
    },
    setRobot(value, immediate = false) {
      target = Number(value)
      if (immediate || reduced) progress = target
      schedule()
    },
    busy: () => progress !== target || !artReady,
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      scene.traverse(object => { if (object instanceof THREE.Mesh) object.geometry.dispose() })
      for (const material of materials) material.dispose()
      artDisposed = true
      texture.dispose()
      artMaterial.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
