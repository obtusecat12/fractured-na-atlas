// A self-contained timeline. Artwork is positioned in 1448 x 1086 stage units.
window.mountCyclorama=function(root,place){
 const titles=['Across the Atlantic','Landfall','The Inlet','The Search','The Guide','Night Camp','The Spring','The Return','Florida Today'];
 const numbers='I II III IV V VI VII VIII IX'.split(' ');
 const art=name=>'../coast/art/'+name+'.webp';
 const sprite=(name,alt='')=>'<img draggable="false" src="'+art(name)+'" alt="'+alt+'">';
 root.innerHTML='<div id="screen"><div id="movie" tabindex="0" aria-label="Cyclorama. Left and right change scenes, space plays or pauses.">'+
  '<div class="film">'+titles.map((t,i)=>sprite('view'+(i+1),t)).join('')+'</div>'+
  '<div class="drape"></div><div class="drape right"></div>'+
  '<div class="trim"></div><div class="wing left"></div><div class="wing right"></div>'+
  '<div class="sign">'+sprite('marquee','Fountain of Youth Cyclorama • 1959–2009')+'</div>'+
  '<div class="deck"><div class="transport"><button id="prev" title="Previous scene">'+sprite('prev','Previous')+'</button><button id="scene" aria-live="polite"></button><button id="next" title="Next scene">'+sprite('next','Next')+'</button></div>'+
  '<button id="sound">'+sprite('speaker')+'<span>Sound Off</span></button></div>'+
  '<div class="hem left"></div><div class="hem right"></div>'+
  '<div class="tickets">'+['show','admit','exhibits','find'].map((n,i)=>'<a href="'+['#show','#admission','#case',place][i]+'" '+(i===3?'id="map"':'')+'>'+sprite(n,['The Show','Admission','Exhibits','Find Us'][i])+'</a>').join('')+'</div>'+
  '<div class="bill">Shows every half hour • 9:00 am – 4:30 pm<br>Adults $4 &nbsp; Children $2</div>'+
  '<div class="bottom"><button id="about">'+sprite('plugin','Get Adobe Flash Player')+'</button> &nbsp; | &nbsp; <a href="#home">Enter HTML site</a></div>'+
  '<div class="loading"><div>Loading ... <span>0%</span><div><i></i></div></div></div></div></div><div id="flashmenu" hidden></div>';
 const $=id=>root.querySelector('#'+id), movie=$('movie'),menu=$('flashmenu');
 const slides=[...movie.querySelectorAll('.film img')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let current=3,playing=false,loop=true,timer,ctx,master,ready=false,zoom=1,quality=2;
 const life=new AbortController(),opts={signal:life.signal};
 function cue(){
   if(!ctx)return;
   const t=ctx.currentTime;
   const fundamental=[220,261.63,196,246.94,220,164.81,293.66,196,261.63][current];
   [1,1.5,2,2.5].forEach((v,i)=>{
     const osc=ctx.createOscillator(),amp=ctx.createGain(),start=t+i*.18;
     osc.type='sine';osc.frequency.value=fundamental*v;
     amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(.12,start+.02);
     amp.gain.exponentialRampToValueAtTime(.0001,start+3);
     osc.connect(amp).connect(master);osc.start(start);osc.stop(start+3.1);
   });
 }
 function sound(){
   if(!ctx){
     ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);
     const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),a=b.getChannelData(0);
     for(let i=1;i<a.length;i++)a[i]=.945*a[i-1]+.018*(Math.random()-.5);
     const src=ctx.createBufferSource();src.buffer=b;src.loop=true;src.connect(master);src.start();
     ctx.resume();cue();
   }else{ctx.close();ctx=null}
   $('sound').querySelector('span').textContent=ctx?'Sound On':'Sound Off';
   $('sound').setAttribute('aria-pressed',!!ctx);
 }
 function go(n){
   clearTimeout(timer);
   if(n===9&&playing&&!loop){playing=false;n=8}
   current=(n+9)%9;
   slides.forEach((im,i)=>im.classList.toggle('lit',i===current));
   $('scene').textContent='Scene '+numbers[current]+' – '+titles[current];
   $('scene').title=playing?'Pause':'Play all nine scenes';
   $('scene').setAttribute('aria-pressed',playing);
   if(playing)timer=setTimeout(()=>go(current+1),6500);
   cue();
 }
 function toggle(){playing=!playing;go(current)}
 function panel(settings){
   const box=document.createElement('dialog');box.className='flashbox';
   box.innerHTML='<b>Adobe Flash Player 10 '+(settings?'Settings':'')+'</b><hr>'+
     (settings?'<p>Playback quality</p><select><option>Low</option><option>Medium</option><option>High</option></select><p><label><input type="checkbox"> Loop presentation</label></p>':'<p>Fountain of Youth Cyclorama<br>50th anniversary presentation</p><p>Simulated player • No plug-in required.</p><p>Click the scene title to play or pause. Use the arrows to turn the pages.</p>')+'<button>Close</button>';
   root.append(box);
   if(settings){
     const sel=box.querySelector('select'),check=box.querySelector('input');
     sel.selectedIndex=quality;sel.onchange=()=>qualitySet(sel.selectedIndex);
     check.checked=loop;check.onchange=()=>loop=check.checked;
   }
   box.querySelector('button').onclick=()=>box.close();box.onclose=()=>box.remove();box.showModal();
 }
 function qualitySet(q){
   quality=q;
   movie.querySelector('.film').style.filter=['blur(1.5px)','blur(.65px)','none'][q];
 }
 function scale(n){
   zoom=Math.max(1,Math.min(4,n));movie.querySelectorAll('.film img').forEach(im=>im.style.transform='scale('+zoom+')');
 }
 function closeMenu(){menu.hidden=true}
 function popup(x,y,rows){
   menu.replaceChildren();menu.hidden=false;
   rows.forEach(row=>{
     if(!row){menu.append(document.createElement('hr'));return}
     const b=document.createElement('button');b.textContent=row[0];b.disabled=!row[1];
     b.onclick=()=>{closeMenu();row[1]()};menu.append(b);
   });
   menu.style.left=Math.max(0,Math.min(innerWidth-menu.offsetWidth,x))+'px';
   menu.style.top=Math.max(0,Math.min(innerHeight-menu.offsetHeight,y))+'px';
 }
 movie.oncontextmenu=e=>{
   e.preventDefault();e.stopPropagation();
   const x=e.clientX,y=e.clientY;
   popup(x,y,[['Zoom In',zoom<4&&(()=>scale(zoom*2))],['Zoom Out',zoom>1&&(()=>scale(zoom/2))],['Show All',zoom>1&&(()=>scale(1))],null,
    ['Quality                      ►',()=>popup(x,y,['Low','Medium','High'].map((s,i)=>[(i===quality?'✓  ':'    ')+s,()=>qualitySet(i)]))],
    null,[(playing?'✓  ':'    ')+'Play',toggle],[(loop?'✓  ':'    ')+'Loop',()=>loop=!loop],['Rewind',()=>{playing=false;go(0)}],
    ['Forward',()=>go(current+1)],['Back',()=>go(current-1)],null,['Settings...',()=>panel(true)],['Print...',()=>window.print()],null,['About Adobe Flash Player 10...',()=>panel(false)]]);
 };
 document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))closeMenu()},opts);
 window.addEventListener('blur',closeMenu,opts);
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape')closeMenu();
   if(root.querySelector('dialog')||!ready)return;
   if(e.key==='ArrowRight')go(current+1);
   else if(e.key==='ArrowLeft')go(current-1);
   else if(e.key===' '&&!e.target.closest('button,a'))toggle();
   else return;
   e.preventDefault();
 },opts);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){ctx?.suspend();clearTimeout(timer)}else{ctx?.resume();if(playing)go(current)}},opts);
 $('prev').onclick=()=>go(current-1);$('next').onclick=()=>go(current+1);
 $('sound').onclick=sound;$('scene').onclick=toggle;$('about').onclick=()=>panel(false);
 movie.querySelector('.film').onclick=toggle;
 go(current);
 const loader=movie.querySelector('.loading');
 let count=0;
 const loaded=slides.map(im=>im.decode().catch(()=>{im.alt+=' (unavailable)'}).then(()=>{
   let p=Math.round(++count/9*100);loader.querySelector('span').textContent=p+'%';loader.querySelector('i').style.width=p+'%';
 }));
 Promise.all([...loaded,new Promise(done=>setTimeout(done,reduce?0:650))]).then(()=>{
   if(life.signal.aborted)return;
   ready=true;loader.remove();movie.classList.add('started');
 });
 return ()=>{life.abort();clearTimeout(timer);ctx?.close()};
};
