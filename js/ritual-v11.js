'use strict';
window.createPaperRitual = function(stage, form, paperElement, onAgain, delivered = false) {
 const clipId = `crease-live-${Math.random().toString(36).slice(2)}`;
 const $ = id => stage.querySelector('#'+id);
 paperElement.insertAdjacentHTML('afterbegin', `<svg class="crease-map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="${clipId}" clipPathUnits="userSpaceOnUse"><polygon class="crease-clip-face" data-face="0" points="49,1 31.666667,0.33333333 0.31958763,31.680412 0.5,49 0.28282828,70.282828 29.538462,99.538462 48,98 69.185185,98.814815 99.2,68.8 100,44 99.811765,27.811765 72.076923,0.076923077"/><polygon class="crease-clip-face" data-face="1" points="0,1 0.31958763,31.680412 31.666667,0.33333333 23,0"/><polygon class="crease-clip-face" data-face="2" points="72.076923,0.076923077 99.811765,27.811765 99.5,1 74,0"/><polygon class="crease-clip-face" data-face="3" points="99,75 99.2,68.8 69.185185,98.814815 74,99 100,98"/><polygon class="crease-clip-face" data-face="4" points="29.538462,99.538462 0.28282828,70.282828 0,98 24,100"/></clipPath></defs><g clip-path="url(#${clipId})"><path pathLength="1" d="M0 0L37 42L100 14 M0 81L37 42L68 100 M18 0L37 42L78 62L100 100 M0 29L37 42L64 0"/><path pathLength="1" d="M37 42L55 67L100 49 M0 58L26 56L55 67L79 100 M78 62L91 0 M18 0L26 56L0 100"/><path pathLength="1" d="M0 12L15 17L37 42 M55 67L42 100 M78 62L100 74 M64 0L72 25L91 0 M26 56L12 100 M55 67L78 62"/></g></svg>
<svg class="fold-facets" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
<defs><clipPath id="fold-outline"><polygon points="0,1 23,0 49,1 74,0 99.5,1 100,44 99,75 100,98 74,99 48,98 24,100 0,98 .5,49"/></clipPath><linearGradient id="fold-face" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eddfc5"/><stop offset="1" stop-color="#dfc8a4"/></linearGradient></defs>
<g class="fold-pack">
<polygon class="fold-core" points="0,32 32,0 72,0 100,28 100,68 68,100 30,100 0,70" fill="url(#fold-face)" clip-path="url(#fold-outline)"/>
<g class="fold-flap" data-ax="32" data-ay="0" data-bx="0" data-by="32"><polygon points="0,0 32,0 0,32" fill="url(#fold-face)" clip-path="url(#fold-outline)"/><polygon class="fold-shade" points="0,0 32,0 0,32" fill="#a17b4e" opacity="0" clip-path="url(#fold-outline)"/></g>
<g class="fold-flap" data-ax="72" data-ay="0" data-bx="100" data-by="28"><polygon points="72,0 100,0 100,28" fill="url(#fold-face)" clip-path="url(#fold-outline)"/><polygon class="fold-shade" points="72,0 100,0 100,28" fill="#a17b4e" opacity="0" clip-path="url(#fold-outline)"/></g>
<g class="fold-flap" data-ax="100" data-ay="68" data-bx="68" data-by="100"><polygon points="100,68 100,100 68,100" fill="url(#fold-face)" clip-path="url(#fold-outline)"/><polygon class="fold-shade" points="100,68 100,100 68,100" fill="#a17b4e" opacity="0" clip-path="url(#fold-outline)"/></g>
<g class="fold-flap" data-ax="0" data-ay="70" data-bx="30" data-by="100"><polygon points="0,70 30,100 0,100" fill="url(#fold-face)" clip-path="url(#fold-outline)"/><polygon class="fold-shade" points="0,70 30,100 0,100" fill="#a17b4e" opacity="0" clip-path="url(#fold-outline)"/></g>
</g></svg>`);
 stage.insertAdjacentHTML('beforeend', `<div id="spell" hidden>
<div class="ritual-origin" aria-hidden="true">
<div class="ritual-flash"></div>
<svg class="ritual-halo" viewBox="0 0 160 160"><defs><path id="ritual-circle" d="M80 80 m-69 0 a69 69 0 1 1 138 0 a69 69 0 1 1 -138 0"/></defs><circle cx="80" cy="80" r="58"/><text text-anchor="middle"><textPath id="ritual-word-top" href="#ritual-circle" startOffset="25%" textLength="174" lengthAdjust="spacing"></textPath><textPath id="ritual-word-bottom" href="#ritual-circle" startOffset="75%" textLength="174" lengthAdjust="spacing"></textPath></text><text x="11" y="80" text-anchor="middle">✦</text><text x="149" y="80" text-anchor="middle">✦</text></svg>
<div class="ritual-creature"><img id="flying" alt=""></div>
<div id="ritual-sparks"></div>
</div>
<div class="ritual-result" id="ritual-result" hidden><p>Пробный полет завершен</p><small>Записка не отправлена и не сохранена.</small><button class="cast" id="again" type="button">Написать еще</button></div>
</div>
<span id="status" role="status" aria-live="polite" class="ritual-sr"></span>`);
 const spell=$('spell'), result=$('ritual-result');
 if(delivered){result.querySelector('p').textContent='Записка отправлена';result.querySelector('small').hidden=true;}
 let busy=false, timer, disabled=[];
let foldFrame=0;
 const creaseFaces=[...paperElement.querySelectorAll(".crease-clip-face")];
function resetFacets(){cancelAnimationFrame(foldFrame);creaseFaces.forEach(p=>p.removeAttribute("transform"));stage.querySelectorAll('.fold-flap').forEach(g=>{g.removeAttribute('transform');g.querySelector('.fold-shade').setAttribute('opacity','0');});}
function animateFacets(width,height){
 resetFacets();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const start=performance.now(), sx=width/100, sy=height/100;
 const flaps=[...stage.querySelectorAll('.fold-flap')];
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
   const matrix=`matrix(${a} ${b} ${c} ${d} ${e} ${f})`;
   g.setAttribute('transform',matrix);
   creaseFaces[i+1].setAttribute('transform',matrix);
   g.querySelector('.fold-shade').setAttribute('opacity',String(.18*t+.15*Math.sin(Math.PI*t)));
  });
  if(elapsed<1120)foldFrame=requestAnimationFrame(frame);
 }
 foldFrame=requestAnimationFrame(frame);
}


 function finish(){
  stage.classList.add('is-finished'); result.hidden=false;
  $('status').textContent=delivered?'Записка отправлена.':'Пробный полет завершен. Записка не отправлена и не сохранена.';
  $('again').focus();
 }
 function start(imageURL, incantation){
  if(busy)return false;
  busy=true;
 const box=stage.getBoundingClientRect(), paper=paperElement.getBoundingClientRect();
 const x=paper.left-box.left+paper.width/2, y=paper.top-box.top+paper.height/2;
 const size=Math.max(50,Math.min(108,paper.height*.72,paper.width*.65));
 const halo=Math.max(65,Math.min(145,paper.height*.95,paper.width*.9));
 for(const [key,value] of Object.entries({'origin-x':x,'origin-y':y,'creature-size':size,'halo-size':halo,'flight-x':Math.max(40,box.width-x+size*.2),'flight-y':-Math.max(25,y*.85)}))stage.style.setProperty('--'+key,value+'px');
 const words=incantation.replace(/!$/, "").toUpperCase();
 $('ritual-word-top').textContent=words;$('ritual-word-bottom').textContent=words;
 $('flying').src=imageURL;
 const sparks=$('ritual-sparks');sparks.replaceChildren();
 for(let i=0;i<10;i++){
  const s=document.createElement('span'), a=i*Math.PI*2/10, r=halo*(.32+(i%3)*.07);
  s.className='ritual-spark';s.textContent=i%3===0?'✦':'·';s.style.setProperty('--sx',Math.cos(a)*r+'px');s.style.setProperty('--sy',Math.sin(a)*r+'px');sparks.append(s);
 }

  disabled=Array.from(form.querySelectorAll('button,input,textarea,select')).map(el=>[el,el.disabled]);
  disabled.forEach(([el])=>el.disabled=true);
  result.hidden=true;spell.hidden=false;stage.classList.add('is-casting');animateFacets(paper.width,paper.height);
  $('status').textContent='Записка складывается...';
  timer=setTimeout(finish,matchMedia('(prefers-reduced-motion: reduce)').matches?80:2500);
  return true;
 }
 function reset(){
  clearTimeout(timer);resetFacets();spell.hidden=true;result.hidden=true;stage.classList.remove('is-casting','is-finished');
  disabled.forEach(([el,wasDisabled])=>el.disabled=wasDisabled);disabled=[];busy=false;$('status').textContent='';
 }
 $('again').addEventListener('click',()=>{reset();onAgain();});
 return {start,reset,get busy(){return busy;}};
};
