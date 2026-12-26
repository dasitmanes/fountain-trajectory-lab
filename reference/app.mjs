import {solve,stateAt,hits,sample} from './physics.mjs'
const $=id=>document.getElementById(id)
const defaults=await fetch('/inputs/simulation.json').then(r=>r.json())
const p={...defaults}
const canvas=$('plot'),ctx=canvas.getContext('2d')
let result,t=0,playing=false,last=0,mode=false
const fixed=(x,n=2)=>(Math.abs(x)<1e-10?0:x).toFixed(n)
const configs={
 vx:['水平初速 · m/s',1,9,.1],vy:['竖直初速 · m/s',3,13,.1],
 speed:['初速度 · m/s',4,15,.01],angle:['喷口角度 · °',20,85,.01],
 g:['重力加速度 · m/s²',5,15,.1],step:['采样步长 · s',.01,.2,.01],center:['槽口中心 · m',.1,16,.1]
}
function fields(){
 $('fields').replaceChildren();$('position').replaceChildren()
 for(const id of [...(mode?['speed','angle']:['vx','vy']),'g','step','center']){
  const [title,min,max,step]=configs[id],d=document.createElement('div')
  d.className='field'
  d.innerHTML='<label for="'+id+'">'+title+'<input type="number" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'"></label><input type="range" id="'+id+'Range" aria-label="'+title+'" min="'+min+'" max="'+max+'" step="'+step+'">'
  $(id==='center'?'position':'fields').append(d)
  const value=id==='angle'?Math.atan2(p.vy,p.vx)*180/Math.PI:id==='speed'?Math.hypot(p.vx,p.vy):p[id]
  $(id).value=$(id+'Range').value=+value.toFixed(2)
  for(const el of [$(id),$(id+'Range')])el.oninput=()=>{
   if(el.type==='range') $(id).value=el.value
   const v=$(id).valueAsNumber
   if(!Number.isFinite(v)||v<min||v>max){
    pause();$('warning').textContent=title+' 有效范围：'+min+' 至 '+max+'，请修正后再播放。'
    $('play').disabled=true;$('export').disabled=true;return
   }
   $(id+'Range').value=v
   if([...document.querySelectorAll('input[type=number]')].some(a=>!a.validity.valid)){
    $('warning').textContent='请检查数值范围与步进。';pause();$('play').disabled=true;$('export').disabled=true;return
   }
   if(mode){
    const a=+$('angle').value*Math.PI/180
    p.vx=+$('speed').value*Math.cos(a);p.vy=+$('speed').value*Math.sin(a)
   }else{p.vx=+$('vx').value;p.vy=+$('vy').value}
   p.g=+$('g').value;p.center=+$('center').value;p.step=+$('step').value
   update(id==='step'||id==='center')
  }
 }
}
function changeMode(next){
 mode=next
 $('components').setAttribute('aria-pressed',!mode);$('polar').setAttribute('aria-pressed',mode)
 fields();update(true)
}
function update(keep){
 try{
  result=sample(p,p.step)
  if(!keep){pause();t=0}
  $('warning').textContent='';$('play').disabled=false;$('export').disabled=false
  $('time').max=result.exact.duration
  const ok=hits(result.exact.range,p.center,p.width)
  $('hit').className=ok?'':'miss';$('hit').textContent=(ok?'✓ 命中':'× 未命中')+' · '+fixed(result.exact.range)+' m'
  $('limits').textContent='槽口范围 ['+fixed(p.center-.1,1)+', '+fixed(p.center+.1,1)+'] m　含两端'
  $('stats').innerHTML=[['飞行时间',fixed(result.exact.duration,3)+' s'],['解析射程',fixed(result.exact.range,4)+' m'],['插值落点',fixed(result.x,7)+' m'],['绝对误差',fixed(result.error,7)+' m']].map(([l,v])=>'<div>'+l+'<strong>'+v+'</strong></div>').join('')
  $('explain').textContent='过零前后：'+fixed(result.a.t,3)+' s 时高度 '+fixed(result.a.y,5)+' m，'+fixed(result.b.t,3)+' s 时高度 '+fixed(result.b.y,5)+' m。插值落地时刻 '+fixed(result.t,7)+' s。'
  $('comparison').innerHTML=[...new Set([p.step,.03,.05])].map(h=>{
   const z=sample(p,h)
   return '<div class="row"><b>'+fixed(h,2)+' s</b><span>落点 '+fixed(z.x,7)+' m</span><span>误差 '+fixed(z.error,7)+' m</span></div>'
  }).join('')
  seek(t)
 }catch(e){pause();$('warning').textContent=e.message;$('play').disabled=true;$('export').disabled=true}
}
function seek(n){
 const e=result.exact;t=Math.max(0,Math.min(n,e.duration))
 $('time').value=t;$('clock').textContent=fixed(t,3)+' s'
 const point=stateAt(p,t)
 ;[point.x,Math.max(0,point.y),point.vx,point.vy].forEach((v,i)=>$('coords').children[i].textContent=fixed(v))
 draw(point)
}
function draw(s){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=window.devicePixelRatio||1
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 const c=ctx,e=result.exact
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 const left=34,bottom=h-36,right=w-18,maxX=Math.max(7,Math.ceil(Math.max(e.range,p.center+.1)*1.08)),maxY=Math.max(6,Math.ceil(e.height*1.18))
 const X=x=>left+x*(right-left)/maxX,Y=y=>bottom-y*(bottom-22)/maxY
 function line(a,b,x,y,color,width=1,dash=[]){
  c.beginPath();c.setLineDash(dash);c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke();c.setLineDash([])
 }
 function label(txt,x,y,col='#4b6d72',align='center'){
  c.font='12px system-ui,Microsoft YaHei'; c.fillStyle=col;c.textAlign=align;c.fillText(txt,x,y)
 }
 function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 for(let i=0;i<=maxY;i+=Math.ceil(maxY/6)){
  line(left,Y(i),right,Y(i),'#d7e6e7');label(i,left-9,Y(i)+4,undefined,'right')
 }
 for(let i=0;i<=maxX;i+=Math.ceil(maxX/7)){
  line(X(i),22,X(i),bottom,'#d7e6e7');label(i,X(i),bottom+19)
 }
 label('高度 (m)',10,15,undefined,'left');label('距离 (m)',w-10,h-5,undefined,'right')
 line(left,22,left,bottom,'#659296');line(left,bottom,right,bottom,'#659296',1.4)
 const a=X(p.center-.1),b=X(p.center+.1)
 c.fillStyle='#188d7c';c.fillRect(a,bottom,b-a,9)
 line(a,bottom-6,a,bottom+9,'#107463',2);line(b,bottom-6,b,bottom+9,'#107463',2)
 label('接水槽',Math.max(58,Math.min(right-20,X(p.center))),bottom-14,'#086550')
 for(let i=0;i<10;i++){
  const x=left+(a-left)*(.15+.067*i)
  if(a-left<90) break
  line(x,bottom,x+4,bottom-7-i%3,'#80a991',3)
 }
 const topX=X(e.range/2),topY=Y(e.height)
 line(topX,topY,topX,bottom,'#9dbfc2',1,[4,4])
 c.beginPath();c.moveTo(left,bottom);c.quadraticCurveTo(topX,Y(2*e.height),X(e.range),bottom)
 c.strokeStyle='#097aaa';c.lineWidth=3;c.stroke()
 c.beginPath()
 for(const q of result.points)c.lineTo(X(q.x),Y(q.y))
 c.strokeStyle='#267464';c.lineWidth=.85;c.stroke()
 for(const q of result.points){dot(X(q.x),Y(q.y),1.85,'#154f53');dot(X(q.x),Y(q.y),.86,'white')}
 label('最高点 '+fixed(e.height)+' m',Math.min(w-51,Math.max(64,topX)),topY-12,'#216e78')
 const x=X(s.x),y=Y(Math.max(0,s.y))
 line(x,bottom,x,y,'#349eac',1,[3,4]);line(left,y,x,y,'#349eac',1,[3,4])
 const dx=s.vx*(right-left)/maxX,dy=-s.vy*(bottom-22)/maxY
 const length=Math.min(.16, (right-x-3)/dx,dy>0?(bottom-y)/dy:dy<0?(y-8)/(-dy):1)
 const tx=x+dx*length,ty=y+dy*length
 if(Math.hypot(tx-x,ty-y)>6){
  line(x,y,tx,ty,'#e56d31',2.5)
  const angle=Math.atan2(ty-y,tx-x)
  for(const z of [-.48,.48])line(tx,ty,tx-7*Math.cos(angle+z),ty-7*Math.sin(angle+z),'#e56d31',2.5)
 }
 dot(x,y,10,'#37b4cc44');dot(x,y,6.3,'#fff');dot(x,y,4.7,'#006894')
}
function pause(){playing=false;$('play').textContent='▶　播放'}
function tick(now){
 if(!playing)return
 const dt=(now-last)/1000;last=now;seek(t+dt)
 if(t>=result.exact.duration)pause()
 else requestAnimationFrame(tick)
}
$('play').onclick=()=>{
 if(playing){pause();return}
 if(t>=result.exact.duration)seek(0)
 playing=true;last=performance.now();$('play').textContent='Ⅱ　暂停';requestAnimationFrame(tick)
}
$('time').oninput=()=>{pause();seek(+$('time').value)}
$('components').onclick=()=>changeMode(false)
$('polar').onclick=()=>changeMode(true)
$('reset').onclick=()=>{pause();Object.assign(p,defaults);t=0;changeMode(false)}
$('start').onclick=()=>{pause();seek(0)}
$('peak').onclick=()=>{pause();seek(result.exact.top)}
$('end').onclick=()=>{pause();seek(result.exact.duration)}
for(const id of ['A','B'])$(id).onclick=()=>{
 $('centerRange').value=id==='A'?6:6.3;$('centerRange').dispatchEvent(new Event('input'))
}
$('export').onclick=()=>{
 const csv='time_s,x_m,y_m,vx_m_s,vy_m_s\n'+result.points.map(v=>[v.t,v.x,v.y,v.vx,v.vy].map(n=>fixed(n,9)).join(',')).join('\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='trajectory.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
changeMode(false)
new ResizeObserver(()=>draw(stateAt(p,t))).observe(canvas)