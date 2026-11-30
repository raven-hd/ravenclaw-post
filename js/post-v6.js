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
form.addEventListener('submit',event=>{event.preventDefault();if(!recipient.value){recipient.reportValidity();return;}if(!message.value.trim()){message.setCustomValidity('Напиши хотя бы несколько слов.');message.reportValidity();return;}if(!recipients.some(p=>p.id===recipient.value))return;form.hidden=true;$('spell').hidden=false;$('again').hidden=true;$('flying').src='assets/origami/'+shapes[selected].flight;$('status').textContent='Записка складывается...';clearTimeout(timer);timer=setTimeout(()=>{$('status').textContent='Пробный полет завершен. Записка не отправлена.';$('again').hidden=false;$('again').focus();},1800);});
$('again').addEventListener('click',()=>{clearTimeout(timer);form.reset();if(recipients.some(p=>p.id===requested))recipient.value=requested;choose(3);count();$('spell').hidden=true;form.hidden=false;recipient.focus();});
