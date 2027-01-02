// Keep the local pages and their original-looking addresses in the same tab.
// These are simulated hosts. Navigation and search never fetch them.
(function () {
  const parks = '/parks/?selectedpark=Sun%20Lakes';
  const sites = {
    inn: {host:'www.couleefalls.example', title:'Coulee Falls Bed & Breakfast', poi:0},
    spillway: {host:'www.spillway.example', title:'Spillway Restaurant & Lounge', poi:4},
    sunlakes: {host:'www.parks.wa.gov', title:'Sun Lakes - Washington State Parks', poi:0,
      routes:{'home.html':'/', 'directory.html':'/parks/', 'list.html':'/parks/alphalist/',
        'index.html':parks, 'all.html':parks+'&subject=all',
        'maps.html':parks+'&subject=maps', 'photos.html':parks+'&subject=photos'}}
  };
  KC09.docs.forEach(({site,host,t,u},i)=>{
    sites[site]={host,title:t,kc:i,routes:{'index.html':u.slice(host.length)}};
  });
  Coast09.docs.forEach(({site,host,t},coast)=>sites[site]={host,title:t,coast});
  if(window.CWBOOKMARKS) CWBOOKMARKS.push('-',...Coast09.docs.map(d=>({key:d.site,title:d.t,fav:CW.PAGEICO})));
  // Follow in-site anchors even if the simulated browser already has the target tab.
  window.openKCSection=function(W,key,hash){
    const tab=W.openSite(key);
    if(!tab||(!hash&&hash!==''))return;
    const frame=tab.page.querySelector('iframe');
    const go=()=>{frame.contentWindow.location.hash=hash};
    if(frame.contentDocument?.querySelector('main'))go();
    else frame.addEventListener('load',go,{once:true});
  };
  Object.keys(sites).forEach(key => {
    window.CWSITES[key] = function (W) {
      const {host, title, poi, routes = {'index.html':'/'}} = sites[key];
      const frame = document.createElement('iframe');
      const base = new URL('sites/'+key+'/', document.baseURI);
      frame.title = title;
      if (key !== 'inn') frame.dataset.fitPage = 'yes';
      frame.src = new URL('index.html', base).href;
      const tab = W.open({host, path:routes['index.html'], title, node:frame});
      const poiIndex = sites[key].kc;
      if (sites[key].coast != null) {
        tab.tab.dataset.short=Coast09.docs[sites[key].coast].short.slice(0,2);
        tab.tab.dataset.shortEn=['Park','Inn','360','Log','Point','Files','Watch','Boat'][sites[key].coast];
      }
      if (poiIndex != null) {
        tab.tab.dataset.short = ['洞窟','博物','温泉','百年'][poiIndex];
        tab.tab.dataset.shortEn = ['Cave','Mus.','Bath','100'][poiIndex];
      }
      function sync() {
        const doc = frame.contentDocument;
        if (!doc || !doc.URL.startsWith(base.href)) return;
        const file = doc.URL.slice(base.href.length).split('#')[0];
        tab.path = (routes[file] || '/'+file) + doc.location.hash;
        tab.title = doc.title || title;
        if (W.getCur() === tab) W.select(tab);
        else W.syncBg(tab);
      }
      frame.addEventListener('load', () => {
        const doc = frame.contentDocument;
        if (!doc || !doc.URL.startsWith(base.href)) return;
        sync();
        frame.contentWindow.addEventListener('hashchange',sync);
        doc.addEventListener('click', event => {
          const a = event.target.closest('a[href]');
          if (!a || event.defaultPrevented) return;
          if (a.id === 'map' || (a.id === 'reviews' && sites[key].coast != null)) {
            event.preventDefault();
            W.hide();
            if (sites[key].coast != null) KCMap.coast(sites[key].coast,a.id==='reviews'?'reviews':'');
            else if (sites[key].kc != null) KCMap.open(sites[key].kc);
            else Coulee.open(poi,true);
            return;
          }
          const dest = a.getAttribute('href').match(/^\.\.\/([a-z0-9]+)\/index\.html(#[a-z0-9-]+)?$/);
          if (dest && Object.hasOwn(sites,dest[1])) {
            event.preventDefault();
            openKCSection(W,dest[1],dest[2]);
          }
        });
      });
      tab.go = function (path) {
        const route = path.split('#')[0];
        const name = Object.keys(routes).find(f => routes[f] === route) || route.slice(1);
        const url = new URL(name + path.slice(route.length),base);
        if (url.href.startsWith(base.href)) frame.contentWindow.location.replace(url.href);
      };
      return tab;
    };
  });
}());
