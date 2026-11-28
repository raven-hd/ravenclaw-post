'use strict';
const params=new URLSearchParams(location.search);
const recipient=params.get('user');
const notes = [
  {
    file: "n5.png",
    shape: "Заяц",
    x: 20,
    y: 73,
    w: 21,
    ratio: 1.5,
    text: "Пусть сегодня найдется время для маленьких радостей.",
    signature: "Анонимная птичка"
  },
  {
    file: "n6.png",
    shape: "Птица",
    x: 41,
    y: 37,
    w: 16,
    ratio: 1.7,
    text: "Хорошего дня и вдохновения!",
    signature: "Без подписи"
  },
  {
    file: "n3.png",
    shape: "Лиса",
    x: 58,
    y: 58,
    w: 24,
    ratio: 1.25,
    text: "Пусть все задумки воплотятся в жизнь.",
    signature: "Бумажная лиса"
  },
  {
    file: "n2.png",
    shape: "Журавлик",
    x: 78,
    y: 20,
    w: 17,
    ratio: 1.43,
    text: "Лови немного волшебства!",
    signature: "Без подписи"
  },
  {
    file: "n1.png",
    shape: "Бабочка",
    x: 86,
    y: 44,
    w: 10,
    ratio: 1,
    text: "Улыбнись: впереди еще много интересного.",
    signature: "Анонимная птичка"
  }
];
const scene=document.querySelector('#scene'),letter=document.querySelector('#letter');
if(params.get('demo')==='1' && /^\d+$/.test(recipient||'')) notes.forEach(([file,shape,x,y,w,message],i)=>{
 const button=document.createElement('button');button.type='button';button.className='note';button.setAttribute('aria-label','Открыть записку: '+shape);
 Object.entries({x:x+'%',y:y+'%',w:w+'%',duration:(5+i*.8)+'s',delay:(-i*.9)+'s'}).forEach(([k,v])=>button.style.setProperty('--'+k,v));
 const img=document.createElement('img');img.src='assets/origami/'+file;img.alt='';img.draggable=false;button.append(img);
 button.addEventListener('click',()=>{document.querySelector('#message').textContent=message;document.querySelector('#signature').textContent='Без подписи · Тест';letter.showModal()});scene.append(button);
});
document.querySelector('#close').addEventListener('click',()=>letter.close());
letter.addEventListener('click',e=>{if(e.target===letter){const r=letter.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)letter.close()}});
