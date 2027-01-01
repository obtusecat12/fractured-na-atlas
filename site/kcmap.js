// Kinkaid's four public destinations share one rim shuttle stop.
window.KCMap = (function(){
  const pane=document.getElementById('mappane');
  const pin=pane.appendChild(document.createElement('button'));
  pin.id='kcPin';pin.hidden=true;pin.title='Kinkaid Caverns · 金凯德洞窟';pin.innerHTML='<b>A</b>';
  const box=pane.appendChild(document.createElement('section'));
  box.id='kcPlace';box.hidden=true;
  const geo=()=>D.projFwd([-111.891,36.066]);
  let active=-1;
  function draw(){
    if(!D.projFwd)return;
    const [x,y]=S.t.apply(geo());
    pin.hidden=active<0&&S.t.k<1.9;
    pin.style.left=x+'px';pin.style.top=y+'px';
    if(active<0)return;
    const h=box.offsetHeight,w=box.offsetWidth;
    box.style.left=Math.max(2,Math.min(S.w-w-3,x-w/2))+'px';
    box.style.top=Math.max(2,Math.min(S.h-h-4,y-h-34))+'px';
  }
  function leave(){active=-1;box.hidden=true;draw()}
  function open(i){
    if(!KC09.docs[i]||!D.projFwd)return;
    Coulee.leave();closeInfo();
    if(window.GM09&&GM09.isDirectionsOpen())GM09.showFactions();
    const d=KC09.docs[i],t=LANG.t.bind(LANG);
    active=i;
    const pictures=[[8,9,10,11,18,19,16],[0,1,2,3,4,5,6,7],[24,12,13,14,15,17],[20,21,22,23]][i];
    document.getElementById('q').value=t(d.zh,d.t);
    box.hidden=false;
    box.innerHTML=`<button class="kcX" aria-label="Close">×</button><h3>${t(d.zh,d.t)}</h3><small>${t(d.t,d.zh)}</small><p>Kinkaid Junction, AZ &nbsp; · &nbsp; South Rim<br>${['8:00 am – 6:00 pm','9:00 am – 5:00 pm','8:00 am – 8:00 pm','9:00 am – 5:00 pm'][i]}</p><button class="kcOpen">${d.u}</button>
      <p><b>${t('照片','Photos')}</b> (${pictures.length}) &nbsp; <span></span></p>
      <div class="kcPhotos">${pictures.map(n=>`<button data-pic="${n}"><img alt="${KC09.photos[n][1]}" src="sites/kinkaid/photos/${n}.jpg"></button>`).join('')}</div>
      <div class="kcNearby">${KC09.docs.map((p,j)=>j===i?'':`<button data-place="${j}">${t(p.zh,p.t)}</button>`).join(' &nbsp; ')}</div>`;
    const [x,y]=geo(),k=Math.max(2.1,S.base0*7);
    const dx=S.w/(2*k),dy=S.h/(2*k);
    const offset=Math.min(S.h*.35,box.offsetHeight/2+20)/k;
    fitView(x-dx,y-dy-offset,x+dx,y+dy-offset,0);draw();
  }
  pin.onclick=()=>open(active<0?0:active);
  box.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.className==='kcX')leave();
    if(b.className==='kcOpen'){CW.show();CW.openSite(KC09.docs[active].site)}
    if(b.dataset.place)open(+b.dataset.place);
    if(b.dataset.pic){
      const row=box.querySelector('.kcPhotos'),back=row.classList.contains('large');
      row.classList.toggle('large',!back);
      for(const item of row.children)item.hidden=!back&&item!==b;
      box.querySelector('span').textContent=back?'':KC09.photos[+b.dataset.pic][1];
      row.scrollLeft=0;draw();
    }
  };
  document.getElementById('map').addEventListener('click',leave,true);
  document.getElementById('searchform').addEventListener('submit',leave,true);
  document.getElementById('factlink').addEventListener('click',leave);
  const q=new URLSearchParams(location.search);
  if(q.get('place')==='kinkaid')window.addEventListener('load',()=>setTimeout(()=>open(Number(q.get('poi')||0)),50));
  return {draw,open,leave,url:()=>active<0?'':location.href.split(/[?#]/)[0]+'?place=kinkaid&poi='+active};
})();
