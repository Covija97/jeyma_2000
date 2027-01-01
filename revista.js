/* ¡Zumbido! Las caras de cada hoja impresa ya están ordenadas para leer. */
window.openZumbido=(()=>{
 const dialog=$('#zumbido'),desk=$('#readingDesk'),book=$('#book'),select=$('#issuePage');
 const prev=$('#prevSheet'),next=$('#nextSheet'),zoomBtn=$('#zoomSheet'),info=$('#issueStatus');
 const count=24,ratio=421/595,zooms=[1,1.65,2.4];
 let current=1,double=false,width=0,height=0,zoom=0,startPoint=null,turn=null;
 let lastWidth=0,lastHeight=0;
 const url=n=>'revista/'+String(n).padStart(2,'0')+'.webp';
 const preload=new Map();
 function request(n){
  if(n<1||n>count)return Promise.resolve();
  if(!preload.has(n)){
   const image=new Image();
   const promise=new Promise(resolve=>{
    image.onload=()=>resolve(true);
    image.onerror=()=>{preload.delete(n);resolve(false)};
    image.src=url(n)
   });
   preload.set(n,{image,promise})
  }
  return preload.get(n).promise
 }
 function pages(n){
  if(!double)return [n];
  if(n===1)return [0,1];
  if(n===count)return [count,0];
  const even=n-n%2;return [even,even+1]
 }
 function nextPage(direction){
  const spread=pages(current).filter(Boolean);
  return bound(direction>0?spread.at(-1)+1:spread[0]-1,1,count)
 }
 function offset(n){return !double?0:n===1?-width/2:n===count?width/2:0}
 function shift(n){return 'translateX('+offset(n)+'px)'}
 function sheet(n,side,face=''){
  const img=preload.get(n)?.image||document.createElement('img');img.draggable=false;
  img.className='pagePaper '+side+' '+face;
  img.alt='¡Zumbido! · '+(n===1?'Portada':n===count?'Contraportada':'Página '+n);
  if(!preload.has(n)){
   img.onerror=()=>{info.textContent='Página no disponible. Abre el PDF.'};
   img.src=url(n)
  }
  return img
 }
 function display(n){
  book.replaceChildren();book.style.transform=shift(n);
  pages(n).forEach((num,i)=>{if(num)book.append(sheet(num,i?'right':'left'))});
  const visible=pages(n).filter(Boolean);
  book.classList.toggle('spread',visible.length>1);
  book.classList.toggle('solo',!double);
  select.value=String(n);
  prev.disabled=visible[0]===1;next.disabled=visible.at(-1)===count;
  info.textContent=visible.join('–')+' de '+count;
  zoomBtn.textContent=['＋ Zoom','＋ 165%','Ajustar'][zoom];
  zoomBtn.title=zoom===2?'Ajustar a la ventana':'Ampliar al '+Math.round(zooms[zoom+1]*100)+' %';
  const keep=[...visible,visible[0]-1,visible[0]-2,visible.at(-1)+1,visible.at(-1)+2];
  for(const k of preload.keys())if(!keep.includes(k))preload.delete(k);
  keep.forEach(request)
 }
 function stop(){
  fadeRub();
  if(turn?.frame)cancelAnimationFrame(turn.frame);
  turn=null;startPoint=null;desk.classList.remove('turning','holding');
  select.disabled=zoomBtn.disabled=false;desk.removeAttribute('aria-busy')
 }
 function layout(){
  if(!dialog.open)return;stop();
  lastWidth=desk.clientWidth;lastHeight=desk.clientHeight;
  double=lastWidth>=720&&lastWidth/lastHeight>1.01;
  const factor=zooms[zoom],slots=double?2:1;
  width=Math.max(1,Math.floor(Math.min((lastWidth-24)/slots,(lastHeight-24)*ratio)*factor));
  height=Math.round(width/ratio);
  book.style.width=width*slots+'px';book.style.height=height+'px';
  book.style.setProperty('--pw',width+'px');
  desk.classList.toggle('zoomed',zoom>0);
  display(current);
  const target=double&&current>1&&current<count&&current%2?width:0;
  desk.scrollLeft=zoom?(current===1||current===count?(desk.scrollWidth-desk.clientWidth)/2:target):0;
  desk.scrollTop=0
 }
 function settled(to){
  stop();current=to;display(current);desk.scrollTop=0;
  if(zoom)layout()
 }
 // Dibujamos la hoja en coordenadas que van del lomo al borde exterior.
 // El papel pasa por un cilindro de radio variable entre dos zonas planas.
 const unit=x=>Math.min(1,Math.max(0,x));
 const ease=t=>t*t*(3-2*t);
 function texture(n,scale,reverse,verso=false){
  const c=document.createElement('canvas');
  c.width=Math.round(width*scale);c.height=Math.round(height*scale);
  const g=c.getContext('2d');
  if(reverse){g.translate(c.width,0);g.scale(-1,1)}
  g.drawImage(preload.get(n).image,0,0,c.width,c.height);
  if(verso){g.fillStyle='rgba(255,251,242,.91)';g.fillRect(0,0,c.width,c.height)}
  return c
 }
 function prepare(t){
  const right=t.dir===1,old=pages(current),fresh=pages(t.to);
  const scale=Math.min(1.75,window.devicePixelRatio||1,1100/width);
  const front=old[double&&right?1:0],back=double?fresh[right?0:1]:front;
  t.front=texture(front,scale,!right);
  t.back=texture(back,scale,double?right:!right,!double);
  const canvas=document.createElement('canvas'),margin=Math.ceil(width*.24);
  canvas.className='pageCurl';canvas.setAttribute?.('aria-hidden','true');
  const w=(double?2:1)*width+2*margin,h=height+2*margin;
  canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale);
  Object.assign(canvas.style,{width:w+'px',height:h+'px',left:-margin+'px',top:-margin+'px'});
  const g=canvas.getContext('2d');t.g=g;t.canvas=canvas;
  g.scale(scale,scale);g.translate(margin+(double||!right?width:0),margin);g.scale(t.dir,1);
  if(!double){g.beginPath();g.rect(0,-margin,width+margin,h);g.clip()}
  book.replaceChildren();
  if(double){
   const left=right?old[0]:fresh[0],rt=right?fresh[1]:old[1];
   if(left)book.append(sheet(left,'left'));
   if(rt)book.append(sheet(rt,'right'))
  }else book.append(sheet(fresh[0],'left'));
  book.append(canvas);desk.classList.add('turning');
  t.ready=true
 }
 function render(t){
  const g=t.g,w=width,h=height,p=t.p;
  const wave=Math.sin(Math.PI*p);
  const y=t.y*h;
  // La pendiente depende de dónde se coge el papel y del movimiento vertical.
  const bias=(t.y-.5)*.64;
  let m=bias*(1-.64*p)+t.lift;
  const relax=unit((1-p)*3.1);
  m*=ease(relax);
  const edge=m>0?h-y:y,spine=m>0?y:h-y;
  m=Math.sign(m)*Math.min(Math.abs(m),.56,w*p*.86/Math.max(1,edge),w*(1-p)*.78/Math.max(1,spine));
  const angle=Math.atan(m),nx=Math.cos(angle),ny=Math.sin(angle);
  const mid=nx*w*(1-p)+ny*y;
  const radius=Math.min((.087+.044*t.grip)*w*Math.sqrt(wave),w*p*.42,w*(1-p)*.43);
  const start=mid-Math.PI*radius/2,peak=start+radius;
  const far=4*w;
  const move=offset(current)+(offset(t.to)-offset(current))*ease(p);
  book.style.transform='translate3d('+move+'px,0,0)';
  g.save();g.resetTransform();g.clearRect(0,0,t.canvas.width,t.canvas.height);g.restore();
  g.save();g.rotate(angle);
  // Sombra que se proyecta en la página de debajo.
  if(radius>.01){
   const shadow=g.createLinearGradient(peak-1,0,peak+1+radius*1.6,0);
   shadow.addColorStop(0,'rgba(19,10,26,.42)');shadow.addColorStop(.4,'rgba(24,12,36,.12)');shadow.addColorStop(1,'rgba(24,12,36,0)');
   g.save();g.rotate(-angle);g.beginPath();g.rect(0,0,w,h);g.clip();g.rotate(angle);
   g.fillStyle=shadow;g.fillRect(peak-1,-far,radius*1.6+2,2*far);g.restore()
  }
  // Tramos en proyección ortográfica. Cada uno conserva la textura original.
  function band(pic,a,b,x0,x1){
   const k=(x1-x0)/(b-a);
   if(!Number.isFinite(k)||Math.abs(x1-x0)<.01)return;
   g.save();g.beginPath();g.rect(Math.min(x0,x1)-.55,-far,Math.abs(x1-x0)+1.1,far*2);g.clip();
   g.translate(x0-a*k,0);g.scale(k,1);g.rotate(-angle);
   g.drawImage(pic,0,0,w,h);
   g.restore()
  }
  band(t.front,-far,start,-far,start);
  // El reverso se refleja en la línea de pliegue. Su sombra sigue la arista libre.
  if(radius>.01){
   g.save();g.beginPath();g.rect(-far,-far,far+peak,2*far);g.clip();
   g.translate(2*mid,0);g.scale(-1,1);g.rotate(-angle);
   const blur=radius*1.15;
   const shade=g.createLinearGradient(w-blur*.3,0,w+blur,0);
   shade.addColorStop(0,'rgba(16,6,36,.35)');shade.addColorStop(.42,'rgba(16,6,36,.17)');shade.addColorStop(1,'rgba(16,6,36,0)');
   g.fillStyle=shade;g.fillRect(w-blur*.3,0,blur*1.3,h);
   g.restore()
  }
  const end=2*mid-start;
  band(t.back,end,far,start,2*mid-far);
  if(radius>.01){
   const steps=width<420?6:8;
   const glow=g.createLinearGradient(start-1,0,peak+1,0);
   glow.addColorStop(0,'rgba(255,255,255,0)');glow.addColorStop(.27,'rgba(255,255,255,.16)');
   glow.addColorStop(.51,'rgba(255,255,255,.34)');glow.addColorStop(.8,'rgba(40,22,44,.12)');glow.addColorStop(1,'rgba(24,13,35,.47)');
   // Solo la parte exterior del arco resulta visible desde arriba.
   for(let i=0;i<steps;i++){
    const a=i*Math.PI/(2*steps),b=(i+1)*Math.PI/(2*steps);
    const x0=start+radius*Math.sin(a),x1=start+radius*Math.sin(b);
    band(t.front,start+radius*a,start+radius*b,x0,x1);
    band(t.back,end-radius*b,end-radius*a,x1,x0,null)
   }
   g.save();g.rotate(-angle);g.beginPath();g.rect(0,-radius,w,h+2*radius);g.clip();g.rotate(angle);g.beginPath();
   // Limita la luz del cilindro a la silueta de la hoja.
   const point=(x,side)=>({x,y:(side-ny*x)/nx});
   const top=point(start,0),bottom=point(start,h);
   g.moveTo(start,top.y);g.lineTo(peak,top.y-Math.PI*radius*.5*m);
   g.lineTo(peak,bottom.y-Math.PI*radius*.5*m);g.lineTo(start,bottom.y);g.closePath();g.clip();
   g.fillStyle=glow;g.fillRect(start,-far,radius,2*far);g.restore()
  }
  g.restore()
 }
 // El roce sigue el desplazamiento del pliegue entre fotogramas.
 // La segunda muestra solo se oye cuando la hoja termina de caer.
 let rub=null,landing=null,rubbing=null,paperVoice=null,paperTimer=0,previousRate=1;
 let rubBuffers=null,dropBuffer=null;
 function primePaper(){
  if(!soundOn)return;
  enableAudio();
  if(rub)return;
  rub=new Audio('revista/roce.mp3');rub.loop=true;rub.preload='auto';
  rub.preservesPitch=false;
  landing=new Audio('revista/papel.mp3');landing.preload='auto';
  if(!context||location.protocol==='file:')return;
  const decode=async clip=>context.decodeAudioData(await (await fetch(clip.src)).arrayBuffer());
  decode(rub).then(buf=>{
   const back=context.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate);
   for(let i=0;i<buf.numberOfChannels;i++){
    const channel=back.getChannelData(i);channel.set(buf.getChannelData(i));channel.reverse()
   }
   rubBuffers=[buf,back]
  }).catch(()=>{});
  decode(landing).then(buf=>{dropBuffer=buf}).catch(()=>{})
 }
 function fadeRub(){
  clearTimeout(paperTimer);
  if(!rubbing)return;
  const old=rubbing;rubbing=null;
  if(old.element){rub.pause();return}
  const now=context.currentTime;
  old.level.gain.setTargetAtTime(0,now,.014);
  try{old.source.stop(now+.075)}catch{}
 }
 function quiet(){
  fadeRub();
  try{paperVoice?.stop()}catch{}
  paperVoice=null;landing?.pause()
 }
 function movingPaper(t,time,prevP,prevLift){
  const elapsed=bound(time-(t.sampleTime??time-16),7,100)*.001;
  t.sampleTime=time;
  const dx=t.p-prevP,dy=t.lift-prevLift;
  const speed=Math.hypot(dx,.13*dy)/elapsed;
  if(!rub||!soundOn||document.hidden||speed<.009){fadeRub();return}
  const direction=(Math.abs(dx)>.00008?Math.sign(dx):Math.sign(dy))*t.dir;
  const strength=Math.sqrt(1-Math.exp(-speed*.73));
  const rate=.56+.85*strength;
  const volume=(.048+.46*strength)*(.74+.26*Math.sin(Math.PI*t.p));
  const web=rubBuffers&&context.state==='running';
  try{
   if(rubbing&&(rubbing.direction!==direction||rubbing.element===!!web))fadeRub();
   if(web){
    const now=context.currentTime;
    if(!rubbing){
     const source=context.createBufferSource(),level=context.createGain();
     source.buffer=rubBuffers[direction<0?1:0];source.loop=true;
     source.playbackRate.value=rate;level.gain.value=0;
     source.connect(level);level.connect(context.destination);
     const phase=(current*.137+t.p*.71)%1;
     source.start(now,source.buffer.duration*(direction>0?phase:1-phase)*.998);
     rubbing={source,level,direction,element:false}
    }
    rubbing.source.playbackRate.setTargetAtTime(rate,now,.029);
    rubbing.level.gain.setTargetAtTime(volume,now,.016)
   }else{
    rub.volume=volume;
    if(!rubbing||Math.abs(rate-previousRate)>.055){rub.playbackRate=rate;previousRate=rate}
    if(!rubbing){rubbing={direction,element:true};rub.play().catch(()=>{})}
   }
   clearTimeout(paperTimer);paperTimer=setTimeout(fadeRub,105)
  }catch{fadeRub()}
 }
 function landPage(strength=1){
  if(!soundOn||!landing||document.hidden)return;
  quiet();
  try{
   const volume=.37*strength;
   if(dropBuffer&&context.state==='running'){
    const now=context.currentTime,level=context.createGain();
    paperVoice=context.createBufferSource();paperVoice.buffer=dropBuffer;
    paperVoice.playbackRate.value=1.1;
    level.gain.setValueAtTime(0,now);level.gain.linearRampToValueAtTime(volume,now+.017);
    level.gain.setTargetAtTime(0,now+.094,.04);
    paperVoice.connect(level);level.connect(context.destination);
    paperVoice.start(now,.135,.29);return
   }
   landing.currentTime=.13;landing.volume=volume;landing.playbackRate=1.16;
   landing.play().catch(()=>{})
  }catch{}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});
 function schedule(t){
  if(t===turn&&t.ready&&!t.frame)t.frame=requestAnimationFrame(time=>tick(t,time))
 }
 function tick(t,time){
  t.frame=0;if(t!==turn||!dialog.open)return;
  const prevP=t.p,prevLift=t.lift;
  if(t.finish){
   const f=t.finish;
   f.start??=time;
   const dt=unit((time-f.start)/f.duration);
   const v=f.quick?1-(1-dt)**3:ease(dt)+t.grip*.85*dt*(1-dt)**2;
   t.p=f.p+(f.dest-f.p)*v;
   t.lift=f.lift*(1-v);
   if(dt>=1){
    if(f.dest||f.p>.12)landPage(f.dest?1:.5);
    settled(f.dest?t.to:current);return
   }
  }else{
   const ms=bound(time-(t.last??time-16),1,64);
   const alpha=1-Math.exp(-ms/(t.moved?20:52));
   t.p+=(t.target-t.p)*alpha;
   t.lift+=(t.tilt-t.lift)*alpha;
   t.last=time
  }
  render(t);movingPaper(t,time,prevP,prevLift);
  if(t.finish||Math.abs(t.target-t.p)>.00025||Math.abs(t.tilt-t.lift)>.0005)schedule(t)
 }
 function release(t,commit,quick=false){
  if(t!==turn||t.finish)return;
  startPoint=null;desk.classList.remove('holding');
  if(!commit&&(!t.ready||t.p<.001)){settled(current);return}
  t.finish={dest:commit?1:0,p:t.p,lift:t.lift,quick,
   duration:commit?(quick?260+330*(1-t.p):745*(1-t.p)):210+240*t.p};
  if(t.ready)schedule(t)
 }
 async function startTurn(to,grab=null){
  if(!dialog.open||turn)return;
  to=bound(to,1,count);
  if(pages(current).includes(to)){settled(to);return}
  primePaper();
  const t=turn={dir:to>current?1:-1,to,y:grab?.y??.83,grip:grab?.inset??.1,p:0,target:grab?.target??0,
   lift:0,tilt:0,frame:0,ready:false,moved:false};
  select.disabled=zoomBtn.disabled=true;
  const instant=reduced.matches||zoom>0;
  if(!grab&&!instant)release(t,true);
  desk.setAttribute('aria-busy','true');
  const results=await Promise.all([...pages(current),...pages(to)].filter(Boolean).map(request));
  if(t!==turn||!dialog.open)return;
  desk.removeAttribute('aria-busy');
  if(results.includes(false)){settled(current);info.textContent='No se pudo cargar. Prueba el PDF.';return}
  if(instant){landPage();settled(to);return}
  try{prepare(t);render(t);schedule(t)}
  catch(e){settled(t.finish?.dest?to:current)}
 }
 function step(n){if(turn||startPoint||(n>0?next:prev).disabled)return;startTurn(nextPage(n))}
 for(let i=1;i<=count;i++)select.append(new Option(i===1?'Portada':i===count?'Contraportada':'Pág. '+i,String(i)));
 select.onchange=()=>startTurn(+select.value);
 prev.onclick=()=>step(-1);next.onclick=()=>step(1);
 zoomBtn.onclick=()=>{if(!turn){zoom=(zoom+1)%zooms.length;layout()}};
 $('#exitIssue').onclick=()=>dialog.close();
 dialog.onclose=()=>{stop();quiet();book.replaceChildren();preload.clear();wake()};
 dialog.addEventListener('keydown',e=>{
  if(e.target===select||e.altKey||e.ctrlKey||e.metaKey||startPoint)return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){step(1);e.preventDefault()}
  if(e.key==='ArrowLeft'||e.key==='PageUp'){step(-1);e.preventDefault()}
  if(e.key==='Home'||e.key==='End'){startTurn(e.key==='Home'?1:count);e.preventDefault()}
 });
 function grab(p,dir){
  p.dir=dir;
  p.inset=dir===1?1-p.fraction:p.fraction;
  p.pickup=.055+.19*p.inset;
  startTurn(nextPage(dir),{y:p.y,inset:p.inset,target:p.pickup})
 }
 desk.onpointerdown=e=>{
  if(zoom||turn||startPoint||e.button!==0||!e.isPrimary)return;
  const r=e.target.getBoundingClientRect(),page=e.target.tagName==='IMG';
  const x=unit((e.clientX-r.left)/r.width),y=unit((e.clientY-r.top)/r.height);
  const left=double?e.target.classList.contains('left'):x<.5;
  const dir=current===1?1:current===count?-1:left?-1:1;
  const p=startPoint={id:e.pointerId,x:e.clientX,top:e.clientY,fraction:x,y,dir,page,
   last:e.clientX,when:performance.now(),velocity:0,moved:false};
  desk.setPointerCapture(e.pointerId);
  if(!page)return;
  e.preventDefault();desk.classList.add('holding');
  if(!reduced.matches)grab(p,dir)
 };
 function drag(e){
  const p=startPoint;if(!p||p.id!==e.pointerId)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.top;
  if(!p.moved&&Math.hypot(dx,dy)<5)return;
  p.moved=true;
  const now=performance.now(),ms=now-p.when;
  if(ms>0&&e.clientX!==p.last){
   p.velocity=(p.last-e.clientX)/Math.max(8,ms);p.last=e.clientX;p.when=now
  }
  if(!p.page||!turn||reduced.matches)return;
  // En vista de una página, deslizar hacia cualquier lado decide el sentido.
  if(!double&&-dx*p.dir< -12&&Math.abs(dx)>Math.abs(dy)&&!p.changed&&current!==1&&current!==count){
   p.changed=true;const dir=-p.dir;
   settled(current);startPoint=p;desk.classList.add('holding');grab(p,dir)
  }
  const t=turn;if(!t||t.finish)return;
  const inward=-dx*p.dir/width,dist=unit(inward/.26);
  // Al arrastrar, el punto cogido se proyecta hacia el puntero. En el móvil
  // se comprime el recorrido porque solo hay una cara visible.
  const horizontal=(inward+p.inset*ease(dist))*.5+(double?0:unit(inward)*.16);
  const tug=Math.min(.09,Math.abs(dy)/height*.22);
  t.target=bound(horizontal+p.pickup*(1-ease(dist))+tug+Math.min(0,inward)*.3,.001,.993);
  t.tilt=bound(-dy/Math.max(.28*width,2*width*t.target),-.55,.55);
  t.moved=true;
  schedule(t)
 }
 desk.onpointermove=drag;
 desk.onpointerup=e=>{
  const p=startPoint;if(!p||e.pointerId!==p.id)return;
  drag(e);
  const dx=e.clientX-p.x,dy=e.clientY-p.top;
  startPoint=null;desk.classList.remove('holding');
  if(!turn){
   if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)*1.1)step(dx<0?1:-1);
   else if(p.page&&!p.moved)step(p.dir);
   return
  }
  const inward=-dx*p.dir,fast=performance.now()-p.when<95&&p.velocity*p.dir>.48;
  const commit=!p.moved||inward>width*.27||(inward>22&&fast&&Math.abs(dy)<inward*1.6);
  release(turn,commit,p.moved)
 };
 function abort(e){
  if(!startPoint||(e?.pointerId!=null&&e.pointerId!==startPoint.id))return;
  startPoint=null;desk.classList.remove('holding');if(turn)release(turn,false)
 }
 desk.onpointercancel=desk.onlostpointercapture=abort;
 desk.oncontextmenu=e=>{if(!zoom&&e.target.tagName==='IMG')e.preventDefault()};
 window.addEventListener('blur',()=>abort());
 function fit(){if(dialog.open&&(lastWidth!==desk.clientWidth||lastHeight!==desk.clientHeight))layout()}
 if(window.ResizeObserver)new ResizeObserver(fit).observe(desk);
 window.addEventListener('resize',fit);
 return function(){
  if(dialog.open||!revistaPublicada())return;
  quiosco.dismiss();
  stopCam();silence();hideDrop();primePaper();zoom=0;dialog.showModal();layout();
  (next.disabled?prev:next).focus({preventScroll:true})
 }
})();

quiosco.update();
