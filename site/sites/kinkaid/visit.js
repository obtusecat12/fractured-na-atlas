(function(){
  const key=document.body.className;
  const {docs,photos}=KC09;
  const index=docs.findIndex(d=>d.site===key);
  const doc=docs[index], main=document.querySelector('main');
  const src=n=>'../kinkaid/photos/'+n+'.jpg';
  const photo=(n,cls='',caption='')=>`<figure class="${cls}"><a href="${src(n)}" data-photo="${n}"><img src="${src(n)}" alt="${photos[n][1]}"></a><figcaption>${caption}</figcaption></figure>`;
  const link=(i,name)=>`<a href="../${docs[i].site}/index.html">${name||docs[i].t}</a>`;
  const map='<a id="map" href="../../index.html?place=kinkaid&poi='+index+'">Google Maps</a>';
  const gallery=ids=>'<div class="grid">'+ids.map(n=>`<a data-photo="${n}" href="${src(n)}"><img src="${src(n)}" alt="">${photos[n][1]}</a>`).join('')+'</div>';
  const stamp=['Kinkaid Caverns National Monument &nbsp;&bull;&nbsp; P.O. Box 129, Grand Canyon, AZ 86023 &nbsp;&bull;&nbsp; Last updated: July 15, 2009',
    'Museum Management Program, National Park Service &nbsp;&bull;&nbsp; Page last modified 06/30/2009',
    '&copy; 2009 Kinkaid Mineral Baths &nbsp;&bull;&nbsp; Kinkaid Junction, Arizona',
    'Kinkaid Centennial Committee &nbsp;&bull;&nbsp; updated 7/22/09'][index];
  const footer=()=>'<footer>'+docs.map((_,i)=>link(i,['Park Home','Museum','Mineral Baths','Centennial'][i])).join(' | ')+' | '+map+'<br>'+stamp+'</footer>';
  const nav=(items,page,edges)=>'<nav'+(edges?' class="artnav"><img src="nav.jpg" alt="">':'>')+items.map(([id,name],i)=>
    `<a href="#${id}" class="${id===page?'on':''}" title="${name}" aria-label="${name}" ${edges?'style="left:'+edges[i]+'%;width:'+(edges[i+1]-edges[i])+'%"':''}>${edges?'':name}</a>`).join('')+'</nav>';
  const art=(items,page,edges)=>'<header><a href="#home"><img src="header.jpg" alt="'+doc.t+'"></a></header>'+nav(items,page,edges);
  const routes='Caverns Road leaves Desert View Drive (AZ 64) at Kinkaid Junction, between Grandview Point and Moran Point. The rim station lot is usually full by 10 a.m. in summer. After that, park at the junction and take the free Caverns shuttle, every 20 minutes. The park&rsquo;s other shuttle routes do not stop at Kinkaid Junction. Last bus back from the rim station: 8:20 p.m.';
  function park(page){
    const items=[['home','Park Home'],['visit','Plan Your Visit'],['tours','Cave Tours'],['level-1-1','Guide to the Six Levels'],['gallery','Photos & Multimedia'],['water','Nature & Science'],['history','History & Culture'],['directions','Directions']];
    const pages={
      home:`<h1>Kinkaid Caverns National Monument</h1>${photo(9,'side','Rim visitor station. NPS photo')}<p>Kinkaid Caverns is a cave system in the Redwall Limestone below the South Rim, first reported in the <i>Arizona Gazette</i> in April 1909. Rooms, stairways and water channels on six levels are open by ranger-led tour. The museum, at the bottom of the elevator, is open daily without a tour.</p><p>The cave entrance can be seen from the visitor station porch, about halfway down the wall on the far side of the wash. The old trail to it is closed.</p><p><a href="#level-1-1">Below the South Rim &ndash; Explore all six levels &raquo;</a></p><h2>Park News</h2><p><b>Centennial exhibit.</b> ${link(3,'A Century Below: 1909&ndash;2009')} is on display in the museum through October 31. <a href="#tours">Tour schedule</a></p><p><b>Lake Stairs tour.</b> Limited to 12 people per tour. Tickets are sold at the visitor station on the day of the tour only.</p>`,
      visit:`<h1>Plan Your Visit</h1><h2>Operating Hours &amp; Seasons</h2><p>Summer hours, May 23 &ndash; September 7, 2009:<br>Visitor station 8:00 am &ndash; 6:00 pm<br>Museum 9:00 am &ndash; 5:00 pm<br>Winter hours will be posted in September.</p><h2>Fees</h2><p>Grand Canyon National Park entrance: $25 per vehicle, good for 7 days. There is no additional fee for the museum.<br>East Gallery tour: $6 adults, $3 ages 6&ndash;15<br>Lake Stairs tour: $10 adults, $5 ages 6&ndash;15<br>Senior Pass and Access Pass holders pay half price for tours.</p><h2>Accessibility</h2><p>The elevator, museum and excavation window are wheelchair accessible. The East Gallery tour has a few short ramps. The Lake Stairs tour has 86 steps each way.</p><p>The cave is 56&deg;F all year. A light jacket is recommended. Food, drinks, backpacks and tripods are not allowed below the rim.</p><p>${link(2,'Kinkaid Mineral Baths')} is privately operated and has its own entrance and fees. <a href="#directions">Directions</a></p>`,
      tours:`<h1>Cave Tours</h1>${photo(10,'side','Great Hall from the first landing. NPS photo')}<p><a href="#level-1-1">View cross section and 18 stops</a></p><h2>East Gallery Tour</h2><p>45 minutes, 1/4 mile. Daily at 9:30 am, 11:00 am, 1:30 pm and 3:00 pm.<br>Follows the 1911 survey line through the Great Hall to the doorways of the East Gallery, and returns the same way.</p><h2>Lake Stairs Tour</h2><p>1 hour 20 minutes. Daily at 10:00 am and 2:00 pm. Limit 12 people. Not recommended for children under 6.<br>Goes down the west passage and the Lake Stairs to the last dry step above the underground lake.</p><p>Six levels are open on tours. The gate below the lake is closed to all visitors.</p><p><a href="#gallery">Photo gallery</a></p>`,
      gallery:'<h1>Photo Gallery</h1>'+gallery([11,16,18,19,25,26,27,28])+'<p>NPS photos are in the public domain. Please credit &ldquo;NPS photo.&rdquo;</p>',
      water:`<h1>Geology</h1><p>The caverns are in the Redwall Limestone, the gray cliff-forming limestone about 500 feet thick that makes up the middle of the canyon wall. Its red color is a stain washed down from the red layers above it.</p><p>Rain on the rim reaches the upper passages within a few days, and after a summer thunderstorm the ceilings may drip for a week. Water that comes up through the deeper fractures is warm. A thin white crust of travertine marks the old water line where the runnel crosses the trail.</p><p>The spring is closed to the public. The ${link(2,'mineral baths')} use a separate heated supply.</p>`,
      history:`<h1>History &amp; Culture</h1><p>On April 5, 1909, the <i>Arizona Gazette</i> of Phoenix printed a front-page story about a cavern found by G. E. Kinkaid, who had come down the Colorado by boat from Green River, Wyoming. The story said the exploration was being directed by Prof. S. A. Jordan of the Smithsonian Institution, and put the entrance 1,486 feet down the canyon wall, 42 miles up the river from &ldquo;the El Tovar Crystal canyon.&rdquo; The Smithsonian has no record of either man.</p><p>A survey party mapped the open passages in 1911. Many objects had already been taken out by then, with no note of where they were found. See the ${link(1,'museum web catalog')} and the ${link(3,'centennial exhibit')}.</p>`,
      directions:'<h1>Directions</h1><p>'+routes+'</p><p>From Flagstaff, take US 180 to Grand Canyon Village, then Desert View Drive east. Or take US 89 north to Cameron and AZ 64 west through the Desert View entrance station.</p>'
    };
    const match=/^level-([1-6])-([1-3])$/.exec(page);
    const guide=match&&KCGuide.render((+match[1]-1)*3+(+match[2]-1));
    return `<header><span>National Park Service<br>U.S. Department of the Interior</span>Kinkaid Caverns<br><small>National Monument &nbsp; Arizona</small></header>${guide||`<div class="park"><div>${nav(items,page)}<nav><b>Related Sites</b>${link(1,'Museum Collection')+link(2,'Mineral Baths')+link(3,'Centennial 2009')}</nav></div><div><div class="title"><strong>Kinkaid<br>Caverns<small>National Monument<br>Arizona</small></strong><img src="${src(8)}" alt="Cave opening"></div><article>${pages[page]||pages.home}<div class="did"><b>Did You Know?</b><br>Brass key No. 17 sat in the museum&rsquo;s archaeology drawer for decades. In 1982 a volunteer matched it to a locker in the bath attendant&rsquo;s 1936 ledger. <a href="../kcmuseum/index.html#obj3">See the catalog record</a></div></article></div></div>`}`;
  }
  function museum(page){
    const records=[
      ['KC 11.034','Copper, hammered &middot; East Gallery, sq. 14','Folded sheet fragment, 6.2 &times; 3.8 cm. Hammer marks along the folded edge. 1911 field book 2 gives the square number only; no drawing of the find survives.'],
      ['KC 36.012 a&ndash;c','Earthenware, painted &middot; North trench','Three rim sherds with a black painted band below the lip. Packed together in 1936, but the rim curves do not match. At least two vessels.'],
      ['KC 58.071','Plant fiber cordage &middot; Dry ledge, Level 5','Two-ply cord, S-twist, Z-plied, 31 cm. Found under a fallen slab above the old water line, which kept it dry.'],
      ['BA 82.017','Brass key &middot; Bathhouse collection','Stamped &ldquo;17.&rdquo; Kept with the excavated metalwork until 1982, when a volunteer found locker 17 listed in the bath attendant&rsquo;s 1936 ledger. The locker can be seen through the observation window on Level 2.']
    ];
    const n=Number(page.slice(3)),item=page.startsWith('obj')&&records[n];
    const strip='<div class="records">'+records.map((r,i)=>`<a href="#obj${i}"><img src="${src(i+4)}" alt="">${photos[i+4][1]}</a>`).join('')+'</div>';
    const items=[['home','EXHIBITS'],['collection','WEB CATALOG'],['window','EXCAVATION'],['learning','FOR TEACHERS'],['visit','VISIT US']];
    const pages={
      home:`<article class="tour"><div class="feature"><a href="#collection"><img src="${src(0)}" alt="Museum cases"><b>Kinkaid Caverns &nbsp; / &nbsp; The Underground Museum &nbsp; »</b></a></div><div class="mside"><h1>Inside the Museum</h1><p>The museum is at the bottom of the elevator from the rim station. The back wall of the exhibit hall is the bare rock of the canyon wall.</p><a href="#window"><img src="graphics/CollectionsIcon.jpg" alt=""><p>Excavation Window<br>Look into the 1911 trench &raquo;</p></a><a href="#learning"><img src="graphics/teachIcon.jpg" alt=""><p>For Teachers<br>Lesson plan, grades 4&ndash;8</p></a><a href="#visit">Hours and accessibility</a>${link(3,'A Century Below, 1909&ndash;2009')}</div><div><div class="theme">&nbsp;&nbsp;&nbsp; FEATURED OBJECTS &nbsp;<img src="graphics/new.gif" alt="New"></div>${strip}</div></article>`,
      collection:'<article><h1>Web Catalog</h1><p>Click an object to see its catalog record.</p>'+strip+'<p>KC = Kinkaid Caverns excavation collection. BA = bathhouse collection, transferred 1982. The two digits after the prefix are the accession year.</p></article>',
      window:`<article><h1>Excavation Window</h1><div style="position:relative;width:640px;margin:auto"><img id="dig" src="${src(1)}" style="width:100%;filter:brightness(.48);transition:filter .2s" alt="Stone foundations below glass"><button id="light" aria-label="Light excavation" style="position:absolute;left:77%;top:79%;height:34px;width:34px;border:2px outset goldenrod;border-radius:50%;background:#ffdc05;box-shadow:0 3px 5px #000"></button></div><p id="timer" aria-live="polite">Press the yellow button to turn on the trench lights (20 seconds).</p>The strings mark one-meter squares. The short wall in the lower left was built on top of an older foundation.</article>`,
      learning:`<article><h1>Water Under Stone</h1><p><b>Grade level:</b> 4&ndash;8 &nbsp; <b>Time:</b> one class period<br><b>Subjects:</b> earth science, archeology</p>${photo(3,'obj','Canyon relief model in the museum.')}<p><b>Objective:</b> Students will trace the path of rain water from the South Rim to the spring, using the relief model and the tour map in the park brochure.</p><p><b>Activity:</b> Compare the level of the underground lake with the ledge where the <a href="#obj2">plant fiber cord</a> was found. Why did the cord survive when wood from the same level did not?</p><button onclick="print()">Print this page</button></article>`,
      visit:`<article><h1>Visit Us</h1>${photo(2,'obj','Film corner.')}<p>Open daily 9:00 am &ndash; 5:00 pm. Free. Take the elevator at the rim station and turn left at the bottom. The exhibit hall is all on one level.</p><h3>Film</h3><p><i>The Survey Line</i> (11 minutes) starts every 15 minutes in the film corner. There are only three seats. A printed transcript is available at the desk.</p></article>`
    };
    const detail=item&&`<article><h1>${photos[n+4][1]}</h1>${photo(n+4,'obj','Click image to enlarge.')}<h3>${item[0]}</h3><strong>${item[1]}</strong><p>${item[2]}</p><p><a href="../kinkaid/index.html#level-${['3-3','1-2','5-2','2-3'][n]}">Locate on the cave section &raquo;</a></p><a href="#obj${(n+3)%4}">« Previous</a> &nbsp; ${n+1} of 4 &nbsp; <a href="#obj${(n+1)%4}">Next »</a><p><a href="#collection">Return to catalog</a></p></article>`;
    return '<header><a href="#home"><img src="graphics/NPSbanner.gif" alt="National Park Service Museum Management Program"></a></header>'+nav(items,item?'collection':page)+(detail||pages[page]||pages.home);
  }
  function baths(page){
    const items=[['home','Home'],['bathing','Bathing'],['rates','Rates'],['directions','Directions'],['contact','Contact']];
    const pages={
      home:`<h1>Welcome to Kinkaid Mineral Baths!</h1><h2>Natural Hot Springs at the Grand Canyon</h2><div id="flow">${photo(24)}</div><p><b><i>Kinkaid Mineral Baths</i></b> is in a cleft in the rock just below the South Rim, a ten minute walk from the Kinkaid Caverns visitor station. Warm spring water runs through rock pools past Split Rock and out over a little falls.</p><p>The Pruitt family has run the bathhouse every summer since 1928. Come soak after your cave tour!</p><img src="drop.jpg" width="100%" alt="">`,
      bathing:`<h1>Bathing at Split Rock</h1>${photo(12,'side','The seated showers.')}<p>Lockers are free &ndash; get a key at the counter. Please shower before going in the pools and keep towels on the dry side of the rail.</p><ul><li>Swimsuits required</li><li>No glass</li><li>Children under 12 must be with an adult</li><li>No diving</li></ul><p>You can see the original 1928 tile pool through the window in the dry gallery. It was closed in 1936 when the pipe through the rock gave out. Today&rsquo;s soaking pools are on the rock shelf just below it.</p><a href="#gallery">Pictures of the changing room and old pool</a>`,
      water:`<h1>Our Mineral Water</h1>${photo(13)}<p>The spring comes up through a crack in the limestone at about 76&deg;F. We heat the water for the pools to 99&deg;F. The spring itself is in the National Monument and is closed to the public.</p><p>Calcium, magnesium and bicarbonate are the main minerals (1987 analysis &ndash; copy at the desk). The water leaves a white crust on the rocks, which is harmless.</p>`,
      rates:`<h1>Summer Rates</h1><table><tr><td>Adult</td><td>$12.50</td></tr><tr><td>Child (6–15) with adult</td><td>$6.00</td></tr><tr><td>Towel rental</td><td>$1.00</td></tr></table><form id="rates">Adults <select aria-label="Adults">${[1,2,3,4,5,6].map(x=>'<option>'+x+'</option>').join('')}</select> Children <select aria-label="Children">${[0,1,2,3,4,5,6].map(x=>'<option>'+x+'</option>').join('')}</select><p><label><input type="checkbox"> One summer coupon</label></p>Admission total &nbsp; <b id="sum">$12.50</b></form><p>Prices include tax. Cash or traveler&rsquo;s checks, Visa/MasterCard over $10. One coupon per party, expires August 31, 2009.</p><a href="#coupon">Print a coupon</a>`,
      directions:'<h1>Getting Here</h1><p>'+routes+'</p><p>From the rim station, follow the blue signs down the east path (about 10 minutes, with some steps). Our entrance is the wooden door under the ledge. Sorry, the path is not wheelchair accessible.</p>',
      contact:'<h1>Contact Us</h1><p>Bath desk &nbsp; (928) 555-0148<br>P.O. Box 17, Kinkaid Junction, AZ</p><p>Groups of 10 or more please call ahead, 8 a.m. to 4 p.m. Arizona time (we don&rsquo;t change for daylight saving). No reservations needed for families.</p><p>Lost something? Call the desk and we will hold it for 30 days.</p>',
      gallery:'<h1>Photo Album</h1>'+gallery([14,17])+'<p>Click on a picture to see it bigger.</p>',
      coupon:'<h1>Summer Savings</h1><img width="370" src="coupon.jpg" alt="$2 off"><p>$2.00 off one adult admission. One coupon per party. Not good with other discounts. Expires 8/31/2009.</p><button onclick="print()">Print this coupon</button>'
    };
    return art(items,page,[13,27.5,43,57,72.5,87])+`<div class="bath"><article>${pages[page]||pages.home}</article><aside>${page==='coupon'?'':'<a href="#coupon"><img width="226" src="coupon.jpg" alt="Print $2 coupon"></a>'}<a href="#directions"><img width="224" height="90" style="object-fit:cover;object-position:center 40%" src="${src(15)}" alt="Bath entrance"></a><h2>Opening Hours</h2><center>Daily 8:00 AM – 8:00 PM<br><small>(Last admission at 7:00 PM)</small></center><hr><a href="#water">► About Our Mineral Water</a><a href="#gallery">► Photo Gallery</a>${link(0,'► Local Area Attractions')}</aside></div>`;
  }
  function centennial(page){
    const items=[['home','History'],['survey','Expedition'],['exhibit','Exhibit'],['events','Events']];
    const pages={
      home:'<img width="100%" src="plate.jpg" alt="Two surveyors by the cliff"><h1>A Century Below</h1><p>On April 5, 1909, the <i>Arizona Gazette</i> reported that G. E. Kinkaid and a party under Prof. S. A. Jordan were exploring a cavern 1,486 feet down the wall of the Grand Canyon. One hundred years later, the Kinkaid Centennial Committee, the National Park Service and the Kinkaid Historical Association are marking the anniversary with an exhibit in the museum, two summer programs and a reunion of former bathhouse employees.</p><p>The exhibit is open daily 9 to 5 through October 31, 2009.</p>',
      survey:`<h1>The 1911 Survey</h1>${photo(20,'','Survey party, 1911. Kinkaid Historical Association.')}<p>The <i>Gazette</i> placed the cave &ldquo;42 miles up the river from the El Tovar Crystal canyon.&rdquo; No canyon by that name is on any map of the time. The 1911 survey party measured down from a bench mark on the rim near today&rsquo;s visitor station instead. Their field copy has a penciled question mark beside that stretch of the river.</p><p><a href="#works">Next: The Bathhouse Years &raquo;</a></p>`,
      works:`<h1>The Bathhouse Years</h1>${photo(21,'','Replacing the pipe, 1936.')}<p>Water from the spring was first piped to a bathhouse in 1928. Clean towels went down the east path by hand in canvas bags. In 1936 the pipe through the rock failed and the tile pool was closed. The attendant&rsquo;s ledger for that year lists every locker that had to be moved, and in 1982 it was used to identify brass key No. 17.</p>${link(1,'Museum web catalog')}`,
      exhibit:`<h1>The Elevator, 1964</h1>${photo(22,'','Riding the elevator, summer 1964.')}<p>The elevator from the rim station opened in 1964. Before that, visitors could only look at the cave mouth from the rim. The floor dial in the car is the original.</p><a href="#events">Centennial events &raquo;</a>`,
      events:`<h1>Summer 2009 Programs</h1>${photo(23)}<p><b>Saturday, July 18, 2:00 p.m.</b><br>Reading the Field Books. Museum film corner.</p><p><b>Saturday, August 8, 10:00 a.m.</b><br>The Bathhouse Ledger. Bring your family&rsquo;s photos of the baths &ndash; we will scan them and give them back the same day.</p><p>Both programs are free. Seating is limited to 30.</p>`
    };
    return art(items,page,[0,29,54,75,100])+`<div class="archive"><article>${pages[page]||pages.home}</article><aside><h3>Archive</h3>${items.concat([['works','The Bathhouse Years']]).map(([id,title])=>'<a href="#'+id+'">'+title+' &raquo;</a>').join('')}<h3 style="margin-top:24px">Links</h3>${link(0,'Kinkaid Caverns (NPS)')+link(1,'Museum web catalog')+link(2,'Kinkaid Mineral Baths')}</aside></div>`;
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
    if(e.target.id==='guidePrint')window.print();
    if(e.target.id==='magnify'){
      const wrap=main.querySelector('.cutWrap'),big=wrap.classList.toggle('big');
      e.target.setAttribute('aria-expanded',big);
      e.target.textContent=big?'Reduce':'Enlarge';
      if(big)wrap.scrollLeft=main.querySelector('.here').getBoundingClientRect().left-wrap.getBoundingClientRect().left-wrap.clientWidth/2;
    }
    if(e.target.id==='light'){
      clearInterval(timer);
      const dig=document.getElementById('dig'),msg=document.getElementById('timer');
      let t=20;dig.style.filter='none';
      msg.textContent='Lights on: 20';
      timer=setInterval(()=>{
        t--;msg.textContent=t?'Lights on: '+t:'Press the yellow button to turn the lights on again.';
        if(!t){clearInterval(timer);dig.style.filter='brightness(.48)'}
      },1000);
    }
  };
  function render(){
    clearInterval(timer);dialog.close();
    const page=location.hash.slice(1)||'home';
    document.title=doc.t;
    main.innerHTML=[park,museum,baths,centennial][index](page)+footer();
    const guide=main.querySelector('.guide');
    document.querySelector('meta[name="fna-responsive"]')?.remove();
    if(guide){
      const meta=document.createElement('meta');meta.name='fna-responsive';document.head.append(meta);
      document.title=guide.querySelector('h3').textContent+' - '+doc.t;
    }
    const form=document.getElementById('rates');
    if(form)form.onchange=()=>{document.getElementById('sum').textContent='$'+(form[0].value*12.5+form[1].value*6-(form[2].checked?2:0)).toFixed(2)};
    scrollTo(0,0);
  }
  addEventListener('hashchange',render);render();
})();
