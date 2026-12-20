const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.025,140),renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"})
document.body.prepend(renderer.domElement)
let budget=1680
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,budget/innerWidth));renderer.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
cam.position.set(0,1.65,10);cam.rotation.order='YXZ';scene.add(cam)
scene.background=new T.Color(0x84c4ee);scene.fog=new T.FogExp2(0xffebd4,.024)
const sun=new T.DirectionalLight(0xffefd7,2.25)
sun.position.set(-18,25,12);scene.add(sun,new T.HemisphereLight(0xe1efff,0xffdcc6,1.65))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,far:75});sun.shadow.normalBias=.018
const group=p=>{let g=new T.Group();p.add(g);return g},world=group(scene),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,12),materials={}
function box(p,c,x,y,z,w,h,d,geo=cube){
 let m=new T.Mesh(geo,materials[c]??=new T.MeshLambertMaterial({color:c}))
 m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
}
// Combine solid parts by baking local transforms and colors into one vertex buffer.
function batch(p,shadow=false){
 const data={position:[],normal:[],color:[]}
 for(let m of p.children){
 m.updateMatrix();let geo=m.geometry.clone().applyMatrix4(m.matrix),a=geo.attributes
 for(let i of geo.index.array){
 for(let k of ['position','normal'])data[k].push(a[k].getX(i),a[k].getY(i),a[k].getZ(i))
 data.color.push(...m.material.color.toArray())
 }}
 p.clear();let g=new T.BufferGeometry()
 for(let k in data)g.setAttribute(k,new T.Float32BufferAttribute(data[k],3))
 let mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));mesh.castShadow=mesh.receiveShadow=shadow;p.add(mesh);return mesh
}
const walls=[],dark=0x34404a,cream=0xe6d3b6,red=0xc04b25,yellow=0xffb01e
const block=(...a)=>box(world,...a)
function wall(c,x,z,w,h,d){walls.push(new T.Box3(new T.Vector3(x-w/2,0,z-d/2),new T.Vector3(x+w/2,h,z+d/2)));return block(c,x,h/2,z,w,h,d)}
function sign(str,x,y,z,w,h,color){
 let cv=document.createElement('canvas');cv.width=512;cv.height=256;let ctx=cv.getContext('2d')
 ctx.fillStyle=color;ctx.font='900 215px Arial';ctx.textAlign='center';ctx.fillText(str,256,205,505)
 let plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),alphaTest:.5}));plane.position.set(x,y,z);scene.add(plane)
}
block(0xbcae98,0,-.11,0,46,.2,44)
for(let i=-16;i<=16;i+=4){
 block(0x998e7d,i,0,0,.018,.005,36);block(0x998e7d,0,0,i,36,.005,.018)
}
for(let s of [-1,1]){
 block(yellow,s*3,.004,4,.09,.005,18)
 for(let i=0;i<12;i++)block(0xffebc2,s*3.24,.005,11-i*1.4,.32,.005,.085)
 wall(cream,s*16,0,2,7,36)
 for(let z=-15;z<16;z+=5)block(dark,s*14.9,3.6,z,.4,7.3,.36)
}
wall(cream,0,16,32,6,2);wall(cream,0,-17,32,5,2)
for(let [x,z,w,h,c] of [[-11,-13,9,9,cream],[10,-13,11,7,red],[1,-16,7,6,cream],[-13,1,5,6,red],[14,2,6,9,cream]]){
 wall(c,x,z,w,h,5);block(dark,x,h,z,w+.35,.28,5.35);block(0x9f927e,x,.55,z+2.51,w,1.1,.04)
 block(dark,x,h-1,z+2.52,w*.87,.94,.08)
 for(let j=-w*.4;j<w*.43;j+=1.2)block(0x657c85,x+j,h-1,z+2.58,1.05,.68,.05)
 block(0x9a9b91,x,h+.5,z,2,1,1.5)
 for(let i=0;i<6;i++)block(dark,x,h+.2+i*.11,z+.76,1.55,.06,.05)
 block(dark,x+2,h+1.5,z,.06,3,.06)
}
sign('01',9,3.45,-10.46,6,4.6,'#fff3d5');sign('A',-9,4.6,-10.45,5,5,'#c64c25')
block(dark,0,1.88,-13.44,5,3.76,.12)
for(let i=0;i<15;i++)block(0x51585a,0,.13+i*.235,-13.35,4.6,.21,.08)
sign('RANGE',0,4.22,-13.4,3,.81,'#303940')
for(let i=0;i<38;i++){
 let x=Math.cos(i*2.4)*47,z=Math.sin(i*2.4)*47
 block(0x987b69,x,0,z,15,17+i%8*2,14,new T.ConeGeometry(.55,1,6))
}
function crate(x,z,y=0){
 wall(0x817866,x,z,2.4,2.25+y,2.4)
 for(let a of [-1,1]){
 block(dark,x,y+1.12+a*1.03,z,2.53,.19,2.52)
 for(let b of [-1,1])block(dark,x+a*1.13,y+1.12,z+b*1.14,.22,2.25,.22)
 block(0xaca185,x,y+1.12,z+a*1.21,1.99,.14,.04).rotation.z=a*.78
 block(yellow,x+a*.87,y+1.93,z+1.216,.23,.16,.03)
 }}
crate(6,3);crate(8.5,3);crate(8.5,3,2.25);crate(-3,-6);crate(11,-6);crate(-9,9)
wall(red,-8,2,6,3.25,3)
for(let i=0;i<21;i++)block(0xa73c20,-10.84+i*.285,1.65,3.54,.13,3,.12)
for(let i=0;i<10;i++)block(0xac4120,-4.96,1.65,.65+i*.3,.12,3,.14)
for(let y of [.1,3.2])block(dark,-8,y,2,6.23,.19,3.24)
sign('///',-6.4,2.28,3.62,1.6,1.3,'#fff6da')
for(let i=0;i<3;i++){
 let curve=new T.QuadraticBezierCurve3(new T.Vector3(-11,10+i*.45,-11),new T.Vector3(-3,4+i*.2,-9),new T.Vector3(12,9,-13))
 block(dark,0,0,0,1,1,1,new T.TubeGeometry(curve,22,.024,4,false))
}
batch(world,true)
const bots=[]
for(let [x,z] of [[-3.32,1.4],[0,-3.6],[3.35,-.35],[-8.65,-7],[8.5,-7]]){
 let bot=group(scene);bot.position.set(x,0,z);let r=0xf52222,k=0x212630
 for(let s of [-1,1]){
 box(bot,k,s*.159,.47,0,.215,.94,.27).rotation.z=s*.09
 box(bot,r,s*.177,.43,.11,.175,.29,.11)
 box(bot,k,s*.2,.08,.066,.25,.16,.4)
 box(bot,r,s*.367,1.23,0,.18,.39,.29).rotation.z=s*.17
 box(bot,k,s*.39,.89,0,.16,.33,.22)
 }
 box(bot,k,0,1,0,.47,.48,.34);box(bot,r,0,1.265,0,.58,.48,.39);box(bot,k,0,1.32,.202,.31,.17,.03)
 box(bot,0xffcc77,0,1.32,.222,.14,.045,.025)
 box(bot,r,0,1.74,0,.4,.41,.38);box(bot,k,0,1.76,.18,.36,.13,.08)
 box(bot,0xffcc77,0,1.76,.225,.26,.03,.01)
 let shade=new T.Mesh(new T.CircleGeometry(.47,18),new T.MeshBasicMaterial({color:0x291e15,transparent:true,opacity:.26}))
 shade.material.transparent=false;shade.material.color.set(0x756a5b);shade.rotation.x=-Math.PI/2;shade.position.y=.012
 let target=batch(bot);bot.add(shade);bots.push({bot,target,hp:100,x,respawn:0})
}
// First-person rifle
const rifle=group(cam),steel=0x252b34,edge=0x454d57,black=0x11151b,wood=0xb4501e
const part=(...a)=>box(rifle,...a)
function barrel(c,y,z,d,l){part(c,0,y,z,d,l,d,tube).rotation.x=Math.PI/2}
part(steel,0,0,-.39,.119,.143,.48)
barrel(edge,.06,-.39,.113,.42)
barrel(black,.06,-.2,.117,.034)
part(steel,0,.067,-.177,.061,.044,.024)
for(let z of [-.27,-.306,-.34,-.54])barrel(steel,.06,z,.118,.016)
part(black,-.061,0,-.407,.009,.035,.3)
for(let z of [-.289,-.395,-.53,-.56])part(edge,-.066,-.04,z,.012,.02,.02,tube).rotation.z=1.57
part(black,0,.104,-.575,.079,.035,.135)
for(let s of [-1,1])part(edge,.032*s,.13,-.519,.026,.034,.022)
part(wood,0,.001,-.731,.134,.117,.222)
barrel(0x933b14,.069,-.731,.091,.21)
for(let i=0;i<8;i++)part(i%2?0x8e3410:0xcf6426,-.0675,-.044+i*.012,-.733,.002,.004,.182-i*.006).rotation.x=.04
for(let z of [-.63,-.837])part(steel,0,.018,z,.14,.163,.027)
barrel(black,.022,-.992,.054,.34);barrel(edge,.078,-.891,.047,.117);barrel(steel,.022,-1.159,.074,.095)
part(steel,0,.087,-1.049,.041,.139,.044)
for(let s of [-1,1])part(black,s*.029,.169,-1.05,.012,.056,.038).rotation.z=s*.27
part(black,0,.163,-1.05,.008,.042,.014)
for(let i=0;i<8;i++)part(i%2?steel:black,0,-.102-.04*i,-.533-i*i*.0017,.09,.046,.146).rotation.x=.07*i
part(0x35404a,-.206,-.239,-.477,.177,.51,.177,tube).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.176,.254,-.366).normalize())
part(black,-.118,-.112,-.66,.181,.163,.192).rotation.y=-.55
for(let i=0;i<4;i++)part(steel,-.087,-.046,-.674-i*.039,.062,.12,.035).rotation.z=-.22
const gunMesh=batch(rifle)
gunMesh.renderOrder=2
gunMesh.onBeforeRender=()=>renderer.clearDepth()
const flash=box(rifle,0xffdc71,0,.022,-1.27,.104,.24,.104,new T.ConeGeometry(.6,1,7))
flash.renderOrder=3;flash.rotation.x=-1.57;flash.material=new T.MeshBasicMaterial({color:0xffdd76});flash.visible=false
const keys=new Set(),ray=new T.Raycaster(),point=new T.Vector3()
let active=false,fire=false,ammo=30,reserve=90,kills=0,shots=0,hits=0,time=0,reload=0,kick=0,next=0,hitTime=0,walk=0,audio,noise,muted=false,drag=false
let sensitivity, pitch=0, recoil=0, burst=0, lastShot=-1, killUntil=0
const clampPitch=v=>T.MathUtils.clamp(v,-1.48,1.48)
function updateLook(){cam.rotation.x=clampPitch(pitch+recoil)}
function tune(){
 sensitivity=Number($('sens').value)/100
 $('amount').textContent=sensitivity.toFixed(2)+'×'
 try{localStorage.setItem('odSensitivity',$('sens').value)}catch{}
}
try{$('sens').value=localStorage.getItem('odSensitivity')||100}catch{}
$('sens').oninput=tune;tune()
function confirmHit(kill){
 if(muted||!audio)return
 const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+.023
 tone.frequency.setValueAtTime(kill?1250:790,t)
 tone.frequency.exponentialRampToValueAtTime(kill?1850:520,t+.056)
 gain.gain.setValueAtTime(.14,t);gain.gain.exponentialRampToValueAtTime(.001,t+(kill?.18:.08))
 tone.connect(gain).connect(audio.destination);tone.start(t);tone.stop(t+.2)
}
function initAudio(){
 if(audio)return
 audio=new AudioContext({latencyHint:"interactive"});noise=audio.createBuffer(1,audio.sampleRate*.18,audio.sampleRate)
 let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
}
function play(sound){
 if(muted||!audio)return
 let t=audio.currentTime,g=audio.createGain(),s=audio.createBufferSource(),filter=audio.createBiquadFilter()
 s.buffer=noise;filter.frequency.value=sound?3800:5800
 s.connect(filter).connect(g).connect(audio.destination);g.gain.setValueAtTime(sound?.38:.12,t);g.gain.exponentialRampToValueAtTime(.001,t+(sound?.17:.05));s.start()
 if(sound){let o=audio.createOscillator();o.frequency.setValueAtTime(185,t);o.frequency.exponentialRampToValueAtTime(52,t+.095);o.connect(g);o.start();o.stop(t+.15)}
}
function pause(){active=fire=drag=false;velocity.set(0,0,0);keys.clear();document.body.classList.remove('play');$('cta').textContent='RESUME'}
$('start').onclick=()=>{
 active=true;document.body.classList.add('play')
 try{renderer.domElement.requestPointerLock().catch(()=>{drag=true})}catch{drag=true}
 initAudio();audio.resume()
}
document.onpointerlockchange=()=>{if(!document.pointerLockElement)pause()}
document.onpointerlockerror=()=>{drag=true}
onblur=pause
$('sound').onclick=()=>{$('waves').setAttribute('opacity',(muted=!muted)?0:1)}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
onmousemove=e=>{if(active&&(document.pointerLockElement||drag)){
 const scale=.00085*sensitivity
 cam.rotation.y-=e.movementX*scale
 pitch=clampPitch(pitch-e.movementY*scale)
 updateLook()
}}
onmousedown=e=>{if(active&&e.button===0){fire=true;if(time>=next)shoot()}}
onmouseup=()=>fire=false
onkeydown=e=>{
 if(!active)return
 keys.add(e.code)
 if(e.code==='Escape'){document.exitPointerLock?.();pause()}
 if(e.code==='KeyR')loadMagazine()
}
onkeyup=e=>keys.delete(e.code)
function loadMagazine(){
 if(!reload&&ammo<30){reload=1.85;play(false);$('msg').textContent='RELOADING'}
}
function shoot(){
 if(!ammo||reload)return
 $('ammo').textContent=--ammo;shots++;next=Math.max(time-.012,Math.min(time,next))+.098;play(true)
 cam.updateMatrixWorld();ray.setFromCamera({x:0,y:0},cam)
 let distance=110,victim,head
 for(let w of walls)if(ray.ray.intersectBox(w,point))distance=Math.min(distance,cam.position.distanceTo(point))
 for(let b of bots)if(b.bot.visible){
 b.bot.updateMatrixWorld();let impact=ray.intersectObject(b.target,false)[0]
 if(impact&&impact.distance<distance){distance=impact.distance;victim=b;head=impact.point.y>1.52}
 }
 if(victim){
 hits++;victim.hp-=head?150:40;hitTime=.12
 confirmHit(victim.hp<=0)
 if(victim.hp<=0){killUntil=time+.55;$('msg').textContent=head?'HEADSHOT':'KILL'}
 $('hit').style.color=victim.hp<=0?'#ff4820':'white'
 if(victim.hp<=0){victim.bot.visible=false;victim.respawn=time+1.3;$('kills').textContent=++kills}
 }
 $('acc').textContent=Math.round(100*hits/shots)+'%'
 burst=time-lastShot>.24?1:burst+1
 lastShot=time
 recoil=Math.min(.095,recoil+Math.min(.009,.0025+burst*.0008))
 updateLook()
 kick=1;if(!ammo)loadMagazine()
}
const velocity=new T.Vector3()
function move(dt){
 let x=keys.has('KeyD')-keys.has('KeyA'),z=keys.has('KeyS')-keys.has('KeyW')
 let a=cam.rotation.y,p=cam.position
 const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?2.85:6.7
 const v=speed/Math.max(1,Math.hypot(x,z))
 const response=1-Math.exp(-dt*(x||z?36:68))
 velocity.x+=((x*Math.cos(a)+z*Math.sin(a))*v-velocity.x)*response
 velocity.z+=((z*Math.cos(a)-x*Math.sin(a))*v-velocity.z)*response
 if(velocity.lengthSq()<.0001)return
 walk+=dt*velocity.length()*1.7
 for(let axis of ['x','z']){
 let d=velocity[axis]*dt
 let old=p[axis];p[axis]+=d
 if(walls.some(w=>w.distanceToPoint(p)<.33)||bots.some(b=>b.bot.visible&&b.bot.position.distanceToSquared(p)<3.1))p[axis]=old
 }}
let last=performance.now(),stamp=last,frames=0,dirty=true
function frame(now){
 requestAnimationFrame(frame)
 let dt=Math.min(.045,(now-last)/1000);last=now
 if(!active&&!dirty)return
 dirty=false
 if(active){
 time+=dt;move(dt)
 if(time-lastShot>.115&&recoil>0){
 recoil*=Math.exp(-dt*17)
 if(recoil<.00001)recoil=0
 updateLook()
 }
 if(killUntil&&time>killUntil&&!reload){killUntil=0;$('msg').textContent=''}
 frames++
 if(now-stamp>1000){
 const fps=Math.round(frames*1000/(now-stamp))
 $('fps').textContent=fps+' FPS'
 if(fps<52&&budget>1000&&renderer.domElement.width>1000){budget=Math.max(1000,Math.round(renderer.domElement.width*.83));resize()}
 stamp=now;frames=0
 }
 if(Math.floor(time)!==Math.floor(time-dt))$('timer').textContent=[Math.floor(time/60),Math.floor(time%60)].map(n=>String(n).padStart(2,'0')).join(':')
 for(let b of bots){
 if(!b.bot.visible&&time>b.respawn&&b.bot.position.distanceToSquared(cam.position)>4){b.bot.visible=true;b.hp=100}
 b.bot.rotation.y=Math.atan2(cam.position.x-b.x,cam.position.z-b.bot.position.z)
 }
 if(reload&&(reload-=dt)<=0){
 reload=0;let count=Math.min(30-ammo,reserve);ammo+=count;reserve-=count
 if(!reserve)reserve=90
 $('ammo').textContent=ammo;$('reserve').textContent=reserve;$('msg').textContent='';play(false)
 }
 kick=Math.max(0,kick-dt*8);hitTime-=dt
 if(fire&&time>=next)shoot()
 $('hit').style.opacity=hitTime>0?1:0
 }
 let tilt=Math.sin(reload*Math.PI/1.85)
 rifle.position.set(.246+.003*Math.sin(walk),-.244+.004*Math.cos(walk*2)-tilt*.14,-.045+kick*.028)
 rifle.rotation.set(.009+kick*.022,.077,tilt*.85)
 flash.visible=kick>.8
 renderer.render(scene,cam)
}
onresize=()=>{resize();dirty=true}
$('start').addEventListener('click',()=>{stamp=performance.now();frames=0})
frame(last)
