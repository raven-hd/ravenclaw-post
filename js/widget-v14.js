'use strict';
const $=id=>document.getElementById(id), {owner,viewer,demo,shapes,rpc,isOwner}=Rave;
const scene=$('scene'),letter=$('letter'),compose=$('compose'),archive=$('archive'),form=$('compose-form'),msg=$('note-text'),toggle=$('compose-open'),menu=$('mail-menu');
const slots=[[22,77,19,37],[34,31,22,32],[62,72,25,42],[68,20,19,37],[88,49,15,23]];
const placements=new Map();let selected=3, pending=false, offset=0, archiveBusy=false, fromArchive=false, archiveScroll=0, archiveFocus=null, refreshSeq=0;
function shapeFor(n){return shapes.find(s=>s.key===n.shape)||shapes[3];}
function sceneStatus(text){$('scene-status').textContent=text;$('scene-status').hidden=!text;}
function setMenu(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));}
toggle.onclick=()=>setMenu(menu.hidden);document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!toggle.contains(e.target))setMenu(false);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);toggle.focus();}});
function render(list){
 const ids=new Set(list.map(n=>n.id));for(const key of placements.keys())if(!ids.has(key))placements.delete(key);
 for(const n of list){if(!placements.has(n.id)){const free=slots.findIndex((_,i)=>![...placements.values()].includes(i));if(free>=0)placements.set(n.id,free);}}
 scene.querySelectorAll('.note').forEach(el=>el.remove());
 for(const n of list){const i=placements.get(n.id),[x,y,w,h]=slots[i],s=shapeFor(n),b=document.createElement('button');b.type='button';b.className='note'+(isOwner&&n.is_unread?' unread':'');b.setAttribute('aria-label','Открыть записку: '+s.name+(isOwner&&n.is_unread?' (новая)':''));Object.entries({x:x+'%',y:y+'%',w:w+'%',h:h+'%',duration:(5+i*.8)+'s',delay:(-i*.9)+'s',motion:s.motion}).forEach(([k,v])=>b.style.setProperty('--'+k,v));const img=document.createElement('img');img.src='assets/origami/'+s.file;img.alt='';img.draggable=false;b.append(img);b.onclick=()=>openLetter(n,false);scene.append(b);}
}
async function refresh(){const seq=++refreshSeq;try{const list=await rpc('rave_get_notes',{p_recipient_id:owner});if(seq===refreshSeq){render(list);sceneStatus('');}}catch(e){if(seq===refreshSeq)sceneStatus(e.message);}}
async function openLetter(n,inArchive){fromArchive=inArchive;if(inArchive){archiveScroll=archive.scrollTop;archiveFocus=document.activeElement;archive.close();}$('message').textContent=n.message;const sign=(n.signature||'').trim();$('signature').textContent=sign;$('signature').hidden=!sign;letter.showModal();if(isOwner&&n.is_unread){try{await rpc('rave_mark_read',{p_note_id:n.id,p_viewer_id:viewer});n.is_unread=false;for(const b of $('archive-list').querySelectorAll('.archive-note'))if(b.dataset.noteId===String(n.id))b.classList.remove('unread');await refresh();}catch(e){sceneStatus(e.message);}}}
$('close').onclick=()=>letter.close();letter.addEventListener('close',()=>{if(fromArchive){fromArchive=false;archive.showModal();if(archiveFocus?.isConnected)archiveFocus.focus({preventScroll:true});archive.scrollTop=archiveScroll;}});
for(const d of [letter,compose,archive])d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
async function loadArchive(reset){if(archiveBusy)return;archiveBusy=true;$('archive-more').disabled=true;if(reset){offset=0;$('archive-list').replaceChildren();}try{const list=await rpc('rave_get_archive',{p_recipient_id:owner,p_offset:offset});$('archive-status').textContent=!list.length&&!offset?'Пока нет записок.':'';for(const n of list){const b=document.createElement('button'),img=document.createElement('img'),date=document.createElement('span');b.type='button';b.dataset.noteId=String(n.id);b.className='archive-note'+(isOwner&&n.is_unread?' unread':'');img.src='assets/origami/'+shapeFor(n).menu;img.alt=shapeFor(n).name;date.textContent=new Date(n.created_at).toLocaleDateString('ru-RU');date.className='archive-date';const signature=document.createElement('span');signature.className='archive-signature';const full=(n.signature||'').trim();signature.textContent=full||'Анонимно';signature.classList.toggle('anonymous',!full);if(full)signature.title=full;signature.dataset.full=full;b.append(img,date,signature);b.onclick=()=>openLetter(n,true);$('archive-list').append(b);}fitSignatures();offset+=list.length;$('archive-more').hidden=list.length<30;}catch(e){$('archive-status').textContent=e.message;}finally{archiveBusy=false;$('archive-more').disabled=false;}}
function fitSignatures(){
 for(const el of $('archive-list').querySelectorAll('.archive-signature')){
  const full=el.dataset.full;if(!full)continue;
  el.textContent=full;
  if(el.clientWidth>0&&el.scrollWidth>el.clientWidth)el.textContent=full.split(/\s+/)[0];
 }
}
const archiveResize=new ResizeObserver(fitSignatures);archiveResize.observe($('archive-list'));
$('archive-more').onclick=()=>loadArchive(false);$('archive-close').onclick=()=>archive.close();$('menu-archive').onclick=()=>{setMenu(false);archive.showModal();loadArchive(true);};
function choose(i){selected=(i+5)%5;const s=shapes[selected];$('shape-image').src='assets/origami/'+s.menu;$('shape-image').alt=s.name;$('shape-spell-top').textContent=$('shape-spell-bottom').textContent=s.spell;}
function count(){$('note-count').textContent=msg.value.length+' / 500';msg.setCustomValidity('');}
function error(text){$('send-error').textContent=text;$('send-error').hidden=!text;}
$('shape-prev').onclick=()=>choose(selected-1);$('shape-next').onclick=()=>choose(selected+1);msg.addEventListener('input',count);choose(3);count();
const ritual=createPaperRitual($('ritual-stage'),form,form.querySelector('.paper'),()=>{form.reset();choose(3);count();msg.focus();},!demo);
$('menu-send').onclick=()=>{setMenu(false);ritual.reset();error('');compose.showModal();};$('compose-close').onclick=()=>{if(!pending)compose.close();};compose.addEventListener('cancel',e=>{if(pending)e.preventDefault();});compose.addEventListener('close',ritual.reset);
form.addEventListener('submit',async e=>{e.preventDefault();if(pending||ritual.busy||(!demo&&!viewer))return;if(!msg.value.trim()){msg.setCustomValidity('Напиши хотя бы несколько слов.');msg.reportValidity();return;}pending=true;$('cast').disabled=true;error('');const s=shapes[selected];try{await rpc('rave_send_note',{p_sender_id:viewer||162,p_recipient_id:owner,p_message:msg.value.trim(),p_signature:$('note-sign').value.trim()||null,p_shape:s.key});$('cast').disabled=false;if(compose.open)ritual.start('assets/origami/'+s.menu,s.spell);await refresh();}catch(e){error(e.message);}finally{pending=false;$('cast').disabled=false;}});
if(owner){toggle.hidden=false;$('menu-send').disabled=!demo&&!viewer;$('recipient-label').textContent='Обитатель Башни №'+owner;rpc('rave_get_users').then(users=>{const p=users.find(p=>p.forum_id===owner);if(p)$('recipient-label').textContent=p.display_name;}).catch(()=>{});refresh();}
