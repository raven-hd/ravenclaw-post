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
   document.querySelector('#signature').textContent = 'Без подписи · Тест';
   letter.showModal();
  });
  scene.append(button);
 });
}
document.querySelector('#close').addEventListener('click',()=>letter.close());
letter.addEventListener('click',e=>{
 if(e.target===letter){const r=letter.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)letter.close();}
});
