'use strict';
const $=id=>document.getElementById(id), form=$('post-form'), recipient=$('recipient'), message=$('message');
const {shapes,viewer,owner,demo,rpc}=Rave;
const guest=!viewer||viewer===1;
let selected=3, recipients=[], pending=false, recipientId=null, matches=[], active=-1;
const picker=recipient.closest('.recipient-picker'), options=$('recipient-options'), toggle=$('recipient-toggle');
const normalize=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
const latinKeys = "`qwertyuiop[]asdfghjkl;'zxcvbnm,./";
const russianKeys = 'ёйцукенгшщзхъфывапролджэячсмитьбю.';
function searchTerms(q){
 const convert=(from,to)=>normalize([...q].map(c=>{const i=from.indexOf(c);return i<0?c:to[i];}).join(''));
 return [...new Set([q,convert(latinKeys,russianKeys),convert(russianKeys,latinKeys)])];
}
function closePicker(){options.hidden=true;recipient.setAttribute('aria-expanded','false');recipient.removeAttribute('aria-activedescendant');active=-1;}
function pick(p){recipientId=p.forum_id;recipient.value=p.display_name;recipient.setCustomValidity('');closePicker();}
function resetRecipient(){recipientId=null;recipient.value='';recipient.setCustomValidity('');const p=recipients.find(p=>p.forum_id===owner);if(p)pick(p);closePicker();}
function highlight(i){active=i;const rows=[...options.querySelectorAll('[role=option]')];rows.forEach((row,j)=>row.setAttribute('aria-selected',String(j===i)));if(rows[i]){recipient.setAttribute('aria-activedescendant',rows[i].id);const r=rows[i], top=r.offsetTop;if(top<options.scrollTop)options.scrollTop=top;else if(top+r.offsetHeight>options.scrollTop+options.clientHeight)options.scrollTop=top+r.offsetHeight-options.clientHeight;}}
function showPicker(all=false){if(recipient.disabled||pending||ritual.busy)return;const q=all?'':normalize(recipient.value);matches=recipients.filter(p=>searchTerms(q).some(term=>normalize(p.display_name).includes(term)));options.replaceChildren();active=-1;recipient.removeAttribute('aria-activedescendant');for(const [i,p] of matches.entries()){const row=document.createElement('div');row.id='recipient-option-'+i;row.setAttribute('role','option');row.setAttribute('aria-selected','false');row.textContent=p.display_name;row.addEventListener('mousedown',e=>e.preventDefault());row.addEventListener('click',()=>{pick(p);recipient.focus();});options.append(row);}if(!matches.length){const empty=document.createElement('div');empty.className='recipient-empty';empty.textContent='Ничего не найдено';options.append(empty);}options.hidden=false;recipient.setAttribute('aria-expanded','true');options.scrollTop=0;fitPicker();}
function fitPicker(){if(options.hidden)return;const r=picker.getBoundingClientRect(), below=window.innerHeight-r.bottom-8, above=r.top-8;const up=below<100&&above>below;picker.classList.toggle('opens-up',up);options.style.maxHeight=Math.max(40,Math.min(220,up?above:below))+'px';}
recipient.addEventListener('input',()=>{recipientId=null;recipient.setCustomValidity('Выбери получателя из списка.');showPicker();});
recipient.addEventListener('click',()=>{if(options.hidden)showPicker(recipientId!==null);});
toggle.addEventListener('click',()=>{if(!options.hidden){closePicker();return;}recipient.focus();showPicker(true);});
recipient.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!options.hidden){e.preventDefault();closePicker();}return;}if(e.key==='Tab'){closePicker();return;}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(options.hidden)showPicker(recipientId!==null);if(matches.length)highlight(active<0?(e.key==='ArrowDown'?0:matches.length-1):(active+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length);}else if(e.key==='Enter'&&!options.hidden){e.preventDefault();if(active>=0)pick(matches[active]);else if(matches.length===1)pick(matches[0]);}});
document.addEventListener('pointerdown',e=>{if(!picker.contains(e.target))closePicker();});picker.addEventListener('focusout',e=>{if(!picker.contains(e.relatedTarget))closePicker();});window.addEventListener('resize',fitPicker);
const send=form.querySelector('button[type=submit]');
function error(text){$('send-error').textContent=text;$('send-error').hidden=!text;}
const dots=shapes.map((s,i)=>{const b=document.createElement('button');b.type='button';b.className='dot';b.setAttribute('aria-label',s.name);b.addEventListener('click',()=>choose(i));$('dots').append(b);return b;});
function choose(i){selected=(i+5)%5;const s=shapes[selected];$('animal').src='assets/origami/'+s.menu;$('animal').alt=s.name;$('incantation').textContent=$('incantation-bottom').textContent=s.spell;dots.forEach((b,j)=>b.setAttribute('aria-current',String(j===selected)));}
function count(){$('count').textContent=message.value.length+' / 500';message.setCustomValidity('');}
$('prev').onclick=()=>choose(selected-1);$('next').onclick=()=>choose(selected+1);message.addEventListener('input',count);choose(3);
const ritual=createPaperRitual($('ritual-stage'),form,form.querySelector('.paper'),()=>{form.reset();resetRecipient();choose(3);count();recipient.focus();},!demo);
send.disabled=true;
if(guest){
 $('guest-hint').hidden=false;
 document.documentElement.classList.add('rave-guest');
}else{
(async()=>{try{recipients=await rpc('rave_get_users');recipients.sort((a,b)=>a.display_name.localeCompare(b.display_name,'ru'));recipient.disabled=false;toggle.disabled=false;message.disabled=false;$('signature').disabled=false;resetRecipient();send.disabled=!demo&&!viewer;if(send.disabled)error('Не удалось определить пользователя форума.');}catch(e){error(e.message);}})();
}
form.addEventListener('submit',async e=>{e.preventDefault();if(guest||pending||ritual.busy||send.disabled)return;if(!recipients.some(p=>p.forum_id===recipientId&&p.display_name===recipient.value)){recipient.setCustomValidity('Выбери получателя из списка.');recipient.reportValidity();return;}closePicker();if(!message.value.trim()){message.setCustomValidity('Напиши хотя бы несколько слов.');message.reportValidity();return;}const s=shapes[selected];pending=true;send.disabled=true;error('');try{await rpc('rave_send_note',{p_sender_id:viewer||162,p_recipient_id:recipientId,p_message:message.value.trim(),p_signature:$('signature').value.trim()||null,p_shape:s.key});send.disabled=false;ritual.start('assets/origami/'+s.menu,s.spell);}catch(e){error(e.message);}finally{pending=false;send.disabled=false;}});
