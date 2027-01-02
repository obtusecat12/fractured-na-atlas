// Fictional park brochure, October 2009. A folded section, not a map of surface coordinates.
window.KCGuide=(()=>{
  const levels=['Receiving Galleries','Water Galleries','East Gallery','Lower City','Lake Stairs','Lower Gate'];
  const stops=[
    // section x, y, stop name, ranger note, optional link to a related catalogue or photo
    [125,81,'Elevator landing','The car stops just short of the old cave floor. Look under the iron grating for the two narrow grooves worn by the wheels of the survey cart. The elevator was built in 1964.','kc100#exhibit','Opening day, 1964'],
    [197,81,'The north trench','The museum stands over three house foundations. A square of the original trench is visible through glass at the back of the hall. Press the yellow switch to light the floor.','kcmuseum#window','Light the excavation window'],
    [281,81,'Receiving rooms','The wall ends at shoulder height here. From the rail you can count seven thresholds on the other side. At the far end the floor has fallen away, leaving a door high in the wall.','kcmuseum#obj1','Painted rims from the north trench'],
    [307,137,'Overflow channel','Run a finger along the groove on the bronze model. Its slight fall is enough to carry water from the spring end to the settling basin. Water in the original channel is easiest to see after a storm.',16,'Spring trail photograph'],
    [234,137,'Settling basin','A lip of pale mineral deposit runs around the inside of the basin. Two holes break through at different heights. A plug found in the lower one is still in place.','kinkaid#water','How water enters the cave'],
    [158,137,'Bathhouse window','Look through the glass toward the row of enamel numbers. The second locker from the left is No. 17. The old tile pool closed when the pipe failed in 1936. The present baths have a separate entrance.','kcmuseum#obj3','The misplaced locker key'],
    [198,198,'Survey fork','A brass tack in the floor marks the fork in the 1911 traverse. The east party measured to the right. The lake party went under the ledge to the left. Both parties numbered their first doorway 1.','kc100#events','Reading the field books'],
    [324,198,'Great Hall','The row of dark openings above the bridge is a second gallery. For a sense of its height, watch for another party crossing the far landing. Sound carries between the two walks.',10,'View from the first landing'],
    [447,198,'East doorways','The tour turns back at the last complete lintel. The copper in the museum came from square 14, between here and the long row of empty sockets. No drawing of its position survives.','kcmuseum#obj0','Copper fragment KC 11.034'],
    [89,261,'West Street','Sight along the left wall. The lower thresholds face the street, but the upper ones open onto a missing floor. A line of squared beam sockets marks its height.',28,'West Street photograph'],
    [186,261,'Sunken Court','Four flights of shallow steps face the court. What looks like a single stair from above is broken at each corner by a narrow drain. The visitor walk follows the upper edge.',25,'Look across the court'],
    [298,261,'Stone Bridge','From the near abutment, look down into the narrow cut. Light from the next landing sometimes shows on the underside of the span. The side galleries beyond it are closed.',26,'Photograph of the span'],
    [346,326,'Lake Stairs','There are 86 steps each way on this tour. The iron handrail changes sides at the landing where the builders turned the stair to avoid the old channel.',18,'View down the stairs'],
    [257,326,'Dry ledge','A fallen slab sheltered a short piece of twisted plant fiber. The accession number dates its arrival at the museum. It tells us very little about when the cord was made.','kcmuseum#obj2','Cordage KC 58.071'],
    [138,326,'Underground lake','The first light you see across the water is the reflection of a lamp behind you. The second, much fainter one marks the measuring rod on the opposite wall.',27,'Lake photograph'],
    [98,387,'Last dry step','At the foot of the stair the lake enters a lower passage. The landing is sometimes under water. On those days the ranger turns the party around at the dry ledge.'],
    [203,387,'Gauge recess','Look to the right of the landing for an upright white rule. Its zero is a survey mark, not the bottom of the lake. The dark band above it records an earlier high stand.'],
    [284,387,'Lower gate','End of the public walk. The iron gate below the landing is visible from the rail. There is no public passage through it. Lines beyond this point on visitors’ sketches are conjectural.',19,'View of the closed gate']
  ];
  const hash=i=>'#level-'+(1+Math.floor(i/3))+'-'+(1+i%3);
  function ref(i){
    const [,,,,dest,title]=stops[i];
    if(dest==null)return '<a href="#tours">Tour restrictions</a>';
    if(typeof dest==='number')return '<a data-photo="'+dest+'" href="photos/'+dest+'.jpg">'+title+' &raquo;</a>';
    const [site,id]=dest.split('#');
    return '<a href="'+(site==='kinkaid'?'':'../'+site+'/index.html')+'#'+id+'">'+title+' &raquo;</a>';
  }
  function section(active){
    const points=stops.map(([x,y,label],i)=>'<a href="'+hash(i)+'" aria-label="'+label+'"><title>'+label+'</title><circle cx="'+x+'" cy="'+y+'" r="10.6" class="'+(active===i?'here':'')+'"/><text x="'+x+'" y="'+(y+4)+'">'+(i+1)+'</text></a>').join('');
    return `<svg class="cut" viewBox="0 0 518 424" role="group" aria-label="Six levels below the rim. Select a numbered stop.">
      <defs>
        <pattern width="34" height="14" id="rock" patternUnits="userSpaceOnUse" patternTransform="rotate(-3)">
          <path d="M0 3h24m2 0h8M7 3l-1 6m-3 0h14m4 0h13M0 9h3m25 0v5M28 0v3" fill="none" stroke="#906d4b" stroke-opacity=".31" stroke-width=".75"/>
        </pattern>
        <path id="mass" d="M0 49L21 45 32 47 53 43 67 46 98 38 152 38 183 42 211 40 229 47 249 45 273 51 313 51 327 55 370 53 377 62 399 67 402 78 434 84 442 102 456 117 499 120 518 115V424H0Z"/>
        <g id="pine" fill="#525b43"><path d="M0 0v-17m0-7-5 12h2l-5 8h16l-6-8h3Z" stroke="#525b43"/></g>
      </defs>
      <rect width="518" height="424" fill="#efeddd"/>
      <path fill="#ccd5c7" d="M0 28l57 3 38-9 16 4 72-5 42 9 91-2 63 16 20-5 16 7 28-3 51 9 24-4v90H0Z"/>
      <use href="#mass" fill="#c7ac81" stroke="#614832"/>
      <path fill="#dec9a7" d="M0 101l145-4 93 13 128 3 37-13 35 3 19 20 61 3v23l-140-5-72 9-112-13-194 5ZM0 213l97-9 63 8 168-4 190 21v55l-95-4-47-9-109 10-267-5ZM0 355l75-7 95 1 96 10 164-13 88 4v45l-161 4-243-16-114 6Z"/>
      <use href="#mass" fill="url(#rock)"/>
      <g fill="none" stroke="#98754e" stroke-width="1.3"><path d="M0 59L161 51 329 67 392 65M0 154l91-6 83 5 90-4 123 7 131-8M0 231l166-10 136 2 136 10 80-2M0 298l65-5 79 9 191-5 183-8M0 366l90-8 162 8 266-7"/></g>
      <g fill="#594a37"><path d="M101 38V23h45v15ZM96 23l11-7h34l11 7Z"/><path fill="#efe6cf" d="M119 38V26h10v12M105 27h7v6h-7M134 27h7v6h-7"/></g>
      <use href="#pine" x="62" y="44"/><use href="#pine" x="74" y="43"/><use href="#pine" x="201" y="41"/><use href="#pine" x="343" y="54"/>
      <g fill="#423d33" stroke="#6e5435" stroke-width="1.5">
       <path d="M118 38h13v34l25-5 9 6 9-11 37 1 8 9 41-4 4-7h30v10l28 7 24-4 11 6 34-4-24 10-53 2 12 38-13 6-13-42-68-2-31 5-94-2-14-10 14-10 11 2Z"/>
       <path d="M31 135l44-6 27 3 13-7 35 2 8-7 19 2 9 6 34-1 13-8 17 9 51-9 28 6 12 4 37-1 32 6 43-3-53 10-57-1-33 6-123-1-14 8 35 39-11 6-47-48-28-2-10-9-25 3Z"/>
       <path d="M44 181l45-12 48 4-20 6 20 11 109-5 31 4 14-15 22-2 13-13 26 8 24-2 12 22 15-2 6-12h21v11l27-4 9 11 35 3-21 7-75 1-17 6-37-3-12 10-40-7-14-8-80 5-62-4-47 54-13-7 47-56-19-9Z"/>
       <path d="M8 256l37-10 32 1 9-16 32 7 31-2 3 12 23-10 60-1 14 14 22 1 29-25 20 4 11 10 46 2 27 10 71 4-56 5-46-5-47 4 39 56-16 7-41-63-43 3-12 5-15 1-9 13-72-2-21-15-41 5-35-7Z"/>
       <path d="M44 317l42 6 24-16 23-1 19 6 39-1 23 8 28-6 27-1 10 6 68-11 20 10 50-4 50 7-68 6-43 10-58-4-73 1-29 7-21 1-19 12-35 3-12 24-18 3 15-34-13-14Z"/>
       <path d="M16 395l49-10 30-16 27 8 41-1 21-11 27 8 18-4 21 9 48-4 23 8-29 8-73 1-29 15-69-8-32 5Z"/>
      </g>
      <g fill="#9e886b"><path d="M145 89V71h7v18m30 0V66h6v22m24-2V69h5v17m20 0V70h6v16M329 209v-35l7-2v38m21-3v-33h6v34M392 202v-16h6v16m17 0v-16h6v16m9 0v-16h6v16m17 0v-16h5v16M145 271h13v5h11v5h51v-5h10v-6h12v20h-97ZM258 272v-15h75v15h-7q-24-24-59 0Z"/></g>
      <g stroke="#d9c092" stroke-width="2"><path d="M125 38v37M71 134h94M295 375v17m5-16v14m5-12v11m-14-4h20"/></g>
      <path fill="#69a3b0" d="M95 332h120l-18 6-24 1-18 12-33 3-10-5ZM66 389h159l-33 15-73-9-31 6Z"/>
      <g fill="none" stroke-width="3" stroke-linejoin="round">
       <path stroke="#ffdf76" d="M125 81H310l10 56H151l47 61H447"/>
       <path stroke="#a1dbe4" d="M198 198H135l-46 63H305l48 65H123l-25 61H284"/>
      </g>
      <g font-family="Arial" fill="#25241e" font-size="12"><text x="153" y="23">Rim station</text><text x="13" y="74">Elevator</text><path d="M64 71h46" stroke="#433c2c"/>
       <text x="356" y="101">Museum</text><text x="18" y="120">Old pipe</text><text x="329" y="157">Great Hall</text>
       <text x="401" y="221">East Gallery</text><text x="158" y="299">Sunken Court</text>
       <text x="354" y="281">Stone Bridge</text><text x="53" y="367">Lake</text><text x="310" y="405">Closed beyond gate</text>
       <text x="387" y="19" font-weight="bold">SECTION A – A′</text><text x="387" y="34" font-size="10">Diagram only • Not to scale</text>
      </g>
      <g font-family="Arial" font-size="11" font-weight="bold" text-anchor="middle">${points}</g>
    </svg>`;
  }
  function render(i){
    const l=Math.floor(i/3),[,,title,body]=stops[i];
    const link=j=>'<a href="'+hash(j)+'">'+stops[j][2]+'</a>';
    return `<div class="guide">
      <div class="trail"><a href="#home">Park Home</a> &gt; <a href="#tours">Cave Tours</a> &gt; Guide to the Six Levels <button id="guidePrint">Print guide</button></div>
      <h1>Below the South Rim</h1>
      <div class="keys"><b>Self-guided web tour</b> &nbsp; Click a number on the section or choose a stop below.</div>
      <div class="spread"><div><div class="cutWrap">${section(i)}</div><div class="legend"><button id="magnify" aria-expanded="false">Enlarge</button><i></i> East Gallery &nbsp; <i></i> Lake Stairs beyond the fork</div></div>
      <div class="margin"><h2>Level ${l+1} &nbsp; / &nbsp; ${levels[l]}</h2>
      <small>STOP ${i+1} OF 18</small><h3>${title}</h3><p>${body}</p><p>${ref(i)}</p>
      <div class="turn">${i?'<a href="'+hash(i-1)+'">&laquo; Previous</a>':'Start'} &nbsp; | &nbsp; ${i<17?'<a href="'+hash(i+1)+'">Next &raquo;</a>':'<a href="#level-1-1">Start over</a>'}</div>
      <p class="aside">${i<3?'The museum and excavation window are free. Tours meet at the elevator.':i<9?'East Gallery &bull; 45 minutes<br>Turn back at stop 9. For the lake, take the west passage at stop 7.':'Lake Stairs &bull; 1 hour 20 minutes<br>86 steps each way. The party returns by the same passage.'}</p>
      <a href="#visit">Hours and fees</a> &nbsp; <a href="#tours">Tours</a></div></div>
      <table><tbody>${levels.map((name,n)=>'<tr class="'+(n===l?'chosen':'')+'"><th>'+(n+1)+'. '+name+'</th>'+[0,1,2].map(j=>'<td>'+(3*n+j===i?'<strong>'+stops[i][2]+'</strong>':link(3*n+j))+'</td>').join('')+'</tr>').join('')}</tbody></table>
      <div class="paper">${stops.map((s,n)=>'<p><b>'+(n+1)+'. '+s[2]+'.</b> '+s[3]+'</p>').join('')}</div>
      <p class="ed">Kinkaid Caverns &nbsp; / &nbsp; Interpretive Series No. 4 &nbsp; &bull; &nbsp; Revised June 2009</p></div>`;
  }
  return {render};
})();
