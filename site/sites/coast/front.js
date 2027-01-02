// Each site keeps its own masthead, menus and sidebars across article routes.
window.coastFront=(app,i,d,place,record,footer,story)=>{
 const img=(key,alt='',cls='')=>'<img class="'+cls+'" alt="'+alt+'" src="../coast/art/'+key+'.webp">';
 const link=(href,body)=>'<a href="'+href+'" '+(href===place?'class="maplink"':'')+'>'+body+'</a>';
 const nav=items=>'<nav>'+items.map(([href,label])=>link(href,label)).join('')+'</nav>';
 const home=['index.html','Home'],map=[place,'Directions'];
 const zoom=(key,alt)=>'<button class="enlarge" title="Click to enlarge">'+img(key,alt)+'</button>';
 const close='<button class="exit">Close [X]</button>';
 const other=['blackcypress','ponceinn','spring360','cypresslog','democracy','harborhistory','globewatch','pierlaunch'];
 const nearby=other.map((site,n)=>n!==i&&(n>>2)===(i>>2)?link('../'+site+'/index.html',Coast09.docs[n].t):'').filter(Boolean);
 const {articles,key,id,pos,headline,p,q,photo,noteBox,fare}=story||{};
 const heading=story?'<h2>'+headline+'</h2>':'';
 const text=story?'<p>'+p+'</p><p>'+q+'</p>':'';
 function turn(offset){
   const [route,label]=articles[(pos+offset+4)%4];
   return link('#'+route,offset>0?label+' &raquo;':'&laquo; '+label);
 }
 const paging=story?'<div class="leafLinks">'+turn(-1)+turn(1)+'</div>':'';
 const end=story?noteBox+fare+paging:'';
 function journal(){
   const date=['Monday, October 5','Saturday, September 26','Saturday, July 18','Sunday, March 8'][pos];
   return '<h4>'+date+', 2009</h4>'+heading+'<p>'+p+'</p>'+photo+'<p>'+q+'</p>'+noteBox+
     '<p class="byline"><small>Posted by Ellen at '+link('#'+key,['7:42 PM','4:16 PM','9:20 AM','6:02 PM'][pos])+' &nbsp; '+img('pencil')+'</small></p>'+
     '<div class="leafLinks">'+(pos?turn(-1):'')+link('index.html','Home')+(pos<3?turn(1):'')+'</div>';
 }
 const accession=['62-118','64-210','PC-73','57-04'];
 function archiveTitle(){
   return 'Collections &gt; '+link('index.html','Democracy Point')+' &gt; '+accession[pos]+heading;
 }
 function catalogRows(){
   const j=pos||0;
   return ['Identifier|'+accession[j],'Date|'+['May 1962','Oct. 10, 1964','1969 (postmark)','1957'][j],
     'Location|San Pedro, Calif.','Credit|'+['Works Office','Unknown','Private collection','Studio photograph'][j],
     'Format|'+['Gelatin silver print','35 mm slide','Postcard','Photographic print'][j],
     'Collection|'+['Point Construction Club','Dedication Day','Harbor Views','Design Studies'][j],
     j?'Series|Democracy Point':'Box|6, Folder 18'];
 }
 function theatre(){
   const admission=location.hash==='#admission';
   const scenes=key==='show'?'<ol>'+Coast09.scenes.map((name,j)=>'<li>'+link('#scene-'+(j+1),name)+'</li>').join('')+'</ol>':'';
   return '<header>'+link('index.html',img('marquee','Fountain of Youth Cyclorama'))+'</header>'+
     '<div class="playbill"><section>'+(admission?'<h2>Admission &amp; Show Times</h2>':heading)+
     (scenes?'<p>'+p+'</p>'+scenes:admission?'<p>Doors open at 9 a.m. Please purchase tickets at the lobby window. Allow twenty minutes for the program.</p>':text)+
     noteBox+fare+'</section><div>'+photo+'<center>'+link('index.html','Watch the show &raquo;')+' &nbsp; | &nbsp; '+link('#survey','Underwater survey')+'</center></div></div>'+
     '<nav>'+[['#show','show','The Show'],['#admission','admit','Admission'],['#case','exhibits','Exhibits'],[place,'find','Find Us']].map(([href,k,alt])=>link(href,img(k,alt))).join('')+'</nav>'+
     '<div class="stub">Shows every half hour &bull; 9:00 am &ndash; 4:30 pm<br>Adults $4 &nbsp; Children $2</div>'+paging;
 }
 const h=[
 ()=>'<header>'+img('preserve','Black Cypress Thermal Swamp Preserve')+'</header><div class="crumb">Home » Parks » Black Cypress <span style="float:right">'+link(place,'Map')+' &nbsp; | &nbsp; <button id="contact">Contact Us</button></span></div>'+
 '<div class="three"><div class="sidebar">'+nav([...(story?[home]:[]),['#home','Plan Your Visit'],['#walk','Trail Conditions'],['#wildlife','Plants & Animals'],['#waters','Spring Survey'],['../cypresslog/index.html','Volunteer']])+
 '<hr>'+img('pdf')+' <button data-print>Print trail guide</button><p>'+link(place,'Trail map & directions')+'</p><b>Nearby attractions</b><p>'+nearby.slice(0,2).join('<br><br>')+'</p></div>'+
 '<section>' + (story ? heading+photo+text+end : '<h2>The springs at Black Cypress</h2>'+zoom('spring','Blue Cathedral Spring at first light')+'<center><i>Blue Cathedral Spring at first light.</i></center><p>'+img('gator','American alligator','float')+'Follow the boardwalk through a stand of bald cypress to see one of Florida’s deepest springs.</p><p>The spring vents warm, clear water from the Floridan aquifer and helps support a rare community of plants and animals found in our county’s thermal swamps.</p>'+link('#waters','2008 spring survey »')+'') + '</section>'+
 '<aside><h3>Ranger Station</h3><div><b>October 5, 2009</b><p>'+img('caution','','warn')+'North boardwalk open. West canoe trail closed.</p><table><tr><th>Open daily</th><td>8 am to 6 pm</td></tr><tr><th>Ranger walk</th><td>Saturday<br>8:30 am</td></tr></table><hr>'+img('egret','Heron insignia','badge')+'<b>Sarasota County<br>Natural Resources</b><br>'+d.address+'<br>'+d.phone+'</div></aside></div>',
 ()=>'<header>'+img('inn','Hotel Ponce de Leon, Mineral Baths • North Port, Florida')+'</header>'+
 nav([home,['#rooms','Guest Rooms'],['#baths','The Baths'],map,['#album','Family Album']])+
 '<div class="pair">' + (story ? '<div class="albumLeaf">'+photo+'<div class="desk">'+img('phone')+' Reservations &nbsp; '+d.phone+'</div></div><section>'+heading+text+end : '<div class="prints">'+zoom('bath','The bathing pavilion')+zoom('room','A garden room')+link('#album','View our photo album')+'</div>'+
 '<section><h2>Come stay with us!</h2><i>Twenty quiet rooms on Spring Run,<br>just a short walk from the mineral baths.</i>'+img('signature','Margaret & Jim','signoff')+
 '<div class="reservation">'+img('phone')+'<b>Reservations<br>'+d.phone+'</b></div><div class="coupon"><b>Fall Special</b><br>Garden rooms from $68<br><button data-print>Print this coupon</button><br><small>Through November 30, 2009</small></div>') + '</section></div>',
 theatre,
 ()=>'<div class="blogbar">'+img('blogger','Blogger')+' <form id="lookup"><input aria-label="Search Blog" placeholder="Search Blog"><button>Go</button></form> | '+link('#gauge','Gauge book')+' | '+link('#garden','Older Post »')+'</div>'+
 '<header>'+img('orchid')+'<h1>Notes from the Gauge</h1><i>Volunteers at Black Cypress Field Station &nbsp; • &nbsp; North Port, Florida</i></header>'+
 '<div class="pair"><section>' + (story ? journal() : '<h4>MONDAY, OCTOBER 5, 2009</h4><h2>'+link('#home','A little volcano of sand')+'</h2>Bill and I got out to Seven Sisters just before eight. Watch the sand at the bottom of the pool. It moves in little spurts.'+zoom('sand','S-4, Saturday morning')+'<i>S-4, Saturday morning.</i><p>Surface 31.6°C. Three inches down, 34.1°C.</p><small>Posted by Ellen at '+link('#home','7:42 PM')+' &nbsp; '+link(place+'&amp;view=reviews','3 visitor reviews').replace('<a ','<a id="reviews" ')+' '+img('pencil')+'</small><hr><h4>SATURDAY, OCTOBER 3, 2009</h4><h2>'+link('../blackcypress/index.html#wildlife','Gator on the east bank')+'</h2>A young gator was sunning on the east bank this morning, about four feet long.') + '</section>'+
 '<aside><h3>About Me</h3>'+img('ellen','Ellen M.')+'<br><b>Ellen M.</b><br>'+link('#orchid','My orchid notes')+'<hr><h3>Blog Archive</h3><details open><summary>2009</summary>'+nav([...(story?[home]:[]),['#home','October • Sand boil'],['#gauge','September • Gauge book'],['#orchid','July • One bloom'],['#garden','March • Garden wall']])+'</details><hr><h3>Followers (14)</h3>'+img('readers','Our readers')+'</aside></div>',
 ()=>'<div class="civic">Los Angeles Harbor &nbsp; | &nbsp; Visitor Information <form id="lookup"><label>Search: <input></label><button>Go</button></form></div>'+
 '<header>'+img('city','Monument to Democracy • San Pedro, California')+'</header>'+nav([home,['#home','Visit'],['#figures','History'],['#globe','Globe Gallery'],['#rotunda','Education'],map])+
 '<div class="pair">' + (story ? '<section class="bulletin">'+heading+photo+text+end+'<button data-print>'+img('print')+' Printable Page</button></section>' : '<div><div id="slide"></div><div class="slides"><i id="caption"></i>'+[1,2,3,4].map(n=>'<button>'+n+'</button>').join('')+'<button title="Play">&#9654;&#65038;</button><button title="Pause">&#10073;&#10073;</button></div></div>'+
 '') + '<aside><h3>Plan Your Visit</h3><table><tr><th>Hours:</th><td>Daily 9 am – 5 pm</td></tr><tr><th colspan="2">'+link('#globe','Gallery tickets:')+'</th></tr><tr><td>Adults</td><td>$6</td></tr><tr><td>Children (ages 6–15)</td><td>$3</td></tr></table>'+link(place,img('street','Location map')+'View Larger Map »')+'</aside></div>'+
 '<div class="news"><section><h2>45th Anniversary</h2>'+img('build','The monument under construction')+'This year marks the 45th anniversary of the dedication of the Monument to Democracy.<p>'+link('../harborhistory/index.html#opening','Learn about the dedication »')+'</p></section><section><h2>Visitor Bulletin</h2><b>Oct. 5, 2009</b><p>East elevator in service. Please allow extra time for gallery access while final repairs are completed on the west elevator.</p><button data-print>'+img('print')+' Printable Page</button></section></div>',
 ()=>'<header>'+img('ship')+'<h1>San Pedro Harbor Archives</h1><i>A Digital Repository of the Harbor Historical Society</i></header>'+
 nav([...(story?[home]:[]),['#home','Browse Collections'],['#model','Early Models'],['#opening','Dedication'],['#card','Postcards']])+
 '<section>' + (story ? archiveTitle() : 'Photographs &gt; Democracy Point &gt; 62-118<h2>Raising the frames, 1962</h2>') + '<div class="pair"><div><div id="tools">'+['Zoom In','Zoom Out','Rotate Left','Rotate Right','Fit Image'].map((v,j)=>'<button>'+img(['plus','minus','undo','redo','fit'][j])+v+'</button>').join('')+'</div><div id="viewer">'+(story?'<img src="../coast/'+id+'.jpg" alt="'+photosTitle(id)+'">':img('frames','Raising the frames, 1962'))+'</div><button id="full">View full size</button> &nbsp; | &nbsp; <button data-print>Print record</button></div>'+
 '<table><tr><th colspan="2">Item Details</th></tr>'+catalogRows().map(v=>'<tr><th>'+v.replace('|','</th><td>')+'</td></tr>').join('')+'</table></div>'+(story?'<div class="description">'+text+end+'</div>':'')+'<hr><b>Related Photographs in this Collection:</b><div class="related">'+[23,21,22,20].filter(n=>n!==(id??20)).map(n=>link('#photo-'+n,'<img src="../coast/'+n+'.jpg" alt="">'+photosTitle(n))).join('')+'</div></section>',
 ()=>'<header>'+img('globe')+img('mast','Friends of the Globe, San Pedro, CA')+img('lamp')+'</header><div class="pair">'+nav([home,['#home','Lamp Watch'],['#stairs','Stair Tour'],['#shelter','Civil Defense'],['#lookout','Ship Log'],[place,'Find Us'+img('mail')]])+
 '<section>' + (story ? heading+'<div class="watch">'+photo+'<p>'+p+'</p><p>'+q+'</p></div>'+end : '<h2>'+img('new','New!')+' South bank still out</h2><div class="photos">'+zoom('dark','Lamp outage on the Point')+'<div>'+link('#stairs',img('inside','Spiral stairs')+'Stair Tour')+link('#shelter',img('bunker','Shelter')+'Civil Defense')+'</div></div><b>Oct. 3, 2009 — 8:15 PM</b><br>I took this from the pier tonight. The west side is lit again, but the south bank is still dark.<center><button id="full">Click to enlarge</button> &nbsp; | &nbsp; '+link('#home','Read the maintenance log')+'</center>') + '</section></div>'+
 '<div class="hits">Visitors: <kbd>004728</kbd>'+img('guest')+' <button id="sign">Sign my Guestbook</button> Last updated 10/05/09</div>',
 ()=>'<header>'+img('launch','Point Launch Harbor Tours, Only $12!')+'</header>'+nav([home,['#tickets','Cruise Times'],['#route','On the Water'],['#cafe','Landing Cafe'],map])+
 '<div class="pair"><section>' + (story ? heading+photo+text+end : '<h2>All aboard!</h2>See the sights of San Pedro on a 45 minute harbor cruise.<br>Boats leave from 22nd Street Landing.<div class="snaps">'+zoom('lion','Sea lion')+zoom('patrons','Passengers')+zoom('cafe','Landing Cafe')+'</div>'+link('#route','More photos »')+'') + '</section>'+
 '<aside>'+img('life')+'<h3>Sailing<br>Schedule</h3><table><tr><td>Wed – Fri</td><td>11, 1 & 3</td></tr><tr><td>Sat – Sun</td><td>Hourly 10–4</td></tr><tr><td>Adults $12</td><td>Kids $6</td></tr></table><button data-print>Print Schedule</button><br>'+d.phone+'</aside></div>'+
 '<div class="promo">'+img('chart','22nd Street Landing')+link(place,'Get directions »')+link('#cafe',img('coffee')+'Free coffee<br>with your ticket at the Landing Cafe')+'</div>'
 ];
 function photosTitle(n){return Coast09.photos[n][1]}
 app.classList.add('front');
 app.innerHTML=h[i]()+record+'<div class="near">'+nearby.join(' &nbsp; | &nbsp; ')+'</div>'+footer;
 const $=s=>app.querySelector(s);
 if(story){
   app.classList.add('inside');
   const current=location.hash==='#admission'?'admission':key;
   app.querySelectorAll('nav a').forEach(a=>{
     if(a.getAttribute('href')==='#'+current)a.setAttribute('aria-current','page');
   });
   const brand=$('header');
   if(brand&&!brand.querySelector('a')){
     const back=document.createElement('a');
     back.href='index.html';back.title='Home';back.className='brand';
     back.append(...brand.childNodes);brand.append(back);
   }
 }
 function dialog(html){
   const b=document.createElement('dialog');b.innerHTML=close+html;
   b.querySelector('.exit').onclick=()=>b.close();b.onclose=()=>b.remove();
   app.append(b);b.showModal();return b;
 }
 app.querySelectorAll('[data-print],#print,#paper').forEach(el=>el.onclick=()=>{
   if(el.id==='paper')document.body.classList.add('paper');
   if(el.hasAttribute('data-print'))document.body.classList.add('slip');
   window.print();
 });
 window.onafterprint=()=>document.body.classList.remove('paper','slip');
 app.onclick=e=>{
   const result=e.target.closest('dialog a');
   if(result)result.closest('dialog').close();
   const im=e.target.closest('.enlarge img');
   if(im)dialog(im.outerHTML);
 };
 app.querySelectorAll('.maplink').forEach(a=>a.onclick=e=>{
   const target=$('#map');
   if(target){e.preventDefault();target.click()}
 });
 if($('#contact'))$('#contact').onclick=()=>dialog('<h3>Ranger Station</h3><p>'+d.address+'<br>'+d.phone+'<br>'+d.hours+'</p>');
 if($('#lookup'))$('#lookup').onsubmit=e=>{
   e.preventDefault();const q=$('#lookup input').value.toLowerCase().trim();
   const box=dialog('<h3>Search results</h3>');
   const results=docsForSearch(q);
   box.insertAdjacentHTML('beforeend',results.map(([url,name])=>'<p>'+link(url,name)+'</p>').join('')||'No matches found.');
 };
 function docsForSearch(q){
   const terms=Coast09.docs.flatMap((doc,j)=>j>>2===i>>2?[[ '../'+doc.site+'/index.html',doc.t,doc.s],...Coast09.photos.map(([k,title,tags],n)=>k===j?['../'+doc.site+'/index.html#photo-'+n,title,tags]:null).filter(Boolean)]:[]);
   if(story)terms.unshift(...articles.map(([route,label,title,p,q])=>['#'+route,title,[label,p,q].join(' ')]));
   return terms.filter(row=>row.join(' ').toLowerCase().includes(q));
 }
 let timer;
 if(i===4&&!story){
   let n=0;const btns=app.querySelectorAll('.slides button');
   const slide=j=>{
     n=j;$('#slide').innerHTML=n?'<button class="enlarge"><img src="../coast/'+(16+n)+'.jpg" alt="'+photosTitle(n+16)+'"></button>':zoom('harbor','Democracy Point');
     $('#caption').textContent=n?photosTitle(n+16):'Democracy Point from the Main Channel';
     btns.forEach((b,k)=>b.classList.toggle('chosen',k===n));
   };
   btns.forEach((b,j)=>b.onclick=()=>{clearInterval(timer);if(j<4)slide(j);if(j===4){slide((n+1)%4);timer=setInterval(()=>slide((n+1)%4),4000)}});
   slide(0);
 }
 if(i===5){
   let angle=0,scale=1;const v=$('#viewer'),im=v.firstChild;
   app.querySelectorAll('#tools button').forEach((b,j)=>b.onclick=()=>{
     if(j===4){scale=1;angle=0}
     else if(j<2)scale=Math.max(.5,Math.min(4,scale*(j ? .8 : 1.25)));
     else angle+=(j===2?-90:90);
     im.style.width=scale*100+'%';im.style.transform='rotate('+angle+'deg)';
     v.scrollTo((v.scrollWidth-v.clientWidth)/2,(v.scrollHeight-v.clientHeight)/2);
   });
   $('#full').onclick=()=>dialog('<img src="'+im.src+'" alt="">');
 }
 if(i===6){
   if(!story)$('#full').onclick=()=>dialog(img('dark'));
   $('#sign').onclick=()=>{
     const b=dialog('<h3>Guestbook</h3><form><label>Leave a local note<br><textarea required maxlength="300"></textarea></label><button>Sign</button></form><pre></pre>');
     const log=b.querySelector('pre');
     try{log.textContent=localStorage.globeNotes||''}catch{}
     b.querySelector('form').onsubmit=e=>{
       e.preventDefault();const field=b.querySelector('textarea');
       log.textContent=field.value+'\n'+log.textContent;field.value='';
       try{localStorage.globeNotes=log.textContent}catch{}
     };
   };
 }
 return ()=>{clearInterval(timer);app.onclick=null;app.classList.remove('front','inside');document.body.classList.remove('slip','paper')};
};
