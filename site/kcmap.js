// The local Google Maps view and the voluntary park survey use one camera.
// Surface search results are entrances. The six sheets are a separate My Map.
window.KCMap=(function(){
  'use strict';
  const $=id=>document.getElementById(id),T=(z,e)=>LANG.mode()==='en'?e:z;
  const {floors}=KCLevels, {aerial}=KCSurvey;
  const root=$('body').appendChild(document.createElement('section'));
  root.hidden=true;root.id='kcLocal';root.dataset.nolang='';
  const pin=$('mappane').appendChild(document.createElement('button'));
  pin.id='kcPin';pin.hidden=true;pin.title='Kinkaid Caverns · 金凯德洞窟';pin.innerHTML=marker('A');
  const geo=()=>D.projFwd([-111.891,36.066]);
  let active=-1,layer='map',level=0,observer,view,zoomLocal,transform,frame,labels=false,language;
  const entrances=[[759,669],[793,654]],letters=['A','B'];
  const photos=[[8,9,10,11,18,19,16,25,26,27,28],[0,1,2,3,4,5,6,7],[24,12,13,14,15,17],[20,21,22,23]];
  const src=id=>'sites/kinkaid/photos/'+id+'.jpg';
  const btn=(cmd,txt,cl='')=>'<button type="button" data-k="'+cmd+'" class="'+cl+'">'+txt+'</button>';
  const floorName=f=>f.id+'. '+T(f.zh,f.en);
  const name=i=>T(KC09.docs[i].zh,KC09.docs[i].t);
  const get=s=>root.querySelector(s);
  const selected=()=>floors[level-1];
  const surveyLink=()=>btn('level:all',T('金凯德地下城 · 六层测绘图','Kinkaid Caverns · Six survey sheets')+' »');
  // Anonymous tracing. Numbers refer to notes on the copy, not verified depths.
  const traces=[
    ['七','VII','从勘测终点折回东暗渠。原图在同一位置标作检修道。','The line doubles back along the east drain, marked as a service passage on sheet 6.',
     'M838 927H889L916 900H973L983 911H1034L1064 930H1108L1134 914H1187M1034 911V966H937V927',1084,930],
    ['八','VIII','两组平行短线可能是梯级。转角处有半个水位数字。','The paired strokes may be steps. Half a water mark survives at the bend.',
     'M937 966L909 978H873V992H820L798 970H752L732 990H689M873 992V1008H848L839 999M913 972l5 10m-12 -8l5 10m-13 -6v10m-7 -10v10',820,992],
    ['九','IX','西井下画了两道回廊，外圈被纸上的折痕截断。','Two galleries ring a western shaft. A fold cuts off the outer arc.',
     'M689 990L670 971 643 976 628 965H569L548 947 551 920 579 902H625L648 923V948L628 965M579 902L557 889 520 895 505 917 509 939M583 918H615L629 933 616 949H582L570 934Z',550,929],
    ['十','X','铅笔线穿过一个空白区。抄图人把这里叫作北仓。','A pencil line crosses a blank area called North Stores by the copyist.',
     'M625 902L644 883H691L729 845H777L811 811H868V833H911M690 883V851H662V829H698V851H690M742 845V819H771V845M812 812V836H849V812',742,845],
    ['十一','XI','末端只有一个问号。没有井深、比例尺或接续图号。','The last line ends in a question mark. No shaft depth, scale or adjoining sheet is given.',
     'M911 833H946L972 807H1012L1039 834 1062 811H1096L1132 843H1162M1012 807L1024 793H1076L1089 806M972 807L989 824 977 836H953',1096,811]
  ];
  let trace=0;
  function traceInk(c,k){
    c.save();c.strokeStyle=c.fillStyle='#99291e';c.lineJoin='round';
    traces.forEach(([,roman,,,path,x,y],i)=>{
      const on=trace===1||trace===i+7;
      c.globalAlpha=on?.94:.21;c.lineWidth=on?2/k:1/k;
      c.setLineDash([6/k,3/k]);c.stroke(new Path2D(path));
      if(on){
        c.font='italic bold '+(13/k)+'px Georgia';c.textAlign='center';
        c.fillText(roman+' ?',x,y-8/k);
      }
    });
    c.restore();
  }
  function traceMenu(){
    const t=traces[trace-7];
    get('.kcTrace').style.padding=level===6?'5px':'0';
    get('.kcTrace').innerHTML=level!==6?'':btn('trace:0',T('原图','Original'))+' | '+btn('trace:1',T('民间抄图','Tracing'))+' '+traces.map(([z,e],i)=>btn('trace:'+(i+7),T(z,e))).join(' · ')+
      (trace?'<div style="color:#892a19;margin-top:3px">'+(t?T(t[2],t[3]):T('红虚线据无署名抄本描绘。七至十一的编号存疑。','Unsigned copy in red. Levels VII–XI are disputed.'))+'</div>':'');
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
  function setLevel(v){
    trace=0;level=v==='all'?'all':floors[Number(v)-1]?.id||0;
    if(level&&layer==='sat')layer='map';
  }
  function open(i,f=0,type='map'){
    if(!Number.isInteger(i)||!KC09.docs[i])i=0;
    Coulee.leave();closeInfo();$('tip').hidden=true;$('linkbox').hidden=true;
    if(window.GM09&&GM09.isDirectionsOpen())GM09.showFactions();
    active=i;labels=false;layer=['sat','ter'].includes(type)?type:'map';setLevel(f);
    $('q').value=level?T('金凯德地下城','Kinkaid underground city'):name(i);mount();
  }
  function list(){
    const heading=txt=>'<div class="cf-head"><b>'+txt+'</b></div>';
    let html=heading(T('搜索结果','Search results')+' &nbsp; 1 – 2');
    if(!level){
      const hours=['8:00 am – 6:00 pm','9:00 am – 5:00 pm','8:00 am – 8:00 pm','9:00 am – 5:00 pm'];
      for(const [i,letter] of [[0,'A'],[2,'B']]){
        const row=i===2?active===2:active!==2;
        html+='<div class="cf-row '+(row?'active':'')+'">'+marker(letter)+'<div><b>'+btn('pick:'+i,name(i))+'</b><br>'+T('南缘','South Rim')+', Kinkaid Junction, AZ<br>'+hours[i]+'<br>'+btn('site:'+i,KC09.docs[i].host,'kcSite')+
          (i?'':'<br>'+btn('pick:1',name(1))+' · '+btn('pick:3',T('百年展','Centennial')) )+'</div><img data-k="pick:'+i+'" src="'+src(i?15:9)+'" alt=""></div>';
      }
      html+=heading(T('我的地图','My Maps'))+'<div class="kcText"><b>'+surveyLink()+'</b><br>Kinkaid Historical Association<br><small>Rev. 7/09 · '+T('共六张，含不开放区域','6 sheets, incl. closed areas')+'</small></div>';
    }else{
      html=heading(T('我的地图','My Maps'))+'<div class="kcText"><b>'+surveyLink()+'</b><br>Kinkaid Historical Association<br><small>Rev. 7/09 · '+T('示意图，不作导览用','Schematic. Not for route finding')+'</small></div>';
      html+=floors.map(f=>'<div class="kcItem '+(f.id===level?'active':'')+'"><i style="background:'+f.color+'"></i>'+btn('level:'+f.id,floorName(f))+'<small>−'+f.depth+' m</small></div>').join('');
      const f=selected();
      if(!f)html+=KCLevels.section()+'<div class="kcText">'+btn('level:6',T('第六图附记 · 民间十一层抄本','Sheet 6 · Disputed eleven-level copy'))+'</div>';
      if(f){
        html+='<div class="kcText">'+T(f.cn,f.note)+'</div>'+f.sites.map(([x,y,z,e,id],j)=>'<div class="kcStop">'+marker('ABCD'[j])+btn('stop:'+j,T(z,e))+'<img src="'+src(id)+'" data-k="stop:'+j+'" alt=""></div>').join('');
      }
      html+='<div class="kcText">'+T('实线：主廊　虚线：支测线　方框：换层点。深度自洞口起算。','Solid: main passage. Dashed: side survey. Square: stair landing. Depths from cave entrance.')+'<br>'+btn('surface','« '+T('返回地表','Back to surface'))+'</div>';
    }
    get('.cf-list').innerHTML=html+'<div class="cf-foot">'+btn('regional','« '+T('返回大地图','Regional map'))+'</div>';
    get('.kcMini').innerHTML=level==='all'?KCLevels.section():'';
    get('.kcToolbar').innerHTML=btn('regional','« '+T('大地图','Region'))+' | '+(level?btn('surface',T('地表','Surface'))+' <select aria-label="Survey"><option value="all">'+T('六层总图','All six levels')+'</option>'+floors.map(f=>'<option value="'+f.id+'" '+(level===f.id?'selected':'')+'>'+floorName(f)+'</option>').join('')+'</select>':surveyLink())+' | '+btn('toggle',T('列表','Results'));
    get('.cf-list').scrollTop=0;
    traceMenu();
    const dropdown=get('select');if(dropdown)dropdown.onchange=()=>sheet(dropdown.value);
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
      '<div class="kcTrace" style="position:absolute;top:38px;right:7px;max-width:min(285px,72%);font-size:12px;background:white;box-shadow:0 0 0 1px #888"></div><div class="kcMini"></div><div class="cf-iw" id="kcPlace"  hidden></div><div class="cf-scale"><div></div><div></div></div><small class="cf-copy">©2009 Google − '+T('地图数据','Map data')+' ©2009 Google</small></div>';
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
    if(!level&&layer!=='sat')place(active);
  }
  function setup(){
    const w=view.clientWidth,h=view.clientHeight;
    const lo=Math.max(w/1536,h/(level?2110:1024));
    zoomLocal.extent([[0,0],[w,h]]).translateExtent([[0,0],[1536,level?2110:1024]]).scaleExtent([lo,Math.max(16,lo*3)]);
  }
  function focus([x,y],scale,withBox=false){
    const w=view.clientWidth,h=view.clientHeight,[lo,hi]=zoomLocal.scaleExtent(),k=Math.max(lo,Math.min(hi,scale));
    const cy=withBox?Math.min(h-42,Math.max(h*.63,get('#kcPlace').offsetHeight+92)):h*(level==='all'&&w<620&&h>500?.42:.5);
    const t=d3.zoomIdentity.translate(w/2,cy).scale(k).translate(-x,-y);
    d3.select(view).call(zoomLocal.transform,zoomLocal.constrain()(t,[[0,0],[w,h]],zoomLocal.translateExtent()));
  }
  function center(){
    const w=view.clientWidth,h=view.clientHeight;
    if(level){
      const [a,c,b,d]=KCLevels.sheetRect(selected());
      focus([(a+b)/2,(c+d)/2],Math.min((w-(w<620?24:60))/(b-a),(h-(w<620?110:70))/(d-c)));
    }else if(layer==='sat')focus([768,512],Math.max(w/1536,h/1024));
    else focus([776,672],Math.max(1.15,Math.min(2.7,w/390)),!get('#kcPlace').hidden);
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
    const f=selected();
    const entries=f?f.sites:level?[[759,669],[877,694],[983,756],[494,785],[610,876],[937,966]]:entrances;
    get('.kcPins').innerHTML=entries.map(([x,y,z,e],i)=>{
      const cmd=f?'stop:'+i:level?'level:'+(i+1):'pick:'+(i*2);
      const label=f?T(z,e):level?floorName(floors[i]):name(i*2);
      return '<button class="cf-loc" data-k="'+cmd+'" title="'+label+'" aria-label="'+label+'" data-x="'+x+'" data-y="'+y+'">'+marker('ABCDEF'[i])+'</button>';
    }).join('');
    get('#kcPlace').hidden=true;
  }
  function sheet(value){
    setLevel(value);$('q').value=level?T('金凯德地下城','Kinkaid underground city'):name(active);root.classList.remove('expanded');list();markers();base(layer);center();
  }
  function bubble(x,y,html){
    const b=get('#kcPlace');b.dataset.x=x;b.dataset.y=y;
    b.innerHTML=btn('hide','×','kcX')+html;b.hidden=false;b.scrollTop=0;schedule();
  }
  function place(i){
    active=i;$('q').value=name(i);root.classList.remove('expanded');list();
    const d=KC09.docs[i],[x,y]=entrances[i===2?1:0];
    bubble(x,y,'<b>'+btn('site:'+i,name(i))+'</b><br><small>'+(LANG.mode()==='en'?d.zh:d.t)+'</small><div>Kinkaid Junction, AZ · '+['8 am – 6 pm','9 am – 5 pm','8 am – 8 pm','9 am – 5 pm'][i]+'</div>'+btn('site:'+i,d.u,'kcSite')+
      '<div class="kcPhotos">'+photos[i].map(n=>btn('photo:'+n,'<img src="'+src(n)+'" alt="'+KC09.photos[n][1]+'">')).join('')+'</div><div class="kcCaption"></div>'+surveyLink()+'<br>'+
      KC09.docs.map((d,j)=>i===j?'':btn('pick:'+j,T(['游客中心','博物馆','温泉','百年展'][j],['Rim','Museum','Baths','Exhibit'][j]))).filter(Boolean).join(' - '));
    focus([x,y],Math.max(1.9,Math.min(3.5,view.clientWidth/300)),true);
  }
  function stop(i){
    root.classList.remove('expanded');
    const f=selected(),[x,y,z,e,n]=f.sites[i];
    const doc=KC09.photos[n][0];
    bubble(x,y,'<b>'+T(z,e)+'</b> · −'+(n===13?21:f.depth)+' m<div>'+f.en+'</div>'+btn('photo:'+n,'<img class="kcShot" src="'+src(n)+'" alt="'+e+'">')+
      '<div class="kcCaption">'+KC09.photos[n][1]+'</div>'+btn('site:'+doc,name(doc))+'<br>'+
      (level>1?btn('level:'+(level-1),'« '+T('上一层','Up')):'')+' &nbsp; '+(level<6?btn('level:'+(level+1),T('下一层','Down')+' »'):'')+' &nbsp; '+btn('level:all',T('总图','Index')));
    focus([x,y],Math.max(transform.k,4),true);
  }
  function schedule(){if(view&&!frame)frame=requestAnimationFrame(()=>{frame=0;if(view)paint()})}
  function paint(){
    const {x,y,k}=transform,w=view.clientWidth,h=view.clientHeight,cn=get('canvas'),ratio=Math.min(devicePixelRatio||1,2);
    if(cn.width!==Math.round(w*ratio)||cn.height!==Math.round(h*ratio)){
      cn.width=Math.round(w*ratio);cn.height=Math.round(h*ratio);
    }
    const c=cn.getContext('2d');
    c.setTransform(ratio*k,0,0,ratio*k,ratio*x,ratio*y);
    KCSurvey.surface(c,k,layer);
    if(level){
      KCLevels.paper(c,k,selected());
      if(selected())KCLevels.draw(c,k,selected(),true);
      else floors.forEach(f=>KCLevels.draw(c,k,f,false));
      if(level===6&&trace)traceInk(c,k);
    }
    c.setTransform(ratio,0,0,ratio,0,0);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    get('.kcMini').hidden=k>.58||h<475;
    const occupied=[[w-219,0,w,35],[0,0,64,252]];
    // Label type after the 2009 tiles: Arial, white halo, colour by feature class.
    // On the survey scan the halo is paper and the ink is the sheet's brown.
    const styles={
      park:['13px','#3c6b27'],water:['italic 12px','#345e99'],town:['bold 12px','#333'],
      land:['11px','#6b604e'],road:['11px','#5a5a5a'],poi:['11px','#666'],
      sheet:['11px','#3d3122'],stop:['bold 11px','#3d3122']
    };
    const sheetBox=level?KCLevels.sheetRect(selected()).map((v,i)=>v*k+(i%2?y:x)):null;
    const onSheet=(a,b)=>sheetBox&&a>sheetBox[0]&&a<sheetBox[2]&&b>sheetBox[1]&&b<sheetBox[3];
    function label(a,b,text,kind,angle=0,force=false){
      if(a<0||b<0||a>w||b>h)return false;
      const sat=layer==='sat',shield=kind==='shield',ink=kind==='sheet'||kind==='stop';
      c.font=shield?'bold 10px Arial, sans-serif':(styles[kind]||styles.poi)[0]+' Arial, sans-serif';
      const tw=c.measureText(text).width/2+(shield?6:3),th=shield?8:7.5,r=angle*Math.PI/180;
      const ex=Math.abs(Math.cos(r))*tw+Math.abs(Math.sin(r))*th,ey=Math.abs(Math.sin(r))*tw+Math.abs(Math.cos(r))*th;
      if(a-ex<0||a+ex>w||b-ey<0||b+ey>h)return false;
      if(!force&&occupied.some(([xm,ym,xM,yM])=>a+ex>xm&&a-ex<xM&&b+ey>ym&&b-ey<yM))return false;
      occupied.push([a-ex,b-ey,a+ex,b+ey]);
      c.save();c.translate(a,b);c.rotate(r);c.lineJoin='round';c.miterLimit=2;
      if(shield){
        c.fillStyle='#fff';c.strokeStyle='#333';c.lineWidth=1;
        c.beginPath();c.ellipse(0,0,tw,th,0,0,Math.PI*2);c.fill();c.stroke();
        c.fillStyle='#000';c.fillText(text,0,.5);c.restore();return true;
      }
      c.strokeStyle=ink?'rgba(239,231,208,.95)':sat?'rgba(0,0,0,.75)':'rgba(255,255,255,.92)';
      c.lineWidth=ink?3.2:3;c.strokeText(text,0,0);
      c.fillStyle=sat?'#fff':(styles[kind]||styles.poi)[1];
      c.fillText(text,0,0);c.restore();return true;
    }
    const pins=get('.kcPins').children;
    for(const el of pins){
      const a=+el.dataset.x*k+x,b=+el.dataset.y*k+y;
      el.style.left=a+'px';el.style.top=b+'px';occupied.push([a-11,b-35,a+11,b]);
    }
    // 2009 search-result markers carry no map label; only My Maps sheet stops do.
    if(level)for(const [i,el] of Array.from(pins).entries()){
      const a=+el.dataset.x*k+x,b=+el.dataset.y*k+y,text=el.title;
      c.font='bold 11px Arial, sans-serif';
      const off=c.measureText(text).width/2+13,side=level==='all'?(i?1:-1):i%2?1:-1;
      label(a+off*side,b-15,text,'stop')||label(a-off*side,b-15,text,'stop')||label(a,b+10,text,'stop')||label(a,b-44,text,'stop');
    }
    if(selected()&&k>.68)for(const [u,v,z,e] of KCLevels.districts[level-1]){
      label(u*k+x,v*k+y,T(z,e),'sheet');
    }
    if(layer!=='sat'||labels)for(const [u,v,t,kind,min,deg] of KCSurvey.labels){
      const a=u*k+x,b=v*k+y;
      if(k>=min&&!onSheet(a,b))label(a,b,t,kind,deg);
    }
    const box=get('#kcPlace');
    if(!box.hidden){
      const a=+box.dataset.x*k+x,b=+box.dataset.y*k+y;
      const left=Math.max(5,Math.min(w-box.offsetWidth-5,a-box.offsetWidth/2));
      box.classList.toggle('scroll',box.scrollHeight>box.clientHeight+21);
      box.style.left=left+'px';box.style.top=Math.max(32,b-box.offsetHeight-49)+'px';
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
  root.onclick=e=>{
    const cmd=e.target.closest('[data-k]');
    if(!cmd){if(e.target===view)get('#kcPlace').hidden=true;return}
    const [a,b]=cmd.getAttribute('data-k').split(':'),target=d3.select(view);
    if(a==='regional')regional();
    if(a==='toggle')root.classList.toggle('expanded');
    if(a==='in'||a==='out')target.call(zoomLocal.scaleBy,a==='in'?2:.5);
    if(a==='center'){get('#kcPlace').hidden=true;center()}
    if(['N','S','E','W'].includes(a)){
      const step=116/transform.k;
      target.call(zoomLocal.translateBy,({W:1,E:-1}[a]||0)*step,({N:1,S:-1}[a]||0)*step);
    }
    if(a==='trace'){trace=+b;traceMenu();get('#kcPlace').hidden=true;schedule()}
    if(a==='level')sheet(b);
    if(a==='surface')sheet(0);
    if(a==='hide'){get('#kcPlace').hidden=true}
    if(a==='site'){CW.show();CW.openSite(KC09.docs[+b].site)}
    if(a==='stop')stop(+b);
    if(a==='pick')place(+b);
    if(a==='layer'){
      get('#kcPlace').hidden=true;
      const reset=b==='sat'&&level;
      if(reset){setLevel(0);$('q').value=name(active);list();markers()}
      base(b);if(reset)center();
    }
    if(a==='photo'){
      const row=cmd.closest('.kcPhotos');
      if(row){
        const big=row.classList.toggle('large');
        for(const item of row.children)item.hidden=big&&item!==cmd;
        get('.kcCaption').textContent=big?KC09.photos[+b][1]:'';
        row.scrollLeft=0;
      }else cmd.querySelector('img').classList.toggle('big');
      const box=get('#kcPlace');focus([+box.dataset.x,+box.dataset.y],transform.k,true);
    }
  };
  pin.onclick=()=>open(0);
  for(const id of ['dirlink','factlink'])$(id).addEventListener('click',leave,true);
  $('searchform').addEventListener('submit',leave,true);
  document.addEventListener('keydown',e=>{
    if(active<0||e.key!=='Escape'||document.querySelector('.cwin:not([hidden])'))return;
    if(!get('#kcPlace').hidden)get('#kcPlace').hidden=true;
    else if(level)sheet(0);else regional();
  });
  const hint=document.createElement('a');hint.href='#';hint.innerHTML=B('金凯德地下城','Kinkaid Caverns');
  hint.onclick=e=>{e.preventDefault();open(0,'all')};$('hint').append(' · ',hint);
  const q=new URLSearchParams(location.search);
  if(q.get('place')==='kinkaid')window.addEventListener('load',()=>setTimeout(()=>{
    document.querySelectorAll('.cwin').forEach(w=>w._cwApi?.hide());
    open(Number(q.get('poi')||0),q.get('level'),q.get('layer'));
    if(level===6&&[1,7,8,9,10,11].includes(+q.get('trace'))){trace=+q.get('trace');traceMenu();schedule()}
  },50));
  return {draw,open,leave,url:()=>active<0?'':location.href.split(/[?#]/)[0]+'?place=kinkaid&poi='+active+(level?'&level='+level:'')+(level===6&&trace?'&trace='+trace:'')+(layer==='map'?'':'&layer='+layer)};
})();
