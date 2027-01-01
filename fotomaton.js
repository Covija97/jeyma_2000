/* Capas locales, una lista por foto. La imagen de origen nunca se sobrescribe. */
window.JeymaFoto=(()=>{
 const dialog=$('#deco'), work=$('#photoWork'),tray=$('#decoList'),hint=$('#decoHelp');
 const size=$('#decoScale'),angle=$('#decoAngle'),saved=new WeakMap(),pointers=new Map();
 const collections={props:[],web:[],own:[]};
 const instructions='Arrastra la pegatina para moverla. Usa dos dedos o las barras para girarla y ajustar su tamaño.';
 let active=null,layers=[],chosen=-1,history=[],group='props',gesture=null,ready,revision=0;
 const props=[
  ['Bigote',6,153,400,162,200,371],['Sombrero disco',416,74,421,284,390,116],['Gafas de corazón',840,127,409,199,295,280],
  ['Chistera',14,464,385,322,350,125],['Corona',417,464,420,318,300,120],['Gorra',862,463,366,321,335,146],
  ['Antenas',25,868,367,353,300,139],['Gafas futuristas',418,971,417,183,290,280],['Auriculares',845,859,397,364,420,270]
 ];
 const web=[
  ['Móvil de tapa',64,45,309,395,'flip'],['Mariposa',425,76,403,332,'wings'],['CD',850,72,377,342,'cdrom'],
  ['Mando',18,494,418,309,'pad'],['Corazón',432,480,387,335,'love'],['Mascota virtual',854,431,372,414,'pet'],
  ['Guiño',34,859,358,360,'wink'],['Cámara',417,891,401,301,'cam'],['XD',832,898,395,283,'laugh']
 ];
 function canvas(w=840,h=630){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c
 }
 function clone(list){return list.map(l=>({...l}))}
 function stamp(name,img,x,y,w,h,initial=200,top=315){
  const art=canvas(w,h);art.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);
  return {name,art,initial,top}
 }
 async function picture(src){
  const img=new Image();img.src=src;await img.decode();return img
 }
 function fromImage(name,img){
  const k=Math.min(1,768/Math.max(img.naturalWidth,img.naturalHeight));
  const art=canvas(Math.max(1,Math.round(img.naturalWidth*k)),Math.max(1,Math.round(img.naturalHeight*k)));
  art.getContext('2d').drawImage(img,0,0,art.width,art.height);
  return {name,art,initial:230,top:315}
 }
 async function loadLibrary(){
  if(location.protocol==='file:'&&!window.fotoLocal){
   await new Promise((ok,fail)=>{
    const script=document.createElement('script');script.onload=ok;script.onerror=fail;
    script.src='pegatinas-local.js';document.head.append(script)
   })
  }
  const asset=name=>window.fotoLocal?.[name]||'imagenes/'+name+'.webp';
  const [dress,sheet,scarf]=await Promise.all(['disfraces','pegatinas','panoleta'].map(key=>picture(asset(key))));
  collections.props=props.map(([name,...r])=>stamp(name,dress,...r));
  collections.web=[fromImage('Pañoleta Jeyma',scarf),...web.map(([name,x,y,w,h])=>stamp(name,sheet,x,y,w,h))];
  for(const [key,src] of Object.entries(party.art||{})){
   if(src)try{collections.web.push(fromImage('Jeyma · '+key,await picture(src)))}catch{}
  }
 }
 function paint(c,photo,list,selection=-1){
  const ctx=c.getContext('2d');
  ctx.drawImage(photo,0,0,840,630);
  list.forEach((l,i)=>{
   const w=l.width,h=l.height;
   ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.turn*Math.PI/180);if(l.flip)ctx.scale(-1,1);
   ctx.drawImage(l.sticker.art,-w/2,-h/2,w,h);
   if(i===selection){
    ctx.lineWidth=4;ctx.strokeStyle='#391371';ctx.strokeRect(-w/2,-h/2,w,h);
    ctx.strokeStyle='#fff';ctx.setLineDash([9,7]);ctx.strokeRect(-w/2,-h/2,w,h)
   }
   ctx.restore()
  });
  return c
 }
 function compose(photo){return paint(canvas(),photo,saved.get(photo)||[])}
 function refresh(){
  const l=layers[chosen];paint(work,active,layers,chosen);
  size.disabled=angle.disabled=!l;
  if(l){size.value=Math.round(Math.max(l.width,l.height));angle.value=Math.round(l.turn)}
  $('#undoDeco').disabled=!history.length;
  $('#dropDeco').disabled=$('#invertDeco').disabled=!l;
  $('#aheadDeco').disabled=!l||chosen===layers.length-1;
 }
 function snapshot(){
  history.push({list:clone(layers),chosen});if(history.length>35)history.shift()
 }
 function resize(l,n){
  const a=l.sticker.art,k=bound(n,45,1100)/Math.max(a.width,a.height);
  l.width=k*a.width;l.height=k*a.height
 }
 function add(sticker){
  if(layers.length>=32){hint.textContent='Hay 32 pegatinas. Quita una para añadir otra.';return}
  snapshot();const l={sticker,x:420,y:sticker.top,turn:0,flip:false};
  resize(l,sticker.initial);chosen=layers.push(l)-1;refresh();hint.textContent=instructions
 }
 function listGroup(name){
  group=name;tray.replaceChildren();
  document.querySelectorAll('[data-collection]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.collection===name)));
  $('#ownTools').hidden=name!=='own';
  const list=collections[name];
  for(const sticker of list){
   const b=document.createElement('button');b.title=sticker.name;b.setAttribute('aria-label',sticker.name);
   b.append(sticker.art);b.onclick=()=>add(sticker);tray.append(b)
  }
  if(name==='own')hint.textContent='Elige un PNG transparente, una foto o el dibujo que tengas en Paint. Solo se usan en este dispositivo.';
  else hint.textContent=list.length?instructions:'Cargando pegatinas…'
 }
 document.querySelectorAll('[data-collection]').forEach(b=>b.onclick=()=>listGroup(b.dataset.collection));
 function open(index){
  if(!shots[index]||loadingPics)return;
  stopCam();revision++;active=shots[index];layers=clone(saved.get(active)||[]);chosen=layers.length-1;history=[];
  $('#decoTitle').textContent='Pegatinas · Foto '+(index+1)+' de '+shots.length;
  dialog.showModal();dialog.scrollTop=0;listGroup('props');refresh();
  const id=revision;
  (ready??=loadLibrary()).then(()=>{if(id===revision&&dialog.open)listGroup(group)}).catch(()=>{
   ready=null;hint.textContent='No se ha podido abrir la colección. Puedes subir tus propias pegatinas.'
  })
 }
 function reset(){collections.own=[];tray.replaceChildren();$('#myStickers').value=''}
 dialog.onclose=()=>{
  revision++;pointers.clear();gesture=null;active=null;layers=[];history=[];chosen=-1;
  work.getContext('2d').clearRect(0,0,840,630);wake()
 };
 $('#leaveDeco').onclick=()=>dialog.close();
 $('#applyDeco').onclick=()=>{saved.set(active,clone(layers));dialog.close();showFrames()};
 $('#removePhoto').onclick=()=>{
  if(!confirm('¿Quitar esta foto y sus pegatinas de la tira?'))return;
  const n=shots.indexOf(active);if(n>=0)shots.splice(n,1);
  dialog.close();showFrames()
 };
 $('#onePhoto').onclick=()=>pngFile(paint(canvas(),active,layers),'Jeyma-Foto-'+(shots.indexOf(active)+1));
 $('#undoDeco').onclick=()=>{const p=history.pop();if(!p)return;layers=p.list;chosen=p.chosen;refresh()};
 $('#invertDeco').onclick=()=>{const l=layers[chosen];if(!l)return;snapshot();l.flip=!l.flip;refresh()};
 $('#dropDeco').onclick=()=>{if(chosen<0)return;snapshot();layers.splice(chosen,1);chosen=layers.length-1;refresh()};
 $('#aheadDeco').onclick=()=>{if(chosen<0)return;snapshot();layers.push(layers.splice(chosen,1)[0]);chosen=layers.length-1;refresh()};
 for(const slider of [size,angle]){
  slider.onpointerdown=snapshot;slider.onkeydown=e=>{if(!e.repeat)snapshot()};
  slider.oninput=()=>{
   const l=layers[chosen];if(!l)return;
   if(slider===size)resize(l,+slider.value);else l.turn=+slider.value;refresh()
  }
 }
 function position(e){
  const r=work.getBoundingClientRect();return {x:(e.clientX-r.left)*840/r.width,y:(e.clientY-r.top)*630/r.height}
 }
 function hit(l,p){
  const a=l.turn*Math.PI/180,x=p.x-l.x,y=p.y-l.y;
  return Math.abs(x*Math.cos(a)+y*Math.sin(a))<=l.width/2+8&&Math.abs(y*Math.cos(a)-x*Math.sin(a))<=l.height/2+8
 }
 function measure(){
  const [p,q=p]=pointers.values();
  return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,len:Math.max(1,Math.hypot(p.x-q.x,p.y-q.y)),angle:Math.atan2(q.y-p.y,q.x-p.x)}
 }
 function begin(){
  const l=layers[chosen];gesture=l&&pointers.size?{...measure(),layer:{...l}}:null
 }
 work.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  const p=position(e);e.preventDefault();
  if(!pointers.size){
   let i=layers.length-1;while(i>=0&&!hit(layers[i],p))i--;
   if(i<0){chosen=-1;refresh();return}
   chosen=i;snapshot();refresh()
  }
  work.setPointerCapture(e.pointerId);pointers.set(e.pointerId,p);begin()
 };
 work.onpointermove=e=>{
  const l=layers[chosen];if(!l||!gesture||!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,position(e));const g=gesture,m=measure(),base=g.layer;
  l.x=bound(base.x+m.x-g.x,0,840);l.y=bound(base.y+m.y-g.y,0,630);
  if(pointers.size===2){
   resize(l,Math.max(base.width,base.height)*m.len/g.len);
   l.turn=((base.turn+(m.angle-g.angle)*180/Math.PI+540)%360)-180
  }
  refresh()
 };
 work.onpointerup=work.onpointercancel=work.onlostpointercapture=e=>{if(pointers.delete(e.pointerId))begin()};
 work.onkeydown=e=>{
  const l=layers[chosen];if(!l)return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();$('#dropDeco').click();return}
  const move={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!move)return;
  e.preventDefault();if(!e.repeat)snapshot();const d=e.shiftKey?16:3;
  l.x=bound(l.x+move[0]*d,0,840);l.y=bound(l.y+move[1]*d,0,630);refresh()
 };
 $('#addMine').onclick=()=>$('#myStickers').click();
 $('#myStickers').onchange=async e=>{
  const files=Array.from(e.target.files),id=revision;e.target.value='';
  let skipped=0;
  for(const f of files){
   if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>15e6||collections.own.length>=24){skipped++;continue}
   const url=URL.createObjectURL(f);
   try{
    const img=await picture(url);
    if(id!==revision||!dialog.open)return;
    const sticker=fromImage(f.name,img);collections.own.push(sticker);listGroup('own');add(sticker)
   }catch{skipped++}finally{URL.revokeObjectURL(url)}
  }
  if(skipped)hint.textContent='No se añadieron '+skipped+' imágenes. Usa PNG, JPG o WebP de hasta 15 MB. Máximo 24 pegatinas propias.'
 };
 $('#usePaint').onclick=()=>{
  if(!grid.some(Boolean)){hint.textContent='Primero dibuja algo en Paint, vuelve al fotomatón y pulsa «Usar mi Paint».';return}
  if(collections.own.length>=24){hint.textContent='Ya hay 24 pegatinas propias.';return}
  const art=canvas(480,480);drawGrid(art,false);
  const sticker={name:'Mi dibujo',art,initial:230,top:315};collections.own.push(sticker);listGroup('own');add(sticker)
 };
 return {compose,open,reset}
})();
