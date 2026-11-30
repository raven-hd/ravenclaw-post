'use strict';
const recipients=[{id:'162',name:'Блейк Эллингтон'}];
const shapes=[
 {name:'Заяц',menu:'menu-rabbit.png',flight:'n5.png',spell:'Lepus Volans!'},
 {name:'Птица',menu:'menu-bird.png',flight:'n6-v4.png',spell:'Avis Nuntia!'},
 {name:'Лиса',menu:'menu-fox.png',flight:'n3.png',spell:'Vulpes Alata!'},
 {name:'Журавлик',menu:'menu-crane.png',flight:'n2.png',spell:'Grus Volans!'},
 {name:'Бабочка',menu:'menu-butterfly.png',flight:'n1-v4.png',spell:'Papilio Nuntius!'}
];
const $=id=>document.getElementById(id);
const form=$('post-form'),recipient=$('recipient'),message=$('message');
for(const person of recipients){const opt=document.createElement('option');opt.value=person.id;opt.textContent=person.name;recipient.append(opt);}
const requested=new URLSearchParams(location.search).get('user');
if(recipients.some(p=>p.id===requested))recipient.value=requested;
let selected=3,timer;
const dots=shapes.map((shape,i)=>{const b=document.createElement('button');b.type='button';b.className='dot';b.setAttribute('aria-label',shape.name);b.addEventListener('click',()=>choose(i));$('dots').append(b);return b;});
function choose(i){selected=(i+shapes.length)%shapes.length;const shape=shapes[selected];$('animal').src='assets/origami/'+shape.menu;$('animal').alt=shape.name;const words=shape.spell.replace(/!$/, '').toUpperCase();$('incantation').textContent=words;$('incantation-bottom').textContent=words;dots.forEach((b,j)=>b.setAttribute('aria-current',String(j===selected)));}
$('prev').addEventListener('click',()=>choose(selected-1));$('next').addEventListener('click',()=>choose(selected+1));choose(3);
function count(){$('count').textContent=message.value.length+' / 500';message.setCustomValidity('');}
message.addEventListener('input',count);
const stage=$('ritual-stage'), spell=$('spell'), result=$('ritual-result');
let busy=false;

let foldFrame=0;
function resetFacets(){cancelAnimationFrame(foldFrame);document.querySelectorAll('.fold-flap').forEach(g=>{g.removeAttribute('transform');g.querySelector('.fold-shade').setAttribute('opacity','0');});}
function animateFacets(width,height){
 resetFacets();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const start=performance.now(), sx=width/100, sy=height/100;
 const flaps=[...document.querySelectorAll('.fold-flap')];
 function frame(now){
  const elapsed=now-start;
  flaps.forEach((g,i)=>{
   const {ax,ay,bx,by}=g.dataset;
   const dx=(bx-ax)*sx,dy=(by-ay)*sy,len=Math.hypot(dx,dy)||1;
   const nx=-dy/len,ny=dx/len;
   const t=Math.max(0,Math.min(1,(elapsed-490-i*65)/230));
   const k=Math.cos(Math.PI*(t*t*(3-2*t)))-1;
   const a=1+k*nx*nx,d=1+k*ny*ny,b=k*nx*ny*sx/sy,c=k*nx*ny*sy/sx;
   const e=+ax-a*ax-c*ay,f=+ay-b*ax-d*ay;
   g.setAttribute('transform',`matrix(${a} ${b} ${c} ${d} ${e} ${f})`);
   g.querySelector('.fold-shade').setAttribute('opacity',String(.18*t+.15*Math.sin(Math.PI*t)));
  });
  if(elapsed<1120)foldFrame=requestAnimationFrame(frame);
 }
 foldFrame=requestAnimationFrame(frame);
}

const controls=()=>Array.from(form.querySelectorAll('button,input,textarea,select'));
function finish(){
 stage.classList.add('is-finished');
 result.hidden=false;
 $('status').textContent='Пробный полет завершен. Записка не отправлена и не сохранена.';
 $('again').focus();
}
form.addEventListener('submit',event=>{
 event.preventDefault();
 if(busy)return;
 if(!recipient.value){recipient.reportValidity();return;}
 if(!message.value.trim()){message.setCustomValidity('Напиши хотя бы несколько слов.');message.reportValidity();return;}
 if(!recipients.some(p=>p.id===recipient.value))return;
 busy=true;
 const shape=shapes[selected], box=stage.getBoundingClientRect(), paper=form.querySelector('.paper').getBoundingClientRect();
 const x=paper.left-box.left+paper.width/2, y=paper.top-box.top+paper.height/2;
 const size=Math.max(50,Math.min(108,paper.height*.72,paper.width*.65));
 const halo=Math.max(65,Math.min(145,paper.height*.95,paper.width*.9));
 for(const [key,value] of Object.entries({'origin-x':x,'origin-y':y,'creature-size':size,'halo-size':halo,'flight-x':Math.max(40,box.width-x+size*.2),'flight-y':-Math.max(25,y*.85)}))stage.style.setProperty('--'+key,value+'px');
 const words=shape.spell.replace(/!$/, '').toUpperCase();
 $('ritual-word-top').textContent=words;$('ritual-word-bottom').textContent=words;
 $('flying').src='assets/origami/'+shape.menu;
 const sparks=$('ritual-sparks');sparks.replaceChildren();
 for(let i=0;i<10;i++){
  const s=document.createElement('span'), a=i*Math.PI*2/10, r=halo*(.32+(i%3)*.07);
  s.className='ritual-spark';s.textContent=i%3===0?'✦':'·';s.style.setProperty('--sx',Math.cos(a)*r+'px');s.style.setProperty('--sy',Math.sin(a)*r+'px');sparks.append(s);
 }
 controls().forEach(el=>el.disabled=true);
 result.hidden=true;spell.hidden=false;stage.classList.add('is-casting');animateFacets(paper.width,paper.height);
 $('status').textContent='Записка складывается...';
 clearTimeout(timer);timer=setTimeout(finish,matchMedia('(prefers-reduced-motion: reduce)').matches?80:2500);
});
$('again').addEventListener('click',()=>{
 clearTimeout(timer);resetFacets();spell.hidden=true;result.hidden=true;stage.classList.remove('is-casting','is-finished');
 controls().forEach(el=>el.disabled=false);form.reset();if(recipients.some(p=>p.id===requested))recipient.value=requested;choose(3);count();busy=false;$('status').textContent='';recipient.focus();
});
// Load the existing flight illustrations ahead of the first ritual.
for(const shape of shapes){const image=new Image();image.src='assets/origami/'+shape.menu;}
