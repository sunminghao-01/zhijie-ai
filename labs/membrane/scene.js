import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
const PI=Math.PI, V=T.Vector3, col=c=>new T.Color(c)
let seed=23
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
export function makeScene(el,overlay){
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
el.appendChild(renderer.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,100)
const controls=new OrbitControls(cam,renderer.domElement)
controls.enableDamping=true;controls.dampingFactor=.15;controls.enablePan=false;controls.maxPolarAngle=PI*.67;controls.minPolarAngle=.34;controls.zoomSpeed=.75
const root=new T.Group();scene.add(root)
const light=(color,power,x,y,z)=>{let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}
scene.add(new T.HemisphereLight(0xffecff,0x9282f9,1.55))
light(0xfff4ff,2.15,-4,7,4);light(0x79cbff,1.55,5,3,-4);light(0xf7aaff,1.25,-2,-3,2)
const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.31,metalness:.12,...props})
function mesh(geo,m,parent=root){let o=new T.Mesh(geo,m);parent.add(o);return o}
const ball=new T.SphereGeometry(1,20,14),small=new T.SphereGeometry(1,13,9)
const plane=document.createElement('canvas');plane.width=plane.height=128
let g=plane.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64)
;[[0,1],[.22,.48],[.48,.14],[1,0]].forEach(([x,a])=>grad.addColorStop(x,'rgba(255,255,255,'+a+')'))
g.fillStyle=grad;g.fillRect(0,0,128,128)
const tex=new T.CanvasTexture(plane)
function glow(o,c,size,opacity=.4){let s=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,transparent:true,depthWrite:false,opacity,blending:T.AdditiveBlending}));s.scale.setScalar(size);o.add(s);return s}
const dot=new T.Object3D()
function populate(geo,m,poses){let inst=new T.InstancedMesh(geo,m,poses.length);poses.forEach((p,i)=>{dot.position.set(...p.point);dot.rotation.set(0,p.yaw||0,p.flip?PI:0);dot.scale.setScalar(p.r||1);dot.updateMatrix();inst.setMatrixAt(i,dot.matrix);if(p.c)inst.setColorAt(i,col(p.c))});root.add(inst);return inst}
let heads=[],tails=[],chs=[-2.12,2.12],colors=[0xff54aa,0x24efcd],tints=['#ff92ce','#6bffe5']
for(let side of [-1,1])for(let iz=0;iz<7;iz++)for(let ix=0;ix<26;ix++){
 let x=(ix-12.5)*.372+rand()*.036,z=(iz-3)*.36+rand()*.045
 if(chs.some(cx=>Math.hypot(x-cx,z)<.83||(z>0&&Math.abs(x-cx)<.79)))continue
 let point=[x,(.86+.048*rand())*side,z],t=rand()
 heads.push({point,r:.169+rand()*.019,c:t<.3?0x9282eb:t<.6?0xb6a0fb:0x8684df})
 tails.push({point,flip:side<0,yaw:rand()*1.35,c:t<.5?0x8983d7:0xb7a6f3})
}
populate(ball,mat(0xffffff),heads)
for(let side of [-1,1]){
 const path=new T.CatmullRomCurve3([[.066,-.09,0],[.075,-.3,.025],[.046,-.46,.04],[.102,-.62,0],[.06,-.82,.02]].map(([x,y,z])=>new V(x*side,y,z)))
 populate(new T.TubeGeometry(path,9,.043,6,false),mat(0xffffff,{roughness:.6}),tails)
}
const channels=chs.map((x,i)=>{
 let group=new T.Group();group.position.x=x;root.add(group)
 let lobes=[],lobeGeo=new T.LatheGeometry([[0,-1.32],[.16,-1.31],[.225,-1.23],[.234,-1.1],[.18,-.52],[.155,0],[.185,.58],[.245,1.12],[.228,1.26],[.17,1.34],[0,1.37]].map(a=>new T.Vector2(...a)),20)
 const m=mat(i?0x0d928e:0xba3185,{roughness:.21,metalness:.17,emissive:colors[i],emissiveIntensity:.12})
 for(let k=0;k<10;k++){
 let a=k*PI/5,o=mesh(lobeGeo,m,group);o.rotation.set(.065*Math.sin(a),0,-.065*Math.cos(a));o.visible=!(Math.sin(a)>.69);lobes.push({o,a})
 }
 let core=mesh(new T.CylinderGeometry(.31,.31,2.55,28,1,true),new T.MeshBasicMaterial({color:colors[i],transparent:true,opacity:.19,depthWrite:false,blending:T.AdditiveBlending}),group)
 let rings=[-1,1].map(s=>{let r=mesh(new T.TorusGeometry(.38,.038,10,40),mat(i?0x68ffe7:0xff98c8,{emissive:colors[i],emissiveIntensity:.5}),group);r.rotation.x=PI/2;r.position.y=s*1.26;return r})
 let gate=mesh(ball,m,group);gate.scale.set(.37,.13,.37);gate.position.y=.99
 let halo=glow(group,colors[i],3,.45);halo.position.set(0,.48,.36)
 let l=new T.PointLight(colors[i],2,3.3);l.position.set(0,1.37,.15);group.add(l)
 return {m,l,lobes,core,rings,gate,halo}
})
const atoms=new T.Group();root.add(atoms)
const ions=[],flow=[]
for(let i=0;i<2;i++){
 let m=mat(i?0x47ffe5:0xff5caa,{emissive:colors[i],emissiveIntensity:.42,roughness:.19})
 function ion(r){let o=new T.Group();atoms.add(o);let b=mesh(ball,m,o);b.scale.setScalar(r);glow(o,colors[i],r*5.5,.5);return o}
 for(let j=0;j<32;j++){
 let r=.045+rand()*.072,s=(i?-1:1)*(j<29?1:-1)
 let x=(rand()-.5)*9.8,y=(1.48+rand()*1.16)*s,z=rand()*3.5-1.9
 if(j===0){x=i?3.45:-3.45;y=2.02*s;z=.62;r=.134}
 ions.push({o:ion(r),p:[x,y,z],k:rand()*6,kind:i,tag:j===0})
 }
 for(let j=0;j<6;j++)flow.push({o:ion(.14),i,j})
}
let dust=[]
for(let k=0;k<160;k++)dust.push((rand()-.5)*19,(rand()-.5)*12,rand()*5-8)
let dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.Float32BufferAttribute(dust,3))
scene.add(new T.Points(dustGeo,new T.PointsMaterial({map:tex,size:.12,transparent:true,color:0xbec4ff,opacity:.55,depthWrite:false})))
function arrow(dashed,i){
 let group=new T.Group();root.add(group);group.position.set(chs[i]+(dashed?.70:-.70),0,1.45)
 let m=new T.MeshBasicMaterial({color:dashed?0xffd251:i?0x69ffde:0xff9cd1})
 let n=dashed?6:1
 for(let h=0;h<n;h++){
 let c=mesh(new T.CylinderGeometry(.053,.053,2.22/n*(dashed?.62:1),12),m,group);c.position.y=-1.27+(h+.5)*2.22/n
 }
 let tip=mesh(new T.ConeGeometry(.153,.33,20),m,group);tip.position.y=1.09
 return group
}
const arrows=[arrow(false,0),arrow(true,0),arrow(false,1),arrow(true,1)]
let tags={}
function label(id,cls,html){let d=document.createElement('div');d.className='tag '+cls;d.innerHTML=html;overlay.append(d);tags[id]=d}
label('outer','env','膜外<small>Na⁺ 浓度高</small>');label('inner','env','膜内<small>K⁺ 浓度高</small>')
label('na','channel na','Na⁺ 通道');label('k','channel k','K⁺ 通道')
label('naion','atom na','Na⁺');label('kion','atom k','K⁺')
label('chem','arrow','浓度差');label('elec','arrow','电场力');tags.elec.style.color='#ffda72'
let W,H,dist,auto=true
function resize(){W=el.clientWidth;H=el.clientHeight;cam.aspect=W/H;dist=Math.max(14.35,20.5/cam.aspect);controls.minDistance=dist*.56;controls.maxDistance=dist*1.6;cam.updateProjectionMatrix();renderer.setSize(W,H);renderer.setPixelRatio(Math.min(1.65,devicePixelRatio));auto=true}
resize();controls.addEventListener('start',()=>{auto=false})
const orig=new V()
function position(id,point,dx=0,dy=0){
 let d=tags[id],p=orig.set(...point);root.localToWorld(p);p.project(cam)
 let x=(p.x+1)*W/2+dx,y=(1-p.y)*H/2+dy
 d.style.left=x+'px';d.style.top=y+'px';d.hidden=x<15||x>W-15||y<12||y>H-12||p.z>1
}
let tilt=0
const charges=[]
for (let j=0;j<5;j++)for(let s of [-1,1]){
  let x=[-4.18,-1.04,0,1.04,4.18][j],id='charge'+j+'x'+s
  label(id,'charge','');charges.push({id,x,s})
}
function frame(t,vm,stage,opts,entry=1){
 const eased=1-Math.pow(1-entry,3)
 if(auto){
 let yaw=.245*Math.cos(t*.27)+.055;let elevation=.315+.072*Math.cos(t*.48)+(1-eased)*.55
 let rad=dist*(1+.08*(1-eased))
 cam.position.set(Math.sin(yaw)*rad*Math.cos(elevation),Math.sin(elevation)*rad,Math.cos(yaw)*rad*Math.cos(elevation));controls.target.set(0,0,0)
 }
 controls.update()
 root.position.y=-3.6*(1-eased);root.scale.setScalar(.68+.32*eased)
 const open=[stage==='up',stage==='down']
 channels.forEach(({l,lobes,m,core,rings,gate,halo},i)=>{
 let a=open[i]?1:0;m.emissiveIntensity=.055+.21*a
 lobes.forEach(({o,a:angle})=>o.position.set(Math.cos(angle)*(.49+.12*a),0,Math.sin(angle)*(.49+.12*a)))
 core.visible=!!a;gate.visible=!a;halo.material.opacity=a?.75:.18;l.intensity=a?1.52:.46
 rings.forEach(r=>r.scale.setScalar(a?1.06:.67))
 let d=tags[i?'k':'na'],title=(i?'K⁺':'Na⁺')+' 通道'+(a?' · 开启':'')
 if(d.textContent!==title)d.textContent=title
 })
 atoms.visible=opts.particles
 ions.forEach(({o,p,k})=>{o.position.set(p[0]+.12*Math.sin(k+t*1.3),p[1]+.12*Math.sin(k*4+t*1.8),p[2]+.1*Math.cos(t*1.4+k))})
 flow.forEach(({o,i,j})=>{o.visible=open[i];let y=(((t*.57+j/6)%1)-.5)*4.8*(i?1:-1),spread=Math.max(0,Math.abs(y)-1.2)
 o.position.set(chs[i]+Math.sin(j*3+t*4)*(.072+spread*.38),y,Math.cos(t+j)*.12)})
 let sign=vm===0?0:Math.sign(vm),focus=opts.focus
 let dirs=[-1,sign,1,sign]
 if(opts.quiz)dirs=opts.answer
 arrows.forEach((a,i)=>{let dir=dirs[i];a.visible=opts.forces&&Math.floor(i/2)===focus&&!!dir;a.rotation.z=dir>0?0:PI;a.scale.y=i%2&&!opts.quiz?Math.min(1,Math.abs(vm)/3):1})
 renderer.render(scene,cam)
 overlay.style.visibility=opts.labels&&entry>.65?'visible':'hidden'
 position('na',[-2.12,1.55,0],0,-12);position('k',[2.12,1.55,0],0,-12)
 charges.forEach(({id,x,s})=>{
  position(id,[x,1.26*s,1.22])
  let d=tags[id],pos=sign*s<0
  if(W<520&&Math.abs(x)<2&&x!==0||sign===0||Math.abs(cam.position.x)>cam.position.z*.5||!opts.forces)d.hidden=true
  d.textContent=pos?'+':'−';d.style.color=pos?'#ffb2ce':'#a4ceff'
 })
 position('outer',[0,2.38,0]);position('inner',[0,-2.38,0])
 ions.filter(o=>o.tag).forEach(({o,kind})=>{let id=kind?'kion':'naion';position(id,o.position.toArray(),0,-18);if(!opts.particles||W<540)tags[id].hidden=true})
 position('chem',[chs[focus]-.70,-1.32,1.45],-5,10)
 position('elec',[chs[focus]+.70,-1.32,1.45],7,10)
 if(!opts.forces||W<570||opts.quiz){tags.chem.hidden=tags.elec.hidden=true}
 if(Math.abs(cam.position.x)>cam.position.z*.65||cam.position.y>cam.position.z*.72){tags.chem.hidden=tags.elec.hidden=tags.outer.hidden=tags.inner.hidden=true}
}
function anchor(kind){
 let p=new V(chs[kind]+.72,0,1.48)
 root.localToWorld(p);p.project(cam)
 return [(p.x+1)*W/2,(1-p.y)*H/2]
}
return {resize,frame,anchor,home:()=>{auto=true;controls.reset();cam.position.set(0,4,dist);controls.update()},controls}
}