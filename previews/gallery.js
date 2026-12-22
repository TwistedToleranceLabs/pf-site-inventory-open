const cards=[...document.querySelectorAll('article')], filters=[...document.querySelectorAll('.filters button')], search=document.querySelector('input'), modal=document.querySelector('dialog'), [closeBtn,prev,next]=modal.querySelectorAll('button');
let group=0, visible=cards, index=0;
function filter(){
 const term=search.value.trim().toLowerCase();
 visible=cards.filter(card=>{
  card.hidden=!!((group && card.dataset.group!==filters[group].textContent)||!(card.dataset.group+' '+card.textContent).toLowerCase().includes(term));
  return !card.hidden;
 });
 document.querySelector('output').textContent=!visible.length?'No results. Try a different search or select All work.':term||group?visible.length+' of '+cards.length+' projects':'';
}
filters.forEach((button,i)=>button.onclick=()=>{
 group=i;
 filters.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 if(!i)search.value='';
 filter();
});
search.oninput=filter;
function show(n){
 index=(n+visible.length)%visible.length;
 const card=visible[index],img=modal.querySelector('img');
 img.src=card.querySelector('img').src;
 img.alt=card.querySelector('img').alt;
 modal.querySelector('a').href=card.querySelector('a').href;
 document.querySelector('#title').textContent=card.querySelector('a').firstChild.textContent;
 document.querySelector('#counter').textContent=(index+1)+' / '+visible.length;
 next.disabled=prev.disabled=visible.length===1;
 if(!modal.open)modal.showModal();
}
cards.forEach(c=>c.querySelector('button').onclick=()=>show(visible.indexOf(c)));
prev.onclick=()=>show(index-1);
next.onclick=()=>show(index+1);
closeBtn.onclick=()=>modal.close();
modal.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
let start;
modal.ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null;
modal.ontouchend=e=>{if(!start||e.touches.length)return;const dx=e.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))show(index-Math.sign(dx))};
