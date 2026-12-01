'use strict';
window.Rave = (() => {
 const params = new URLSearchParams(location.search);
 const id = x => /^\d{1,15}$/.test(x || '') && Number(x)>0 ? Number(x) : null;
 const owner=id(params.get('user')), viewer=id(params.get('viewer'));
 const demo=params.get('demo')==='1' || params.get('live')!=='1';
 const shapes=[['rabbit','Заяц','n5.png','LEPUS VOLANS','float-hop'],['bird','Птица','n6-v4.png','AVIS NUNTIA','float-glide'],['fox','Лиса','n3.png','VULPES ALATA','float-drift'],['crane','Журавлик','n2.png','GRUS VOLANS','float-crane'],['butterfly','Бабочка','n1-v4.png','PAPILIO NUNTIUS','float-butterfly']].map(([key,name,file,spell,motion])=>({key,name,file,spell,motion,menu:'menu-'+key+'.png'}));
 const users=[{forum_id:162,display_name:'Блейк Эллингтон'},{forum_id:134,display_name:'Grace Diamond-de-Kur'}];
 const messages=['Пусть сегодня найдется время для маленьких радостей.','Хорошего дня и вдохновения!','Пусть все задумки воплотятся в жизнь.','Лови немного волшебства!','Впереди еще много интересного.','Еще одна записка ждет своей очереди.'];
 let notes=messages.map((message,i)=>({id:i+1,recipient_id:owner||162,message,signature:i===0?'Тест':null,shape:params.get('test')==='rabbits'?'rabbit':shapes[i%5].key,created_at:new Date(Date.now()-i*60000).toISOString(),is_unread:true}));
 const url='https://evyxxjncdpvmxulxazxw.supabase.co';
 const key='sb_publishable_ly45_7t0aeb9I-0Br1dD4A_w3cH2I1_';
 async function rpc(name,args={}) {
  if(demo){
   const list=notes.filter(n=>n.recipient_id===args.p_recipient_id).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||b.id-a.id);
   switch(name){
    case 'rave_get_users':return users;
    case 'rave_get_notes':return list.sort((a,b)=>Number(b.is_unread)-Number(a.is_unread)).slice(0,5).map(n=>({...n}));
    case 'rave_get_archive':return list.slice(args.p_offset||0,(args.p_offset||0)+30).map(n=>({...n}));
    case 'rave_mark_read':{const n=notes.find(n=>n.id===args.p_note_id&&n.recipient_id===args.p_viewer_id);if(!n||!n.is_unread)return false;n.is_unread=false;return true;}
    case 'rave_send_note':{const n={id:Math.max(0,...notes.map(n=>n.id))+1,recipient_id:args.p_recipient_id,message:args.p_message,signature:args.p_signature,shape:args.p_shape,created_at:new Date().toISOString(),is_unread:true};notes.push(n);return n.id;}
    default:throw Error('Неизвестная операция');
   }
  }
  const fallback='Беклы мешают запискам найти своих адресатов. Попробуйте немного позже.';
  const messages={
   'Отправка недоступна':'Кажется, вы попали под сглаз Стража Башни. Вы никаких правил не нарушали?',
   'Слишком много записок. Попробуйте позже':'Кажется, у вас сломалось перо! Найдите новое и возвращайтесь позднее.',
   'Получатель временно не принимает записки':'Этот обитатель Башни пока не принимает записки.',
   'Почта временно закрыта':'Кажется, закончилась бумага. Ожидайте пополнения запасов. Записки временно не доставляются.',
   'Получатель не найден':'Этот обитатель Башни пока не принимает записки.'
  };
  let res;
  try {res=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(args)});}catch{throw Error(fallback);}
  if(!res.ok){const body=await res.json().catch(()=>null);const msg=body?.message;throw Error(name==='rave_send_note'&&Object.prototype.hasOwnProperty.call(messages,msg)?messages[msg]:fallback);}
  return res.json().catch(()=>{throw Error(fallback);});
 }
 return {owner,viewer,demo,shapes,rpc,isOwner:viewer!==null&&viewer===owner};
})();
