export function solve({vx,vy,g}){
  if(![vx,vy,g].every(Number.isFinite)||vx<0||vy<=0||g<=0) throw new RangeError('水平速度须非负，竖直初速和重力加速度须大于零。')
  const top=vy/g
  return {top,height:vy*top/2,duration:2*top,range:2*vx*top}
}
export function stateAt(p,t){
  return {t,x:p.vx*t,y:t*(p.vy-p.g*t/2),vx:p.vx,vy:p.vy-p.g*t}
}
export function hits(x,c,w){
  return Math.abs(x-c)<=w/2+Number.EPSILON*Math.max(1,Math.abs(c),Math.abs(x))
}
export function sample(p,step){
  if(!Number.isFinite(step)||step<.01||step>.2) throw new RangeError('采样步长须在 0.01 至 0.20 秒之间。')
  const exact=solve(p), points=[stateAt(p,0)]
  const n=Math.ceil(exact.duration/step)+1
  if(!Number.isSafeInteger(n)||n>100000) throw new RangeError('采样点过多，请调整重力或速度。')
  for(let i=1;i<=n;i++){
    const b=stateAt(p,i*step), a=points.at(-1)
    if(a.y>0 && b.y<=0){
      const t=a.t+step*a.y/(a.y-b.y),x=p.vx*t
      points.push({...stateAt(p,t),y:0})
      return {points,a,b,t,x,error:Math.abs(x-exact.range),exact}
    }
    if(b.y>0) points.push(b)
  }
  throw new RangeError('缺少离地后的有效采样点，请缩短步长。')
}