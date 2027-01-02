// Local Google Maps view for Kinkaid, as maps.google.com could show it in October 2009.
// The tiles are surface only. Search results are the four local listings with red
// lettered markers and Place Page bubbles. Cave passages appear only in a public,
// user-created My Map, drawn by hand by a visitor, approximate and unofficial.
window.KCMap=(function(){
  'use strict';
  const $=id=>document.getElementById(id),T=(z,e)=>LANG.mode()==='en'?e:z;
  const {aerial}=KCSurface;
  const root=$('body').appendChild(document.createElement('section'));
  root.hidden=true;root.id='kcLocal';root.dataset.nolang='';
  const pin=$('mappane').appendChild(document.createElement('button'));
  pin.id='kcPin';pin.hidden=true;pin.title='Kinkaid Caverns · 金凯德洞窟';pin.innerHTML=marker('A');
  const geo=()=>D.projFwd([-111.891,36.066]);
  let active=-1,layer='map',mode='search',tab='results',observer,view,zoomLocal,transform,frame,labels=false,language;
  // Local listings in result order: doc index, marker position on the 1536 x 1024 grid.
  const results=[[0,741,686],[1,759,669],[2,798,650],[3,775,679]];
  const letter=i=>'ABCD'[results.findIndex(r=>r[0]===i)];
  const spot=i=>results.find(r=>r[0]===i).slice(1);
  const address=['Desert View Dr, Grand Canyon, AZ 86023','Rim Station, Caverns Rd, Grand Canyon, AZ','Caverns Rd, Kinkaid Junction, AZ','Rim Station, Caverns Rd, Grand Canyon, AZ'];
  const phone=['(928) 638-7888','(928) 638-7912','(928) 638-2250',''];
  const hours=['8 am – 6 pm','9 am – 5 pm','8 am – 8 pm','9 am – 5 pm'];
  const photos=[[8,9,10,11,18,19,16,25,26,27,28],[0,1,2,3,4,5,6,7],[24,12,13,14,15,17],[20,21,22,23]];
  const src=id=>'sites/kinkaid/photos/'+id+'.jpg';
  const btn=(cmd,txt,cl='')=>'<button type="button" data-k="'+cmd+'" class="'+cl+'">'+txt+'</button>';
  const dead=txt=>'<a href="#" class="kcDead">'+txt+'</a>';
  const name=i=>T(KC09.docs[i].zh,KC09.docs[i].t);
  const get=s=>root.querySelector(s);

  // The user map. Written by its owner in English; the UI around it follows the page language.
  // Line styles are the My Maps defaults of the time: 5 px, 45% opacity (KML 73ffffff alpha).
  const MY={
    title:'Kinkaid Caverns - passages (approx)',user:'canyoncrawler78',views:'1,187',ratings:4,stars:3.5,
    created:['2008年3月14日','Mar 14, 2008'],updated:['2009年10月3日','Oct 3, 2009'],
    desc:'Drew this from memory after doing both tours in summer \'07, plus the little map on the back of the park brochure. NOT to scale, lines are approximate!! The cave is way down below the rim so dont go looking for it on the surface lol. Part past the gate is closed, thats just what the ranger told us. Corrections welcome.',
    items:[
      ['pin','Entrance','elevator from the rim station comes down here. we waited about 10 min in july, get there early',[[759,669]]],
      ['line','East Gallery tour','the 45 min one. goes thru the big room to the old doorways and back the same way',[[759,669],[764,683],[776,692],[789,699],[801,697],[812,690],[826,688]],'#0000ff'],
      ['pin','Big Room','"Great Hall" on the signs. huge. tour stops here for like 10 min for pics',[[801,697]]],
      ['line','Lake Stairs tour','longer one (1 hr 20). LOTS of stairs, bring water. not sure about the exact route after the 2nd landing',[[776,692],[771,707],[760,721],[744,731],[733,747],[723,764]],'#0000ff'],
      ['pin','Underground lake','end of the lake stairs tour. dont touch the water, ranger gets mad',[[723,764]]],
      ['line','old bathhouse pipe?','where i think the old pipe to the baths ran (closed 1936). total guess',[[801,697],[799,678],[795,662],[798,650]],'#ff0000'],
      ['pin','locked gate','gate below the lake, closed to everybody. guy on our tour said there are more levels down there, who knows',[[727,772]]],
      ['line','past the gate (closed)','just a guess from what the ranger said. dont know where it really goes',[[727,772],[733,785],[747,792],[762,789]],'#ff00ff'],
      ['pin','approx. location per 1909 Gazette','the 1909 Arizona Gazette story says "42 miles up the river from the El Tovar Crystal canyon". theres no canyon by that name so this is a guess. the real entrance is by the rim station, see above',[[889,226]]]
    ]
  };
  let item=-1;

  function pushpin(){
    // Default My Maps placemark: blue pushpin, tip at bottom left.
    return '<svg width="32" height="32" viewBox="0 0 32 32"><ellipse cx="13" cy="30.5" rx="5" ry="1.4" fill="rgba(0,0,0,.2)"/>'+
      '<path d="M9.5 31L15.6 17.2" stroke="#777" stroke-width="1.4"/><path d="M13.2 17.4l4.2-3.9 5.1 3.6-3.9 4.6z" fill="#2446b8"/>'+
      '<circle cx="19.6" cy="10.2" r="7" fill="#3e6ee0" stroke="#1d3590" stroke-width="1"/><circle cx="17.4" cy="7.8" r="2.3" fill="#c9d8ff" opacity=".85"/></svg>';
  }
  function swatch(color){
    return '<svg width="20" height="14" viewBox="0 0 20 14"><path d="M2 11L8 4l4 5 6-6" fill="none" stroke="'+color+'" stroke-opacity=".6" stroke-width="3" stroke-linejoin="round"/></svg>';
  }
  function stars(n){
    const full=Math.round(n*2)/2;
    return '<span class="kcStars" title="'+n+'">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=full?'on':i-.5===full?'half':'')+'">★</i>').join('')+'</span>';
  }
  function draw(){
    if(!D.projFwd)return;
    const [x,y]=S.t.apply(geo());
    pin.hidden=active>=0||S.t.k<1.9;
    pin.style.left=x+'px';pin.style.top=y+'px';
    if(active>=0&&language!==LANG.mode())mount();
  }
  function leave(){
    active=-1;
    if(observer)observer.disconnect();
    if(frame)cancelAnimationFrame(frame);
    frame=0;root.hidden=true;root.replaceChildren();view=null;draw();
  }
  function regional(){
    leave();$('q').value='';buildSidebar('');
    const [x,y]=geo(),k=Math.max(2.2,S.base0*12);
    sel.call(zoom.transform,d3.zoomIdentity.translate(S.w/2,S.h/2).scale(k).translate(-x,-y));
  }
  function open(i,map,type='map'){
    if(!Number.isInteger(i)||!KC09.docs[i])i=0;
    Coulee.leave();closeInfo();$('tip').hidden=true;$('linkbox').hidden=true;
    if(window.GM09&&GM09.isDirectionsOpen())GM09.showFactions();
    active=i;labels=false;layer=['sat','ter'].includes(type)?type:'map';
    mode=map?'mymap':'search';tab='results';item=-1;
    if(!$('q').value||KC09.find($('q').value)<0)$('q').value=name(i);
    mount();
  }
  function tabs(){
    return '<div class="kcTabs">'+[['results',T('搜索结果','Search Results')],['mymaps',T('我的地图','My Maps')]].map(([id,txt])=>
      id===tab?'<b>'+txt+'</b>':btn('tab:'+id,txt)).join('')+'</div>';
  }
  function list(){
    const heading=txt=>'<div class="cf-head"><b>'+txt+'</b></div>';
    let html=tabs();
    if(tab==='mymaps'){
      html+='<div class="kcText kcMine"><button type="button" class="kcCreate">'+T('创建新地图','Create new map')+'</button><p>'+
        T('在地图上添加地标、线条和形状，创建您自己的个性化地图，并与朋友分享。','Create personalized maps by adding placemarks, lines and shapes, and share them with friends.')+'</p><p>'+
        dead(T('登录','Sign in'))+T('即可查看您的地图。',' to see your maps.')+'</p><p>'+dead(T('浏览目录','Browse the directory'))+' &raquo;</p></div>';
    }else if(mode==='mymap'){
      const it=MY.items;
      html+='<div class="kcText">'+btn('back','« '+T('返回搜索结果','Back to search results'))+'</div><div class="kcMy"><h2>'+MY.title+'</h2>'+
        '<div class="kcMeta">'+stars(MY.stars)+' <span>'+T(MY.ratings+' 个评分',MY.ratings+' ratings')+'</span> · '+dead(T('评分','Rate'))+'<br>'+
        T('公开','Public')+' · '+T(MY.views+' 次查看',MY.views+' views')+'<br>'+
        T('创建于 ','Created on ')+T(...MY.created)+' · '+T('作者：','By ')+'<a href="#" class="kcDead kcUser">'+MY.user+'</a><br>'+
        T('更新于 ','Updated ')+T(...MY.updated)+'</div>'+
        '<div class="kcDesc">'+MY.desc+'</div>'+
        '<div class="kcLinks">'+dead(T('在 Google 地球中查看','View in Google Earth'))+' · '+dead('KML')+' · '+dead(T('嵌入','Embed'))+'</div>'+
        '<div class="kcFeat">'+it.map(([type,title,,,color],j)=>'<div class="'+(j===item?'active':'')+'">'+(type==='pin'?'<span class="kcIcon">'+pushpin()+'</span>':'<span class="kcIcon kcSw">'+swatch(color)+'</span>')+btn('item:'+j,title)+'</div>').join('')+'</div></div>';
    }else{
      html+=heading(T('搜索结果','Results')+' <small>1 - 4</small>');
      for(const [i] of results){
        const d=KC09.docs[i];
        html+='<div class="cf-row '+(active===i?'active':'')+'">'+marker(letter(i))+'<div><b>'+btn('pick:'+i,name(i))+'</b><br>'+address[i]+(phone[i]?'<br>'+phone[i]:'')+
          '<br><small>'+hours[i]+'</small><br>'+btn('site:'+i,d.host,'kcSite')+' - '+btn('pick:'+i,T('更多信息','More info')+' &raquo;')+'</div><img data-k="pick:'+i+'" src="'+src(photos[i][i===3?3:1])+'" alt=""></div>';
      }
      html+=heading(T('用户创建的地图','User-created maps'))+'<div class="kcText kcUcm"><b>'+btn('mymap',MY.title)+'</b><br><small>'+MY.desc.slice(0,96)+' ...</small><br><span class="kcGreen">'+T('作者：','By ')+MY.user+' · '+T(MY.views+' 次查看',MY.views+' views')+'</span></div>';
    }
    get('.cf-list').innerHTML=html+'<div class="cf-foot">'+btn('regional','« '+T('返回大地图','Regional map'))+'</div>';
    get('.kcToolbar').innerHTML=btn('regional','« '+T('大地图','Region'))+' | '+(mode==='mymap'?btn('back',T('搜索结果','Results')):btn('mymap',T('用户创建的地图','User-created map')))+' | '+btn('toggle',T('列表','List'));
    get('.cf-list').scrollTop=0;
  }
  function mount(){
    if(observer)observer.disconnect();
    language=LANG.mode();root.hidden=false;root.className='';
    const hit=(c,x,y)=>'<button class="cf-hit" data-k="'+c+'" style="left:'+x+'px;top:'+y+'px" aria-label="'+c+'"></button>';
    root.innerHTML='<div class="kcToolbar"></div><div class="cf-list"></div><div class="cf-map"><div class="cf-view" tabindex="0"><canvas></canvas><div class="kcPins"></div></div>'+
      '<div class="cf-ctl"><div class="cf-panc cf-mc">'+hit('N',20,2)+hit('S',20,39)+hit('W',2,20)+hit('E',39,20)+'<button class="cf-hitc" data-k="center" title="Center"></button></div>'+
      '<div class="cf-peg cf-mc"></div><button class="cf-zb cf-zin cf-mc" data-k="in" title="Zoom in"></button><div class="cf-slider"><div class="cf-track cf-mc"></div><div class="cf-knob cf-mc"></div></div><button class="cf-zb cf-zout cf-mc" data-k="out" title="Zoom out"></button></div>'+
      '<div class="cf-mtg">'+['map','sat','ter'].map((v,i)=>btn('layer:'+v,T(['地图','卫星','地形'][i],['Map','Satellite','Terrain'][i]),'cf-mt')).join('')+
      '<label class="cf-hybrid"><input type="checkbox">'+T('显示地名','Show labels')+'</label></div>'+
      '<div class="cf-iw" id="kcPlace" hidden></div><div class="cf-scale"><div></div><div></div></div><small class="cf-copy">©2009 Google − '+T('地图数据','Map data')+' ©2009 Google</small></div>';
    list();view=get('.cf-view');
    zoomLocal=d3.zoom().filter(e=>!e.button&&!e.target.closest('button')).on('zoom',e=>{transform=e.transform;schedule()});
    d3.select(view).call(zoomLocal);
    const slider=get('.cf-slider');
    function slide(e){
      const [lo,hi]=zoomLocal.scaleExtent();
      const f=Math.max(0,Math.min(1,1-(e.clientY-slider.getBoundingClientRect().top-6)/87));
      d3.select(view).call(zoomLocal.scaleTo,lo*Math.pow(hi/lo,f));
    }
    slider.onpointerdown=e=>{slider.setPointerCapture(e.pointerId);slide(e)};
    slider.onpointermove=e=>{if(slider.hasPointerCapture(e.pointerId))slide(e)};
    get('input').onchange=e=>{labels=e.target.checked;schedule()};
    setup();markers();base(layer);center();
    let size=view.clientWidth+'x'+view.clientHeight;
    observer=new ResizeObserver(()=>{if(!view)return;const next=view.clientWidth+'x'+view.clientHeight;if(size===next)return;size=next;setup();center()});observer.observe(view);
    if(mode==='search'&&layer!=='sat')place(active);
  }
  function setup(){
    const w=view.clientWidth,h=view.clientHeight;
    const lo=Math.max(w/1536,h/1024);
    zoomLocal.extent([[0,0],[w,h]]).translateExtent([[0,0],[1536,1024]]).scaleExtent([lo,Math.max(16,lo*3)]);
  }
  function focus([x,y],scale,withBox=false){
    const w=view.clientWidth,h=view.clientHeight,[lo,hi]=zoomLocal.scaleExtent(),k=Math.max(lo,Math.min(hi,scale));
    const cy=withBox?Math.min(h-42,Math.max(h*.63,get('#kcPlace').offsetHeight+92)):h*.5;
    const t=d3.zoomIdentity.translate(w/2,cy).scale(k).translate(-x,-y);
    d3.select(view).call(zoomLocal.transform,zoomLocal.constrain()(t,[[0,0],[w,h]],zoomLocal.translateExtent()));
  }
  function center(){
    const w=view.clientWidth,h=view.clientHeight;
    if(layer==='sat'&&mode==='search')focus([768,512],Math.max(w/1536,h/1024));
    else if(mode==='mymap'){
      // Fit the passages, leaving the Gazette guess off-screen until the user zooms out.
      const pts=MY.items.slice(0,-1).flatMap(r=>r[3]),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
      const [a,b,c,d]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
      focus([(a+b)/2,(c+d)/2],Math.min((w-80)/(b-a),(h-90)/(d-c)));
    }
    else focus([768,676],Math.max(1.15,Math.min(2.7,w/390)),!get('#kcPlace').hidden);
  }
  function base(v){
    layer=v;setup();
    const map=get('.cf-map');
    map.classList.toggle('sat',v==='sat');map.classList.toggle('ter',v==='ter');
    get('input').checked=labels;
    map.querySelectorAll('.cf-mt').forEach(b=>{const on=b.dataset.k==='layer:'+v;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on)});
    if(v==='sat'&&!aerial.src){
      aerial.onload=schedule;
      aerial.onerror=()=>{if(active>=0&&layer==='sat')base('map')};
      aerial.src='sites/kinkaid/rim.jpg';
    }
    schedule();
  }
  function markers(){
    get('.kcPins').innerHTML=mode==='mymap'
      ?MY.items.map(([type,title,,pts],j)=>type!=='pin'?'':'<button class="cf-loc kcPush" data-k="item:'+j+'" title="'+title+'" aria-label="'+title+'" data-x="'+pts[0][0]+'" data-y="'+pts[0][1]+'">'+pushpin()+'</button>').join('')
      :results.map(([i,x,y])=>'<button class="cf-loc" data-k="pick:'+i+'" title="'+name(i)+'" aria-label="'+name(i)+'" data-x="'+x+'" data-y="'+y+'">'+marker(letter(i))+'</button>').join('');
    get('#kcPlace').hidden=true;
  }
  function bubble(x,y,html,dx=0,off=49){
    // dx/off are screen pixels: where the tail touches the icon, independent of zoom.
    const b=get('#kcPlace');b.dataset.x=x;b.dataset.y=y;b.dataset.dx=dx;b.dataset.off=off;
    b.innerHTML=btn('hide','×','kcX')+html;b.hidden=false;b.scrollTop=0;schedule();
  }
  function place(i){
    active=i;$('q').value=name(i);root.classList.remove('expanded');list();
    const d=KC09.docs[i],[x,y]=spot(i);
    bubble(x,y,'<b>'+btn('site:'+i,name(i))+'</b><br><small>'+(LANG.mode()==='en'?d.zh:d.t)+'</small><div>'+address[i]+(phone[i]?'<br>'+phone[i]:'')+'</div>'+btn('site:'+i,d.u,'kcSite')+
      '<div class="kcPhotos">'+photos[i].map(n=>btn('photo:'+n,'<img src="'+src(n)+'" alt="'+KC09.photos[n][1]+'">')).join('')+'</div><div class="kcCaption"></div>'+
      '<div class="kcDir">'+T('路线：','Directions: ')+dead(T('到这里','To here'))+' - '+dead(T('从这里出发','From here'))+' · '+btn('site:'+i,T('更多信息','more info')+' &raquo;')+'</div>'+
      KC09.docs.map((d,j)=>i===j?'':btn('pick:'+j,letter(j)+' '+T(['国家纪念地','博物馆','温泉','百年展'][j],['Monument','Museum','Baths','Exhibit'][j]))).filter(Boolean).join(' - '));
    focus([x,y],Math.max(1.9,Math.min(3.5,view.clientWidth/300)),true);
  }
  function feature(j,at){
    item=j;root.classList.remove('expanded');list();
    const [type,title,text,pts]=MY.items[j];
    const mid=at||(type==='pin'?pts[0]:pts[Math.floor(pts.length/2)]);
    bubble(mid[0],mid[1],'<b>'+title+'</b><div class="kcDesc">'+text+'</div>'+(type==='pin'?'<div class="kcDir">'+T('路线：','Directions: ')+dead(T('到这里','To here'))+' - '+dead(T('从这里出发','From here'))+'</div>':''),type==='pin'?10:0,type==='pin'?48:17);
    const t=transform,w=view.clientWidth,h=view.clientHeight,[sx,sy]=[mid[0]*t.k+t.x,mid[1]*t.k+t.y];
    if(sx<40||sx>w-40||sy<get('#kcPlace').offsetHeight+60||sy>h-20)focus(mid,Math.max(t.k,j===MY.items.length-1?1.2:t.k),true);
  }
  function lineAt(px,py){
    const {x,y,k}=transform;let best=-1,dist=7;
    MY.items.forEach(([type,,,pts],j)=>{
      if(type!=='line')return;
      for(let n=1;n<pts.length;n++){
        const [ax,ay]=[pts[n-1][0]*k+x,pts[n-1][1]*k+y],[bx,by]=[pts[n][0]*k+x,pts[n][1]*k+y];
        const L=(bx-ax)**2+(by-ay)**2,u=Math.max(0,Math.min(1,((px-ax)*(bx-ax)+(py-ay)*(by-ay))/(L||1)));
        const d=Math.hypot(px-ax-u*(bx-ax),py-ay-u*(by-ay));
        if(d<dist){dist=d;best=j}
      }
    });
    return best;
  }
  function schedule(){if(view&&!frame)frame=requestAnimationFrame(()=>{frame=0;if(view)paint()})}
  function paint(){
    const {x,y,k}=transform,w=view.clientWidth,h=view.clientHeight,cn=get('canvas'),ratio=Math.min(devicePixelRatio||1,2);
    if(cn.width!==Math.round(w*ratio)||cn.height!==Math.round(h*ratio)){
      cn.width=Math.round(w*ratio);cn.height=Math.round(h*ratio);
    }
    const c=cn.getContext('2d');
    c.setTransform(ratio*k,0,0,ratio*k,ratio*x,ratio*y);
    KCSurface.surface(c,k,layer);
    c.setTransform(ratio,0,0,ratio,0,0);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    const occupied=[[w-219,0,w,35],[0,0,64,252]];
    // Label type after the 2009 tiles: Arial, white halo, colour by feature class.
    const styles={
      park:['13px','#3c6b27'],water:['italic 12px','#345e99'],town:['bold 12px','#333'],
      land:['11px','#6b604e'],road:['11px','#5a5a5a'],poi:['11px','#666']
    };
    function label(a,b,text,kind,angle=0){
      if(a<0||b<0||a>w||b>h)return false;
      const sat=layer==='sat',shield=kind==='shield';
      c.font=shield?'bold 10px Arial, sans-serif':(styles[kind]||styles.poi)[0]+' Arial, sans-serif';
      const tw=c.measureText(text).width/2+(shield?6:3),th=shield?8:7.5,r=angle*Math.PI/180;
      const ex=Math.abs(Math.cos(r))*tw+Math.abs(Math.sin(r))*th,ey=Math.abs(Math.sin(r))*tw+Math.abs(Math.cos(r))*th;
      if(a-ex<0||a+ex>w||b-ey<0||b+ey>h)return false;
      if(occupied.some(([xm,ym,xM,yM])=>a+ex>xm&&a-ex<xM&&b+ey>ym&&b-ey<yM))return false;
      occupied.push([a-ex,b-ey,a+ex,b+ey]);
      c.save();c.translate(a,b);c.rotate(r);c.lineJoin='round';c.miterLimit=2;
      if(shield){
        c.fillStyle='#fff';c.strokeStyle='#333';c.lineWidth=1;
        c.beginPath();c.ellipse(0,0,tw,th,0,0,Math.PI*2);c.fill();c.stroke();
        c.fillStyle='#000';c.fillText(text,0,.5);c.restore();return true;
      }
      c.strokeStyle=sat?'rgba(0,0,0,.75)':'rgba(255,255,255,.92)';
      c.lineWidth=3;c.strokeText(text,0,0);
      c.fillStyle=sat?'#fff':(styles[kind]||styles.poi)[1];
      c.fillText(text,0,0);c.restore();return true;
    }
    const pins=get('.kcPins').children;
    for(const el of pins){
      const a=+el.dataset.x*k+x,b=+el.dataset.y*k+y;
      el.style.left=a+'px';el.style.top=b+'px';occupied.push([a-11,b-35,a+11,b]);
    }
    if(layer!=='sat'||labels)for(const [u,v,t,kind,min,deg] of KCSurface.labels){
      if(k>=min)label(u*k+x,v*k+y,t,kind,deg);
    }
    // My Maps lines go over the tiles and labels, under the placemarks. Straight segments,
    // constant 5 px on screen at every zoom, as the Maps API drew them.
    if(mode==='mymap'){
      c.save();c.lineCap='round';c.lineJoin='round';
      MY.items.forEach(([type,,,pts,color],j)=>{
        if(type!=='line')return;
        c.globalAlpha=j===item?.7:.45;c.strokeStyle=color;c.lineWidth=5;
        c.beginPath();pts.forEach(([u,v],n)=>c[n?'lineTo':'moveTo'](u*k+x,v*k+y));c.stroke();
      });
      c.restore();
    }
    const box=get('#kcPlace');
    if(!box.hidden){
      const a=+box.dataset.x*k+x+(+box.dataset.dx||0),b=+box.dataset.y*k+y;
      const left=Math.max(5,Math.min(w-box.offsetWidth-5,a-box.offsetWidth/2));
      box.classList.toggle('scroll',box.scrollHeight>box.clientHeight+21);
      box.style.left=left+'px';box.style.top=Math.max(32,b-box.offsetHeight-(+box.dataset.off||49))+'px';
      box.style.setProperty('--tip',Math.max(10,Math.min(box.offsetWidth-20,a-left))+'px');
      box.style.visibility=a<-6||a>w+6||b<5||b>h+box.offsetHeight?'hidden':'';
    }
    const [lo,hi]=zoomLocal.scaleExtent();
    get('.cf-knob').style.top=87*(1-Math.log(k/lo)/Math.log(hi/lo))+'px';
    for(const [i,el] of Array.from(get('.cf-scale').children).entries()){
      const units=i?[10,20,50,100,200,500,1000,2000,5000]:[50,100,200,500,1000,2000,5280,10560];
      const px=k*(i?1:.3048)/8,d=units.filter(n=>n*px<=103).pop()||units[0];
      el.style.width=(d*px)+'px';el.textContent=i?(d>=1000?d/1000+' km':d+' m'):(d>=5280?d/5280+' mi':d+' ft');
    }
  }
  function show(next){
    mode=next;tab='results';item=-1;root.classList.remove('expanded');
    list();markers();if(mode==='mymap'&&layer==='sat')base('map');center();
    if(mode==='search')place(active);
  }
  root.onclick=e=>{
    if(e.target.closest('.kcDead,.kcCreate')){e.preventDefault();return}
    const cmd=e.target.closest('[data-k]');
    if(!cmd){
      if(e.target===view){
        const r=view.getBoundingClientRect(),j=mode==='mymap'?lineAt(e.clientX-r.left,e.clientY-r.top):-1;
        if(j>=0){const {x,y,k}=transform;feature(j,[(e.clientX-r.left-x)/k,(e.clientY-r.top-y)/k])}
        else{get('#kcPlace').hidden=true;if(item>=0){item=-1;list();schedule()}}
      }
      return;
    }
    const [a,b]=cmd.getAttribute('data-k').split(':'),target=d3.select(view);
    if(a==='regional')regional();
    if(a==='toggle')root.classList.toggle('expanded');
    if(a==='in'||a==='out')target.call(zoomLocal.scaleBy,a==='in'?2:.5);
    if(a==='center'){get('#kcPlace').hidden=true;center()}
    if(['N','S','E','W'].includes(a)){
      const step=116/transform.k;
      target.call(zoomLocal.translateBy,({W:1,E:-1}[a]||0)*step,({N:1,S:-1}[a]||0)*step);
    }
    if(a==='tab'){tab=b;list()}
    if(a==='mymap')show('mymap');
    if(a==='back')show('search');
    if(a==='item')feature(+b);
    if(a==='hide'){get('#kcPlace').hidden=true}
    if(a==='site'){CW.show();CW.openSite(KC09.docs[+b].site)}
    if(a==='pick'){if(mode!=='search'){mode='search';tab='results';markers()}place(+b)}
    if(a==='layer'){get('#kcPlace').hidden=true;base(b)}
    if(a==='photo'){
      const row=cmd.closest('.kcPhotos');
      if(row){
        const big=row.classList.toggle('large');
        for(const el of row.children)el.hidden=big&&el!==cmd;
        get('.kcCaption').textContent=big?KC09.photos[+b][1]:'';
        row.scrollLeft=0;
      }
      const box=get('#kcPlace');focus([+box.dataset.x,+box.dataset.y],transform.k,true);
    }
  };
  pin.onclick=()=>open(0);
  for(const id of ['dirlink','factlink'])$(id).addEventListener('click',leave,true);
  $('searchform').addEventListener('submit',leave,true);
  document.addEventListener('keydown',e=>{
    if(active<0||e.key!=='Escape'||document.querySelector('.cwin:not([hidden])'))return;
    if(!get('#kcPlace').hidden)get('#kcPlace').hidden=true;
    else if(mode==='mymap')show('search');else regional();
  });
  const hint=document.createElement('a');hint.href='#';hint.innerHTML=B('金凯德洞窟','Kinkaid Caverns');
  hint.onclick=e=>{e.preventDefault();$('q').value='';open(0)};$('hint').append(' · ',hint);
  const q=new URLSearchParams(location.search);
  if(q.get('place')==='kinkaid')window.addEventListener('load',()=>setTimeout(()=>{
    document.querySelectorAll('.cwin').forEach(w=>w._cwApi?.hide());
    open(Number(q.get('poi')||0),q.get('mymap')==='1',q.get('layer'));
  },50));
  return {draw,open,leave,url:()=>active<0?'':location.href.split(/[?#]/)[0]+'?place=kinkaid&poi='+active+(mode==='mymap'?'&mymap=1':'')+(layer==='map'?'':'&layer='+layer)};
})();
