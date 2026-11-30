'use strict';
const params = new URLSearchParams(location.search);
const recipient = params.get('user');
const notes = [
 ['n5.png','Заяц',22,77,19,'Пусть сегодня найдется время для маленьких радостей.'],
 ['n6-v4.png','Птица',34,31,22,'Хорошего дня и вдохновения!'],
 ['n3.png','Лиса',62,72,25,'Пусть все задумки воплотятся в жизнь.'],
 ['n2.png','Журавлик',68,20,19,'Лови немного волшебства!'],
 ['n1-v4.png','Бабочка',88,49,10,'Впереди еще много интересного.']
];
const motions = ['float-hop','float-glide','float-drift','float-crane','float-butterfly'];
const scene = document.querySelector('#scene');
const letter = document.querySelector('#letter');
if (params.get('demo') === '1' && /^\d+$/.test(recipient || '')) {
 notes.forEach(([file,shape,x,y,w,message],i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'note';
  button.setAttribute('aria-label','Открыть записку: '+shape);
  Object.entries({x:x+'%',y:y+'%',w:w+'%',h:([37,32,42,37,23][i])+'%',duration:(5+i*.8)+'s',delay:(-i*.9)+'s',motion:motions[i]}).forEach(([k,v])=>button.style.setProperty('--'+k,v));
  const img = document.createElement('img');
  img.src = 'assets/origami/'+file;
  img.alt = '';
  img.draggable = false;
  button.append(img);
  button.addEventListener('click',()=>{
   document.querySelector('#message').textContent = message;
   const signature = document.querySelector('#signature');
   const sign = (notes[i][6] || '').trim();
   signature.textContent = sign;
   signature.hidden = !sign;
   letter.showModal();
  });
  scene.append(button);
 });
}
document.querySelector('#close').addEventListener('click',()=>letter.close());
letter.addEventListener('click',e=>{
 if(e.target===letter){const r=letter.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)letter.close();}
});


// Local demonstration only: no network requests or stored messages.
const compose = document.querySelector('#compose');
const openCompose = document.querySelector('#compose-open');
const form = document.querySelector('#compose-form');
const enabled = params.get('demo') === '1' && /^\d+$/.test(recipient || '');
const demoNames = {'162':'Блейк Эллингтон'};
document.querySelector('#recipient-label').textContent = demoNames[recipient] || 'Обитатель Башни №'+recipient;
openCompose.hidden = !enabled;
const menus=['menu-rabbit.png','menu-bird.png','menu-fox.png','menu-crane.png','menu-butterfly.png'];
const incantations=['LEPUS VOLANS','AVIS NUNTIA','VULPES ALATA','GRUS VOLANS','PAPILIO NUNTIUS'];
let selected=3;
function choose(i){
 selected=(i+notes.length)%notes.length;
 const img=document.querySelector('#shape-image');img.src='assets/origami/'+menus[selected];img.alt=notes[selected][1];
 document.querySelector('#shape-spell-top').textContent=incantations[selected];
 document.querySelector('#shape-spell-bottom').textContent=incantations[selected];
}
document.querySelector('#shape-prev').addEventListener('click',()=>choose(selected-1));
document.querySelector('#shape-next').addEventListener('click',()=>choose(selected+1));
function count(){const msg=document.querySelector('#note-text');document.querySelector('#note-count').textContent=msg.value.length+' / 500';msg.setCustomValidity('');}
choose(3);count();
const msg=document.querySelector('#note-text');
const ritual=createPaperRitual(document.querySelector('#ritual-stage'),form,form.querySelector('.paper'),()=>{
 form.reset();choose(3);count();msg.focus();
});
openCompose.addEventListener('click',()=>{ritual.reset();compose.showModal();});
document.querySelector('#compose-close').addEventListener('click',()=>{ritual.reset();compose.close();});
compose.addEventListener('close',ritual.reset);
form.addEventListener('submit',e=>{
 e.preventDefault();if(!enabled||ritual.busy)return;
 if(!msg.value.trim()){msg.setCustomValidity('Напиши хотя бы несколько слов.');msg.reportValidity();return;}
 ritual.start('assets/origami/'+menus[selected],incantations[selected]);
});
msg.addEventListener('input',count);
for(const menu of menus){const image=new Image();image.src='assets/origami/'+menu;}
