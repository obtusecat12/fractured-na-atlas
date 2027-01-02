// One article and one original photograph per stop. No remote assets.
(()=>{
  const {docs,photos}=Coast09;
  const index=Number(document.body.dataset.index), d=docs[index];
  const all=[
    ['Florida • Sarasota County','Black Cypress','THERMAL SWAMP PRESERVE','Visitor Information','Open every day • Gate closes at 6 pm',[
      ['home','Park Home','A river under the trees','On a cool morning, follow the low fog from the parking lot. Where it stops, look down between the knees of the bald cypresses. You can see fifty feet into Blue Cathedral before the water turns solid blue.','The public boardwalk serves the eastern edge of a 46,000-acre preserve on the Myakka. Pick up a free trail leaflet from the rack outside the round hall. The west tract is open by research permit only.','October 5, 2009','The north boards have reopened. The west canoe cut remains closed to rental boats.'],
      ['walk','Trail Guide','Walking the spring run','From the visitor lot, pass the round hall and take Gauge Trail to the hut at Widow’s Pool. A left turn takes you to Seven Sisters. Bare sand trembles on the bottom where the springs break through.','Continue south to the rail at Blue Cathedral. The walk ends at the hotel. Return by the service road shoulder or retrace the boards. Allow an hour for the round trip with stops.','Ranger walk','Saturday 8:30 a.m. Meet at the ticket shelter. Twelve places, first come first served.'],
      ['wildlife','Wildlife','The log that moves','Alligators leave the tea-colored river for the clearer, warmer spring runs on cold mornings. Count the ridges on a tail and you will see why so many visitors walk right past them.','Look for limpkins feeding along the flooded bank and anhingas drying their wings above it. In July the field crew checks the orchid trees by canoe. Locations are withheld.','For photographers','The best light is on the east rail before ten. Please leave room for wheelchairs on the narrow spans.'],
      ['waters','Spring Survey','347 vents, 32 pools','From the air the springs look like holes punched in a single green roof. Below the limestone, water rises along fractures. One pool may have a dozen separate outlets. The district counts each lasting outlet once.','The 2008 register lists 347 vents grouped into 32 pools across 186 square kilometres. Surface readings range from 28 to 39°C. The hottest reading, 56°C, came from a probe below the rock in bore BC-7.','First set aside in 1937','Blue Cathedral drops 118 metres. The trail crosses its shallow shelf. Swimming is confined to the separate hotel pavilion.']
    ]],
    ['On Spring Run • North Port, Florida','Hotel Ponce de Leon','Mineral Baths & Garden Rooms','Telephone Reservations','Fall season • September through November 2009',[
      ['home','Welcome','A little shade on Spring Run','Leave the car under the palms and ring the bell inside the archway. Our family has kept twenty rooms here since the stucco wing opened in 1928. The old bell still calls everyone down to breakfast at seven.','A room includes two bath passes, coffee, grapefruit and toast. Ask for a porch rocker facing the run. On clear nights you can hear the frogs all the way from the garden wall.','October special','Mention the Cyclorama anniversary when you call. Two nights include two seats at the picture show.'],
      ['rooms','Rooms & Rates','Garden side or water side?','Room 12 has a double bed, tiled shower, window air conditioner and cable television. It faces the quiet courtyard. The larger rooms over the veranda have two double beds and a view across the run.','Check in after 3 pm. Check out by 11 am. No pets. One night’s deposit by check holds your reservation. Please call before sending payment.','Prices per night','Garden double $68. Veranda twin $84. Prices below are before tax.',[68,84,'Garden nights','Veranda nights']],
      ['baths','The Baths','Blackwater Bathing Pavilion','A short covered walk runs from the dining room to the timber pavilion. Mineral water enters behind the screen wall and spills over the downstream sill. The attendant posts a morning temperature on the chalkboard.','Day visitors sign in at the bath desk. Changing cubicles, lockers and fresh towels are included. Last entry at 6 pm, pavilion closes at seven. The preserve pass does not include the baths.','Day passes','Adults $9, children 6–12 $5. One pass is good for one entry.',[9,5]],
      ['album','Family Album','From our old guest book','My aunt wrote “bring the boat around front” in the margin beside this print. During a high summer the steps on the river side went under and visitors came right up to the porch by skiff.','The original wood bath house opened in 1916. Part of the roof went in the 1944 storm. When the carpenters rebuilt it, they turned the changing rooms around and saved the cypress doors.','Photograph No. 7','Spring Run, about 1935. Print from a family negative, scanned at the front desk in March.']
    ]],
    ['Celebrating our Golden Anniversary • 1959 – 2009','Fountain of Youth','C Y C L O R A M A','Today at the theatre','Air conditioned • Free parking for cars & motor coaches',[
      ['home','Welcome','Step inside a Florida legend','Walk into a circular theatre, take a seat and watch the light move across nine painted scenes. A Spanish ship comes into view. A few minutes later the sound of oars gives way to the call of a limpkin.','The first audience heard this same recorded narration in October 1959. This month we are showing the original lobby stills and running the complete twenty-minute program.','Show times','On the hour and half hour from 9:00 to 4:30. Adults $4, children $2. The lobby is free.',[4,2]],
      ['show','The Nine Scenes','Scene IV • The Search','Across the footlights a painted inlet meets a bank made of real sand. The palms nearest the seats were cut from sheet metal. Watch the shadow of the soldier move as the amber lamps come up.','I. Across the Atlantic • II. Landfall • III. The Inlet • IV. The Search • V. The Guide • VI. Night Camp • VII. The Spring • VIII. The Return • IX. Florida Today.','A word about the story','The paintings tell a popular legend. No Spanish diary places Ponce de León at this spring.'],
      ['survey','Underwater','A piece of the old landing?','In April 2008 the survey team photographed a line of worked timbers beneath the silt at Widow’s Pool. Each was sketched against a folding rule before a single loose fragment was brought to the surface.','A square hole and a worn shoulder suggest a joint in a dock. The first survey card called it a Spanish post. A second hand crossed out Spanish and wrote “date unknown.”','For teachers','Ask at the counter for the blue binder of dive photographs and a copy of the section drawing.'],
      ['case','Lobby Exhibit','Case B • Wood and shell','BC 08.14. Waterlogged wood with a cut end. Recovered loose beside stake three. The long object on the upper shelf is a cast. The original is kept wet at the field station.','BC 08.17. Lightning whelk. BC 08.22. Limestone chip. BC 08.24. Worked shell fragment. These pieces came from mixed deposits and may be centuries apart.','School groups','One teacher admitted free with ten pupils. Please telephone two weeks ahead for a morning show.']
    ]],
    ['Friends of Black Cypress / Volunteer pages','Notes from the Gauge','Spring Run field station • North Port, FL','Field notebook','Last updated Monday, October 5, 2009',[
      ['home','Latest entry','A little volcano of sand','Oct. 3 — Got the thermometer down to S-4 just before the first group arrived. Sand was coming up in little spurts. A leaf would catch in the current, spin twice, then disappear sideways.','At 8:10 the surface was 31.6 C. Three inches into the sand it read 34.1. Put a fresh battery in the yellow meter. Bill says we can probably keep it for another season. — E.M.','Station hours','Saturday mornings only, 9 to noon. You can read the weekly sheet on the screen door any day.'],
      ['gauge','Gauge book','Widow’s Pool • fall readings','The white inch marks start at the brass screw on the landing post. The figures below are heights above that local mark. The missing week is when the skiff broke loose and knocked the board down.','Sept. 12 — 18 in. / 30.4 C. Sept. 19 — no reading. Sept. 26 — 16 in. / 30.0 C. Oct. 3 — 15 in. / 29.7 C. Brown water over the west lip.','From the ledger','The pool already had this name on the timber company plat of 1911. Nobody here agrees on whose widow it was.'],
      ['orchid','July archive','One bloom on the way out','July 18 — We had checked eleven trunks without luck. On the way back a white moth seemed to be hanging still over the canoe. Through the glasses you could see the spur.','A ghost orchid has green roots pressed flat against the bark. Outside flowering time it takes a much better eye than mine to pick one out. We counted one bloom and two buds.','Photo policy','We crop out trail numbers before posting flower pictures. Please do the same if you send us prints.'],
      ['garden','March archive','Under the garden wall','Mar. 8 — The arch just cleared my paddle held upright. Under it you can still make out the hotel garden steps, four dry ones and at least six more below water.','A nursery occupied this bend until the flood of 1948 shifted the run. The old brochure says “Italian water garden.” In our register it is simply reach G, Sunken Garden.','Access note','Photographed on a spring maintenance trip. The west cut is closed this fall.']
    ]],
    ['SAN PEDRO  •  CALIFORNIA','Monument to Democracy','DEMOCRACY POINT  /  LOS ANGELES HARBOR','Visitor Services','October 1964 – October 2009   •   Forty-five years on the Point',[
      ['home','Welcome','Three figures above the harbor','If you arrive by sea, the globe appears first. As the ship turns into the Main Channel the three figures separate and the white drum comes into view above the bluff.','Dedication weekend was forty-five years ago. This October an exhibit in the rotunda brings together the schoolchildren’s souvenir programs, metal samples and the first elevator tickets.','Visitor bulletin • Oct. 5','The east elevator is in service. Allow extra time on weekends. The grounds and rotunda remain open during lighting repairs.'],
      ['figures','The Sculpture','At the bronze doors','Walk around the terrace to see how the three figures share the weight. The shoulders face different directions. From the harbor the nearest pair of arms frames an open patch of sky.','Each figure stands 250 feet high. The bronze skin hangs from steel frames anchored inside the limestone-faced drum. Expansion joints run along the folds of the garments. The tip of the globe stands 480 feet above the lower approach.','Architectural credits','The original project was known as Democracy Uniting the World. Millard Sheets drew the ensemble. Albert Stewart developed the figures.'],
      ['globe','Globe Gallery','An elevator through the west figure','The west lift normally travels up one of the hollow legs. During repairs the east lift carries visitors to the transfer bridge. A short enclosed passage leads to the circular walk inside the 125-foot globe.','Look through the spaces between continents for the breakwater, the cranes on Terminal Island and, on a clear afternoon, Santa Catalina. Last tickets at 4 pm. Gallery closes in high winds.','Observation tickets','Adults $6. Ages 6–15 $3. Under six free. Rotunda and terrace free to all.',[6,3]],
      ['rotunda','Rotunda & Schools','A port at work','Start at the ticket windows and read the mural from left to right. Among the welders and longshoremen is a boy holding a paper model of the globe. His face came from a class photograph.','School visits begin at 9:30 Tuesday through Friday. A forty-minute ground-floor tour includes the mural, a section of bronze skin and a demonstration of the old signal lamps.','Arrival','Buses unload on Point Drive. Cars use the public lot at 26th. Walk east past the archives and follow Memorial Walk uphill.']
    ]],
    ['San Pedro Harbor Archives   /   Photograph collections','Building the Monument','EXHIBITION 14     •     OCTOBER 2009','Reading Room','Open Tuesday through Saturday, 10 to 4',[
      ['home','Exhibition','No. 62-118 • The steel figures','Three open cylinders rise from the hem of each garment in this view from the contractor’s yard. The workers called them chimneys. Once the arms were closed in, the name disappeared from the daily sheets.','The steel arrived in short numbered sections by barge. Fitting the last sections together took two summers. On foggy mornings the riggers could hear the whistle at the gate without seeing the time office.','Catalog record','Gelatin silver print. Works office, May 1962. Gift of the Point Construction Club. Box 6, folder 18.'],
      ['opening','Dedication','No. 64-210 • The first morning','Saturday, October 10, 1964. A line of ticket holders curled round the base before the flags were up. The first car carried the harbor commissioners and six children chosen by lot.','The program lists a school band, a reading by a dockworker and a salute from ships in the channel. At the bottom, in pencil, someone has added “lifts stopped 11:15.”','Catalog record','35 mm color slide. Donor unknown. A second exposure on this roll looks toward the crowd from the doors.'],
      ['card','Postcards','PC-73 • Greetings from San Pedro','Printers sold at least three versions of this view. The earliest has a pale blue sky. By 1968 the sky was darker and a row of palms had appeared in the foreground.','Postmarked July 7, 1969. “Dear June, they wouldn’t let us up on account of wind. Ate our lunch on the grass instead. Will send the boys a globe when I get home. Rose.”','Reproduction desk','Quote the number above when ordering. Reference copies are 25 cents a sheet. Please use pencil in the reading room.'],
      ['model','Early model','No. 57-04 • A plaster proposal','In the 1950s county supervisor John Anson Ford promoted a monument overlooking the Pacific. The working title was Democracy Uniting the World. Sheets and Stewart tried several arrangements of hands and globe.','The county accepted the harbor site in 1958. A 1959 subscription drive paid for the public gallery. Foundation work began in 1960. The lower approach accounts for 59 feet of the published height.','Catalog record','Study model, 1957. Studio photograph. On the reverse a note asks whether a light would show through the globe.']
    ]],
    ['Volunteer web site • San Pedro CA','Friends of the Globe','Lamp watch • Oral history • Saturday tours','Volunteer desk','Updated 10/05/09 by R. Keller',[
      ['home','Lamp Watch','South bank still out','10/03/09, 8:15 PM. Walked down to the pier with a little digital camera. The west robe was lit, the east shoulder came and went and the bottom of the globe was almost completely black.','The office has the report. Please give us the time and the side you were looking at when you call. “Left” depends on whether you are on land or on a boat!','Next watch','Saturday October 10. Meet by the blue door on Battery Walk at 1 PM for the anniversary slide talk.'],
      ['stairs','Behind the bronze','Inside the west figure','The spiral rises beside the lift cage. At each landing the crew could reach a different set of clips holding the bronze to the steel. The light in this picture came from one bare bulb.','We took the photograph in February while a mechanic was checking the door switches. The public elevator was out for two hours and we had the whole staircase to ourselves.','Access','The service stair is closed to visitors. See the working cutaway model in our office on Saturday.'],
      ['shelter','Civil Defense','A room below the plaza','Behind a plain door in the lower service passage are stacks of water tins and cartons of crackers. The oldest inventory card is dated November 1965. One pencilled addition reads “six radios, no cells.”','A 1978 check sheet was the last entry we found. The shelter disappeared from visitor leaflets long before the yellow sign came down outside. The stores room is locked.','Oral histories','Were you at the 1967 drill? We would like to borrow photographs for copying. Bring them to the Saturday desk.'],
      ['lookout','Ship spotting','What can you see for a quarter?','The glass on the channel side gives you just enough time to watch a tug cross the bow of a slow ship. Set the height first, then drop in your coin.','I keep a pocket notebook. On September 27 between two and three I counted four tugs, two loaded container ships and the same white excursion boat twice.','For visitors','Office hours are short. The gallery has its own ticket desk in the main rotunda.']
    ]],
    ['22nd Street Landing  •  San Pedro  •  California','Point Launch','HARBOR TOURS','At the Landing','Family operated since 1949 • Call for group rates',[
      ['home','Home','Take the long way round the Point!','Give us forty-five minutes and we’ll show you the working side of Los Angeles Harbor. See the tugs and fireboats, cruise past the old battery and look straight up at the three giants.','Our white launch has an open upper deck and covered seating below. The skipper gives the commentary over the loudspeaker. Bring a sweater even when the sun is out.','This week','Morning fog can delay the first trip. Call the little red-roofed booth before driving down.'],
      ['tickets','Sailing Times','Fall timetable • 2009','Saturday and Sunday on the hour, 10 am through 4 pm. Wednesday through Friday at 11, 1 and 3. Monday and Tuesday reserved for charter parties.','Buy your ticket at the window at least fifteen minutes before sailing. Cash or traveler’s checks. The boat returns to the same dock. Trips are subject to weather and harbor traffic.','Round trip','Adults $12, children 3–11 $6. Children under three ride free. Prices include the harbor fee.',[12,6]],
      ['route','On the Water','Watch the red buoy','We turn out of the marina, pass the pilot boats and ease along the east face of the Point. The globe fits in a pocket camera just as we swing out toward the Main Channel.','On the way back look for California sea lions asleep on the bell buoy. We keep our distance. Some afternoons all you will find there is a very noisy bird.','Photo tip','Take the right side on the way back for the bronze figures. Keep your ticket stub for the cafe.'],
      ['cafe','Landing Cafe','Coffee at the counter','Open at seven Wednesday through Sunday. Two eggs with potatoes and toast $4.25. Short stack $3.50. Tuna melt on rye $5.75. Bowl of clam chowder with crackers $3.95.','Pie of the day $2.25. Coffee 95¢ with one refill. Show today’s boat stub with any sandwich and the first cup is on the house. Kitchen closes at three.','From the grill','Friday special, grilled sole with slaw and fries $7.95. Ask about a box lunch before your trip.']
    ]]
  ];
  const [kicker,title,sub,aside,strap,articles]=all[index];
  const records=[
    ['District Water Section','PERMANENT OUTLET REGISTER','BC / 08   •   31 DEC 2008','Group|Pools|Vents|Notes;Cathedral|1|48|Deep shaft;Seven Sisters|7|87|Sand boils;Widow’s reach|4|36|Timber landings;Garden reach|5|62|Old nursery;West tract|15|114|Permit area;TOTAL|32|347|','A vent appearing in two successive dry seasons is assigned a permanent number. BC-7 is a test boring and is excluded. Sheet 1 of 6, summary.'],
    ['Hotel Ponce de Leon','HOUSE ACCOUNT • SAMPLE','Folio 12   /   19–21 September 2009','Date|Item|Debit;Sept 19|Garden room|68.00;Sept 20|Garden room|68.00;Sept 20|Two baths|Incl.;Sept 20|Theatre seats|Compl.;Sept 21|Before tax|136.00','Please return brass key and both blue towel tags to the desk on departure. Keep this portion for your records.'],
    ['Spring Run Survey','FIELD ACCESSION CARD','Case B   /   BC 08.14','Field|Entry;Date|12 April 2008;Grid|W-3 east side;Depth|14 feet below datum;Material|Wood, worked;Condition|Loose in dark silt;Custody|Wet store, tray 6;Exhibit|Resin cast','Pencil correction on reverse, 14 April. Delete attribution. No pottery or fasteners in direct association.'],
    ['Friends of Black Cypress','SATURDAY WATER SHEET','3 October 2009   /   E.M.','Time|Station|Reading;07.50|W. Pool staff|15 in.;07.55|W. Pool surface|29.7 C;08.10|S-4 surface|31.6 C;08.13|S-4 probe|34.1 C;08.35|Bath sill|32.2 C','Light rain overnight. First public group passed at 8.42. Bring two spare batteries for next Saturday.'],
    ['Democracy Point • Engineering Office','ELEVATOR NOTICE','Work order 09-41   /   02 OCT 2009','Location|Condition;West car|Held for inspection;East car|Attendant only;Transfer bridge|Clear;Gallery|Last sale 4 PM;Lower hall|Normal hours','Send all public parties to the east rail. Keep the west passage clear for mechanics. Lamp failures are logged separately under L-17.'],
    ['Harbor Archives • File D-64','ORDER OF EXERCISES','Saturday, October 10, 1964','Hour|Program;9.00|Gates open;9.30|Harbor school band;9.45|Welcome by the chairman;10.00|Reading from the docks;10.15|Salute from vessels;10.30|First ascent','Transcribed from the folded program in box 12. Handwritten below the last entry in blue pencil, “lifts stopped 11.15”.'],
    ['Friends of the Globe • Copy','SHELTER INVENTORY','Lower level   /   18 NOV 1965','Bin|Article|Qty.;A1|Water drums|48;A2|Biscuit cases|96;B1|Sanitation kits|12;B2|Medical kits|4;Desk|Portable radios|6','Added in pencil, “no cells”. Found inside the cabinet door. A later slip carries the initials J.W. and the date 6/78.'],
    ['Point Launch • Ticket Office','MASTER SAILING CARD','Fall service   /   effective 9 Sept 2009','Day|Departures;Mon / Tue|Private parties;Wed to Fri|11 AM, 1 PM, 3 PM;Sat / Sun|Hourly 10 AM to 4 PM;Return|45 minutes after departure','Clip and save. Report at the booth fifteen minutes before sailing. Adult $12.00 / Child $6.00. Schedule subject to fog. This card is not a ticket.']
  ];
  const app=document.querySelector('main'),base=index&4;
  const img=n=>'../coast/'+n+'.jpg';
  const neighbor=i=>'<a href="../'+docs[i].site+'/index.html">'+docs[i].t+'</a>';
  const links=docs.slice(base,base+4).map((_,i)=>base+i).filter(i=>i!==index).map(neighbor).join('<br>');
  const place='../../index.html?place='+docs[base].site+'&amp;poi='+(index%4);
  const header='<header><div>'+kicker+'</div><h1>'+title+'</h1><b>'+sub+'</b></header>';
  const footer='<footer><strong>'+d.t+'</strong> &nbsp; • &nbsp; '+d.address+' &nbsp; • &nbsp; '+d.phone+'<br>© 2009 &nbsp; | &nbsp; <a href="#home">Home</a> &nbsp; | &nbsp; <a id="map" href="'+place+'">Google Maps</a> &nbsp; | &nbsp; <a id="reviews" href="'+place+'&amp;view=reviews">Visitor reviews</a> &nbsp; | &nbsp; <button id="print">Print this page</button></footer>';
  let unmount;
  function show(){
    unmount?.();unmount=null;
    if(index===2&&(!location.hash||/^#scene-[1-9]$/.test(location.hash))){document.title=d.t;unmount=mountCyclorama(app,place);return}
    const pos=index===2&&location.hash==="#admission"?0:Math.max(0,articles.findIndex((a,j)=>'#'+a[0]===location.hash||'#photo-'+(index*4+j)===location.hash));
    document.body.dataset.page=articles[pos][0];
    const [key,label,headline,p,q,small,note,cost]=articles[pos];
    const nav='<nav>'+articles.map(([id,name])=>'<a href="#'+id+'" '+(id===key?'aria-current="page"':'')+'>'+name+'</a>').join('')+'</nav>';
    const id=index*4+pos;
    const photo='<figure><a id="zoom" href="'+img(id)+'" title="Click to enlarge"><img src="'+img(id)+'" alt="'+photos[id][1]+'"></a><figcaption>'+photos[id][1]+' &nbsp; <a href="'+img(id)+'" id="big">[ enlarge ]</a></figcaption></figure>';
    const fare=cost?'<form><b>Estimate your total</b>'+[0,1].map(j=>'<label>'+(cost[j+2]||['Adults','Children'][j])+' <select>'+Array.from({length:11},(_,v)=>'<option '+(v===1-j?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+' <output></output></form>':'';
    const copy='<section><h2>'+headline+'</h2><p>'+p+'</p><p>'+q+'</p><div class="note"><strong>'+small+'</strong><br>'+note+'</div>'+fare+'</section>';
    const [issuer,heading,serial,entries,comment]=records[index];
    const record='<details><summary>View document &nbsp; | &nbsp; '+heading+'</summary><article><small>'+issuer+'</small><h2>'+heading+'</h2>'+serial+'<table>'+entries.split(';').map(row=>'<tr>'+row.split('|').map(a=>'<td>'+a+'</td>').join('')+'</tr>').join('')+'</table>'+comment+'<br><button id="paper">Print document</button></article></details>';
    const side='<aside><h3>'+aside+'</h3><div>'+d.address+'<br><b>'+d.phone+'</b><br>'+d.hours+'</div><h3>'+(base?'Around the Harbor':'Around the Springs')+'</h3><div>'+links+'</div></aside>';
    const bar='<div class="strap">'+strap+'</div>';
    const turn='<div class="next"><a href="#'+articles[(pos+1)%4][0]+'">'+articles[(pos+1)%4][1]+' &raquo;</a></div>';
    const page=(a,b)=>'<div class="cols"><div>'+a+'</div><div>'+b+'</div></div>';
    const layouts=[
      header+nav+bar+page(side,photo+copy+turn),
      header+nav+page(photo+side,copy+turn)+bar,
      bar+header+nav+page(copy+turn,photo+side),
      header+bar+page('<h3>Archives</h3>'+nav+side,'<h4>Monday files &nbsp; / &nbsp; '+label+'</h4>'+photo+copy+turn),
      header+nav+bar+page(photo+copy+turn,side),
      header+bar+page(nav+side,photo+copy+turn),
      header+nav+page(copy+turn,photo+side)+bar,
      header+bar+nav+page(photo+side,copy+turn)
    ];
    document.title=d.t+(pos?' - '+label:'');
    if(index!==2&&!location.hash){unmount=coastFront(app,index,d,place,record,footer);window.scrollTo(0,0);return}
    app.innerHTML=layouts[index]+record+footer;
    if(index!==2)app.querySelector("nav").insertAdjacentHTML("afterbegin",'<a href="index.html">Front Page</a>');
    if(index===2){app.querySelector("nav").insertAdjacentHTML("afterbegin",'<a href="index.html">Flash site</a>');}
    document.querySelector('#paper').onclick=()=>{
      document.body.classList.add('paper');
      window.print();
    };
    window.onafterprint=()=>document.body.classList.remove('paper');
    document.querySelector('#print').onclick=()=>window.print();
    if(cost){
      const selects=app.querySelectorAll('select');
      const recalc=()=>app.querySelector('output').textContent='$'+(cost[0]*selects[0].value+cost[1]*selects[1].value).toFixed(2);
      app.querySelector('form').onchange=recalc;recalc();
    }
    app.querySelector('#zoom').onclick=app.querySelector('#big').onclick=e=>{
      e.preventDefault();
      const box=document.createElement('dialog');
      box.innerHTML='<button>Close [X]</button><b></b><img alt=""><div><button>&lt; Prev</button><span></span><button>Next &gt;</button></div>';
      const [close,back,next]=box.querySelectorAll('button');
      let j=pos;
      function slide(n){
        j=(n+4)%4;
        const k=index*4+j;
        box.querySelector('img').src=img(k);
        box.querySelector('b').textContent=photos[k][1];
        box.querySelector('span').textContent=(j+1)+' of 4';
      }
      back.onclick=()=>slide(j-1);next.onclick=()=>slide(j+1);close.onclick=()=>box.close();
      box.onkeydown=ev=>{if(ev.key==='ArrowLeft')back.click();if(ev.key==='ArrowRight')next.click()};
      box.onclose=()=>box.remove();app.append(box);slide(j);box.showModal();
    };
    if(index===2&&location.hash==="#admission")app.querySelector("form").scrollIntoView({block:"center"});
    else window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',show);show();
})();
