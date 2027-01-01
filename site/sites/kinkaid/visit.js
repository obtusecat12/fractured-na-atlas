(function(){
  const key=document.body.className;
  const {docs,photos}=KC09;
  const index=docs.findIndex(d=>d.site===key);
  const doc=docs[index], main=document.querySelector('main');
  const src=n=>'../kinkaid/photos/'+n+'.jpg';
  const photo=(n,cls='',caption='')=>`<figure class="${cls}"><a href="${src(n)}" data-photo="${n}"><img src="${src(n)}" alt="${photos[n][1]}"></a><figcaption>${caption}</figcaption></figure>`;
  const link=(i,name)=>`<a href="../${docs[i].site}/index.html">${name||docs[i].t}</a>`;
  const map='<a id="map" href="../../index.html?place=kinkaid&poi='+index+'">Google Maps</a>';
  const survey='<a data-survey="all" href="../../index.html?place=kinkaid&amp;level=all">Six public levels &ndash; view survey on Google Maps &raquo;</a>';
  const gallery=ids=>'<div class="grid">'+ids.map(n=>`<a data-photo="${n}" href="${src(n)}"><img src="${src(n)}" alt="">${photos[n][1]}</a>`).join('')+'</div>';
  const footer=()=>'<footer>'+docs.map((_,i)=>link(i,['Park Home','Museum','Mineral Baths','Centennial'][i])).join(' | ')+' | '+map+'<br>Last updated July 15, 2009 &nbsp; &bull; &nbsp; Kinkaid Caverns, Arizona</footer>';
  const nav=(items,page,edges)=>'<nav'+(edges?' class="artnav"><img src="nav.jpg" alt="">':'>')+items.map(([id,name],i)=>
    `<a href="#${id}" class="${id===page?'on':''}" title="${name}" aria-label="${name}" ${edges?'style="left:'+edges[i]+'%;width:'+(edges[i+1]-edges[i])+'%"':''}>${edges?'':name}</a>`).join('')+'</nav>';
  const art=(items,page,edges)=>'<header><a href="#home"><img src="header.jpg" alt="'+doc.t+'"></a></header>'+nav(items,page,edges);
  const routes='Take the South Rim shuttle to Kinkaid Junction. Change there for the green bus marked CAVERNS. The ride to the rim station takes twelve minutes. Last return bus leaves the station at 8:20 p.m.';
  function park(page){
    const items=[['home','Park Home'],['visit','Plan Your Visit'],['tours','Cave Tours'],['gallery','Photos & Multimedia'],['water','Nature & Science'],['history','History & Culture'],['directions','Directions']];
    const pages={
      home:`<h1>Where daylight ends</h1><p>${survey}</p>${photo(9,'side','The visitor station on the rim.')}<p>Look across the wash from the station porch. The dark opening halfway down the opposite wall is the first thing most people see of Kinkaid Caverns. The trail to it has long since washed out.</p><p>Today an elevator takes you to the museum. A ranger meets each tour at the relief model just beyond the ticket desk.</p><h2>Coming this summer</h2><p>See ${link(3,'A Century Below')} in the temporary gallery or <a href="#tours">choose a guided walk</a>.</p>`,
      visit:`<h1>Plan Your Visit</h1><h2>Summer hours · May 24 through September 7</h2><p>Visitor station 8 a.m.–6 p.m. Museum 9 a.m.–5 p.m. Admission to the museum is free. The East Gallery walk is $6 for adults and $3 for children ages 6–15. Pick up a numbered ticket on the day of your visit.</p><p>The elevator and excavation window are wheelchair accessible. The lower walk includes 86 steps. Leave backpacks in your vehicle. Bring a sweater.</p><p>${link(2,'Mineral Baths')} has its own entrance and admission desk. <a href="#directions">Getting here</a></p>`,
      tours:`<h1>Ranger-led walks</h1>${photo(10,'side','From the first landing.')}<h2>East Gallery · 45 minutes</h2><p>9:30, 11:00, 1:30 and 3:00. Follow the old survey line into the Great Hall and look through the rock-cut doorways.</p><h2>Lake Stairs · 80 minutes</h2><p>10:00 and 2:00. Follow the west passage to the last dry step. Groups of twelve. Six levels are open to visitors. The gate beyond the lake remains closed.</p><a href="#gallery">View photographs</a><p>${survey}</p>`,
      gallery:'<h1>Photographs from the trail</h1>'+gallery([11,16,18,19,25,26,27,28]),
      water:`<h1>Two paths through limestone</h1><p>After a summer shower the upper passage may drip for days. Water following the deeper fractures arrives warm. Watch the shallow runnel from the dry path. A thin white line marks the edge where dissolved minerals have collected.</p><p>The spring itself is closed to bathers. The ${link(2,'bathhouse')} heats a separate circuit of water.</p>`,
      history:`<h1>Who made the chambers?</h1><p>On April 5, 1909 the Arizona Gazette printed an account of an expedition. Early writers tried to name the builders by comparing objects with illustrations in books. The first excavators left little information about where those objects lay.</p><p>Compare the newspaper story with the ${link(1,'museum register')} and the ${link(3,'centennial archive')}.</p>`,
      directions:'<h1>Directions</h1><p>'+routes+'</p>'
    };
    return `<header><span>National Park Service<br>U.S. Department of the Interior</span>Kinkaid Caverns<br><small>National Monument &nbsp; Arizona</small></header><div class="park"><div>${nav(items,page)}<nav><b>Related Sites</b>${link(1,'Museum Collection')+link(2,'Mineral Baths')+link(3,'Centennial 2009')}</nav></div><div><div class="title"><strong>Kinkaid<br>Caverns<small>National Monument<br>Arizona</small></strong><img src="${src(8)}" alt="Cave opening"></div><article>${pages[page]||pages.home}<div class="did"><b>Did You Know?</b><br>In 1982 an old ledger helped identify a brass key that had spent years in the archaeology drawer. ${link(1,'Visit the collection')}</div></article></div></div>`;
  }
  function museum(page){
    const records=[
      ['KC 11.034','Hammered copper · East Gallery','The folded edge bears small hammer marks. The 1911 field book gives only a square number. No drawing survives to show how the metal lay.'],
      ['KC 36.012 a–c','Painted earthenware · North trench','Follow the dark line around each rim. Although all three fragments were packed together, the curves do not match. They came from at least two vessels.'],
      ['KC 58.071','Plant fibre · Dry ledge','Several narrow strands have been twisted in one direction, then laid together in the other. The cord kept its shape beneath a slab well above the old water line.'],
      ['BA 82.017','Brass · Bathhouse collection','For years this key was filed with the excavated metalwork. In 1982 a volunteer found a matching entry in the bath attendant’s 1936 ledger. Locker 17 still stands behind the observation window.']
    ];
    const n=Number(page.slice(3)),item=page.startsWith('obj')&&records[n];
    const strip='<div class="records">'+records.map((r,i)=>`<a href="#obj${i}"><img src="${src(i+4)}" alt="">${photos[i+4][1]}</a>`).join('')+'</div>';
    const items=[['home','EXHIBITS'],['collection','WEB CATALOG'],['window','EXCAVATION'],['learning','FOR TEACHERS'],['visit','VISIT US']];
    const pages={
      home:`<article class="tour"><div class="feature"><a href="#collection"><img src="${src(0)}" alt="Museum cases"><b>Kinkaid Caverns &nbsp; / &nbsp; The Underground Museum &nbsp; »</b></a></div><div class="mside"><h1>Inside the Museum</h1><p>One elevator ride below the rim, the canyon wall itself forms the back of the exhibit hall.</p><a href="#window"><img src="graphics/CollectionsIcon.jpg" alt=""><p>Excavation Window<br>Light the site &raquo;</p></a><a href="#learning"><img src="graphics/teachIcon.jpg" alt=""><p>For Teachers<br>Water under stone</p></a><a href="#visit">Hours and accessibility</a>${survey}${link(3,'1909–2009: Special exhibition')}</div><div><div class="theme">&nbsp;&nbsp;&nbsp; FEATURED OBJECTS &nbsp;<img src="graphics/new.gif" alt="New"></div>${strip}</div></article>`,
      collection:'<article><h1>Web Catalog</h1><p>Select an object to read its accession record. Click the photograph for a closer view.</p>'+strip+'<p>Object numbers beginning with BA refer to the transferred bathhouse collection. The first two digits indicate the accession year.</p></article>',
      window:`<article><h1>Excavation Window</h1><div style="position:relative;width:640px;margin:auto"><img id="dig" src="${src(1)}" style="width:100%;filter:brightness(.48);transition:filter .2s" alt="Stone foundations below glass"><button id="light" aria-label="Light excavation" style="position:absolute;left:77%;top:79%;height:34px;width:34px;border:2px outset goldenrod;border-radius:50%;background:#ffdc05;box-shadow:0 3px 5px #000"></button></div><p id="timer" aria-live="polite">Press the yellow button to illuminate the trench for 20 seconds.</p>Follow the string grid. Where does the short wall meet the older foundation?</article>`,
      learning:`<article><h1>Water under stone</h1><p>${survey}</p>${photo(3,'obj')}<p>Trace a drop of rain from the rim to the spring. The pale limestone contains openings that can carry water far beyond the spot where the rain fell.</p><p>Ask your class to compare the lake level with the ledge where the <a href="#obj2">cord</a> was found. Why did it survive?</p><button onclick="print()">Print activity</button></article>`,
      visit:`<article><h1>Visit the underground museum</h1>${photo(2,'obj')}<p>Daily, 9 a.m. to 5 p.m. Free admission. Take the lift at the rim station and turn left. The main gallery is level throughout.</p><h3>The Survey Line</h3><p>Our eleven-minute film runs on the quarter hour. Three seats are available. Ask at the desk for a printed transcript.</p></article>`
    };
    const detail=item&&`<article><h1>${photos[n+4][1]}</h1>${photo(n+4,'obj','Click image to enlarge.')}<h3>${item[0]}</h3><strong>${item[1]}</strong><p>${item[2]}</p><a href="#obj${(n+3)%4}">« Previous</a> &nbsp; ${n+1} of 4 &nbsp; <a href="#obj${(n+1)%4}">Next »</a><p><a href="#collection">Return to catalog</a></p></article>`;
    return '<header><a href="#home"><img src="graphics/NPSbanner.gif" alt="National Park Service Museum Management Program"></a></header>'+nav(items,item?'collection':page)+(detail||pages[page]||pages.home);
  }
  function baths(page){
    const items=[['home','Home'],['bathing','Bathing'],['rates','Rates'],['directions','Directions'],['contact','Contact']];
    const pages={
      home:`<h1>Welcome to Kinkaid Mineral Baths!</h1><h2>Arizona’s Natural Hot Springs</h2><div id="flow">${photo(24)}</div><p><b><i>Kinkaid Mineral Baths</i></b> sits in a cleft just below the canyon rim. Follow the handrail past Split Rock and listen for the little falls around the bend. Our family has kept the bathhouse open every summer since 1928.</p><img src="drop.jpg" width="100%" alt="">`,
      bathing:`<h1>Bathing at Split Rock</h1>${photo(12,'side','The seated showers.')}<p>Pick up a locker key at the counter. Shower before entering and leave your towel on the dry side of the rail. Swimsuits required. Please leave glass containers in your car.</p><p>The old bath is now visible from the dry gallery. The public soaking channel follows the rock shelf just below it.</p><a href="#gallery">See the changing room and old bath</a>`,
      water:`<h1>Our Mineral Water</h1>${photo(13)}<p>Small bubbles mark the spring where it rises in the cleft. The source is off limits. A heat exchanger warms the separate bathing circuit to about 99°F.</p>`,
      rates:`<h1>Summer Rates</h1><table><tr><td>Adult</td><td>$12.50</td></tr><tr><td>Child (6–15) with adult</td><td>$6.00</td></tr><tr><td>Towel rental</td><td>$1.00</td></tr></table><form id="rates">Adults <select aria-label="Adults">${[1,2,3,4,5,6].map(x=>'<option>'+x+'</option>').join('')}</select> Children <select aria-label="Children">${[0,1,2,3,4,5,6].map(x=>'<option>'+x+'</option>').join('')}</select><p><label><input type="checkbox"> One summer coupon</label></p>Admission total &nbsp; <b id="sum">$12.50</b></form><p>One coupon per party through August 31, 2009.</p><a href="#coupon">Print a coupon</a>`,
      directions:'<h1>Getting Here</h1><p>'+routes+'</p><p>From the rim station follow the blue signs down the east path. Allow ten minutes. The baths have a separate door under the ledge.</p>',
      contact:'<h1>Contact Us</h1><p>Bath desk &nbsp; (928) 555-0148<br>P.O. Box 17, Kinkaid Junction, AZ</p><p>For group visits please call between 8 a.m. and 4 p.m. Mountain Standard Time. Walk-ins welcome. We do not take online reservations.</p><p>Lost a key? Ask the attendant before the last shuttle.</p>',
      gallery:'<h1>Photo Album</h1>'+gallery([14,17])+'<p>Click a picture to enlarge it.</p>',
      coupon:'<h1>Summer Savings</h1><img width="370" src="coupon.jpg" alt="$2 off"><p>One discount per party. Present at the desk by August 31, 2009.</p><button onclick="print()">Print this coupon</button>'
    };
    return art(items,page,[13,27.5,43,57,72.5,87])+`<div class="bath"><article>${pages[page]||pages.home}</article><aside>${page==='coupon'?'':'<a href="#coupon"><img width="226" src="coupon.jpg" alt="Print $2 coupon"></a>'}<a href="#directions"><img width="224" height="90" style="object-fit:cover;object-position:center 40%" src="${src(15)}" alt="Bath entrance"></a><h2>Opening Hours</h2><center>Daily 8:00 AM – 8:00 PM<br><small>(Last admission at 7:00 PM)</small></center><hr><a href="#water">► About Our Mineral Water</a><a href="#gallery">► Photo Gallery</a>${link(0,'► Local Area Attractions')}</aside></div>`;
  }
  function centennial(page){
    const items=[['home','History'],['survey','Expedition'],['exhibit','Exhibit'],['events','Events']];
    const pages={
      home:'<img width="100%" src="plate.jpg" alt="Two surveyors by the cliff"><h1>A Century Below</h1><p>On April 5, 1909, the Arizona Gazette put a cavern on its front page. A hundred years later, the first question visitors ask at the desk is still the same. How did anyone get up there?</p>',
      survey:`<h1>Forty-two miles from where?</h1>${photo(20,'','Survey party, 1911.')}<p>The paper measured upstream from “El Tovar Crystal Canyon.” The name is missing from the survey sheets. A penciled question mark on the 1911 field copy is the only entry beside that stretch of river.</p><p><a href="#works">Next: the bathhouse years »</a></p>`,
      works:`<h1>A pipe through the rock</h1>${photo(21)}<p>The bath attendants carried clean linen down by hand. When a pipe failed in 1936, a tradesman made a list of the lockers he had to move. That list eventually identified a small brass key.</p>${link(1,'Browse the museum catalog')}`,
      exhibit:`<h1>The lift opens, 1964</h1>${photo(22)}<p>Families who once waited at the rim could now ride down to see the excavations. The original dial still points to the museum landing.</p><a href="#events">Visit the anniversary exhibition »</a>`,
      events:`<h1>Summer 2009</h1>${photo(23)}<p><b>July 18, 2 p.m.</b> Reading the field books. Meet at the film corner.</p><p><b>August 8, 10 a.m.</b> The bathhouse ledger. Bring family photographs for the history table.</p><p>Free with museum admission.</p>`
    };
    return art(items,page,[0,29,54,75,100])+`<div class="archive"><article>${pages[page]||pages.home}</article><aside><h3>Explore the Archive</h3>${items.concat([['works','The Bathhouse Years']]).map(([id,title])=>'<a href="#'+id+'">'+title+' &raquo;</a>').join('')}<h3 style="margin-top:24px">Visit the Canyon</h3>${link(0,'Cavern walks')+link(1,'Object records')+link(2,'Mineral baths')}</aside></div>`;
  }
  const dialog=document.body.appendChild(document.createElement('dialog'));
  dialog.innerHTML='<img alt=""><p></p><button>« Previous</button><button>Next »</button><button>Close</button>';
  let timer,current;
  const ids=photos.map((p,i)=>i).filter(i=>photos[i][0]===index);
  function show(n){
    current=n;
    const img=dialog.querySelector('img');
    img.src=src(n);img.alt=photos[n][1];
    dialog.querySelector('p').textContent=photos[n][1]+' — '+(ids.indexOf(n)+1)+' / '+ids.length;
    if(!dialog.open) dialog.showModal();
  }
  dialog.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>i===2?dialog.close():show(ids[(ids.indexOf(current)+ids.length+(i?1:-1))%ids.length]));
  main.onclick=e=>{
    const a=e.target.closest('[data-photo]');
    if(a){e.preventDefault();show(+a.dataset.photo)}
    if(e.target.id==='light'){
      clearInterval(timer);
      const dig=document.getElementById('dig'),msg=document.getElementById('timer');
      let t=20;dig.style.filter='none';
      msg.textContent='Light on · 20 seconds';
      timer=setInterval(()=>{
        t--;msg.textContent=t?'Light on · '+t+' seconds':'Press the yellow button to light the site again.';
        if(!t){clearInterval(timer);dig.style.filter='brightness(.48)'}
      },1000);
    }
  };
  function render(){
    clearInterval(timer);dialog.close();
    const page=location.hash.slice(1)||'home';
    document.title=doc.t;
    main.innerHTML=[park,museum,baths,centennial][index](page)+footer();
    const form=document.getElementById('rates');
    if(form)form.onchange=()=>{document.getElementById('sum').textContent='$'+(form[0].value*12.5+form[1].value*6-(form[2].checked?2:0)).toFixed(2)};
    scrollTo(0,0);
  }
  addEventListener('hashchange',render);render();
})();
