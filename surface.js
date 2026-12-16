// Decorative surface. Precompute the three height fields, then interpolate
// their vertices. Nothing in this canvas represents a project measurement.
;(()=>{
const c=document.getElementById('land'), ctx=c.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const toggle=document.getElementById('motion'), next=document.getElementById('surface')
const peak=(x,y,a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2))
const fields=[
 (x,y)=> 238*peak(x,y,.59,.4,.205,.28)+101*peak(x,y,.24,.63,.18,.27)+83*peak(x,y,.88,.79,.19,.3)-38*peak(x,y,.42,.8,.2,.2),
 (x,y)=> 204*peak(x,y,.34,.51,.19,.27)+184*peak(x,y,.69,.66,.17,.26)+41*Math.sin(x*5+y*7)*Math.sin(Math.PI*x),
 (x,y)=> 204*peak(x,y,.5,.53,.53,.52)*(.5+.5*Math.cos(14*Math.hypot(x-.5,y-.53)))
]
const marks=[[[.59,.4],[.245,.64],[.813,.85]],[[.34,.51],[.69,.66],[.82,.9]],[[.5,.53],[.2,.73],[.82,.78]]]
let visible=false,playing=!reduced.matches,frame=0,last=0,phase=0,jump=null
let cols,rows,points,baseX,baseY,verticesX,verticesY,drift,profiles,bright,dim,haze
let rate=24,average=0
function gradient(t,b){
 const g=ctx.createLinearGradient(0,40,0,410)
 g.addColorStop(0,t);g.addColorStop(1,b);return g
}
function size(){
 const w=c.clientWidth
 if(!w||!c.clientHeight)return
 const compact=w<440,d=Math.min(compact?1.75:1.55,devicePixelRatio||1)
 c.width=Math.round(w*d);c.height=Math.round(c.clientHeight*d)
 ctx.setTransform(c.width/700,0,0,c.height/445,0,0)
 ctx.lineJoin='round'
 cols=compact?62:86;rows=compact?38:54;points=(cols+1)*(rows+1)
 const buffer=()=>new Float32Array(points)
 baseX=buffer();baseY=buffer();verticesX=buffer();verticesY=buffer();drift=buffer()
 profiles=fields.map(buffer)
 for(let k=0;k<points;k++){
  const x=k%(cols+1)/cols,y=Math.floor(k/(cols+1))/rows
  baseX[k]=195+483*x-166*y;baseY[k]=188+65*x+149*y
  drift[k]=y-.5
  for(let i=0;i<3;i++)profiles[i][k]=fields[i](x,y)
 }
 bright=gradient('#a2ffdded','#31c6c894')
 dim=gradient('#60efd9b5','#389fc06e')
 haze=gradient('#30e6be20','#35b2ec08')
 rate=compact?20:24
 draw()
}
function draw(){
 if(!points)return
 const a=Math.floor(phase)%3,b=(a+1)%3,u=phase%1,t=u*u*(3-2*u)
 const skew=40*Math.sin(phase*Math.PI*2),lift=1+.048*Math.sin(phase*Math.PI*4)
 const p=profiles[a],q=profiles[b]
 ctx.clearRect(0,0,700,445)
 for(let k=0;k<points;k++){
  verticesX[k]=baseX[k]+drift[k]*skew
  verticesY[k]=baseY[k]-lift*(p[k]+(q[k]-p[k])*t)
 }
 // Batch the paths rather than painting each segment individually.
 const step=cols+1
 ctx.beginPath()
 for(let j=0;j<rows;j++){
  const start=j*step
  ctx.moveTo(verticesX[start],verticesY[start])
  for(let k=start+1;k<=start+cols;k++)ctx.lineTo(verticesX[k],verticesY[k])
  for(let k=start+step+cols;k>=start+step;k--)ctx.lineTo(verticesX[k],verticesY[k])
  ctx.closePath()
 }
 ctx.fillStyle=haze;ctx.fill()
 ctx.beginPath()
 for(let j=0;j<=rows;j++){
  const start=j*step
  ctx.moveTo(verticesX[start],verticesY[start])
  for(let k=start+1;k<=start+cols;k++)ctx.lineTo(verticesX[k],verticesY[k])
 }
 ctx.strokeStyle=bright;ctx.lineWidth=1.18;ctx.stroke()
 ctx.beginPath()
 for(let i=0;i<=cols;i+=2){
  ctx.moveTo(verticesX[i],verticesY[i])
  for(let k=i+step;k<points;k+=step)ctx.lineTo(verticesX[k],verticesY[k])
 }
 ctx.strokeStyle=dim;ctx.lineWidth=1;ctx.stroke()
 function dot(x,y,r,colour){ctx.fillStyle=colour;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()}
 for(let j=0;j<3;j++){
  let [x,y]=marks[a][j],[v,w]=marks[b][j]
  x+=(v-x)*t;y+=(w-y)*t
  const X=195+483*x-166*y+(y-.5)*skew,B=188+65*x+149*y
  const Y=B-lift*((1-t)*fields[a](x,y)+t*fields[b](x,y))
  ctx.setLineDash([3,5]);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X,B+30)
  ctx.strokeStyle='#cfffff91';ctx.lineWidth=1.25;ctx.stroke();ctx.setLineDash([])
  dot(X,B+30,2.7,'#96ede3')
  dot(X,Y,14,j?'#95fff135':'#ffb45c52')
  dot(X,Y,9.5,'#092937');dot(X,Y,6.6,j?'#e4fffa':'#ffb359')
 }
}
function tick(now){
 frame=0
 if(!visible||document.hidden||(!playing&&!jump))return
 if(!last||now-last>=1000/rate-1){
  const elapsed=last?Math.min(now-last,100):0
  last=now
  if(jump){
   jump.time+=elapsed
   const u=Math.min(1,jump.time/850)
   phase=jump.start+(jump.end-jump.start)*u*u*(3-2*u)
   if(u===1)jump=null
  }else if(playing)phase=(phase+elapsed/9600)%3
  const begin=performance.now()
  draw()
  average=average*.93+(performance.now()-begin)*.07
  if(average>5)rate=12
 }
 if(playing||jump)frame=requestAnimationFrame(tick)
}
function schedule(){
 cancelAnimationFrame(frame);last=0
 if(visible&&!document.hidden&&(playing||jump))frame=requestAnimationFrame(tick)
}
function reflect(){
 const label=playing?'Pause motion':'Play motion'
 toggle.title=label;toggle.setAttribute('aria-label',label)
 toggle.querySelector('path').setAttribute('d',playing?'M4 3H7V15H4ZM11 3H14V15H11Z':'M4 2L16 9L4 16Z')
}
toggle.onclick=()=>{playing=!playing;jump=null;reflect();schedule()}
next.onclick=()=>{
 const end=Math.floor(phase+.17)+1
 if(!playing||reduced.matches){phase=end%3;draw();return}
 jump={time:0,start:phase,end};schedule()
}
reduced.addEventListener('change',()=>{playing=!reduced.matches;jump=null;reflect();schedule()})
document.addEventListener('visibilitychange',schedule)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(c)
new ResizeObserver(size).observe(c)
reflect();size()
})()

