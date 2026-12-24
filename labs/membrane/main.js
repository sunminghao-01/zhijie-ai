import {makeScene} from './scene.js'
const $=id=>document.getElementById(id)
const icons={paper:'<path d="M5 3h10l4 4v14H5zM14 3v6h5M8 13h8m-8 4h5"/>',home:'<path d="M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10"/>',full:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',move:'<path d="M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4"/>',play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',prev:'<path d="M18 4L7 12l11 8z" fill="currentColor"/><path d="M5 4v16"/>',next:'<path d="M6 4l11 8-11 8z" fill="currentColor"/><path d="M19 4v16"/>',reset:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/>'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(d=>d.insertAdjacentHTML('afterbegin',icon(d.dataset.icon)))
const data=[[0,-70],[.55,-70],[.85,-62],[.95,-55],[1.25,0],[1.32,8],[1.60,30],[1.90,16],[2.10,0],[2.45,-38],[2.95,-74],[3.3,-73],[4,-70],[4.5,-70]]
const track=[[0,0],[5,.55],[9,.95],[13,1.25],[16,1.32],[19,1.32],[23,1.6],[26,1.9],[30,1.9],[33,2.10],[36,2.45],[40,2.45],[44,2.95],[48,4],[52,4.5]]
const points=[1.32,1.9,2.45,4],ptTime=[16,26,36,48],names='abcd'
function interpolate(arr,t,curved=false){
 let n=arr.length-1;if(t<=arr[0][0])return arr[0][1];if(t>=arr[n][0])return arr[n][1]
 let i=0;while(i<n-1&&t>arr[i+1][0])i++
 const [x,y]=arr[i],[X,Y]=arr[i+1],f=(t-x)/(X-x)
 if(!curved)return y+(Y-y)*f
 function slope(i){if(!i||i===n)return 0
 let u=(arr[i][1]-arr[i-1][1])/(arr[i][0]-arr[i-1][0]),v=(arr[i+1][1]-arr[i][1])/(arr[i+1][0]-arr[i][0])
 return u*v<=0?0:2*u*v/(u+v)}
 return y+(Y-y)*f*f*(3-2*f)+(X-x)*f*(1-f)*((1-f)*slope(i)-f*slope(i+1))
}
const voltage=x=>interpolate(data,x,true)
const steps=[
 [0,'静息时，哪一侧浓度高？','膜外的 <b class="na">Na⁺</b> 浓度较高，膜内的 <b class="k">K⁺</b> 浓度较高。静息时 K⁺ 外流有助于形成内负外正的膜电位。','实线看浓度差：Na⁺ 入，K⁺ 出'],
 [7,'读懂 0 mV 分界线','膜电位 = 膜内电位 − 膜外电位。正离子受电场力的方向，指向电位较低的一侧。过零时，虚线箭头会改变方向。','虚线看电位差，零点电场力为零'],
 [14,'a 点：Na⁺ 的两种作用','a 点位于零线上方，膜内电位较高。<b class="na">Na⁺</b> 有向内扩散的趋势，受到的电场力却向外。此时仍可出现 Na⁺ 内流。','a 点 +8 mV　实线 ↓　虚线 ↑'],
 [24,'b 点：下降就变负了吗？','曲线刚过峰值。虽然电位正在下降，但 b 点仍在零线上方。对 <b class="k">K⁺</b> 来说，两种作用此时都指向膜外。','b 点 +16 mV　实线 ↑　虚线 ↑'],
 [32,'c 点：电场力反向','c 点在零线下方，膜内电位较低。<b class="k">K⁺</b> 的电场力改为向内，浓度差对应的方向仍然向外。两支箭头只表示方向。','c 点 −38 mV　实线 ↑　虚线 ↓'],
 [45,'d 点：回到静息电位','d 点膜内电位较低。对 <b class="na">Na⁺</b> 而言，两种作用都指向膜内。实际有多少离子通过，还取决于通道状态等条件。','d 点 −70 mV　实线 ↓　虚线 ↓']
]
$('steps').innerHTML=steps.map(([t,title,s,b],i)=>'<button class="step" data-i="'+i+'"><span class="stepTop"><span class="num">0'+(i+1)+'</span>'+title+'<small>0:'+String(t).padStart(2,'0')+'</small></span><span class="explain">'+s+'<span class="chalk">'+b+'</span></span></button>').join('')
$('ticks').innerHTML=steps.slice(1).map(s=>'<i style="left:'+s[0]/52*100+'%"></i>').join('')
const options={particles:true,forces:true,labels:true,focus:0,quiz:false,answer:[]}
const bridge=document.createElementNS('http://www.w3.org/2000/svg','svg')
bridge.id='bridge'
bridge.innerHTML='<path fill="none" stroke-width="1.35" opacity=".68" stroke-dasharray="5 5"/><circle r="5" stroke="white" stroke-width="1.4"/><circle r="5" stroke="white" stroke-width="1.4"/>'
document.body.append(bridge)
function drawBridge(f,step){
 if(!obj||entry<.98||options.quiz||!options.forces||innerWidth<1040||step<2||step===2&&f||step===3&&!f||step===4&&!f||step===5&&f){bridge.style.display='none';return}
 let [x,y]=obj.anchor(f)
 let v=$('viewport').getBoundingClientRect(),dest=document.querySelector('.step.active').getBoundingClientRect()
 if(x<0||x>v.width||y<0||y>v.height||dest.top<0||dest.bottom>innerHeight){bridge.style.display='none';return}
 bridge.style.display='block';y+=v.y
 let bx=dest.left+1,by=dest.top+33
 let [p,a,b]=bridge.children,c=f?'#65f1dc':'#ff9bdc'
 let via=v.width-52
 p.setAttribute('stroke',c)
 p.setAttribute('d','M'+x+','+y+' C'+via+','+(y-54)+' '+(via-12)+','+by+' '+bx+','+by)
 for(let [o,u,w] of [[a,x,y],[b,bx,by]]){o.setAttribute('cx',u);o.setAttribute('cy',w);o.setAttribute('fill',c)}
}
let t=0,playing=true,speed=1,current=-1,q=0,choice=[null,null],entry=0,simOverride=null
let obj
const paperLift=document.createElement('div')
paperLift.id='paperLift'
paperLift.innerHTML='<section><b>生物学　·　神经调节</b><hr>图示为某神经纤维的一次动作电位。膜电位为膜内电位与膜外电位之差。<div id="liftgraph"></div>请判断 Na⁺ 和 K⁺ 所受两种作用的方向。</section>'
$('viewer').prepend(paperLift)
try{obj=makeScene($('viewport'),$('labels'))}catch(e){console.error(e);$('viewport').innerHTML='<div style="margin:20% 9%">当前浏览器无法启动 WebGL 2，请使用启用了图形加速的新版 Edge 或 Chrome 打开。仍可操作下方曲线。</div>'}
const svg=$('curve')
let cw,ch,xx,yy
function graph(){
 cw=svg.clientWidth;ch=svg.clientHeight
 xx=x=>36+(cw-58)*x/4.5;yy=y=>12+(ch-34)*(34-y)/116
 let path='';for(let i=0;i<=450;i++)path+=(i?'L':'M')+xx(i/100).toFixed(2)+' '+yy(voltage(i/100)).toFixed(2)
 let lines=[30,0,-70].map(v=>'<path stroke="'+(v===0?'#f2c66d99':'#acadcc38')+'" stroke-dasharray="4 5" d="M34 '+yy(v)+'H'+(cw-13)+'"/><text x="28" y="'+(yy(v)+4)+'" text-anchor="end" fill="'+(v===0?'#f5c56b':'#b0aecc')+'">'+(v>0?'+':'')+v+'</text>').join('')
 let dots=points.map((v,i)=>'<g data-point="'+i+'" transform="translate('+xx(v)+','+yy(voltage(v))+')"><circle r="14" fill="transparent"/><circle r="4.1" fill="'+(i===1||i===2?'#63f5d6':'#ff8aca')+'" stroke="#282340" stroke-width="1.6"/><text x="'+(i===0?-18:7)+'" y="'+(i===0?-4:-6)+'" font-size="16" font-family="Georgia" font-style="italic" fill="white">'+names[i]+'</text></g>').join('')
 svg.setAttribute('viewBox','0 0 '+cw+' '+ch)
 svg.innerHTML='<defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#b19bff" stop-opacity=".33"/><stop offset="1" stop-color="#9284f7" stop-opacity="0"/></linearGradient></defs><g font-family="Arial,Microsoft Yahei" font-size="12">'+lines+'<path d="'+path+'V'+(ch-17)+'H36Z" fill="url(#fade)"/><path stroke="#bdb4fc" d="'+path+'" stroke-width="2.6" fill="none"/><text x="'+(cw-12)+'" y="'+(ch-3)+'" fill="#b4b2ce" text-anchor="end">时间 / ms</text>'+[0,1,2,3].map(x=>'<text fill="#acaac9" text-anchor="middle" x="'+xx(x)+'" y="'+(ch-3)+'">'+x+'</text>').join('')+'<path id="guide" stroke="#f9e5a5" stroke-dasharray="3 3"/>'+dots+'<g pointer-events="none" id="cursor"><circle r="11" fill="#ffe19d35" stroke="#ffdf8c"/><circle r="4" fill="#fff1a6"/></g></g>'
 $('papergraph').innerHTML=svg.outerHTML.replaceAll('id="','id="paper_').replaceAll('url(#fade)','none').replaceAll('#bdb4fc','#4c426e').replaceAll('fill="white"','fill="#222"').replaceAll('#b0aecc','#444').replaceAll('#b4b2ce','#444').replaceAll('#acaac9','#555').replaceAll('tabindex="0"','').replaceAll('role="slider"','').replace(/<g pointer-events="none".*?<\/g>/,'')
 $('liftgraph').innerHTML=$('papergraph').innerHTML.replaceAll('paper_','lift_')
}
graph()
function setTime(s){t=Math.max(0,Math.min(52,s));simOverride=null}
function play(v){playing=v;$('play').innerHTML=icon(v?'pause':'play');$('play').setAttribute('aria-label',v?'暂停':'播放')}
function mode(isTest){
 options.quiz=isTest;$('steps').hidden=isTest;$('quiz').hidden=!isTest;$('learn').classList.toggle('active',!isTest);$('test').classList.toggle('active',isTest)
 if(isTest){play(false);pick(q)}else current=-1
}
function jump(i){mode(false);setTime(ptTime[i]);entry=1;play(false)}
function pick(i){entry=1;q=i;setTime(ptTime[q]);choice=[null,null];$('reply').textContent='';$('check').textContent='检查这一步';drawChoices()}
function drawChoices(){
 $('qpoints').innerHTML=points.map((p,i)=>'<button class="'+(i===q?'sel':'')+'">'+names[i]+' 点</button>').join('')
 $('qtitle').textContent=names[q]+' 点  ·  '+((q===1||q===2)?'K⁺':'Na⁺')+' 的两支箭头'
 $('answers').innerHTML=['实线 · 浓度差','虚线 · 电场力'].map((s,i)=>'<b>'+s+'</b><div class="choices">'+[-1,1,0].map((a,j)=>'<button data-index="'+i+'" data-v="'+a+'" class="'+(a===choice[i]?'sel':'')+'">'+['↓ 向膜内','↑ 向膜外','为零'][j]+'</button>').join('')+'</div>').join('')
}
$('answers').onclick=e=>{if(!e.target.dataset.v)return;choice[+e.target.dataset.index]=+e.target.dataset.v;$('reply').textContent='';$('check').textContent='检查这一步';options.forces=true;syncLayers();drawChoices()}
$('qpoints').onclick=e=>{if(e.target.tagName==='BUTTON')pick([...$('qpoints').children].indexOf(e.target))}
const key=i=>[i===1||i===2?1:-1,Math.sign(voltage(points[i]))]
$('check').onclick=()=>{
 if($('check').textContent==='下一点'){pick((q+1)%4);return}
 let k=key(q),s
 if(choice.includes(null))s='先为两支箭头各选一个方向。'
 else if(choice[0]!==k[0])s='再看浓度差：这种离子在哪一侧更多？扩散趋势从高浓度指向低浓度。'
 else if(choice[1]!==k[1])s='实线判断正确。再看曲线与零线的位置，正离子的电场力指向电位较低的一侧。'
 else{s='两支箭头都对了！请试着说出两侧电位的高低关系。';$('check').textContent='下一点'}
 $('reply').textContent=s
}
function format(v){return (v>0?'+':v<0?'−':'')+Math.abs(v)}
function render(){
 let x=simOverride??interpolate(track,t),vm=voltage(x)
 if(Math.abs(vm)<.0001)vm=0
 let step=steps.findLastIndex(a=>a[0]<=t)
 if(current!==step){current=step;document.querySelectorAll('.step').forEach((a,i)=>a.classList.toggle('active',i===step))}
 let focus=+(x>1.64&&x<3.35)
 options.focus=focus;options.answer=focus?[0,0,...choice]:[...choice,0,0]
 const stage=x<=.6?'rest':x<=1.6?'up':x<2.95?'down':'recover'
 $('phase').textContent=stage==='rest'?'静息电位':stage==='up'?(vm>0?'反极化':'去极化'):stage==='down'?'复极化':x<4?'恢复阶段':'静息电位'
 $('polarity').textContent=vm===0?'内外等电位':vm<0?'外正内负':'外负内正'
 let val=Math.abs(vm)<1&&vm!==0?+vm.toFixed(2):Math.round(vm)
 $('reading').firstElementChild.textContent=format(val)
 $('guide').setAttribute('d','M'+xx(x)+' 6V'+(ch-18))
 $('cursor').setAttribute('transform','translate('+xx(x)+','+yy(vm)+')')
 svg.setAttribute('aria-valuetext',format(val)+' mV')
 $('seek').value=t;$('seek').style.background='linear-gradient(90deg,#c4aafa '+t/52*100+'%,#514e71 0)'
 $('time').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:52'
 paperLift.style.opacity=Math.min(1,Math.max(0,(.93-entry)*2.4))
 paperLift.style.transform='perspective(950px) translateY('+entry*38+'%) rotateX('+(entry*64)+'deg) scale('+(1.04-entry*.38)+')'
 $('viewport').style.opacity=Math.min(1,Math.max(0,(entry-.16)*2.8))
 obj?.frame(t,vm,stage,options,Math.max(0,(entry-.18)/.82));drawBridge(focus,step)
}
function move(x){
 if(options.quiz)mode(false)
 entry=1;play(false)
 x=Math.max(0,Math.min(4.5,x))
 for(let a of [...points,1.25,2.10,1.60])if(Math.abs(a-x)<.023){x=a;break}
 let i=track.findIndex(a=>a[1]>=x)
 if(i>0){let [l,A]=track[i-1],[r,B]=track[i];t=l+(x-A)/(B-A)*(r-l)}else t=0
 simOverride=x
}
function scrub(e){move((e.clientX-svg.getBoundingClientRect().left-36)/(cw-58)*4.5)}
svg.onpointerdown=e=>{let g=e.target.closest('[data-point]');if(g){options.quiz?pick(+g.dataset.point):jump(+g.dataset.point);return}svg.setPointerCapture(e.pointerId);scrub(e)}
svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))scrub(e)}
svg.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move((simOverride??interpolate(track,t))+(e.key==='ArrowLeft'?-.04:.04))}}
$('seek').oninput=e=>{mode(false);play(false);setTime(+e.target.value)}
$('steps').onclick=e=>{entry=1;let a=e.target.closest('.step');if(a){let i=+a.dataset.i;setTime([0,10,16,26,36,48][i]);play(false)}}
$('play').onclick=()=>{mode(false);if(t>=52)setTime(0);play(!playing)}
$('prev').onclick=()=>{mode(false);setTime([0,10,16,26,36,48][Math.max(0,current-1)]);play(false)}
$('next').onclick=()=>{mode(false);setTime([0,10,16,26,36,48][Math.min(5,current+1)]);play(false)}
$('loop').onclick=()=>{mode(false);setTime(0);entry=0;obj?.home();play(true)}
$('learn').onclick=()=>mode(false);$('test').onclick=()=>{mode(true);if(innerWidth<=700)$('test').scrollIntoView({block:'center',behavior:'smooth'})}
$('rate').onclick=()=>{speed=({1:1.5,1.5:2,2:.5,.5:1})[speed];$('rate').textContent=speed+'×'}
$('home').onclick=()=>obj?.home()
$('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
function syncLayers(){document.querySelectorAll('[data-layer]').forEach(d=>{d.classList.toggle('on',options[d.dataset.layer]);d.setAttribute('aria-pressed',options[d.dataset.layer])})}
document.querySelectorAll('[data-layer]').forEach(d=>d.onclick=()=>{options[d.dataset.layer]=!options[d.dataset.layer];syncLayers()})
const statements=[[-1,-1],[1,1],[1,-1],[-1,-1]]
$('opts').innerHTML=statements.map((s,i)=>'<label><input type="checkbox">'+('ABCD'[i])+'. '+names[i]+' 点 '+(i===0||i===3?'Na⁺':'K⁺')+'：'+s.map(d=>d===1?'向膜外':'向膜内').join('，')+'</label>').join('')
$('original').onclick=()=>{play(false);$('sheet').showModal()}
$('close').onclick=()=>$('sheet').close()
$('enter').onclick=()=>{$('sheet').close();$('loop').click()}
$('mark').onclick=()=>{let a=[...document.querySelectorAll('#opts input')].map(d=>d.checked);let ok=a.every((v,i)=>v===statements[i].every((d,j)=>key(i)[j]===d));$('paperfeedback').textContent=ok?'正确！你能解释 b、c 两点的虚线为什么不同吗？':'再试一次。先看浓度差，再看各点位于 0 mV 线上方还是下方。'}
$('opts').onchange=()=>$('paperfeedback').textContent=''
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!$('sheet').open&&e.target===document.body){e.preventDefault();$('play').click()}})
new ResizeObserver(()=>{obj?.resize();graph()}).observe($('viewport'))
let last=performance.now(),manual=false
play(true)
const initial=new URLSearchParams(location.search)
if(initial.has('point')){let i=names.indexOf(initial.get('point'));if(i>=0&&i<4){if(initial.get('mode')==='quiz'){q=i;mode(true)}else jump(i)}}
else if(initial.get('mode')==='quiz')mode(true)
else if(initial.get('mode')==='paper')$('original').click()
function tick(now){
 if(manual)return
 let dt=Math.min(.1,(now-last)/1000);last=now
 entry=Math.min(1,entry+dt*.49)
 if(playing&&!document.hidden&&!$('sheet').open){setTime(t+dt*speed);if(t>=52)play(false)}
 render();requestAnimationFrame(tick)
}
window.Lesson3D={practice(i=0){this.resume();mode(true);pick(Math.max(0,Math.min(3,Math.floor(i))))},goToPoint(i=0){this.resume();jump(Math.max(0,Math.min(3,Math.floor(i))))},resetView(){obj?.home()},seek(s,opening=1){manual=true;setTime(s);entry=opening;render()},resume(){if(manual){manual=false;last=performance.now();requestAnimationFrame(tick)}},play(){mode(false);this.resume();play(true)},pause(){play(false);this.resume()},getTime(){return t}}
requestAnimationFrame(tick)