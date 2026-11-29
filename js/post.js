'use strict';
// Demo only. No messages are saved or transmitted.
const recipients = [{id:'162',name:'Блейк Эллингтон'}];
const shapes = [['n5.png','Заяц'],['n6-v4.png','Птица'],['n3.png','Лиса'],['n2.png','Журавлик'],['n1-v4.png','Бабочка']];
const $ = id => document.getElementById(id);
const form = $('post-form'), recipient = $('recipient'), message = $('message');
for(const person of recipients){const opt = document.createElement('option');opt.value=person.id;opt.textContent=person.name;recipient.append(opt);}
const requested = new URLSearchParams(location.search).get('user');
if(recipients.some(p=>p.id===requested)) recipient.value=requested;
shapes.forEach(([file,name],i)=>{const label=document.createElement('label');label.className='shape';const radio=document.createElement('input');radio.type='radio';radio.name='shape';radio.value=file;radio.required=true;radio.defaultChecked=i===3;const img=document.createElement('img');img.src='assets/origami/'+file;img.alt='';const span=document.createElement('span');span.textContent=name;label.append(radio,img,span);$('shapes').append(label);});
function count(){ $('count').textContent=message.value.length+' / 500';message.setCustomValidity(''); }
message.addEventListener('input',count);
let timer;
form.addEventListener('submit',event=>{event.preventDefault();if(!message.value.trim()){message.setCustomValidity('Напиши хотя бы несколько слов.');message.reportValidity();return;}const selected=form.querySelector('input[name="shape"]:checked');if(!selected||!recipients.some(p=>p.id===recipient.value))return;form.hidden=true;$('spell').hidden=false;$('again').hidden=true;$('flying').src='assets/origami/'+selected.value;$('status').textContent='Записка складывается...';clearTimeout(timer);timer=setTimeout(()=>{$('status').textContent='Пробный полет завершен. Записка не отправлена.';$('again').hidden=false;$('again').focus();},1800);});
$('again').addEventListener('click',()=>{clearTimeout(timer);form.reset();if(recipients.some(p=>p.id===requested))recipient.value=requested;count();$('spell').hidden=true;form.hidden=false;recipient.focus();});
