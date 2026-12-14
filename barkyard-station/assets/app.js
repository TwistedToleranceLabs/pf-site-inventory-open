(function(){
var d=document,root=d.documentElement;
/* menu */
var hdr=d.querySelector('.hdr'),mb=d.querySelector('.menu-btn'),bd=d.querySelector('[data-nav-close]');
function setMenu(o){if(!hdr||!mb)return;hdr.classList.toggle('nav-open',o);d.body.classList.toggle('nav-lock',o);mb.setAttribute('aria-expanded',o?'true':'false');mb.setAttribute('aria-label',o?'Close menu':'Menu');if(bd)bd.hidden=!o;}
if(mb){mb.addEventListener('click',function(){setMenu(!hdr.classList.contains('nav-open'));});
 d.querySelectorAll('#nav a').forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
 if(bd)bd.addEventListener('click',function(){setMenu(false);});
 d.addEventListener('keydown',function(e){if(e.key==='Escape'&&hdr.classList.contains('nav-open')){setMenu(false);mb.focus();}});}
/* reveal */
var rv=d.querySelectorAll('.reveal');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(el){io.observe(el);});}
else rv.forEach(function(el){el.classList.add('in');});
/* Eastern time now */
function etNow(){try{var p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date()),o={};p.forEach(function(x){o[x.type]=x.value;});var h=parseInt(o.hour,10)%24;return{wd:o.weekday,t:h+parseInt(o.minute,10)/60};}catch(e){var n=new Date();return{wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][n.getDay()],t:n.getHours()+n.getMinutes()/60};}}
var now=etNow(),dayKey=now.wd==='Sat'?'sat':(now.wd==='Sun'?'sun':'wk');
/* timetable */
var tt=d.querySelector('[data-tt]');
if(tt){var tabs=tt.querySelectorAll('[role=tab]'),board=tt.querySelector('.board'),line=tt.querySelector('.line');
 function show(k,anim){tabs.forEach(function(b){var on=b.dataset.k===k;b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;});
  tt.querySelectorAll('ol[data-k]').forEach(function(ol){ol.hidden=ol.dataset.k!==k;});
  tt.querySelectorAll('.line[data-k]').forEach(function(l){l.hidden=l.dataset.k!==k;});
  var ol=tt.querySelector('ol[data-k="'+k+'"]'),items=ol.querySelectorAll('li');items.forEach(function(li){li.classList.remove('now');});
  if(k===dayKey){var nx=null;items.forEach(function(li){if(!nx&&parseFloat(li.dataset.t)>=now.t)nx=li;});if(nx)nx.classList.add('now');}
  var ln=tt.querySelector('.line[data-k="'+k+'"]');if(ln){var a=parseFloat(ln.dataset.a),z=parseFloat(ln.dataset.z),pc=0;if(k===dayKey){pc=Math.max(0,Math.min(1,(now.t-a)/(z-a)))*100;}
   requestAnimationFrame(function(){ln.style.setProperty('--p',pc.toFixed(1)+'%');});}
  if(anim){board.classList.remove('flip');void board.offsetWidth;board.classList.add('flip');}}
 tabs.forEach(function(b,i){b.addEventListener('click',function(){show(b.dataset.k,true);});
  b.addEventListener('keydown',function(e){var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:null;if(j===null)return;j=(j+tabs.length)%tabs.length;tabs[j].focus();show(tabs[j].dataset.k,true);});});
 show(dayKey,false);
 if('IntersectionObserver' in window){var o2=new IntersectionObserver(function(es){if(es[0].isIntersecting){board.classList.add('flip');o2.disconnect();}},{threshold:.25});o2.observe(board);}
}
/* hero next-up chip */
d.querySelectorAll('[data-next]').forEach(function(chip){(function(){
 var S=JSON.parse(chip.dataset.next),order=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],idx=order.indexOf(now.wd);
 function key(w){return w==='Sat'?'sat':w==='Sun'?'sun':'wk';}
 function show(a,b,c){var q=chip.querySelector.bind(chip);q('small').textContent=a;q('strong').textContent=b;q('span').textContent=c;}
 var t=now.t,k=key(now.wd);
 if(k==='wk'){
   if(t>=6.5&&t<10) return show('Open now','Until 10:00 AM','Morning boarding drop-off and pick-up');
   if(t>=10&&t<16) return show('Open','Boarding pick-up 4–6 PM','A late pick-up fee may apply after 10 AM');
   if(t>=16&&t<17) return show('Open now','Until 6:00 PM','Boarding drop-off until 5, pick-up until 6');
   if(t>=17&&t<18) return show('Open now','Until 6:00 PM','Boarding pick-up until 6:00 PM');
 }
 if(k==='sat'){
   if(t>=8&&t<10) return show('Open now','Until 10:00 AM','Saturday morning window');
   if(t>=15.5&&t<17) return show('Open now','Until 5:00 PM','Saturday afternoon window');
 }
 if(k==='sun') return show('Sunday hours','10:00 AM or 5:00 PM','Boarding drop-off and pick-up');
 var found=null,label='Next up today';
 (S[k]||[]).some(function(r){if(r[0]>=t){found=r;return true;}});
 if(!found){var w=order[(idx+1)%7];found=(S[key(w)]||[])[0];label=(idx+1)%7===0?'Next up Sunday':(w==='Sat'?'Next up Saturday':'Next up tomorrow');}
 if(found) show(label,found[1],found[2]);
})();});
/* planner */
d.querySelectorAll('[data-planner]').forEach(function(pl){
 var st={},panes=pl.querySelectorAll('.pane'),steps=pl.querySelectorAll('.steps li'),cur=0;
 function go(i){cur=i;panes.forEach(function(p,j){p.classList.toggle('on',j===i);});steps.forEach(function(s,j){s.classList.toggle('on',j===i);s.classList.toggle('done',j<i);});
  if(i===2)fill3();if(i===3){fill4();var cta=pl.querySelector('.callout-cta');if(cta&&pl.dataset.ready)requestAnimationFrame(function(){cta.scrollIntoView({block:'end',behavior:'smooth'});});}
  var h=panes[i].querySelector('h3');if(h&&pl.dataset.ready&&i!==3){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}}
 pl.addEventListener('click',function(e){var c=e.target.closest('.choice');if(c&&pl.contains(c)){var g=c.dataset.g;pl.querySelectorAll('.choice[data-g="'+g+'"]').forEach(function(x){x.setAttribute('aria-pressed','false');});c.setAttribute('aria-pressed','true');st[g]=c.dataset.v;st[g+'L']=c.dataset.l||c.textContent.trim();
   var pane=c.closest('.pane'),need=(pane.dataset.need||'').split(' ').filter(Boolean),ok=need.every(function(n){return st[n];});
   if(ok&&pane.dataset.auto)setTimeout(function(){go(cur+1);},260);var nb=pane.querySelector('[data-next-step]');if(nb)nb.disabled=!ok;return;}
  if(e.target.closest('[data-next-step]'))go(cur+1);if(e.target.closest('[data-back]'))go(Math.max(0,cur-1));if(e.target.closest('[data-restart]')){st={};pl.querySelectorAll('.choice').forEach(function(x){x.setAttribute('aria-pressed','false');});pl.querySelectorAll('[data-next-step]').forEach(function(b){b.disabled=true;});go(0);}});
 function fill3(){var isNew=st.who==='new',needTour=isNew&&(st.svc==='daycare'||st.svc==='boarding');
  function vis(sel,on){var el=pl.querySelector(sel);if(el)el.hidden=!on;}
  vis('[data-tour]',needTour);vis('[data-new-groom]',isNew&&st.svc==='grooming');vis('[data-new-enrich]',isNew&&st.svc==='enrichment');vis('[data-ret]',!isNew);
  pl.querySelectorAll('[data-ret] [data-svc]').forEach(function(x){x.hidden=x.dataset.svc!==st.svc;});
  var nb=panes[2].querySelector('[data-next-step]');nb.disabled=needTour?!(st.day&&st.time):false;}
 function fill4(){var isNew=st.who==='new',needTour=isNew&&(st.svc==='daycare'||st.svc==='boarding');
  var sum=needTour?('Tour + evaluation · '+st.svcL+' · '+st.dayL+' '+st.timeL):isNew&&st.svc==='grooming'?'Grooming appointment (new client)':isNew&&st.svc==='enrichment'?'Enrichment (new client)':(st.svc==='daycare'?'Daycare drop-in':st.svc==='boarding'?'Boarding reservation':st.svc==='grooming'?'Grooming appointment':'Enrichment add-on');
  pl.querySelector('[data-sum]').textContent=sum;
  var pack=needTour?'new-tour':isNew&&st.svc==='grooming'?'new-groom':isNew&&st.svc==='enrichment'?'new-enrich':'ret-'+(st.svc||'daycare');
  pl.querySelectorAll('[data-pack]').forEach(function(ul){ul.hidden=ul.dataset.pack!==pack;});}
 go(0);pl.dataset.ready='1';});
})();
