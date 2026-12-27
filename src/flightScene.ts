import * as T from 'three'

const red = new T.MeshPhysicalMaterial({ color: 0xb92d20, metalness: .78, roughness: .22, clearcoat: 1, clearcoatRoughness: .18 })
const gold = new T.MeshStandardMaterial({ color: 0xe5a943, metalness: .82, roughness: .24 })
const dark = new T.MeshStandardMaterial({ color: 0x242b39, metalness: .75, roughness: .3 })
const glow = new T.MeshBasicMaterial({ color: 0x8af3ff })
const warm = new T.MeshBasicMaterial({ color: 0xff9c42 })
const blue = new T.MeshBasicMaterial({ color: 0x168bd8, transparent: true, opacity: .65, depthWrite: false })

function mesh(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material, x: number, y: number, z: number) {
  const m = new T.Mesh(geometry, material)
  m.position.set(x, y, z); parent.add(m); return m
}
function oval(parent: T.Object3D, mat: T.Material, x: number, y: number, z: number, a: number, b: number, c: number) {
  const m = mesh(parent, new T.SphereGeometry(1, 20, 14), mat, x, y, z)
  m.scale.set(a, b, c); return m
}
function box(parent: T.Object3D, mat: T.Material, x: number, y: number, z: number, a: number, b: number, c: number) {
  return mesh(parent, new T.BoxGeometry(a, b, c), mat, x, y, z)
}
function plate(parent: T.Object3D, mat: T.Material, points: [number,number][], z: number, depth: number) {
  const shape=new T.Shape()
  points.forEach(([x,y],i)=>i===0?shape.moveTo(x,y):shape.lineTo(x,y))
  shape.closePath()
  return mesh(parent,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.025,bevelThickness:.025}),mat,0,0,z)
}

function armorHero() {
  const hero = new T.Group()
  // Separate plates leave visible joints at the shoulders, waist and knees.
  oval(hero, dark, 0, .12, 0, .43, .62, .27)
  oval(hero, red, 0, .36, 0, .55, .46, .32)
  oval(hero, gold, 0, -.23, 0, .37, .2, .26)
  oval(hero, red, 0, -.4, 0, .36, .23, .27)
  oval(hero, dark, 0, .75, 0, .2, .18, .2)
  oval(hero, red, 0, 1.03, -.02, .29, .36, .3)
  oval(hero, gold, 0, 1.04, -.23, .23, .28, .13)
  plate(hero,red,[[-.46,.52],[-.3,.72],[.3,.72],[.46,.52],[.32,.05],[0,-.12],[-.32,.05]],.22,.09)
  plate(hero,gold,[[-.12,.61],[.12,.61],[.16,.35],[0,.03],[-.16,.35]],.33,.045)
  plate(hero,dark,[[-.065,.52],[.065,.52],[.055,.3],[0,.16],[-.055,.3]],.39,.025)
  box(hero,glow,0,.4,.43,.045,.16,.025)
  plate(hero,red,[[-.19,1.24],[0,1.36],[.19,1.24],[.16,.91],[0,.78],[-.16,.91]],.18,.06)
  box(hero,gold,0,1.13,.27,.045,.25,.025)
  for (const side of [-1, 1]) {
    const s = side
    oval(hero, dark, s*.47, .4, 0, .19, .2, .2)
    oval(hero, red, s*.55, .44, 0, .24, .23, .27)
    const arm = new T.Group(); arm.position.set(s*.56, .34, 0); arm.rotation.z = s*.28; arm.rotation.x = .45; hero.add(arm)
    oval(arm, gold, 0, -.22, 0, .14, .27, .17)
    oval(arm, dark, 0, -.43, 0, .13, .13, .14)
    oval(arm, red, 0, -.65, 0, .18, .29, .2)
    plate(arm,red,[[-.12,-.48],[.12,-.48],[.15,-.72],[.07,-.86],[-.09,-.82]],.13,.04)
    box(arm,glow,0,-.67,.2,.035,.17,.02)
    oval(arm, gold, 0, -.88, 0, .13, .16, .15)
    oval(arm, glow, 0, -.96, .04, .085, .06, .085)
    const jet = mesh(arm, new T.ConeGeometry(.1, .8, 12), blue, 0, -1.35, .04); jet.rotation.z = Math.PI
    oval(hero, dark, s*.2, -.53, 0, .15, .16, .16)
    const leg = new T.Group(); leg.position.set(s*.2, -.54, 0); leg.rotation.x = .55; hero.add(leg)
    oval(leg, red, 0, -.25, 0, .18, .34, .2)
    oval(leg, gold, 0, -.51, 0, .15, .15, .17)
    oval(leg, red, 0, -.75, .03, .18, .32, .19)
    plate(leg,red,[[-.13,-.56],[.13,-.56],[.14,-.8],[.07,-.96],[-.1,-.9]],.15,.045)
    box(leg,gold,0,-.75,.22,.035,.23,.025)
    oval(leg, gold, 0, -.99, -.05, .18, .14, .28)
    oval(leg, glow, 0, -1.11, .02, .12, .045, .15)
    const flame = mesh(leg, new T.ConeGeometry(.15, 1.15, 16), blue, 0, -1.63, .02); flame.rotation.z = Math.PI
    const core = mesh(leg, new T.ConeGeometry(.07, .75, 12), glow, 0, -1.43, .02); core.rotation.z = Math.PI
    // Rear turbine housings and illuminated vents.
    const turbine = mesh(hero, new T.CylinderGeometry(.15, .19, .18, 16), dark, s*.31, .42, .28)
    turbine.rotation.x = Math.PI/2
    mesh(hero, new T.TorusGeometry(.12, .025, 8, 18), gold, s*.31, .42, .39)
    oval(hero, glow, s*.31, .42, .4, .075, .075, .025)
    for (let i=0;i<3;i++) box(hero, glow, s*.19, .08-i*.075, .27, .12, .018, .025)
  }
  oval(hero, gold, 0, .4, .315, .16, .2, .065)
  oval(hero, glow, 0, .4, .37, .09, .12, .045)
  hero.rotation.x = -.7
  return hero
}

function random(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
}
function windows(seed: number) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256
  const ctx = c.getContext('2d')!; const rand = random(seed)
  ctx.fillStyle = '#101b2d'; ctx.fillRect(0,0,128,256)
  for (let y=4;y<256;y+=9) for (let x=4;x<128;x+=9) {
    const r = rand()
    ctx.fillStyle = r>.86 ? '#eeab65' : r>.55 ? '#4899b8' : r>.35 ? '#27445c' : '#131f30'
    ctx.fillRect(x,y,5,4)
  }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; return tex
}
function skyTexture() {
  const c = document.createElement('canvas'); c.width=16; c.height=512
  const ctx = c.getContext('2d')!, g=ctx.createLinearGradient(0,0,0,512)
  g.addColorStop(0,'#07091e'); g.addColorStop(.45,'#172445'); g.addColorStop(.72,'#344568'); g.addColorStop(1,'#101c31')
  ctx.fillStyle=g; ctx.fillRect(0,0,16,512)
  const tex = new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace; return tex
}

export type FlightInput = { keys: Set<string>; aimX: number; aimY: number; fire: boolean }
export type FlightHud = { gate: number; armor: number; energy: number; time: number; combo: number; altitude: number; result: 'flying' | 'won' | 'lost' }

export function createFlightScene(canvas: HTMLCanvasElement, input: FlightInput, report: (hud: FlightHud) => void) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1 : 1.5))
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35
  const scene = new T.Scene(); scene.background = skyTexture(); scene.fog = new T.FogExp2(0x26365a, .0037)
  const envCanvas=document.createElement('canvas'); envCanvas.width=512; envCanvas.height=256
  const ec=envCanvas.getContext('2d')!, eg=ec.createLinearGradient(0,0,0,256)
  eg.addColorStop(0,'#203759'); eg.addColorStop(.48,'#687b9e'); eg.addColorStop(.55,'#14253c'); eg.addColorStop(1,'#080e1b')
  ec.fillStyle=eg; ec.fillRect(0,0,512,256)
  for(let i=0;i<24;i++){ec.fillStyle=i%3===0?'#78ddff':'#e8a872';ec.fillRect(i*23,103+(i%4)*5,9,22)}
  const environment=new T.CanvasTexture(envCanvas); environment.colorSpace=T.SRGBColorSpace
  environment.mapping=T.EquirectangularReflectionMapping; scene.environment=environment
  const camera = new T.PerspectiveCamera(64, 1, .1, 1600)
  const ambient = new T.HemisphereLight(0xaacbff, 0x724557, 2.1); scene.add(ambient)
  const sun = new T.DirectionalLight(0xffddaa, 3.2); sun.position.set(25,55,18); scene.add(sun)
  const rim = new T.DirectionalLight(0x55baff, 2.4); rim.position.set(-20,10,-30); scene.add(rim)
  const hero = armorHero(); scene.add(hero)
  const engineLight = new T.PointLight(0x41cfff, 16, 10); scene.add(engineLight)
  const glowCanvas=document.createElement('canvas'); glowCanvas.width=64; glowCanvas.height=64
  const gc=glowCanvas.getContext('2d')!, gg=gc.createRadialGradient(32,32,0,32,32,32)
  gg.addColorStop(0,'rgba(210,251,255,1)'); gg.addColorStop(.18,'rgba(90,220,255,.65)')
  gg.addColorStop(.5,'rgba(35,140,255,.18)'); gg.addColorStop(1,'rgba(15,100,255,0)')
  gc.fillStyle=gg; gc.fillRect(0,0,64,64)
  const glowTex=new T.CanvasTexture(glowCanvas)
  const haloMat=new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  for(const side of [-1,1]){
    const halo=new T.Sprite(haloMat); halo.position.set(side*.2,-1.4,.65); halo.scale.set(1.2,1.2,1); hero.add(halo)
  }
  const rand=random(427)
  const windowMats = [1,2,3,4].map(n => {
    const tex=windows(n)
    return new T.MeshStandardMaterial({ map:tex, emissiveMap:tex, emissive:0x8eb6e8, emissiveIntensity:1.4, metalness:.45, roughness:.5 })
  })
  const trim = [0x26baff,0xb85bff,0xff6944,0x38e8db].map(color => new T.MeshBasicMaterial({color}))
  const ground = new T.MeshStandardMaterial({color:0x111c30, metalness:.7, roughness:.4})
  box(scene,ground,0,-37,-550,1800,2,1800)
  const buildingGeo = new T.BoxGeometry(1,1,1)
  const buildingCount = 230
  const groups: T.InstancedMesh[] = windowMats.map(mat => {
    const inst = new T.InstancedMesh(buildingGeo,mat,buildingCount); scene.add(inst); return inst
  })
  const counts=[0,0,0,0], dummy=new T.Object3D()
  const trimInstances = trim.map(mat => { const inst=new T.InstancedMesh(buildingGeo,mat,buildingCount); scene.add(inst); return inst })
  const trimCounts=[0,0,0,0]
  for (let i=0;i<buildingCount;i++) {
    const side=rand()>.5?1:-1, x=side*(24+rand()*210), z=35-rand()*1030
    const width=7+rand()*15, depth=7+rand()*16, height=18+rand()*72, y=-36+height/2
    const index=i%4
    dummy.position.set(x,y,z); dummy.scale.set(width,height,depth); dummy.updateMatrix()
    groups[index].setMatrixAt(counts[index]++,dummy.matrix)
    dummy.position.set(x,-36+height+.12,z); dummy.scale.set(width+.3,.24,depth+.3); dummy.updateMatrix()
    trimInstances[index].setMatrixAt(trimCounts[index]++,dummy.matrix)
  }
  groups.forEach((g,i)=>{g.count=counts[i];g.instanceMatrix.needsUpdate=true})
  trimInstances.forEach((g,i)=>{g.count=trimCounts[i];g.instanceMatrix.needsUpdate=true})
  // Low cloud banks, generated as soft translucent sprites.
  const cloudCanvas=document.createElement('canvas'); cloudCanvas.width=128; cloudCanvas.height=128
  const cc=cloudCanvas.getContext('2d')!, cg=cc.createRadialGradient(64,64,0,64,64,62)
  cg.addColorStop(0,'rgba(127,153,204,.32)'); cg.addColorStop(.55,'rgba(105,132,185,.14)'); cg.addColorStop(1,'rgba(95,120,170,0)')
  cc.fillStyle=cg; cc.fillRect(0,0,128,128)
  const cloudTex=new T.CanvasTexture(cloudCanvas)
  const cloudMat=new T.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,opacity:.55})
  for(let i=0;i<65;i++){
    const cloud=new T.Sprite(cloudMat); cloud.position.set((rand()-.5)*330,12+rand()*52,30-rand()*1050)
    cloud.scale.set(35+rand()*60,8+rand()*15,1); scene.add(cloud)
  }
  const gatePositions = [[0,5,-85],[-13,14,-235],[15,9,-385],[-8,20,-535],[0,12,-685]]
  const gates=gatePositions.map(([x,y,z])=>{
    const group=new T.Group(); group.position.set(x,y,z); scene.add(group)
    mesh(group,new T.TorusGeometry(11,.3,10,72),glow,0,0,0)
    mesh(group,new T.TorusGeometry(12,.11,8,72),blue,0,0,0)
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12, halo=new T.Sprite(haloMat)
      halo.position.set(Math.cos(a)*11,Math.sin(a)*11,0); halo.scale.set(3.5,3.5,1); group.add(halo)
    }
    for(let j=0;j<12;j++){
      const angle=j*Math.PI/6
      const mark=box(group,warm,Math.cos(angle)*11.6,Math.sin(angle)*11.6,0,.3,.3,1.1)
      mark.rotation.z=angle
    }
    const light=new T.PointLight(0x3edbff,75,26); group.add(light)
    return group
  })
  const drones: T.Group[]=[]
  for(let i=0;i<12;i++){
    const d=new T.Group(); scene.add(d); drones.push(d)
    oval(d,dark,0,0,0,.85,.35,.7); oval(d,red,0,.22,0,.47,.22,.5)
    box(d,dark,0,0,0,2.1,.13,.32)
    oval(d,warm,0,0,.64,.23,.14,.12)
    d.position.set((i%2?1:-1)*(6+rand()*12),5+rand()*17,-120-i*49)
  }
  const droneOrigins=drones.map(d=>d.position.clone())
  const shots: { mesh:T.Mesh; velocity:T.Vector3; life:number }[]=[]
  const shotGeo=new T.SphereGeometry(.17,8,8)
  const resize=()=>{ const w=canvas.clientWidth,h=canvas.clientHeight; if(!w||!h)return; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix() }
  resize(); window.addEventListener('resize',resize)
  const position=new T.Vector3(0,5,12), aim=new T.Vector3(), desired=new T.Vector3()
  const raycaster=new T.Raycaster(), pointer=new T.Vector2()
  let running=false, ended=false, frame=0, previous=0, elapsed=0, hudClock=0, gate=0, armor=100, energy=100, combo=0, lastFire=0, speed=0
  let fireQueued=false
  const reset=()=>{
    position.set(0,5,12); hero.position.copy(position); camera.position.set(0,8,21)
    elapsed=0; gate=0; armor=100; energy=100; combo=0; speed=0; ended=false; running=true; lastFire=0
    shots.forEach(s=>scene.remove(s.mesh)); shots.length=0
    gates.forEach(g=>{g.visible=true})
    drones.forEach(d=>{d.visible=true})
  }
  const publish=(result:FlightHud['result'])=>report({gate,armor:Math.round(armor),energy:Math.round(energy),time:elapsed,combo,altitude:Math.round(T.MathUtils.clamp(position.y/45*100,0,100)),result})
  const shoot=()=>{fireQueued=true}
  const tick=(ms:number)=>{
    const dt=previous?Math.min((ms-previous)/1000,.04):.016; previous=ms
    if(running&&!ended){
      elapsed+=dt
      const boost=input.keys.has(' ')&&energy>1
      energy=T.MathUtils.clamp(energy+(boost?-24:7)*dt,0,100)
      speed=T.MathUtils.lerp(speed,boost?42:22,1-Math.exp(-dt*3))
      const lateral=(input.keys.has('d')?1:0)-(input.keys.has('a')?1:0)
      const vertical=(input.keys.has('w')?1:0)-(input.keys.has('s')?1:0)
      position.x=T.MathUtils.clamp(position.x+(lateral*15+input.aimX*3)*dt,-19,19)
      position.y=T.MathUtils.clamp(position.y+(vertical*13-input.aimY*3)*dt,1,38)
      position.z-=speed*dt
      hero.position.copy(position); hero.rotation.z=T.MathUtils.lerp(hero.rotation.z,-lateral*.35-input.aimX*.12,dt*4)
      hero.rotation.x=boost?-1.05:-.7
      engineLight.position.copy(position).add(new T.Vector3(0,-1,1.5))
      engineLight.intensity=boost?35:16
      if((fireQueued||input.fire)&&elapsed-lastFire>.19){
        fireQueued=false; lastFire=elapsed
        const shot=new T.Mesh(shotGeo,glow); shot.position.copy(position)
        pointer.set(input.aimX,-input.aimY); raycaster.setFromCamera(pointer,camera)
        const direction=raycaster.ray.direction.clone()
        scene.add(shot); shots.push({mesh:shot,velocity:direction.multiplyScalar(90),life:1.3})
      }
      for(let i=shots.length-1;i>=0;i--){
        const s=shots[i]; s.mesh.position.addScaledVector(s.velocity,dt); s.life-=dt
        for(const d of drones) if(d.visible&&s.mesh.position.distanceTo(d.position)<1.7){d.visible=false; s.life=0; combo++; break}
        if(s.life<=0){scene.remove(s.mesh); shots.splice(i,1)}
      }
      if(gate<gates.length&&position.z<=gates[gate].position.z){
        const g=gates[gate]
        if(Math.hypot(position.x-g.position.x,position.y-g.position.y)<10){
          g.visible=false; gate++; combo++; energy=Math.min(100,energy+20)
          if(gate===5){ended=true;publish('won')}
        }else{
          armor-=12; combo=0; position.z=g.position.z+35
        }
      }
      drones.forEach((d,i)=>{
        if(!d.visible)return
        d.position.copy(droneOrigins[i]); d.position.x+=Math.sin(elapsed*1.5+i)*4
        d.position.y+=Math.cos(elapsed*1.7+i)*2
        if(d.position.distanceTo(position)<2.1){armor-=22;combo=0;d.visible=false}
      })
      if(armor<=0){armor=0;ended=true;publish('lost')}
      hudClock+=dt; if(hudClock>.1&&!ended){publish('flying');hudClock=0}
    }
    desired.copy(position).add(new T.Vector3(input.aimX*1.2,2.2-input.aimY*.6,8.5))
    camera.position.lerp(desired,1-Math.exp(-dt*5))
    aim.copy(position).add(new T.Vector3(input.aimX*3,-input.aimY*2,-13))
    camera.lookAt(aim)
    camera.fov=T.MathUtils.lerp(camera.fov,input.keys.has(' ')?77:64,dt*4);camera.updateProjectionMatrix()
    renderer.render(scene,camera); frame=requestAnimationFrame(tick)
  }
  reset(); running=false
  frame=requestAnimationFrame(tick)
  return {
    start(){reset(); publish('flying')},
    fire:shoot,
    dispose(){
      cancelAnimationFrame(frame); window.removeEventListener('resize',resize)
      scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose()}})
      windowMats.forEach(m=>{m.map?.dispose();m.dispose()}); trim.forEach(m=>m.dispose())
      cloudTex.dispose();cloudMat.dispose();environment.dispose();shotGeo.dispose();glowTex.dispose();haloMat.dispose()
      if(scene.background instanceof T.Texture)scene.background.dispose()
      renderer.dispose()
    }
  }
}
