(()=>{
 const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),btn=document.querySelector('#motion')
 let w,h,t=0,px=.75,py=.5,tx=px,ty=py,click=-10,visible=true,last=0,id
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 function resize(){
 const d=Math.min(devicePixelRatio,1.6)
 w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);draw()
 }
 function draw(){
 ctx.clearRect(0,0,w,h)
 const {sin,cos,exp}=Math
 px+=(tx-px)*.07;py+=(ty-py)*.07
 ctx.globalCompositeOperation='lighter'
 for(let j=0;j<2;j++){
 const g=ctx.createLinearGradient(0,0,w,0)
 const mid=.72+.13*sin(t*.65+j)
 g.addColorStop(0,'#322473');g.addColorStop(.45,'#473aff');g.addColorStop(mid,j?'#59efff':'#ba70ff');g.addColorStop(1,j?'#434fff':'#0ebddf')
 ctx.strokeStyle=g
 for(let k=0;k<68;k++){
 const r=k/67-.5
 ctx.beginPath()
 for(let i=0;i<=200;i++){
 const x=i/200,z=x*9-t*.55+j*2.1
 const ripple=t-click-Math.abs(x-tx)*2
 const y=.55+.19*sin(z+r*1.8)+.13*cos(x*14+t*.6+r*2+j)+r*.31*cos(z*.8)+.5*(py-.5)*exp(-32*(x-px)**2)+(ripple>0?.12*sin(ripple*10)*exp(-2*ripple):0)
 ctx.lineTo(x*w,y*h)
 }
 ctx.lineWidth=k%17===0?1.35:.8;ctx.globalAlpha=.19+.22*(1+sin(k*.13-t));ctx.stroke()
 }
 }
 ctx.globalAlpha=.6;ctx.fillStyle='#acddff'
 for(let i=0;i<85;i++)ctx.fillRect((i*.618+t*.007)%1*w,(.5+.46*sin(i*37+t*.12))*h,i%3?1:2,1.5)
 }
 function frame(now){if(now-last>30){t+=Math.min(.055,(now-last)/1000);last=now;draw()}id=requestAnimationFrame(frame)}
 function play(){cancelAnimationFrame(id);btn.textContent=paused?'▷ 播放':'Ⅱ 暂停';if(!paused&&visible)id=requestAnimationFrame(frame)}
 btn.onclick=()=>{paused=!paused;play()}
 canvas.parentElement.onpointermove=e=>{tx=e.clientX/w;ty=(e.clientY-canvas.getBoundingClientRect().top)/h}
 canvas.parentElement.onpointerdown=e=>{tx=e.clientX/w;click=t}
 new ResizeObserver(resize).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(canvas)
 resize();play()
})()
