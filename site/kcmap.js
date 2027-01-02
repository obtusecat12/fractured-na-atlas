// Local Google Maps view for Kinkaid, as maps.google.com could show it in October 2009.
// The tiles are surface only. Search results are the four local listings with red
// lettered markers and Place Page bubbles. Cave passages appear only in a public,
// user-created My Map, drawn by hand by a visitor, approximate and unofficial.
window.KCMap=(function(){
  'use strict';
  const $=id=>document.getElementById(id),T=(z,e)=>LANG.mode()==='en'?e:z;
  let surface=KCSurface, aerial=surface.aerial, catalog=KC09, coast=null;
  const root=$('body').appendChild(document.createElement('section'));
  root.hidden=true;root.id='kcLocal';root.dataset.nolang='';
  const pin=$('mappane').appendChild(document.createElement('button'));
  pin.id='kcPin';pin.hidden=true;pin.title='Kinkaid Caverns · 金凯德洞窟';pin.innerHTML=marker('A');
  const geo=()=>D.projFwd([-111.891,36.066]);
  let active=-1,layer='map',mode='search',tab='results',observer,view,zoomLocal,transform,frame,labels=false,language;
  // Local listings in result order: doc index, marker position on the 1536 x 1024 grid.
  let results=[[0,741,686],[1,759,669],[2,798,650],[3,775,679]];
  const letter=i=>'ABCD'[results.findIndex(r=>r[0]===i)];
  const spot=i=>results.find(r=>r[0]===i).slice(1);
  let address=['Desert View Dr, Grand Canyon, AZ 86023','Rim Station, Caverns Rd, Grand Canyon, AZ','Caverns Rd, Kinkaid Junction, AZ','Rim Station, Caverns Rd, Grand Canyon, AZ'];
  let phone=['(928) 638-7888','(928) 638-7912','(928) 555-0148',''];
  let hours=['8 am – 6 pm','9 am – 5 pm','8 am – 8 pm','9 am – 5 pm'];
  let photos=[[8,9,10,11,18,19,16,25,26,27,28],[0,1,2,3,4,5,6,7],[24,12,13,14,15,17],[20,21,22,23]];
  const src=id=>(coast?'sites/coast/':'sites/kinkaid/photos/')+id+'.jpg';
  const btn=(cmd,txt,cl='')=>'<button type="button" data-k="'+cmd+'" class="'+cl+'">'+txt+'</button>';
  const dead=txt=>'<a href="#" class="kcDead">'+txt+'</a>';
  const name=i=>T(catalog.docs[i].zh,catalog.docs[i].t);
  const get=s=>root.querySelector(s);

  // The user map. Written by its owner in English; the UI around it follows the page language.
  // Line styles are the My Maps defaults of the time: 5 px, 45% opacity (KML 73ffffff alpha).
  let MY={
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
  const coastPins=CoastMaps.map(r=>{
    const b=$('mappane').appendChild(document.createElement('button'));
    b.className='coastPin';b.hidden=true;b.innerHTML=marker('A');
    const d=r.catalog.docs[0];b.title=d.t+' · '+d.zh;
    b.onclick=()=>open(0,false,'map',null,r);
    return b;
  });
  function draw(){
    if(!D.projFwd)return;
    const [x,y]=S.t.apply(geo());
    coastPins.forEach((el,j)=>{
      const [px,py]=S.t.apply(D.projFwd(CoastMaps[j].geo));
      el.hidden=active>=0||S.t.k<1.9;
      el.style.left=px+'px';el.style.top=py+'px';
    });
    pin.hidden=active>=0||S.t.k<1.9;
    pin.style.left=x+'px';pin.style.top=y+'px';
    if(active>=0&&language!==LANG.mode())mount();
  }
  function leave(){
    dismiss();
    active=-1;
    if(observer)observer.disconnect();
    if(frame)cancelAnimationFrame(frame);
    frame=0;root.hidden=true;root.replaceChildren();view=null;draw();
  }
  function regional(){
    leave();$('q').value='';buildSidebar('');
    const [x,y]=coast?D.projFwd(coast.geo):geo(),k=Math.max(2.2,S.base0*12);
    sel.call(zoom.transform,d3.zoomIdentity.translate(S.w/2,S.h/2).scale(k).translate(-x,-y));
  }
  function open(i,map,type='map',section,region=null){
    dismiss();
    coast=region;
    ({results,address,phone,hours,photos,MY,reviews,order,catalog,surface,aerial}=coast||original);
    if(!Number.isInteger(i)||!catalog.docs[i])i=0;
    Coulee.leave();closeInfo();$('tip').hidden=true;$('linkbox').hidden=true;
    if(window.GM09&&GM09.isDirectionsOpen())GM09.showFactions();
    parkStop=!coast&&i===0?KC09.guideStop($('q').value):0;
    active=i;labels=false;layer=['sat','ter'].includes(type)?type:'map';
    mode=map?'mymap':'search';tab='results';item=-1;
    if(coast||!$('q').value||KC09.find($('q').value)<0)$('q').value=name(i);
    mount();
    if(mode==='search'&&['place','reviews'].includes(section))detail(active,section==='reviews');
  }
  function tabs(){
    return '<div class="kcTabs">'+[['results',T('搜索结果','Search Results')],['mymaps',T('我的地图','My Maps')]].map(([id,txt])=>
      id===tab?'<b>'+txt+'</b>':btn('tab:'+id,txt)).join('')+'</div>';
  }
  // Route stops in surface order: junction, station, lift, exhibit, baths.
  let order=[4,0,1,3,2];
  const point=i=>i===4?(coast?coast.parking:KCSurface.drive[0]):spot(i);
  const stopName=i=>i===4?(coast?T('公共停车场','Public parking'):T('金凯德路口停车场','Kinkaid Junction parking')):name(i);
  let route=null,parkStop=0;
  function itinerary(from,to){
    const sections=coast?coast.sections:[
      [4,0,[...KCSurface.drive.slice(0,7),spot(0)],T('在路口停车，搭免费接驳车沿 Caverns Rd 到游客站。','Park at the junction. Take the free Caverns Rd shuttle to the visitor station.'),T('在游客站搭返程接驳车到路口停车场。','Take the return shuttle from the visitor station to junction parking.')],
      [0,1,[spot(0),[749,680],spot(1)],T('穿过游客站前院，到达电梯入口。','Cross the station forecourt to the elevator entrance.'),T('穿过前院，沿停车场标志走到游客站。','Cross the forecourt toward the parking signs at the visitor station.')],
      [1,3,[spot(1),spot(3)],T('从电梯口沿东侧步道走到百年展入口。','Follow the east walk from the elevator to the centennial entrance.'),T('沿步道向西返回游客站电梯口。','Follow the walk west to the station elevator.')],
      [3,2,[spot(3),...KCSurface.eastWalk,spot(2)],T('沿蓝色指示牌下石阶，在岔口靠左，走到岩檐下的木门。','Follow the blue signs down the steps. Bear left at the fork for the wooden door under the ledge.'),T('从浴场木门出发，沿蓝色路标上石阶，向西回到百年展入口。','Leave the wooden door and climb the signed steps west to the centennial entrance.')]
    ];
    const a=order.indexOf(from),b=order.indexOf(to),reverse=a>b;
    const parts=sections.slice(Math.min(a,b),Math.max(a,b));
    if(reverse)parts.reverse();
    const steps=parts.map(([u,v,pts,out,back])=>{
      const meters=pts.slice(1).reduce((s,[x,y],j)=>s+(coast?coast.meters:8)*Math.hypot(x-pts[j][0],y-pts[j][1]),0);
      return {pts:reverse?pts.slice().reverse():pts,text:coast?T(...(reverse?back:out)):reverse?back:out,meters,minutes:coast?Math.ceil(meters/70):u===4?5:Math.ceil(meters/(v===2?57:78))};
    });
    const lift=T('博物馆在地下一层，乘电梯往返，路线图只标到地面入口。','Use the elevator for the Level 1 museum. The map shows the surface entrance.');
    return {from,to,steps,pts:steps.flatMap(s=>s.pts),lift:!coast&&(from===1||to===1)?lift:'',
      bus:!coast&&(from===4||to===4),meters:steps.reduce((s,r)=>s+r.meters,0),minutes:steps.reduce((s,r)=>s+r.minutes,0)};
  }
  const distance=m=>LANG.mode()==='en'?(m>300?(m/1609.344).toFixed(1)+' mi':Math.round(m/.3048/10)*10+' ft'):(m>=1000?(m/1000).toFixed(1)+' 公里':Math.round(m/10)*10+' 米');
  function directions(){
    const {from,to,steps,bus,lift,minutes,meters}=route;
    const row=(letter,i)=>'<label><b>'+letter+'</b><select aria-label="'+letter+'">'+order.map(n=>'<option value="'+n+'"'+(i===n?' selected':'')+'>'+stopName(n)+'</option>').join('')+'</select></label>';
    const summary=distance(meters)+' – '+T('约 '+minutes+' 分钟','about '+minutes+' mins');
    get('.cf-list').innerHTML='<div class="cf-head"><b>'+T('获取路线','Get Directions')+'</b></div><div class="kcRoute">'+
      row('A',from)+row('B',to)+btn('reverse',T('交换起点和终点','Reverse directions'))+
      '<p><b>'+T(bus?'接驳车及步行':'步行路线',bus?'Shuttle and walking':'Walking directions')+'</b><br>'+btn('overview',summary)+'</p>'+
      '<div class="kcWalk">'+T('步行路线尚在测试中。请以园区内的路标为准。','Walking directions are in beta. Follow posted park signs.')+'</div>'+
      '<ol>'+steps.map((s,j)=>'<li>'+btn('step:'+j,s.text)+'<br><small>'+distance(s.meters)+'</small></li>').join('')+'</ol>'+
      (bus?'<p>'+T('接驳车每 20 分钟一班，游客站末班车晚 8:20 发车。用时不含候车时间。','Shuttle every 20 minutes. Last return at 8:20 pm. Waiting time not included.')+'</p>':'')+
      (lift?'<p>'+lift+'</p>':'')+btn('back','« '+T('返回搜索结果','Back to results'))+'</div>';
    get('.cf-list').scrollTop=0;
    const inputs=get('.kcRoute').querySelectorAll('select');
    inputs.forEach((input,j)=>input.onchange=()=>{
      let [a,b]=Array.from(inputs,el=>+el.value);
      if(a===b){if(j)a=to;else b=from}
      startRoute(a,b);
    });
    get('.kcToolbar').innerHTML=btn('toggle',T('路线步骤','Steps'))+' | '+btn('overview',summary)+' | '+btn('back',T('返回','Back'));
  }
  function routeFrame(pts){
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),dx=Math.max(...xs)-x,dy=Math.max(...ys)-y;
    const k=Math.min((view.clientWidth-150)/Math.max(dx,1),(view.clientHeight-180)/Math.max(dy,1),12);
    focus([x+dx/2,y+dy/2],Math.max(k,.5));
  }
  function startRoute(from,to){
    if(!order.includes(from)||!order.includes(to)||from===to)return;
    dismiss();mode='route';route=itinerary(from,to);tab='results';item=-1;
    root.classList.remove('expanded');list();markers();center();
  }
  function routePins(){
    get('.kcPins').innerHTML=[route.from,route.to].map((i,j)=>{
      const [x,y]=point(i),l=j?'B':'A';
      return '<button class="cf-loc" title="'+stopName(i)+'" data-k="endpoint:'+i+'" data-x="'+x+'" data-y="'+y+'">'+marker(l)+'</button>';
    }).join('');
  }
  function drawRoute(c,{x,y,k}){
    c.save();c.lineJoin='round';c.lineCap='round';
    for(const {pts} of route.steps){
      c.beginPath();
      d3.line().curve(d3.curveCatmullRom.alpha(.5)).x(p=>p[0]*k+x).y(p=>p[1]*k+y).context(c)(pts);
      c.globalAlpha=.72;c.lineWidth=7;c.strokeStyle='#203879';c.stroke();
      c.globalAlpha=.84;c.lineWidth=4.5;c.strokeStyle='#718eff';c.stroke();
    }
    c.restore();
  }
  function list(){
    if(mode==='route')return directions();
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
        const d=catalog.docs[i];
        html+='<div class="cf-row '+(active===i?'active':'')+'">'+marker(letter(i))+'<div><b>'+btn('detail:'+i,name(i))+'</b><br>'+rating(i)+'<br>'+address[i]+(phone[i]?'<br>'+phone[i]:'')+
          '<br><small>'+hours[i]+'</small><br>'+btn('site:'+i,d.host,'kcSite')+' - '+btn('detail:'+i,T('更多信息','More info')+' &raquo;')+'</div><img data-k="detail:'+i+'" src="'+src(photos[i][i===3?3:1])+'" alt=""></div>';
      }
      if(!coast)html+='<div class="kcText">'+guideLink(0)+'</div>';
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
    if(detailMode)detail(active,detailMode==='reviews');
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
    if(mode==='route')return routeFrame(route.pts);
    const w=view.clientWidth,h=view.clientHeight;
    if(layer==='sat'&&mode==='search')focus([768,512],Math.max(w/1536,h/1024));
    else if(mode==='mymap'){
      // Fit the passages, leaving the Gazette guess off-screen until the user zooms out.
      const pts=(coast?MY.items:MY.items.slice(0,-1)).flatMap(r=>r[3]),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
      const [a,b,c,d]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
      focus([(a+b)/2,(c+d)/2],Math.min((w-80)/(b-a),(h-90)/(d-c)));
    }
    else if(coast)focus(spot(active),Math.min(1.75,w/460));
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
      aerial.onerror=ev=>{if(ev.target===aerial&&active>=0&&layer==='sat')base('map')};
      aerial.src=coast?'sites/coast/'+coast.key+'.jpg':'sites/kinkaid/rim.jpg';
    }
    schedule();
  }
  function markers(){
    if(mode==='route'){get('#kcPlace').hidden=true;return routePins()}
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
  // Fictional local reviews, newest first, as of October 2009.
  let reviews=[
    [
      [5,'Sep 27, 2009','Jim P.', '留点力气爬回来','Save some steam for the trip up','下湖梯时我数了几段台阶，回程就顾不上数了。导游把灯关了一分钟，还听得见对岸的水声。','I counted the first few flights down to the lake. Lost interest in counting on the way up! Our guide turned the lights out for a minute and you could hear water clear across the room.'],
      [3,'Aug 16, 2009','flagstaffmom','十点停车场就满了','Lot full by ten','在岔路口坐了免费班车。到窗口时，上午的票已经卖完了。孩子们倒是很喜欢博物馆。','We took the free bus from the junction. By the time we got to the window the morning tours were sold out. Kids liked the museum though.'],
      [5,'Jul 3, 2009','R. Walsh','东廊','East Gallery','照片拍不出大厅有多深。等另一队人走到下面，才发现那些小白点都是安全帽。','The pictures don’t give you any idea how deep that hall is. Then the other group comes through below you and all those little white dots turn out to be hats.'],
      [4,'Oct 20, 2008','mike_in_phx','带件外套','Take a jacket','上面穿短袖，下面冻得够呛。六块钱的短线走了约四十五分钟，下次想走湖梯。','T shirt weather up top and I froze downstairs. The $6 trip took about 45 minutes. Next time I’ll try the lake stairs.']
    ],[
      [4,'Sep 5, 2009','Cathy R','别错过玻璃窗','Look through the window','差点以为玻璃后面是布景。地上的方格原来是他们发掘时留下来的。','I thought the pit behind the glass was a set at first. Those are the actual squares they dug out.'],
      [5,'Aug 21, 2009','Ed and Jo','免费参观','No charge','出了电梯往旁边走几步就到。我们在那里看老矿灯，结果错过了第一遍短片。','Just off the elevator. We spent so long looking at the old lamps we missed the start of the movie and stayed for the next showing.'],
      [3,'Jun 14, 2009','TucsonTom','字太小了','Small print','展柜底下的说明看不清，尤其那块铜片。我太太带了老花镜，借我用了一下。','Had to borrow my wife’s reading glasses to make out the cards at the bottom of the case, especially the one with the piece of copper.'],
      [5,'Nov 2, 2008','Carolyn','峡谷模型','Canyon model','看过那个模型，才明白刚才坐电梯到底下了多深。应该先来看这个再跟团。','The model finally gave me an idea how far down we’d come in the lift. Wish we had seen it BEFORE the tour.']
    ],[
      [4,'Sep 6, 2009','azweekender','自带浴巾','Bring your own towel','租一条要一美元。柜子不用钱，钥匙上套了个旧橡皮圈。我把它戴在脚腕上才没弄丢。','A buck for a towel. Lockers are free and the key comes on an old rubber loop. Wore mine around my ankle so I wouldn’t lose it.'],
      [5,'Aug 22, 2009','Linda M.','傍晚再去','Go late','下午跟团回来挤得很，先去吃了个饭。六点半回来，裂岩边的小池就我俩。','Packed when we got back from the afternoon tour so we went off to eat. Came back at 6:30 and had the little pool by Split Rock to ourselves.'],
      [2,'Aug 4, 2009','roadtrip99','不是很烫','Not very hot','我以为会跟家里的热水浴缸一样烫。更衣室也太窄了，周六还有人排队。','Expected it to be as hot as our hot tub at home. Pretty tight quarters in the changing room too, there was a line Saturday.'],
      [4,'Jul 17, 2009','Jean K','记得打印优惠券','Print the coupon','从游客站走了十来分钟。柜台收了我们在旅馆打印的优惠券，省了两块钱。','Took us about ten minutes to walk over from the visitor station. They took the coupon we printed at the motel, saved us two dollars.'],
      [5,'Jun 1, 2008','Bill','相机起雾了','Fogged up my camera','从石缝里看得见一小条天。我等镜头上的雾散了好半天，最后放弃了。','You can see a thin strip of sky between the rocks. Waited ages for the lens to clear and finally gave up on getting a picture.']
    ],[
      [5,'Aug 10, 2009','Pat S.','找到了我爸','Found Dad','周六带去一张父亲在浴场的照片。他们当场扫了，原件又交还给我。谢谢帮忙认人的先生。','Took in a snapshot of Dad at the baths on Saturday. They scanned it and handed it right back. Thanks to the gentleman who helped put names to the other faces.'],
      [4,'Jul 20, 2009','Nancy L','野外笔记朗读会','Field books','周六放映角座位不够，我们站在后面。原来第一批人也老是把那几道门的编号弄混。','Standing room only in the film corner Saturday. Got a kick out of the first party getting their doorway numbers mixed up too.'],
      [3,'Jun 26, 2009','old66','就在游客站','In the station','照着地图找了一栋单独的楼。其实展板就在站里。那张老电梯照片值得看。','Went looking for a separate building. The displays are right in the station. Liked the old elevator photo.'],
      [4,'Apr 12, 2009','Ruth','那份报纸','The newspaper','祖父以前给我们念过那篇报道。这是我头一回看到整张报纸的版面。','Grandpa used to read that story to us. First time I’ve seen what the whole newspaper page looked like.']
    ]
  ];
  const original={results,address,phone,hours,photos,MY,reviews,order,catalog,surface,aerial};
  let detailMode='';
  function rating(i){
    const rows=reviews[i],n=rows.length,avg=rows.reduce((sum,r)=>sum+r[0],0)/n;
    return stars(+avg.toFixed(1))+' '+btn('reviews:'+i,T(n+' 条评论',n+' reviews'));
  }
  function dismiss(){
    get('.kcDetail')?.remove();
    for(const el of root.children)el.inert=false;
    detailMode='';
  }
  function detail(i,jump){
    dismiss();
    if(i!==active||get('#kcPlace').hidden||root.classList.contains('expanded'))place(i);
    detailMode=jump?'reviews':'place';
    for(const el of root.children)el.inert=true;
    const page=document.createElement('article'),d=catalog.docs[i],ids=photos[i];
    page.className='cf-page kcDetail';
    const thumb=n=>btn('enlarge:'+n,'<img src="'+src(n)+'" alt="'+catalog.photos[n][1]+'">');
    const back=btn('return',T('返回地图','Back to map'));
    const gallery='<h2>'+T('照片','Photos')+' ('+ids.length+')</h2><div class="cf-strip">'+ids.slice(1).map(thumb).join('')+'</div>';
    const overview=btn('detail:'+i,T('查看地点详情和照片','View place details and photos'));
    const category=coast?T(d.short,d.category):T(['国家纪念地','考古博物馆','温泉浴场','历史展览'][i],['National monument','Archaeological museum','Hot springs','Historical exhibit'][i]);
    page.innerHTML='<div class="kcBar">« '+back+' &nbsp; | &nbsp; '+name(i)+'</div>'+
      '<div class="cf-grid"><div><div class="cf-summary"><div class="cf-photo">'+thumb(ids[0])+'</div>'+
      '<h1>'+name(i)+'</h1>'+address[i]+'<br>'+(phone[i]?phone[i]+' &nbsp; ':'')+btn('site:'+i,d.u,'kcSite')+
      '<div class="cf-rate">'+rating(i)+'</div><div class="cf-category">'+category+' &nbsp; '+hours[i]+'</div></div>'+
      '<div class="kcActions">'+btn('to:'+i,T('到这里','To here'))+' - '+btn('from:'+i,T('从这里出发','From here'))+' | '+guideLink(i)+'</div>'+
      '<div class="kcFull" hidden></div>'+(jump?overview:gallery)+
      '<h2 class="kcReviews">'+T('用户评论','User reviews')+' ('+reviews[i].length+')</h2>'+
      '<label>'+T('排序方式','Sort by')+' <select><option>'+T('最新','Most recent')+'</option><option>'+T('评分最高','Highest rating')+'</option><option>'+T('评分最低','Lowest rating')+'</option></select></label>'+
      '<div class="kcRows"></div>« '+back+'</div><aside>'+
      btn('return','<canvas width="318" height="210"></canvas>'+marker(letter(i))+'<small>©2009 Google</small>','kcMini')+
      btn('return',T('查看大图','View larger map'))+
      '<h2>'+T('附近的地点','Nearby places')+'</h2>'+results.filter(([j])=>j!==i).map(([j])=>
        '<div class="cf-other">'+marker(letter(j))+'<div>'+btn('detail:'+j,name(j))+'<br>'+rating(j)+'</div></div>').join('')+
      '<h2>'+T('用户创建的地图','User-created maps')+'</h2>'+btn('mymap',MY.title)+'<div class="cf-by">'+MY.user+'</div></aside></div>';
    root.append(page);
    const c=page.querySelector('canvas').getContext('2d'),[u,v]=spot(i),k=1.6;
    drawTile(c,318,210,1,{x:159-u*k,y:105-v*k,k},'map',true);
    const sort=page.querySelector('select');
    sort.onchange=()=>{
      const rows=reviews[i].slice();
      if(sort.selectedIndex)rows.sort((a,b)=>sort.selectedIndex===1?b[0]-a[0]:a[0]-b[0]);
      get('.kcRows').innerHTML=rows.map(([s,date,user,z,e,zh,en])=>
        '<div class="cf-review">'+stars(s)+' &nbsp;<b>'+T(z,e)+'</b><div class="cf-by">'+user+' - '+date+'</div><p>'+T(zh,en)+'</p></div>').join('');
    };
    sort.onchange();
  }
  function scrollToSection(el){
    const page=get('.kcDetail');
    page.scrollTop+=el.getBoundingClientRect().top-page.getBoundingClientRect().top-get('.kcBar').offsetHeight-4;
  }
  function openGuide(stop){
    CW.show();
    openKCSection(CW,'kinkaid','#level-'+(1+Math.floor(stop/3))+'-'+(1+stop%3));
  }
  function guideLink(i){
    if(coast)return btn('mymap',MY.title);
    const stop=[parkStop,1,5,6][i];
    return btn('guide:'+stop,T('六层地下城导览','Guide to the six levels')+(stop?T(' · 第 '+(stop+1)+' 站',' · Stop '+(stop+1)):''));
  }
  function place(i){
    active=i;$('q').value=name(i);root.classList.remove('expanded');list();
    const d=catalog.docs[i],[x,y]=spot(i);
    bubble(x,y,'<b>'+btn('detail:'+i,name(i))+'</b><br><small>'+(LANG.mode()==='en'?d.zh:d.t)+'</small><div>'+rating(i)+'</div><div>'+address[i]+(phone[i]?'<br>'+phone[i]:'')+'</div>'+btn('site:'+i,d.u,'kcSite')+
      '<div>'+guideLink(i)+'</div><div class="kcPhotos">'+photos[i].map(n=>btn('photo:'+n,'<img src="'+src(n)+'" alt="'+catalog.photos[n][1]+'">')).join('')+'</div><div class="kcCaption"></div>'+
      '<div class="kcDir">'+T('路线：','Directions: ')+btn('to:'+i,T('到这里','To here'))+' - '+btn('from:'+i,T('从这里出发','From here'))+' · '+btn('detail:'+i,T('更多信息','more info')+' &raquo;')+'</div>'+
      catalog.docs.map((d,j)=>i===j?'':btn('pick:'+j,letter(j)+' '+(coast?T(d.short,d.category):T(['国家纪念地','博物馆','温泉','百年展'][j],['Monument','Museum','Baths','Exhibit'][j])))).filter(Boolean).join(' - '));
    focus([x,y],Math.max(coast?1.15:1.9,Math.min(3.5,view.clientWidth/(coast?550:300))),true);
  }
  function feature(j,at){
    item=j;root.classList.remove('expanded');list();
    const [type,title,text,pts]=MY.items[j];
    const mid=at||(type==='pin'?pts[0]:pts[Math.floor(pts.length/2)]);
    const stop=coast?undefined:[0,8,7,12,14,5,17][j];
    const guide=stop===undefined?'':'<div class="kcDir">'+btn('guide:'+stop,T('公园导览 · 第 '+(stop+1)+' 站','Park guide · Stop '+(stop+1)))+'</div>';
    bubble(mid[0],mid[1],'<b>'+title+'</b><div class="kcDesc">'+text+'</div>'+guide,type==='pin'?10:0,type==='pin'?48:17);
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
  function drawTile(c,w,h,ratio,{x,y,k},layer,mini){
    c.setTransform(ratio*k,0,0,ratio*k,ratio*x,ratio*y);
    surface.surface(c,k,layer);
    c.setTransform(ratio,0,0,ratio,0,0);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    const occupied=mini?[[w/2-11,h/2-35,w/2+11,h/2]]:[[w-219,0,w,35],[0,0,64,252]];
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
    const pins=mini?[]:get('.kcPins').children;
    for(const el of pins){
      const a=+el.dataset.x*k+x,b=+el.dataset.y*k+y;
      el.style.left=a+'px';el.style.top=b+'px';occupied.push([a-11,b-35,a+11,b]);
    }
    if(layer!=='sat'||labels)for(const [u,v,t,kind,min,deg] of surface.labels){
      if(k>=min)label(u*k+x,v*k+y,t,kind,deg);
    }
  }
  function paint(){
    const {x,y,k}=transform,w=view.clientWidth,h=view.clientHeight,cn=get('canvas'),ratio=Math.min(devicePixelRatio||1,2);
    if(cn.width!==Math.round(w*ratio)||cn.height!==Math.round(h*ratio)){
      cn.width=Math.round(w*ratio);cn.height=Math.round(h*ratio);
    }
    const c=cn.getContext('2d');
    drawTile(c,w,h,ratio,transform,layer,false);
    if(mode==='route')drawRoute(c,transform);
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
      const px=k*(i?1:.3048)/(coast?coast.meters:8),d=units.filter(n=>n*px<=103).pop()||units[0];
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
    if(a==='guide')return openGuide(+b);
    if(a==='to')return startRoute(+b===0?4:0,+b);
    if(a==='from')return startRoute(+b,+b===0?4:0);
    if(a==='reverse')return startRoute(route.to,route.from);
    if(a==='overview'||a==='step'){
      root.classList.remove('expanded');get('#kcPlace').hidden=true;
      if(a==='overview')return center();
      const step=route.steps[+b],pt=step.pts[Math.floor(step.pts.length/2)];
      bubble(...pt,'<b>'+(+b+1)+'.</b> '+step.text+'<br>'+distance(step.meters),0,10);
      return focus(pt,Math.max(transform.k,4),true);
    }
    if(a==='endpoint'){
      const pt=point(+b);
      bubble(...pt,'<b>'+stopName(+b)+'</b><br>'+btn('overview',T('查看完整路线','Show entire route')));
      return focus(pt,transform.k,true);
    }
    if(a==='reviews'&&active===+b&&detailMode==='reviews')return scrollToSection(get('.kcReviews'));
    if(a==='detail'||a==='reviews')return detail(+b,a==='reviews');
    if(a==='return')return dismiss();
    if(a==='enlarge'){
      const box=get('.kcFull');
      box.hidden=false;
      box.innerHTML='<img src="'+src(+b)+'" alt="">'+catalog.photos[+b][1]+' &nbsp; '+btn('shrink',T('关闭','Close'));
      return scrollToSection(box);
    }
    if(a==='shrink'){get('.kcFull').hidden=true;return}
    if(a==='regional')regional();
    if(a==='toggle')root.classList.toggle('expanded');
    if(a==='in'||a==='out')target.call(zoomLocal.scaleBy,a==='in'?2:.5);
    if(a==='center'){get('#kcPlace').hidden=true;center()}
    if(['N','S','E','W'].includes(a)){
      const step=116/transform.k;
      target.call(zoomLocal.translateBy,({W:1,E:-1}[a]||0)*step,({N:1,S:-1}[a]||0)*step);
    }
    if(a==='tab'){tab=b;list()}
    if(a==='mymap'){dismiss();show('mymap')}
    if(a==='back')show('search');
    if(a==='item')feature(+b);
    if(a==='hide'){get('#kcPlace').hidden=true}
    if(a==='site'){CW.show();CW.openSite(catalog.docs[+b].site)}
    if(a==='pick'){if(mode!=='search'){mode='search';tab='results';markers()}place(+b)}
    if(a==='layer'){get('#kcPlace').hidden=true;base(b)}
    if(a==='photo'){
      const row=cmd.closest('.kcPhotos');
      if(row){
        const big=row.classList.toggle('large');
        for(const el of row.children)el.hidden=big&&el!==cmd;
        get('.kcCaption').textContent=big?catalog.photos[+b][1]:'';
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
    if(detailMode)return dismiss();
    if(!get('#kcPlace').hidden)get('#kcPlace').hidden=true;
    else if(mode!=='search')show('search');else regional();
  });
  const hint=document.createElement('a');hint.href='#';hint.innerHTML=B('金凯德洞窟','Kinkaid Caverns');
  hint.onclick=e=>{e.preventDefault();$('q').value='';open(0)};
  const sample=$('hint').querySelector('a');
  sample.after(' · ',hint);
  let last=hint;
  for(const [j,zh,en] of [[0,'黑柏沼泽','Black Cypress'],[2,'蜡像馆','Cyclorama'],[4,'民主纪念碑','Monument to Democracy']]){
    const a=document.createElement('a');
    a.href='?place='+CoastMaps[j>>2].key+'&poi='+j%4;
    a.innerHTML=B(zh,en);
    a.onclick=e=>{e.preventDefault();open(j%4,false,'map',null,CoastMaps[j>>2])};
    last.after(' · ',a);last=a;
  }
  const q=new URLSearchParams(location.search);
  const region=CoastMaps.find(r=>q.get('place')===r.key);
  if(region||q.get('place')==='kinkaid')window.addEventListener('load',()=>setTimeout(()=>{
    document.querySelectorAll('.cwin').forEach(w=>w._cwApi?.hide());
    open(Number(q.get('poi')||0),q.get('mymap')==='1',q.get('layer'),q.get('view'),region);
    if(region&&q.get('web')==='1'){CW.show();CW.openSite(catalog.docs[active].site)}
    if(q.has('from')&&q.has('to'))startRoute(+q.get('from'),+q.get('to'));
    else if(!region&&/^[1-6]-[1-3]$/.test(q.get('guide'))){CW.show();openKCSection(CW,'kinkaid','#level-'+q.get('guide'))}
  },50));
  return {coast:(i,section)=>open(i%4,false,'map',section,CoastMaps[i>>2]),draw,open,leave,openGuide,reviewCount:i=>original.reviews[i].length,url:()=>active<0?'':location.href.split(/[?#]/)[0]+'?place='+(coast?coast.key:'kinkaid')+'&poi='+active+(mode==='mymap'?'&mymap=1':'')+(layer==='map'?'':'&layer='+layer)+(mode==='route'?'&from='+route.from+'&to='+route.to:'')+(detailMode?'&view='+detailMode:'')};
})();
