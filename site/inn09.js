// Local site in the simulated browser. The displayed .example host never goes on the wire.
window.CWSITES.inn = function (W) {
  const frame = document.createElement('iframe');
  frame.title = 'Coulee Falls Bed & Breakfast';
  frame.src = 'sites/inn/index.html';
  const tab = W.open({host:'www.couleefalls.example', path:'/', title:frame.title, node:frame});
  tab.go = function (path) {
    tab.path = path;
    frame.contentWindow.postMessage({inn09:'history',route:path.slice(1).replace(/\.html$/, '') || 'home'}, '*');
    W.select(tab);
  };
  return tab;
};
window.addEventListener('message', function (event) {
  const data=event.data;
  if (!data || !data.inn09 || !window.CW) return;
  const tab=CW.tabs.find(t=>t.key==='inn' && t.page.querySelector('iframe')?.contentWindow===event.source);
  if (!tab) return;
  if (data.inn09==='map') {
    CW.hide();
    Coulee.open(0,true);
  } else if (data.inn09==='navigate' && /^(home|rooms|gallery|contact|breakfast|directions|ask-[0-2]|photo-\d{1,2})$/.test(data.route)) {
    tab.path=data.route==='home' ? '/' : '/'+data.route+'.html';
    if (CW.getCur()===tab) CW.select(tab); else CW.syncBg(tab);
  }
});
