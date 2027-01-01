'use strict';
const pages = [
  ['home','Home',108,174], ['rooms','Rooms & Rates',286,222],
  ['breakfast','Breakfast',512,183], ['gallery','Photo Gallery',698,211],
  ['directions','Directions',913,186], ['contact','Contact Us',1102,193]
];
const rooms = [
  ['falls','The Falls Suite',129,'Our most spacious room, with a king size four poster bed, a cozy sitting area and a wonderful view of the water through the window.',
   'The corner window faces the falls. Leave it open an inch at night and you’ll hear the water. There’s a private bath with a tub and shower.'],
  ['sagebrush','The Sagebrush Room',95,'A comfortable room with a pine queen bed, blue floral bedspread and a warm lamp for reading in the evening.',
   'This room is on the garden side, away from the stairs. It has its own shower and a shelf of old Westerns. Ask Jim if you’d like to borrow one for the road.'],
  ['bunkhouse','The Bunkhouse',85,'A cozy, rustic room in our upstairs attic, with two separate twin beds, green plaid covers and lots of pine character.',
   'A favorite with fishing buddies. The stairs are steep and the ceiling slopes down over the beds. Your bathroom is across the landing.']
];
const photos = [
  ...rooms.map(r=>[r[0],r[1]]), ['inn','Our house from the lawn'], ['porch','The porch in July'],
  ['dining','Breakfast table set for three'], ['pancakes','Linda’s blueberry pancakes'], ['country','Jim’s country breakfast'],
  ['dryfalls','The falls in summer'], ['coulee_rim_2009','A stop at the rim'], ['coulee_umatilla_rock','Umatilla Rock'], ['coulee_winter_ice','Ice on the canyon walls']
];
const photo = i => (i<9 ? '' : '../../wiki/mb/')+photos[i][0]+'.jpg';
const main=document.querySelector('main'), nav=document.querySelector('nav');
function menu(){
  const narrow=matchMedia('(max-width:720px)').matches;
  nav.innerHTML=pages.map(([key,title,x,w],i)=>{
    const scale=narrow ? 98.2/(i<3?579:590) : 100/1189;
    return `<a href="#${key}" aria-label="${title}" style="width:${w*scale}%;aspect-ratio:${w}/48;background-size:${140200/w}% auto;background-position:${100*x/(1402-w)}% 39%"><span>${title}</span></a>`;
  }).join('');
}
menu();
matchMedia('(max-width:720px)').addEventListener('change',menu);
const note='<a class="note click" href="#contact"><img src="note.jpg" alt="Call for reservations (509) 555-0148 or e-mail us"></a>';
const signature='<img class="sign" src="sign.jpg" alt="Jim &amp; Linda">';
const snapshot=i=>`<a class="click" href="#photo-${i}"><img class="photo" src="${photo(i)}" alt="${photos[i][1]}"></a>`;
const reserve='<p class="center"><a href="#contact">Ask about a reservation</a> &nbsp; or call (509) 555-0148</p>';
const views={
  home:()=>`<div class="columns"><div><div class="intro">
    <h1>Welcome to Coulee Falls!</h1>
    <p>Come stay with us just minutes from Dry Falls. Enjoy a quiet night, a home-cooked breakfast and the sound of the falls from our porch.</p>
    ${signature}</div><hr><div class="rooms"><h2>Our Guest Rooms</h2>
    ${rooms.map(([id,title,rate,desc],i)=>`<article class="room">
      <a class="crop" href="#photo-${i}" aria-label="Photograph of ${title}"></a>
      <div class="info"><h3>${title}</h3><strong>$${rate} per night</strong><p>${desc}</p>
      <a href="#photo-${i}" aria-label="More photos of ${title}">More photos</a></div></article>`).join('')}
    </div></div>
    <aside>${note}<hr><h2>From Our Kitchen</h2>
    <a href="#photo-6" class="crop" aria-label="Blueberry pancakes"></a>
    <a href="#photo-7" class="crop second" aria-label="Eggs and bacon"></a>
    <p>A full country breakfast is served from 7 to 9 a.m.</p>
    <a href="#breakfast" class="click"><img src="menu.jpg" class="menu" alt="See our menu"></a></aside></div>`,
  rooms:()=>`<h1>Our Guest Rooms &amp; Rates</h1><hr>
    <p class="center">2009 rates for one or two guests, including breakfast. Local tax is extra.</p>
    ${rooms.map(([id,title,rate,desc,detail],i)=>`<article>${snapshot(i)}<div>
    <h2>${title}</h2><strong>$${rate} per night</strong><p>${desc}</p><p>${detail}</p><p><a href="#ask-${i}">Inquire about this room</a></p></div></article>`).join('')}
    <hr><p>Check in between 3 and 7 p.m. Please call if you’re running late. Check out by 11 a.m. We take cash or a personal check. No smoking indoors, please. If your plans change, kindly give us two days’ notice.</p>${reserve}`,
  breakfast:()=>`<h1>From Our Kitchen</h1><hr>
    <p class="center">Breakfast is on the table from 7 to 9 a.m. Coffee is ready at half past six.</p>
    <article>${snapshot(6)}<div><h2>Blueberry mornings</h2>
    <p>Linda folds the berries into buttermilk batter just before it goes on the griddle. There’s a little pitcher of warm syrup for every plate and extra butter on the table.</p></div></article>
    <article>${snapshot(7)}<div><h2>Jim’s country breakfast</h2><p>Two eggs, crisp bacon, buttered toast and a spoonful of chives from the kitchen garden. Jim will trade you the bacon for fried potatoes if you like.</p></div></article>
    <article>${snapshot(5)}<div><h2>Before you turn in</h2><p>Let us know which breakfast you’d like, and whether you drink coffee, tea or apple juice. If you’re heading out to fish before sunrise, we can leave a sack with a muffin, an apple and a hard-boiled egg.</p></div></article>${reserve}`,
  gallery:()=>`<h1>Our Photo Album</h1><hr><div class="photos">${photos.map((item,i)=>`<figure>${snapshot(i)}<a href="#photo-${i}">${item[1]}</a></figure>`).join('')}</div>`,
  directions:()=>`<h1>Finding Coulee Falls</h1><hr><article>${snapshot(3)}<div><h2>Look for the green roof</h2>
    <p><b>Coulee Falls Bed &amp; Breakfast</b><br>17 Rim View Road<br>Coulee City, WA 99115</p>
    <p>From Coulee City take US 2 west to State Route 17. Turn south toward Dry Falls. Take Rim View Road just before the overlook and follow the gravel drive to the white porch. Guest parking is beside the lilacs.</p></div></article>
    <article>${snapshot(9)}<div><h2>At the falls</h2><p>Coming north from Soap Lake on Highway 17? Pass the turnoff for Sun Lakes and watch for our drive just past the overlook.</p>
    <p>Some road maps still call the falls “Dry Falls.” Look for the Great Cataracts of Columbia on newer ones.</p>
    <p><a id="map" href="../../index.html?place=dry-falls&amp;poi=0&amp;view=place">View Dry Falls on Google Maps</a> &nbsp; · &nbsp; <a href="#directions" id="print">Print directions</a></p></div></article>${reserve}`,
  contact:(idx)=>`<h1>Contact Us</h1><hr><div class="columns"><section>
    <h2>Write to Jim &amp; Linda</h2>
    <p>Thinking of a visit? Make a note of your dates below. Please call to confirm a room before you set out.</p>
    <form><label>Room<select name="room">${rooms.map((r,i)=>`<option ${i===idx?'selected':''}>${r[1]}</option>`).join('')}<option>Any room</option></select></label>
    <label>Arrival (month, day &amp; year)<input name="arrival" maxlength="48" required></label>
    <label>Nights<select name="nights">${Array.from({length:14},(_,i)=>'<option>'+(i+1)+'</option>').join('')}</select></label>
    <label>Questions or breakfast requests<textarea name="notes" rows="3" maxlength="900"></textarea></label>
    <button type="submit">Prepare e-mail</button> <button type="reset">Clear</button></form>
    <p id="letter" role="status"></p></section><section>${snapshot(4)}
    <h2>Reservations</h2><p><b>(509) 555-0148</b><br>7 a.m. to 9 p.m. Pacific time</p><p>Jim &amp; Linda<br>Coulee Falls B &amp; B<br>17 Rim View Road<br>Coulee City, WA 99115</p>
    <p>stay@couleefalls.example</p><p><i>This archived guest form makes a draft only. No message is sent or room held.</i></p><a href="#directions">Driving directions</a></section></div>`
};
function album(i){
  return `<figure><h2>${photos[i][1]}</h2><img class="photo" src="${photo(i)}" alt="${photos[i][1]}">
  <figcaption><a href="#photo-${(i+photos.length-1)%photos.length}">« Previous</a> &nbsp; ${i+1} of ${photos.length} &nbsp; <a href="#photo-${(i+1)%photos.length}">Next »</a></figcaption>
  <a href="#gallery">All photographs</a> &nbsp; · &nbsp; <a href="#rooms">Rooms &amp; rates</a> &nbsp; · &nbsp; <a href="#home">Home</a></figure>`;
}
function render(route){
  let [page,num]=route.split('-'), i=Number(num);
  if(page==='ask')page='contact';
  if(page==='photo' && Number.isInteger(i) && photos[i]) main.innerHTML=album(i);
  else {
    if(!Object.hasOwn(views,page))page='home';
    main.innerHTML=views[page](i);
  }
  main.className=page==='home'?'':'inner';
  const form=main.querySelector('form');
  if(form){
    const out=document.getElementById('letter');
    form.onreset=()=>{out.textContent=''};
    form.onsubmit=e=>{
      e.preventDefault();
      const data=new FormData(form);
      out.textContent=`To Jim & Linda — stay@couleefalls.example\n\nDo you have ${data.get('room')} available on ${data.get('arrival')} for ${data.get('nights')} night(s)?\n${data.get('notes')}\n\nDraft only. Nothing has been sent.`;
      out.scrollIntoView({block:'nearest'});
    };
  }
  const printLink=document.getElementById('print');
  if(printLink)printLink.onclick=e=>{e.preventDefault();window.print()};
  const map=document.getElementById('map');
  if(map && parent!==window)map.onclick=e=>{e.preventDefault();parent.postMessage({inn09:'map'},'*')};
  document.title=(page==='photo'?photos[i][1]:pages.find(p=>p[0]===page)[1])+' - Coulee Falls Bed & Breakfast';
  if(parent!==window)parent.postMessage({inn09:'navigate',route},'*');
  window.scrollTo(0,0);
}
if(parent!==window){
  window.addEventListener('message',e=>{
    if(e.source===parent && e.data?.inn09==='history')render(e.data.route);
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!e.defaultPrevented && a){e.preventDefault();render(a.hash.slice(1))}
  });
}
window.onhashchange=()=>render(location.hash.slice(1)||'home');
render(location.hash.slice(1)||'home');
