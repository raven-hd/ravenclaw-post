'use strict';
const $=id=>document.getElementById(id), form=$('post-form'), recipient=$('recipient'), message=$('message');
const {shapes,viewer,owner,demo,rpc}=Rave;
let selected=3, recipients=[], pending=false;
const send=form.querySelector('button[type=submit]');
function error(text){$('send-error').textContent=text;$('send-error').hidden=!text;}
const dots=shapes.map((s,i)=>{const b=document.createElement('button');b.type='button';b.className='dot';b.setAttribute('aria-label',s.name);b.addEventListener('click',()=>choose(i));$('dots').append(b);return b;});
function choose(i){selected=(i+5)%5;const s=shapes[selected];$('animal').src='assets/origami/'+s.menu;$('animal').alt=s.name;$('incantation').textContent=$('incantation-bottom').textContent=s.spell;dots.forEach((b,j)=>b.setAttribute('aria-current',String(j===selected)));}
function count(){$('count').textContent=message.value.length+' / 500';message.setCustomValidity('');}
$('prev').onclick=()=>choose(selected-1);$('next').onclick=()=>choose(selected+1);message.addEventListener('input',count);choose(3);
const ritual=createPaperRitual($('ritual-stage'),form,form.querySelector('.paper'),()=>{form.reset();if(recipients.some(p=>p.forum_id===owner))recipient.value=owner;choose(3);count();recipient.focus();},!demo);
send.disabled=true;
(async()=>{try{recipients=await rpc('rave_get_users');for(const p of recipients){const o=document.createElement('option');o.value=p.forum_id;o.textContent=p.display_name;recipient.append(o);}if(recipients.some(p=>p.forum_id===owner))recipient.value=owner;send.disabled=!demo&&!viewer;if(send.disabled)error('Не удалось определить пользователя форума.');}catch(e){error(e.message);}})();
form.addEventListener('submit',async e=>{e.preventDefault();if(pending||ritual.busy||send.disabled)return;if(!message.value.trim()){message.setCustomValidity('Напиши хотя бы несколько слов.');message.reportValidity();return;}const s=shapes[selected];pending=true;send.disabled=true;error('');try{await rpc('rave_send_note',{p_sender_id:viewer||162,p_recipient_id:Number(recipient.value),p_message:message.value.trim(),p_signature:$('signature').value.trim()||null,p_shape:s.key});send.disabled=false;ritual.start('assets/origami/'+s.menu,s.spell);}catch(e){error(e.message);}finally{pending=false;send.disabled=false;}});
