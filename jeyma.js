'use strict';
const $=q=>document.querySelector(q);
async function deriveCode(code,salt){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);
 return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:310000,salt:Uint8Array.from(salt)},key,256);
}
const sheets=['imagenes/personajes-1.webp','imagenes/personajes-2.webp'].map(src=>{let im=new Image();im.src=src;return im});
const win=$('#win'), field=$('#code'), error=$('#error'), start=$('.start'), task=$('.task'), menu=$('#menu');
const panels={booth:$('#boothPage'),pixel:$('#pixelPage'),secret:$('#secretPage'),home:$('#home'),help:$('#helpPage'),chat:$('#chatPage'),sms:$('#smsPage'),mp3:$('#mp3Page'),about:$('#aboutPage'),result:$('#result')};
let view='home', previous='home', current=-1, ticket=0;
let soundOn=true, context;
try{
 localStorage.removeItem('fiesta2000.v1');
 soundOn=localStorage.getItem('fiesta2000.silencio')!=='1';
}catch{}
let activeAudio=null,soundSerial=0;
function enableAudio(){
 if(!soundOn)return;
 try{context??=new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume().catch(()=>{});}catch{}
}
function silence(){
 soundSerial++;
 if(activeAudio){
  try{if(activeAudio.stop)activeAudio.stop();else activeAudio.pause()}catch{}
  activeAudio=null;
 }
 $('#repeat').textContent='Reproducir sonido';
}
function audioDone(token){
 if(token===soundSerial){activeAudio=null;$('#repeat').textContent='Reproducir sonido'}
}
async function playClip(manual=false){
 silence();
 const src=people[current]?.[4];
 if(!src||!soundOn||view!=='result'||win.hidden)return;
 const token=soundSerial;
 $('#soundNote').hidden=true;
 $('#repeat').textContent='Parar sonido';
 enableAudio();
 try{
  if(manual||!context||!src.startsWith('data:'))throw new Error('player');
  const data=Uint8Array.from(atob(src.split(',')[1]),ch=>ch.charCodeAt(0));
  const decoded=await context.decodeAudioData(data.buffer);
  if(token!==soundSerial)return;
  if(context.state!=='running')throw new Error('gesture');
  const node=context.createBufferSource();node.buffer=decoded;node.connect(context.destination);
  node.onended=()=>audioDone(token);activeAudio=node;node.start();
 }catch{
  if(token!==soundSerial)return;
  try{
   const player=new Audio(src);activeAudio=player;
   player.onended=()=>audioDone(token);
   await player.play();
  }catch{
   if(token!==soundSerial)return;
   audioDone(token);
   $('#soundNote').textContent=manual?'Este navegador no ha podido reproducir el archivo.':'Pulsa «Reproducir sonido» para escucharlo.';
   $('#soundNote').hidden=false;
  }
 }
}
$('#repeat').onclick=()=>{
 if(activeAudio||$('#repeat').textContent==='Parar sonido'){silence();return}
 if(!soundOn){soundOn=true;paintAudio();try{localStorage.setItem('fiesta2000.silencio','0')}catch{}}
 playClip(true);
};

function paintAudio(){
 const a=$('#audio');
 a.title=soundOn?'Silenciar efectos':'Activar efectos';
 a.setAttribute('aria-label',a.title);a.querySelector('use').setAttribute('href',soundOn?'#sound':'#muted');
}
paintAudio();
function pop(good=true){
 if(!soundOn)return;
 try{
 context??=new AudioContext();context.resume();
 const t=context.currentTime,osc=context.createOscillator(),gain=context.createGain();
 osc.frequency.setValueAtTime(good?400:250,t);
 osc.frequency.exponentialRampToValueAtTime(good?890:90,t+.12);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.064,t+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,t+.19);
 osc.connect(gain).connect(context.destination);osc.start(t);osc.stop(t+.2);
 }catch{}
}
$('#audio').onclick=()=>{soundOn=!soundOn;if(!soundOn)silence();paintAudio();try{localStorage.setItem('fiesta2000.silencio',soundOn?'0':'1')}catch{} pop()};
function updateClock(){const d=new Date();$('#clock').textContent=d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});$('#clock').title=d.toLocaleDateString('es-ES',{dateStyle:'full'})}
updateClock();setInterval(updateClock,10000);
function showMenu(open){menu.hidden=!open;start.setAttribute('aria-expanded',String(open))}
start.onclick=()=>showMenu(menu.hidden);
document.addEventListener('click',e=>{if(!start.contains(e.target))showMenu(false)});
function hideWin(hide){
 if(hide){silence();stopCam()}else placePanel();
 win.hidden=hide;document.body.classList.toggle('hidden-main',hide);task.classList.toggle('idle',hide);
 if(hide){task.focus({preventScroll:true})}
}
$('.mini').onclick=()=>hideWin(true);
task.onclick=()=>hideWin(!win.hidden);
function clean(){error.hidden=true;field.removeAttribute('aria-invalid')}
function switchTo(next,remember=true){
 silence();
 ticket++;
 if(remember&&['home','result'].includes(view))previous=view;
 if(next==='chat')$('#notice').hidden=true;
 view=next;
 if(next!=='booth')stopCam();
 if(next==='booth')showFrames();
 if(next==='pixel')initPixel();
 document.body.classList.toggle('focusApp',next!=='home');
 win.classList.toggle('showCard',next==='result');
 win.classList.toggle('program',['about','help','chat','mp3','sms','secret','booth','pixel'].includes(next));
 $('.surface').scrollTop=0;
 hideWin(false);
 Object.entries(panels).forEach(([name,el])=>el.hidden=name!==next);
 if(explorerMode(next)){window.scrollTo(0,0);return}
 $('#appname').textContent={booth:'Fotomatón',pixel:'Paint',secret:'Secreto de Jeyma',about:'Mi PC',help:'Ayuda',chat:'MSN Messenger',sms:'Mensajes',mp3:'Temazos.mp3'}[view]||'Jeyma 2000.exe';
 if(view!=='home')panels[next].querySelector('h2').focus({preventScroll:true});
 else if(matchMedia('(pointer:fine)').matches)field.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function setXPProfile(index){
 const picture=$('#xpPic'),name=$('#xpName'),ctx=picture.getContext('2d');
 const guest=index<0;
 ctx.clearRect(0,0,picture.width,picture.height);
 picture.hidden=guest;
 name.textContent=guest?'Invitado':people[index][0];
 name.title=name.textContent;
 if(!guest){
  ctx.imageSmoothingQuality='high';
  ctx.drawImage($('.portrait'),0,0,picture.width,picture.height);
 }
}
function home(){
 current=-1;activePhoto=null;setXPProfile(-1);
 const portrait=$('.portrait');portrait.getContext('2d').clearRect(0,0,portrait.width,portrait.height);
 field.value='';clean();switchTo('home');previous='home'
}
document.querySelectorAll('[data-go]:not(#issueShortcut)').forEach(btn=>btn.onclick=()=>btn.dataset.go==='home'?(current>=0?switchTo('result'):home()):switchTo(btn.dataset.go));
document.querySelectorAll('.return').forEach(btn=>btn.onclick=()=>switchTo(previous,false));
$('.close').onclick=()=>{
 if(!['home','result'].includes(view)){switchTo(previous,false);return}
 hideWin(true);
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
 if(!saver.hidden){wake();return}
 if(document.querySelector('dialog[open]'))return;
 if(!$('#fileDrop').hidden){hideDrop();return}
 if(!menu.hidden){showMenu(false);start.focus()}
 else if(!win.hidden&&!['home','result'].includes(view))switchTo(previous,false);
 else if(view==='result'&&!win.hidden)hideWin(true);
 }
});
let activePhoto;
function drawPortrait(canvas,i){
 canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);
 if(people[i][3]){canvas.getContext('2d').drawImage(activePhoto,0,0,canvas.width,canvas.height);return}
 const original=cardIds[i]==='demo'?30:cardIds[i][0]==='p'?Number(cardIds[i].slice(1)):31;
 const s=sheets[Math.floor(original/16)],pos=original%16;
 function draw(){
 const side=s.naturalWidth/4;
 canvas.getContext('2d').drawImage(s,(pos%4)*side+3,Math.floor(pos/4)*side+3,side-6,side-6,0,0,canvas.width,canvas.height);
 }
 if(s.complete&&s.naturalWidth)draw();else s.addEventListener('load',draw,{once:true});
}
$('#dismiss').onclick=()=>$('#notice').hidden=true;
$('#buzz').onclick=()=>{
 shake();
 pop(false);$('#buzzNote').hidden=false;$('#buzzNote').textContent='¡Zumbido! Solo ha sonado en tu dispositivo.';
};
const messages=[$('#smsText').textContent,'Hazme una perdida cuando llegues, q no me keda saldo!','Pásame la foto x infrarrojos y la subo al Fotolog. Firma en mi libro :)','He grabao un CD pal viaje. Pon la pista 3 y sube el volumen!!'];
let sms=0,track=0;
$('#nextSms').onclick=()=>{sms=(sms+1)%messages.length;$('#smsText').textContent=messages[sms];$('#smsNumber').textContent='SMS '+(sms+1)+' de 4';pop()};
const tracks=[['La camisa negra','Juanes'],['Rosas','La Oreja de Van Gogh'],['Aserejé','Las Ketchup'],['Zapatillas','El Canto del Loco'],['Ave María','David Bisbal'],['Dragostea Din Tei','O-Zone']];
$('#nextTrack').onclick=()=>{
 track=(track+1)%tracks.length;
 $('#number').textContent='Pista 0'+(track+1)+' / 06';
 $('#track').textContent=tracks[track][0];$('#artist').textContent=tracks[track][1];
};
function reveal(i,restoring=false,fallback=null){
 current=i;
 $('#reveal').textContent=i===people.length-1?'Vista de prueba':'Tu personaje es…';
 $('#missionTitle').hidden=i===people.length-1;
 $('#who').textContent=people[i][0];$('#tagline').textContent=people[i][1];$('#mission').textContent=people[i][2];
 if(fallback){
  const c=$('.portrait');c.getContext('2d').drawImage(fallback,0,0,c.width,c.height)
 }else drawPortrait($('.portrait'),i);
 setXPProfile(i);field.value='';switchTo('result');previous='result';
 if(!restoring)shake();
 $('#tagline').hidden=!people[i][1];$('.mission').hidden=!people[i][2];
 $('#soundNote').hidden=true;$('#repeat').hidden=!people[i][4];
 if(!restoring){if(people[i][4])playClip();else pop()}
 const remembered=restoring||rememberProfile(i);
 $('#rememberNote').textContent=remembered?'Tu personaje queda guardado en este navegador.':'Este navegador no permite guardar el personaje. Puedes descargar la tarjeta.';
}
$('#back').onclick=()=>{forgetProfile();home()};
function fail(msg){error.textContent=msg;error.hidden=false;field.setAttribute('aria-invalid','true');field.focus();field.select();pop(false)}
field.oninput=()=>{clean();ticket++};
$('form').onsubmit=async e=>{
 e.preventDefault();clean();
 const code=field.value.trim().replace(/[\s\u2010-\u2015-]/g,'').toUpperCase();
 if(!/^[A-Z0-9]{6}$/.test(code)){fail('Escribe los 6 caracteres de tu invitación.');return}
 enableAudio();const request=++ticket;
 try{
 const bytes=await deriveCode(code,invitationSalt);
 if(request!==ticket)return;
 const hash=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
 const index=invitations.indexOf(hash);
 if(index<0){fail('Código incorrecto. Revisa tu invitación.');return}
 const custom=await loadPicture(index);
 if(request===ticket){activePhoto=custom;reveal(index)}
 }catch{fail('Abre la web en un navegador actualizado con HTTPS.')}
};
function paintCard(canvas,logo,portrait,person){
 const [name,subtitle,mission]=person,c=canvas.getContext('2d');
 c.fillStyle='#1351da';c.fillRect(0,0,1080,1350);c.fillStyle='#f4f6ff';c.fillRect(18,96,1044,1236);
 c.fillStyle='#d5d9fa';for(let x=28;x<1060;x+=22)for(let y=107;y<1330;y+=22)c.fillRect(x,y,3,3);
 c.fillStyle='white';c.font='bold 43px Arial';c.fillText('Jeyma 2000.exe',44,63);c.fillStyle='#e94527';c.fillRect(984,16,62,62);c.fillStyle='white';c.fillText('×',1002,62);
 c.drawImage(logo,215,123,650,217);c.fillStyle='#101c54';c.fillRect(308,375,464,464);c.drawImage(portrait,315,382,450,450);
 c.textAlign='center';
 function paragraph(text,size,bold,col,maxLines){
  let lines=[];
  for(;size>=13;size-=1){
   c.font=(bold?'bold ':'')+size+'px Arial';
   lines=[];let line='';
   for(let word of text.trim().split(/\s+/u)){
    if(!word)continue;
    if(line&&c.measureText(line+' '+word).width>948){lines.push(line);line=''}
    if(line)line+=' ';
    for(const ch of word){
     if(c.measureText(line+ch).width>948){lines.push(line);line=''}
     line+=ch;
    }
   }
   if(line)lines.push(line);
   if(lines.length<=maxLines||size===13)break;
  }
  return {font:c.font,lines,h:size*1.22,col};
 }
 const parts=[paragraph(name,68,true,'#101c54',1),paragraph(subtitle,42,true,'#be0066',2),paragraph(mission,39,false,'#101c54',5)].filter(p=>p.lines.length);
 let y=855+Math.max(3,(452-parts.reduce((a,p)=>a+p.h*p.lines.length,0)-18*(parts.length-1))/2);
 for(const p of parts){
  c.font=p.font;c.fillStyle=p.col;
  for(const line of p.lines){c.fillText(line,540,y+p.h*.79,952);y+=p.h}
  y+=18;
 }
}

$('#download').onclick=async()=>{
 const index=current;
 try{
 if(!$('.logo').complete)await $('.logo').decode();
 if(index!==current||index<0)return;
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
 paintCard(canvas,$('.logo'),$('.portrait'),people[current]);
 const link=document.createElement('a');link.download='Fiesta-2000-'+people[current][0].replaceAll(' ','-')+'.png';link.href=canvas.toDataURL();link.click()
 }catch{
  $('#soundNote').textContent='Para guardar la tarjeta, abre la web desde GitHub Pages o usa la copia de un solo archivo.';
  $('#soundNote').hidden=false
 }
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const deck=$('#deck');
let taps=0,lastTap=-Infinity;
function switchDance(on){
 document.body.classList.toggle('night',on);
 deck.setAttribute('aria-pressed',String(on));
 $('meta[name="theme-color"]').setAttribute('content',on?'#35156b':'#085af3');
 $('#modeNotice').textContent=on?'¡Discoteca desbloqueada!':'Escritorio de día';
}
deck.onclick=e=>{
 const now=e.timeStamp;
 taps=(now-lastTap<=1100)?taps+1:1;
 lastTap=now;
 if(!reduced.matches)deck.querySelector('svg').animate?.([{transform:'rotate(0)'},{transform:'rotate('+(taps===3?540:135)+'deg)'}],{duration:taps===3?650:240,easing:'ease-out'});
 if(taps!==3)return;
 taps=0;switchDance(!document.body.classList.contains('night'));pop();
};
window.addEventListener('pageshow',e=>{
 if(e.persisted){taps=0;switchDance(false)}
});
const boot=$('#boot');
function skipBoot(){boot.hidden=true}
if(!reduced.matches){
 boot.hidden=false;
 boot.onclick=skipBoot;
 boot.addEventListener('animationend',e=>{if(e.animationName==='enter')skipBoot()});
 document.addEventListener('keydown',skipBoot,{once:true});
 window.setTimeout?.(skipBoot,1800);
}
function tickParty(){
 const box=$('#countdown');
 box.hidden=!party.when;
 if(!party.when)return;
 const left=Math.max(0,Math.ceil((party.when-Date.now())/60000)),days=Math.floor(left/1440),hours=Math.floor(left/60)%24,min=left%60;
 $('#remaining').textContent=left?'Faltan '+days+(days===1?' día':' días')+' · '+String(hours).padStart(2,'0')+' h · '+String(min).padStart(2,'0')+' min':'¡Ya es la hora! Que empiece la fiesta';
}
if(party.when){
 $('#partyDate').dateTime=new Date(party.when).toISOString();
 $('#partyDate').textContent=new Date(party.when).toLocaleString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})+' · hora peninsular';
}
tickParty();setInterval(tickParty,10000);
function shake(){
 if(!reduced.matches&&win.animate)win.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{iterations:3,duration:135});
}
const places={album:'Álbum de campamentos',desk:'Escritorio',folder:'Jeyma',apps:'Programas',bin:'Papelera de reciclaje'};
const isPlace=key=>Object.hasOwn(places,key);
const binItems=party.jokes.map((text,i)=>({name:'Broma '+String(i+1).padStart(2,'0')+'.txt',text,icon:'sheetXP',place:'bin'}));
const explorer=$('#files'),fsList=$('#listXP'),reader=$('#readXP'),tree=$('#treeXP');
let locationXP='folder',xpHistory=[],xpPos=-1,selectedXP=null,openDoc=null,listing=[],trashUndo=null;
const dirsView={album:'icons',folder:'icons',apps:'icons',desk:'icons',bin:'rows'};
const isSlim=matchMedia('(max-width:630px)');
function xpIcon(name){return name==='album'?'photoXP':name==='bin'?binItems.some(f=>f.place==='bin')?'bin':'emptyXP':name==='desk'?'pc':'folderXP'}
function addIcon(to,icon){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const use=document.createElementNS('http://www.w3.org/2000/svg','use');
 use.setAttribute('href','#'+icon);svg.setAttribute('aria-hidden','true');svg.append(use);to.append(svg)
}
function cellXP(to,text,icon){
 const span=document.createElement('span');
 if(icon)addIcon(span,icon);
 span.append(text);to.append(span)
}
function kindXP(f){if(f.issue)return "Revista PDF";if(f.src)return f.icon==='photoXP'?'Imagen':f.icon==='sound'?'Nota de voz':'Documento';return f.dir?'Carpeta de archivos':f.app?'Acceso directo':'Documento de texto'}
function bytesXP(f){if(f.issue)return "6,1 MB";if(f.src)return Math.max(1,Math.round((f.bytes||f.src.length*.75)/1024))+' KB';return f.text?new TextEncoder().encode(f.text).length+' B':'—'}
// Hora peninsular española del estreno de ¡Zumbido! n.º 02.
const estrenoZumbido=Date.parse('2027-01-01T15:00:00+01:00');
function revistaPublicada(){return Date.now()>=estrenoZumbido}
const quiosco=(()=>{
 const icon=$('#issueShortcut'),ad=$('#issueAd'),cover=$('#issueCover');
 const key='jeyma2000.zumbido.02.'+estrenoZumbido;
 let timer=null,shown=false,read=false;
 try{read=localStorage.getItem(key)==='1'}catch{}
 function dismiss(){
  ad.hidden=true;read=true;
  try{localStorage.setItem(key,'1')}catch{}
 }
 function update(){
  clearTimeout(timer);
  const remaining=estrenoZumbido-Date.now();
  if(remaining>0){
   if(shown){
    shown=false;icon.hidden=ad.hidden=true;document.body.classList.remove('issueLive');
    if($('#zumbido').open)$('#zumbido').close();
    if(!explorer.hidden)refreshFiles()
   }
   timer=setTimeout(update,Math.min(remaining,60000));return
  }
  if(shown)return;
  shown=true;
  document.body.classList.add('issueLive');
  icon.hidden=false;
  if(!read){
   wake();
   cover.src='revista/01.webp';
   ad.hidden=false
  }
  if(!explorer.hidden&&['desk','folder'].includes(locationXP))refreshFiles()
 }
 function readNow(){
  if(!revistaPublicada())return;
  showMenu(false);window.openZumbido()
 }
 icon.onclick=$('#issueRead').onclick=readNow;
 $('#issueDismiss').onclick=()=>{dismiss();icon.focus({preventScroll:true})};
 window.addEventListener('pageshow',update);
 window.addEventListener('focus',update);
 window.addEventListener('storage',e=>{if(e.key===key&&e.newValue==='1'){read=true;ad.hidden=true}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
 return {update,dismiss}
})();
const issueFile={name:'Zumbido-02.pdf',icon:'zineIcon',issue:true};
let showHiddenXP=false;
function toggleHiddenXP(){
 showHiddenXP=!showHiddenXP;
 if(locationXP!=='folder'){changePlace('folder')}else{$('#queryXP').value='';refreshFiles()}
 if(showHiddenXP&&revistaPublicada()){
  const button=fsList.querySelector('[data-issue]');
  button?.focus({preventScroll:true});button?.scrollIntoView({block:'nearest'});
  $('#fileStatus').textContent='Archivo oculto encontrado · Zumbido-02.pdf'
 }
}
function filesFor(key){
 const folder=dir=>({name:places[dir],dir,icon:xpIcon(dir)});
 const app=(name,app,icon)=>({name,app,icon});
 if(key==='desk')return [folder('folder'),folder('bin'),...(revistaPublicada()?[issueFile]:[]),app('Jeyma 2000.exe','return','cd'),app('Mi PC','about','pc'),app('Fotomatón','booth','cameraXP'),app('Paint','pixel','paintIcon')];
 if(key==='apps')return [app('Fotomatón','booth','cameraXP'),app('Paint','pixel','paintIcon'),app('Messenger','chat','buddies'),app('Mi MP3','mp3','player'),app('Mensajes','sms','mov'),app('Ayuda','help','help')];
 if(key==='album')return album;
 if(key==='bin')return binItems.filter(f=>f.place==='bin');
 return [folder('apps'),{name:'Léeme.txt',icon:'sheetXP',text:party.welcome||'¡Bienvenidos a Jeyma 2000!\n\nEn Programas tienes Messenger, el MP3 y los SMS. En la papelera hay algo que merece una segunda oportunidad.'},
 {name:'Fiesta.txt',icon:'sheetXP',text:'Fiesta de los 2000 · Grupo Scout Jeyma\n\n'+(party.when?$('#partyDate').textContent+'\n\n':'')+'Usa el código de tu invitación para descubrir tu personaje. ¡Nos vemos en la pista!'},
 folder('album'),...(showHiddenXP&&revistaPublicada()?[issueFile]:[]),...archive.filter(f=>!f.album),...binItems.filter(f=>f.place==='folder')];
}
function hideDrop(){ $('#fileDrop').hidden=true;document.querySelectorAll('#fileMenus [data-list]').forEach(b=>b.setAttribute('aria-expanded','false')) }
function exitFiles(){switchTo(previous,false)}
function changePlace(to,remember=true){
 if(!isPlace(to))return;
 if(remember&&to!==xpHistory[xpPos]){xpHistory.splice(xpPos+1);xpHistory.push(to);xpPos++}
 view=locationXP=to;win.setAttribute('aria-label',places[to]);selectedXP=null;hideDrop();tree.classList?.toggle('showXP',false);
 $('#queryXP').value='';$('#findRow').hidden=true;$('#toggleSearch').setAttribute('aria-pressed','false');
 $('#dirBack').disabled=xpPos<=0;$('#dirNext').disabled=xpPos>=xpHistory.length-1;$('#dirUp').disabled=to==='desk';
 $('#dirCaption').textContent=$('#appname').textContent=$('.task span').textContent=places[to];
 $('#pathXP').value=to;
 $('#actionsTitle').textContent=to==='bin'?'Tareas de la Papelera':'Tareas de archivos y carpetas';
 $('#otherXP').replaceChildren();
 for(const path of ['desk','folder','album','apps','bin'])if(path!==to)xpButton($('#otherXP'),places[path],()=>changePlace(path),xpIcon(path));
 refreshFiles();fsList.scrollTop=0;$('#dirCaption').focus({preventScroll:true});
}
function explorerMode(next){
 const yes=isPlace(next);
 explorer.hidden=!yes;document.body.classList.toggle('exploring',yes);$('#deck').disabled=yes;
 hideDrop();
 if(yes){xpHistory=[];xpPos=-1;tree.hidden=false;changePlace(next)}
 else{
  win.setAttribute('aria-label','Fiesta de los 2000 del Grupo Scout Jeyma');$('#deck use').setAttribute('href','#cd');$('.task use').setAttribute('href','#cd');
  $('.task span').textContent='Jeyma 2000.exe';
 }
 return yes
}
function xpButton(parent,name,action,icon,off=false){
 const btn=document.createElement('button');btn.type='button';btn.disabled=off;
 if(icon)addIcon(btn,icon);btn.append(name);btn.onclick=()=>{hideDrop();action()};parent.append(btn)
}
function refreshFiles(){
 const key=locationXP,asRows=dirsView[key]==='rows',filter=$('#queryXP').value.trim().toLocaleLowerCase('es');
 const all=filesFor(key);
 listing=all.filter(f=>(f.name+' '+(f.text||'')).toLocaleLowerCase('es').includes(filter));
 if(!listing.includes(selectedXP))selectedXP=null;
 fsList.replaceChildren();fsList.className=dirsView[key]+(key==='album'&&!asRows?' albumView':'');
 if(asRows){
  const head=document.createElement('div');head.className='columnXP';
  for(const label of ['Nombre',key==='bin'?'Origen':'Tipo','Tamaño'])cellXP(head,label);fsList.append(head)
 }
 listing.forEach(f=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('data-entry','');
  if(f.issue){b.setAttribute('data-issue','');b.title='Abrir revista'}
  if(f.icon==='photoXP'&&f.src&&!asRows){
   const thumb=document.createElement('img'),wrap=document.createElement('span');thumb.alt='';thumb.loading='lazy';thumb.src=f.src;
   wrap.append(thumb,f.caption||f.name);b.append(wrap)
  }else cellXP(b,f.name,f.icon);
  if(asRows){cellXP(b,key==='bin'?'Jeyma':kindXP(f));cellXP(b,bytesXP(f))}
  b.onclick=e=>{
   selectedXP=f;syncSelection();
   if(e.detail===0||e.detail>=2||e.pointerType==='touch'||matchMedia('(pointer:coarse)').matches)openItem(f)
  };
  b.ondblclick=e=>e.preventDefault();
  b.onkeydown=e=>{
   if(e.key==='Delete'&&f.place==='folder'){e.preventDefault();moveXP(f)}
   if(e.key===' '){e.preventDefault();selectedXP=f;syncSelection()}
  };
  fsList.append(b)
 });
 if(!listing.length){
  const p=document.createElement('p');p.textContent=filter?'No hay coincidencias.':key==='bin'?'La Papelera está vacía.':key==='album'?'El álbum aún no tiene fotos.':'Esta carpeta está vacía.';fsList.append(p)
 }
 for(const icon of ['#pathImage','#deck use','.task use'])$(icon).setAttribute('href','#'+xpIcon(key));
 document.querySelectorAll('[data-go="bin"] use').forEach(el=>el.setAttribute('href','#'+xpIcon('bin')));
 syncSelection()
}
function syncSelection(){
 const chosen=selectedXP,bin=locationXP==='bin';
 document.querySelectorAll('#listXP [data-entry]').forEach((el,i)=>{
  const active=listing[i]===chosen;el.classList.toggle('selected',active);el.setAttribute('aria-pressed',String(active))
 });
 $('#detailsXP').textContent=chosen?chosen.name+' · '+kindXP(chosen)+(chosen.text?' · '+bytesXP(chosen):''):bin?'Restaura una broma para enviarla a Jeyma.':'Abre un archivo para ver su contenido.';
 $('#fileStatus').textContent=chosen?chosen.name:listing.length+(listing.length===1?' objeto':' objetos');
 $('#typeXP').textContent=chosen?kindXP(chosen):'Mi PC';
 const actions=$('#actionsXP'),compact=$('#smallActions');actions.replaceChildren();compact.replaceChildren();
 if(chosen)xpButton(actions,'Abrir',()=>openItem(chosen),chosen.icon);
 if(chosen?.place)xpButton(actions,bin?'Restaurar este elemento':'Enviar a la Papelera',()=>moveXP(chosen),bin?'folderUp':'bin');
 if(bin){
  const none=!binItems.some(f=>f.place==='bin');
  xpButton(actions,'Vaciar la Papelera',emptyBin,'emptyXP',none);
  xpButton(actions,'Restaurar todos',restoreAll,'folderUp',none);
  xpButton(compact,'Vaciar',emptyBin,null,none);xpButton(compact,'Restaurar todo',restoreAll,null,none);
 }else{
  xpButton(actions,'Ir a la Papelera',()=>changePlace('bin'),xpIcon('bin'));
  xpButton(compact,'Papelera',()=>changePlace('bin'))
 }
 if(trashUndo){xpButton(actions,'Deshacer',undoXP,'prevXP');xpButton(compact,'Deshacer',undoXP)}
 xpButton(compact,bin?'Jeyma':'Fiesta',bin?()=>changePlace('folder'):exitFiles)
}
function openItem(f){
 if(!f)return;
 if(f.issue){if(revistaPublicada())window.openZumbido();return}
 if(f.src){showPublicFile(f);return}
 if(f.dir){changePlace(f.dir);return}
 if(f.app){if(f.app==='return')exitFiles();else switchTo(f.app);return}
 resetPlayer();$('#readText').hidden=false;

 openDoc=f;$('#readTitle').textContent=f.name+' - Bloc de notas';$('#readText').textContent=f.text;
 $('#moveFile').hidden=!f.place;$('#moveFile').textContent=f.place==='bin'?'Restaurar en Jeyma':'Enviar a la Papelera';
 if(!reader.open)reader.showModal();placePanel(reader);$('#readText').scrollTop=0;$('#readOK').focus()
}
function moveGroup(group,to,message){
 if(!group.length)return;
 trashUndo=group.map(f=>[f,f.place]);group.forEach(f=>f.place=to);
 selectedXP=null;refreshFiles();$('#fileStatus').textContent=message;
}
function moveXP(f){
 if(!f?.place)return;
 const recover=f.place==='bin';moveGroup([f],recover?'folder':'bin',recover?'Archivo restaurado en Jeyma.':'Archivo enviado a la Papelera.')
}
function undoXP(){
 if(!trashUndo)return;
 trashUndo.forEach(([f,place])=>f.place=place);trashUndo=null;selectedXP=null;refreshFiles()
}
function restoreAll(){moveGroup(filesFor('bin'),'folder','Archivos restaurados en Jeyma.')}
function emptyBin(){
 if(confirm('¿Vaciar la Papelera durante esta visita? Puedes deshacerlo. Al recargar volverán todas las bromas.'))moveGroup(filesFor('bin'),'gone','Papelera vaciada.')
}
$('#readOK').onclick=$('#closeRead').onclick=()=>reader.close();
$('#moveFile').onclick=()=>{reader.close();moveXP(openDoc)};
$('#dirBack').onclick=()=>{if(xpPos>0)changePlace(xpHistory[--xpPos],false)};
$('#dirNext').onclick=()=>{if(xpPos<xpHistory.length-1)changePlace(xpHistory[++xpPos],false)};
$('#dirUp').onclick=()=>changePlace(['apps','album'].includes(locationXP)?'folder':'desk');
$('#pathXP').onchange=e=>changePlace(e.target.value);
$('#leaveXP').onclick=exitFiles;
function setLayout(name){dirsView[locationXP]=name;refreshFiles()}
$('#viewToggle').onclick=()=>setLayout(dirsView[locationXP]==='rows'?'icons':'rows');
$('#toggleSearch').onclick=()=>{
 const row=$('#findRow');row.hidden=!row.hidden;
 $('#toggleSearch').setAttribute('aria-pressed',String(!row.hidden));
 if(!row.hidden)$('#queryXP').focus();else{$('#queryXP').value='';refreshFiles()}
};
$('#queryXP').oninput=()=>{selectedXP=null;refreshFiles()};
$('#clearXP').onclick=$('#toggleSearch').onclick;
$('#sideToggle').onclick=()=>{
 if(isSlim.matches){tree.hidden=false;tree.classList.toggle('showXP')}
 else tree.hidden=!tree.hidden
};
function openDrop(btn){
 const menu=$('#fileDrop'),show=btn.getAttribute('aria-expanded')!=='true';
 hideDrop();if(!show)return;
 const kind=btn.dataset.list,chosen=selectedXP;
 const choices={
  file:[['Abrir',()=>openItem(chosen),!chosen],...(locationXP==='bin'?[['Restaurar',()=>moveXP(chosen),!chosen],['Vaciar la Papelera',emptyBin,!filesFor('bin').length]]:[]),['Cerrar',exitFiles]],
  edit:[['Deshacer',undoXP,!trashUndo],[locationXP==='bin'?'Restaurar en Jeyma':'Enviar a la Papelera',()=>moveXP(chosen),!chosen?.place],['Buscar',()=>$('#toggleSearch').click()]],
  view:[...(revistaPublicada()?[[showHiddenXP?'Ocultar archivos ocultos':'Mostrar archivos ocultos',toggleHiddenXP]]:[]),['Iconos',()=>setLayout('icons')],['Detalles',()=>setLayout('rows')],['Carpetas',()=>$('#sideToggle').click()],['Actualizar',refreshFiles]],
  go:Object.keys(places).map(k=>[places[k],()=>changePlace(k)]),
  help:[['Cómo usar el Explorador',()=>openItem({name:'Ayuda.txt',text:'Haz doble clic en un archivo para abrirlo o pulsa Intro. En móvil basta un toque.\n\nPuedes restaurar las bromas de la Papelera en la carpeta Jeyma. Al recargar, todo vuelve a su sitio.\n\n¿Has mirado en el menú Ver? Hay algo más que iconos.'})]]
 };
 menu.replaceChildren();for(const [name,fn,off] of choices[kind])xpButton(menu,name,fn,null,off);
 menu.hidden=false;menu.style.left='0px';menu.scrollTop=0;
 menu.style.left=Math.max(0,Math.min(btn.offsetLeft,explorer.clientWidth-menu.offsetWidth-4))+'px';
 btn.setAttribute('aria-expanded','true')
}
document.querySelectorAll('#fileMenus [data-list]').forEach(btn=>btn.onclick=()=>openDrop(btn));
document.addEventListener('click',e=>{if(!explorer.hidden&&!e.target.closest?.('#fileMenus'))hideDrop()});
if(party.avatar)document.querySelectorAll('.xpAvatar').forEach(el=>{el.style.backgroundImage='url("'+party.avatar+'")'});

$('#secretText').textContent=party.secret;
let lastStar=-100;
function star(x,y){
 if(reduced.matches)return;
 const s=document.createElement('span');s.className='spark';s.textContent='✦';s.setAttribute('aria-hidden','true');
 s.style.left=(x-6)+'px';s.style.top=(y-8)+'px';s.style.fontSize=(13+Math.random()*12)+'px';
 s.style.color=['#ffe65b','#fff','#ff8ce8','#8bf9ff'][Math.floor(Math.random()*4)];s.style.setProperty('--drift',(Math.random()*32-16)+'px');
 document.body.append(s);window.setTimeout(()=>s.remove(),700);
}
document.addEventListener('pointermove',ev=>{
 if(ev.pointerType!=='mouse'||ev.timeStamp-lastStar<47||!boot.hidden)return;
 lastStar=ev.timeStamp;star(ev.clientX,ev.clientY);
},{passive:true});
document.querySelectorAll('.patches i').forEach(tile=>{
 const key=tile.className,art=party.art[key],btn=tile.querySelector('button');
 if(art){
  tile.style.setProperty('--art','url("'+art+'")');tile.classList.add('replaced');
  if(key==='scout')document.body.style.setProperty('--scarf','url("'+art+'")');

 }
 btn.onclick=()=>{
  const r=tile.getBoundingClientRect();
  if(!reduced.matches){
   tile.animate?.([{scale:1,rotate:'0deg'},{scale:1.16,rotate:'-11deg'},{scale:.92,rotate:'9deg'},{scale:1,rotate:'0deg'}],{duration:500});
   for(let j=0;j<7;j++)star(r.x+r.width*Math.random(),r.y+r.height*Math.random());
  }
  pop();
  if(key==='scout')switchTo('secret');
 }
});

/* Ventanas del escritorio */
const placements=new Map();
let dragging=null;
function dragKey(el){return el===reader?'reader':isPlace(view)?'files':view}
function bound(value,a,b){return Math.max(a,Math.min(value,Math.max(a,b)))}
function movePanel(el,x,y){
 const r=el.getBoundingClientRect(),width=window.innerWidth,height=window.innerHeight;
 if(!r.width||!width)return;
 const bar=el===reader?0:$('.taskbar').getBoundingClientRect().height;
 const top=el===win&&typeof getComputedStyle==='function'?(parseFloat(getComputedStyle(document.body).paddingTop)||0):0;
 const l=bound(x,2,width-r.width-2),t=bound(y,top+2,height-bar-r.height-3);
 el.style.translate='none';
 const base=el.getBoundingClientRect();
 el.style.translate=Math.round(l-base.left)+'px '+Math.round(t-base.top)+'px';
 placements.set(dragKey(el),{x:l+window.scrollX,y:t+window.scrollY})
}
function placePanel(el=win){
 if(!el.style)return;
 el.style.translate='none';
 window.requestAnimationFrame?.(()=>{
  if(el.hidden||el===reader&&!reader.open||dragging)return;
  const pos=placements.get(dragKey(el));if(pos)movePanel(el,pos.x-window.scrollX,pos.y-window.scrollY)
 })
}
function makeMovable(handle,el){
 handle.onpointerdown=e=>{
  if(e.button!==0||e.isPrimary===false||e.target.closest('button,input,select,a'))return;
  const r=el.getBoundingClientRect();
  dragging={el,id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};
  handle.setPointerCapture(e.pointerId);e.preventDefault()
 };
 handle.onpointermove=e=>{
  if(dragging?.el===el&&dragging.id===e.pointerId)movePanel(el,e.clientX-dragging.x,e.clientY-dragging.y)
 };
 handle.onlostpointercapture=handle.onpointercancel=handle.onpointerup=e=>{if(e.pointerId===dragging?.id)dragging=null}
}
makeMovable($('.titlebar'),win);makeMovable($('.noteTop'),reader);
window.addEventListener('resize',()=>{placePanel();if(reader.open)placePanel(reader)});
if(window.ResizeObserver)new window.ResizeObserver(()=>{if(!dragging&&placements.has(dragKey(win)))placePanel()}).observe(win);

/* Salvapantallas */
const saver=$('#saver');
let lastInput=Date.now(),returnFocus=null;
function wake(){
 lastInput=Date.now();
 if(!saver.hidden){saver.hidden=true;returnFocus?.focus?.({preventScroll:true})}
}
function sleepNow(){
 if(document.querySelector('dialog[open]')||!saver.hidden||document.hidden||dragging)return;
 stopCam();showMenu(false);hideDrop();skipBoot();returnFocus=document.activeElement;
 saver.hidden=false;saver.focus({preventScroll:true});
}
function checkIdle(){
 if(party.idle&&!videoStream&&!drawing&&!activeAudio&&!reader.open&&Date.now()-lastInput>=party.idle*1000)sleepNow()
}
$('#sleepNow').onclick=sleepNow;
saver.onclick=wake;
for(const kind of ['pointermove','pointerdown','wheel','touchstart','input','scroll'])window.addEventListener(kind,wake,{passive:true,capture:true});
window.addEventListener('keydown',e=>{if(!saver.hidden){e.preventDefault();e.stopImmediatePropagation()}wake()},true);
document.addEventListener('visibilitychange',wake);setInterval(checkIdle,1000);
if(party.art.scout)$('#floatingScarf').style.backgroundImage='url("'+party.art.scout+'")';

/* Archivo público y álbum */
const archive=(party.media||[]).map(v=>{
 const type=v.type||v.src.split(';',1)[0].slice(5);
 const icon=type.startsWith('image/')?'photoXP':type.startsWith('audio/')?'sound':'sheetXP';
 return {...v,icon,type,text:v.caption}
});
const album=archive.filter(v=>v.album);
function resetPlayer(){
 const audio=$('#voiceNote');audio.pause();audio.removeAttribute('src');audio.load();audio.hidden=true;
 $('#publicPhoto').hidden=true;$('#publicPhoto').removeAttribute('src');
 $('#downloadMedia').hidden=true;$('#galleryStep').hidden=true;
 reader.classList.toggle('textDialog',false);reader.classList.toggle('mediaDialog',false)
}
reader.onclose=()=>{resetPlayer();wake()};
function showPublicFile(f){
 resetPlayer();openDoc=f;
 const isPhoto=f.icon==='photoXP',isVoice=f.icon==='sound';
 reader.classList.toggle('mediaDialog',true);
 $('#readTitle').textContent=f.name;
 $('#readText').textContent=f.caption||(!isPhoto&&!isVoice?'Descarga el documento para abrirlo en tu dispositivo.':'');
 if(f.type==='text/plain'&&typeof f.preview==='string'){
  $('#readText').textContent=(f.caption?f.caption+'\n\n':'')+f.preview;
 }else if(f.type==='text/plain'){
  try{
   const encoded=f.src.split(',')[1],limit=128000;
   const body=new TextDecoder().decode(Uint8Array.from(atob(encoded.slice(0,limit)),ch=>ch.charCodeAt(0)));
   $('#readText').textContent=(f.caption?f.caption+'\n\n':'')+body+(encoded.length>limit?'\n… Descarga el archivo para leer el texto completo.':'')
  }catch{}
 }
 reader.classList.toggle('textDialog',f.type==='text/plain');
 $('#readText').hidden=!$('#readText').textContent;$('#moveFile').hidden=true;$('#readText').scrollTop=0;
 if(isPhoto){
  const pic=$('#publicPhoto');pic.src=f.src;pic.alt=f.caption||f.name;pic.hidden=false
 }else if(isVoice){
  const sound=$('#voiceNote');sound.src=f.src;sound.hidden=false
 }
 const link=$('#downloadMedia');link.href=f.src;link.download=f.name;link.hidden=false;
 if(f.album){
  const index=album.indexOf(f);
  $('#galleryStep').hidden=false;$('#galleryCount').textContent=(index+1)+' / '+album.length;
  for(const [id,d] of [['#photoPrev',-1],['#photoNext',1]]){
   $(id).disabled=album.length===1;
   $(id).onclick=()=>showPublicFile(album[(index+album.length+d)%album.length])
  }
 }
 if(!reader.open){reader.showModal();placePanel(reader);$('#readOK').focus()}
}
reader.addEventListener('keydown',e=>{
 if(!openDoc?.album||e.target.tagName==='INPUT')return;
 if(e.key==='ArrowRight')$('#photoNext').click();
 if(e.key==='ArrowLeft')$('#photoPrev').click()
});
$('#publicPhoto').onload=()=>placePanel(reader);
function pngFile(canvas,name){
 const link=document.createElement('a');link.download=name+'.png';link.href=canvas.toDataURL('image/png');document.body.append(link);link.click();link.remove()
}
/* Cámara local */
let videoStream=null,camSeq=0,shots=[],loadingPics=false;
const video=$('#webcam');
function camButtons(){
 const live=!!videoStream;
 video.hidden=!live;$('#emptyVideo').hidden=live;$('#cameraOn').hidden=live;
 $('#shot').hidden=$('#turnOff').hidden=!live;
 $('#cameraOn').disabled=$('#choosePics').disabled=loadingPics||shots.length>=4;
 $('#stripSave').disabled=shots.length!==4||loadingPics;
 $('#clearBooth').disabled=$('#decorate').disabled=!shots.length||loadingPics
}
function stopCam(){
 ++camSeq;
 if(videoStream){videoStream.getTracks().forEach(t=>t.stop());video.srcObject=null;videoStream=null}
 camButtons()
}
function showFrames(){
 $('#boothPage').classList.toggle('completeBooth',shots.length===4);
 const box=$('#frames');box.replaceChildren();
 for(let i=0;i<4;i++){
  const slot=document.createElement('button');slot.disabled=!shots[i]||loadingPics;slot.setAttribute('aria-label','Decorar foto '+(i+1));
  if(shots[i]){slot.append(window.JeymaFoto.compose(shots[i]));slot.title='Editar foto '+(i+1);slot.onclick=()=>window.JeymaFoto.open(i)}
  else slot.textContent=i+1;
  box.append(slot)
 }
 camButtons();$('#boothInfo').textContent=shots.length+' de 4 · Toca una foto para decorarla o quitarla.'
}
function addShot(source,mirror=false){
 if(shots.length>=4)return;
 const w=source.videoWidth||source.naturalWidth,h=source.videoHeight||source.naturalHeight;
 if(!w||!h)throw Error('Espera a que se vea la imagen.');
 const c=document.createElement('canvas');c.width=840;c.height=630;
 const ctx=c.getContext('2d'),scale=Math.max(840/w,630/h);
 if(mirror){ctx.translate(840,0);ctx.scale(-1,1)}
 ctx.drawImage(source,(840-w*scale)/2,(630-h*scale)/2,w*scale,h*scale);
 shots.push(c);if(shots.length===4)stopCam();showFrames()
}
$('#cameraOn').onclick=async()=>{
 if(shots.length>=4)return;
 const seq=++camSeq;$('#cameraOn').disabled=true;
 try{
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
  if(seq!==camSeq||view!=='booth'||win.hidden){stream.getTracks().forEach(t=>t.stop());return}
  videoStream=stream;video.srcObject=stream;camButtons();await video.play()
 }catch{
  if(seq!==camSeq)return;stopCam();$('#boothInfo').textContent='No se ha podido abrir la cámara. Usa «Elegir fotos» o abre la web con HTTPS y permite el acceso.'
 }
};
$('#turnOff').onclick=stopCam;
$('#shot').onclick=()=>{try{if(videoStream)addShot(video,true)}catch(e){$('#boothInfo').textContent=e.message}};
$('#choosePics').onclick=()=>{stopCam();$('#photoPick').click()};
$('#photoPick').onchange=async e=>{
 const input=e.target;loadingPics=true;showFrames();let bad=false;
 try{
  for(const file of Array.from(input.files).slice(0,4-shots.length)){
   if(!file.type.startsWith('image/')){bad=true;continue}
   const url=URL.createObjectURL(file);
   try{const img=new Image();img.src=url;await img.decode();addShot(img)}catch{bad=true}
   finally{URL.revokeObjectURL(url)}
  }
 }finally{loadingPics=false;input.value='';showFrames();if(bad)$('#boothInfo').textContent='Una foto no se pudo abrir. Prueba con JPG o PNG.'}
};
$('#decorate').onclick=()=>window.JeymaFoto.open(shots.length-1);
$('#clearBooth').onclick=()=>{if(confirm('¿Borrar todas las fotos y las pegatinas subidas?')){shots=[];window.JeymaFoto.reset();stopCam();showFrames()}};
window.addEventListener('pagehide',stopCam);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCam()});
$('#stripSave').onclick=()=>{
 if(shots.length!==4)return;
 const c=document.createElement('canvas');c.width=960;c.height=3060;
 const g=c.getContext('2d');g.fillStyle='#39105c';g.fillRect(0,0,960,3060);
 for(let y=18;y<3050;y+=45){g.fillStyle='#ecddff';g.fillRect(12,y,21,28);g.fillRect(927,y,21,28)}
 g.textAlign='center';g.fillStyle='#fff';g.font='bold 77px Arial';g.fillText('JEYMA 2000',480,110);
 g.font='bold 36px Arial';g.fillStyle='#fdccff';g.fillText('★   F O T O M A T Ó N   ★',480,173);
 shots.forEach((s,i)=>{const y=222+i*677;g.fillStyle='#fff';g.fillRect(50,y-10,860,650);g.drawImage(window.JeymaFoto.compose(s),60,y)});
 g.fillStyle='white';g.font='bold 43px Arial';g.fillText('Grupo Scout Jeyma   •   '+new Date().toLocaleDateString('es-ES',{timeZone:'Europe/Madrid'}),480,2990);
 pngFile(c,'Fotomaton-Jeyma')
};

/* Paint */
let paintReady=false,pen='#560b88',drawing=null,historyPix=[],grid=Array(576).fill(''),keyboardXY=0;
const surfacePix=$('#pixelGrid');
function drawGrid(target=surfacePix,lines=true){
 const ctx=target.getContext('2d'),unit=target.width/24;
 ctx.clearRect(0,0,target.width,target.height);
 grid.forEach((color,i)=>{if(color){ctx.fillStyle=color;ctx.fillRect((i%24)*unit,Math.floor(i/24)*unit,unit,unit)}});
 if(lines){
  ctx.fillStyle='#73618a42';
  for(let i=1;i<24;i++){ctx.fillRect(i*unit,0,1,576);ctx.fillRect(0,i*unit,576,1)}
  if(document.activeElement===surfacePix){ctx.strokeStyle='#ff257a';ctx.lineWidth=3;ctx.strokeRect(keyboardXY%24*unit+1,Math.floor(keyboardXY/24)*unit+1,unit-2,unit-2)}
 }
 $('#undoStroke').disabled=!historyPix.length;$('#stickerSave').disabled=!grid.some(Boolean)
}
function rememberPix(){historyPix.push(grid.slice());if(historyPix.length>60)historyPix.shift()}
function pickPen(color){
 pen=color;document.querySelectorAll('#palette button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===color)));$('#erase').setAttribute('aria-pressed',String(!color))
}
function initPixel(){
 if(!paintReady){
  const colors=['#560b88','#ffffff','#17142f','#bb85ff','#f41c85','#ffcb28','#2fc783','#268aff'];
  colors.forEach((col,i)=>{const b=document.createElement('button');b.value=col;b.style.backgroundColor=col;b.setAttribute('aria-label',['Morado nazareno','Blanco','Negro','Lila','Rosa','Amarillo','Verde','Azul'][i]);b.onclick=()=>pickPen(col);$('#palette').append(b)});
  paintReady=true;pickPen(pen)
 }
 drawGrid()
}
function paintAt(e){
 const r=surfacePix.getBoundingClientRect();
 const x=bound(Math.floor((e.clientX-r.left)*24/r.width),0,23),y=bound(Math.floor((e.clientY-r.top)*24/r.height),0,23);
 const n=Math.max(Math.abs(x-(drawing.x??x)),Math.abs(y-(drawing.y??y)),1);
 for(let i=0;i<=n;i++)grid[Math.round(y+((drawing.y??y)-y)*i/n)*24+Math.round(x+((drawing.x??x)-x)*i/n)]=pen;
 drawing.x=x;drawing.y=y;drawGrid()
}
surfacePix.onpointerdown=e=>{if(e.button!==0||drawing)return;e.preventDefault();surfacePix.setPointerCapture(e.pointerId);drawing={id:e.pointerId};rememberPix();paintAt(e)};
surfacePix.onpointermove=e=>{if(drawing?.id===e.pointerId)paintAt(e)};
surfacePix.onpointerup=surfacePix.onpointercancel=surfacePix.onlostpointercapture=e=>{if(drawing?.id===e.pointerId)drawing=null};
surfacePix.onfocus=surfacePix.onblur=()=>drawGrid();
surfacePix.onkeydown=e=>{
 const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-24,ArrowDown:24}[e.key];
 if(delta){e.preventDefault();keyboardXY=bound(keyboardXY+delta,0,575)}
 else if([' ','Enter','Delete'].includes(e.key)){e.preventDefault();rememberPix();grid[keyboardXY]=e.key==='Delete'?'':pen}
 drawGrid()
};
$('#erase').onclick=()=>pickPen('');
$('#undoStroke').onclick=()=>{if(historyPix.length)grid=historyPix.pop();drawGrid()};
$('#wipe').onclick=()=>{rememberPix();grid.fill('');drawGrid()};
$('#stickerSave').onclick=()=>{
 const out=document.createElement('canvas');out.width=out.height=768;drawGrid(out,false);pngFile(out,'Pegatina-Jeyma')
};

/* El personaje pertenece a este navegador y esta web. No se guarda el código. */
const profileKey='jeyma2000.perfil.1:'+(window.location?.pathname||'/').replace(/index\.html$/i,'');
function forgetProfile(){
 try{localStorage.removeItem(profileKey)}catch{}
 const avatar=$('#boot .xpAvatar');
 avatar.style.backgroundImage=party.avatar?'url("'+party.avatar+'")':'';
 $('#boot b').textContent='Iniciando sesión en Jeyma…'
}
function rememberProfile(i){
 const profile={id:cardIds[i],assignment:invitations[i]};
 try{
  localStorage.setItem(profileKey,JSON.stringify(profile))
 }catch{return false}
 try{
  profile.image=$('.portrait').toDataURL('image/png');
  localStorage.setItem(profileKey,JSON.stringify(profile))
 }catch{
  try{
   profile.image=$('#xpPic').toDataURL('image/png');
   localStorage.setItem(profileKey,JSON.stringify(profile))
  }catch{}
 }
 return true
}
async function loadPicture(i){
 if(people[i][3]){
  const img=new Image();img.src=people[i][3];await img.decode();return img
 }
 const id=cardIds[i];
 await sheets[id[0]==='p'&&Number(id.slice(1))<16?0:1].decode()
}
async function restoreProfile(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(profileKey)||'null')}catch{return}
 if(!saved)return;
 const i=cardIds.indexOf(saved.id);
 if(i<0||saved.assignment!==invitations[i]){forgetProfile();return}
 const request=ticket;
 const image=typeof saved.image==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(saved.image)?saved.image:'';
 if(image)$('#boot .xpAvatar').style.backgroundImage='url("'+image+'")';
 $('#boot b').textContent='¡Hola, '+people[i][0]+'!';
 let custom,fallback;
 try{custom=await loadPicture(i)}catch{
  if(!image)return;
  try{fallback=new Image();fallback.src=image;await fallback.decode()}catch{return}
 }
 if(request!==ticket||view!=='home'||win.hidden)return;
 activePhoto=custom;
 reveal(i,true,fallback)
}

restoreProfile();
