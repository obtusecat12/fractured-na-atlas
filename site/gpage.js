// gpage.js — Chrome window content: the late-2009 Google homepage (archived markup) in an isolated iframe; "I'm Feeling Lucky" opens unsettling fictional sites
(function () {
  if (!window.CW) return;
  var SRC = "<!doctype html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"fna-responsive\" content=\"1\"><title>Google</title><style>.gac_m td{line-height:17px;}form{margin-bottom:20px;}body,td,a,p,.h{font-family:arial,sans-serif}.h{color:#36c;font-size:20px}.q{color:#00c}.ts td{padding:0}.ts{border-collapse:collapse}em{font-weight:bold;font-style:normal}.lst{font:17px arial,sans-serif;margin-bottom:.2em;vertical-align:bottom;}input{font-family:inherit}.lsb,.gac_sb{font-size:15px;height:1.85em!important;margin:.2em;}#gbar{float:left;height:22px;z-index:4}#gbar,#guser{position:relative}#guser{z-index:3}.gbh,.gbd{border-top:1px solid #c9d7f1;font-size:1px}.gbh{height:0;position:absolute;top:24px;width:100%}#guser{padding-bottom:7px !important;text-align:right}#gbar,#guser{font-size:13px;padding-top:1px !important}.gb1,.gb3{zoom:1;margin-right:.5em}.gb2{display:block;padding:.2em .5em}a.gb1,a.gb2,a.gb3,a.gb4{color:#00c !important}.gb2,.gb3{text-decoration:none}a.gb2:hover{background:#36c;color:#fff !important}\n#lgw{position:relative;display:inline-block;width:276px;height:110px;vertical-align:top}#lgw img{position:relative;z-index:2}\n#fire{position:absolute;z-index:1;left:-62px;top:-70px;width:400px;height:184px;image-rendering:pixelated;pointer-events:none}\n#gnote{margin:3px 0 0;padding:4px 6px 4px 5px;background:#ffffcc;border:1px solid #ffd324;border-radius:0;font:13px/1.42 Arial,Tahoma,sans-serif;text-align:left;white-space:normal;color:#000;width:100%;box-sizing:border-box;display:flex;gap:5px}\n#gnote img{width:16px;height:16px;flex:none}#gnote a{color:#0000cc;text-decoration:underline}\n#gnote .en{display:none}html.l-en #gnote .zh{display:none}html.l-en #gnote .en{display:inline}\n</style></head><body bgcolor=#ffffff text=#000000 link=#0000cc vlink=#551a8b alink=#ff0000 topmargin=3 marginheight=3 style=\"margin:3px 8px 8px\"><div id=gbar><nobr><b class=gb1>Web</b> <a href=\"#\" class=gb1>Images</a> <a href=\"#\" class=gb1>Videos</a> <a href=\"#\" class=gb1>Maps</a> <a href=\"#\" class=gb1>News</a> <a href=\"#\" class=gb1>Shopping</a> <a href=\"#\" class=gb1>Gmail</a> <a href=\"#\" class=gb3><u>more</u> <small>&#9660;</small></a></nobr></div><div id=guser width=100%><nobr><a href=\"#\" class=gb4>iGoogle</a> | <a href=\"#\" class=gb4>Search settings</a> | <a href=\"#\" class=gb4>Sign in</a></nobr></div><div class=gbh style=left:0></div><div class=gbh style=right:0></div><center><br clear=all id=lgpd><span id=lgw><canvas id=fire width=200 height=92></canvas><img alt=\"Google\" height=110 src=\"data:image/png;base64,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\" width=276 id=logo></span><br><br><form name=f onsubmit=\"return false\"><div id=\"searchbox\"><input autocomplete=\"off\" maxlength=2048 name=q size=55 class=lst title=\"Google Search\" value=\"\"><br><input name=btnG type=submit value=\"Google Search\" class=lsb><input name=btnI type=submit value=\"I'm Feeling Lucky\" class=lsb id=lucky><div id=gnote><img src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAmElEQVR4nLWTyw2DMBBE37qCFJESqIFKfADOlOEzpzRCDy6BIuhgc0BEwfFXKCNZsiztzFuvDf/UYtFbxerRkonJujzduevb03en6ssUSQJ5zEh3OaqjONMBBYoU+Tv4VZ7iu/eQIEVxIRidg21uovgY1DyacYDFskYNwnT1xypRmFS6dIRjjFKYWHqlegC582GmFyKhY6ve17tVGbD6JTIAAAAASUVORK5CYII=\" alt=\"\"><div class=\"note-copy\"><span class=zh lang=\"zh-CN\"><b>注意：</b>鉴于近期的国家悲剧及联邦通信委员会第 09-4A 号紧急指令（《国内安全与通信法》），特定内容的索引已被暂时中止。且根据联邦命令，对部分搜索结果的访问已受到限制。<a href=\"#\">了解您的在线义务</a></span><span class=en><b>Notice:</b> Due to the recent national tragedy and pursuant to FCC Emergency Directive 09-4A (Domestic Security &amp; Communications Act), specific indexing has been temporarily suspended by federal order. Access to certain search results remains restricted. <a href=\"#\">Learn more about your online obligations</a></span></div></div><div id=\"searchtools\"><a href=\"#\">Advanced Search</a><a href=\"#\">Language Tools</a></div></div></form><br><br><font size=-1><a href=\"#\">Advertising&nbsp;Programs</a> - <a href=\"#\">Business Solutions</a> - <a href=\"#\">About Google</a></font><p><font size=-2>&copy;2009 - <a href=\"#\">Privacy</a></font></p></center>\n<script>\nwindow.addEventListener('message',function(e){if(e.data&&e.data.cwlang)document.documentElement.classList.toggle('l-en',e.data.cwlang==='en');});document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;e.preventDefault();if((a.textContent||'').trim()==='Gmail'){try{parent.postMessage({cw:'open',key:'gmail'},'*');}catch(_){}}});\ndocument.getElementById('lucky').onclick=function(e){e.preventDefault();try{parent.postMessage({cw:'lucky'},'*');}catch(_){}};\n// burning logo: classic cellular fire + rising smoke, 4x4 ordered dither, drawn at half resolution like an old animated GIF\n(function(){\n var cv=document.getElementById('fire'),g=cv.getContext('2d'),W=cv.width,H=cv.height,im=g.createImageData(W,H),d=im.data;\n var FX0=22,FW=118,FH=50,FY=H-FH; // fire grid sits under the left/middle letters\n var heat=new Uint8Array(FW*FH), PAL=[];\n var stops=[[0,0,0,0],[6,40,8,8],[10,90,16,8],[14,160,24,8],[18,200,40,8],[21,224,72,8],[24,240,104,16],[27,248,140,24],[30,252,180,48],[33,255,214,96],[36,255,244,200]];\n for(var i=0;i<37;i++){var a,b;for(var k=0;k<stops.length-1;k++)if(i<=stops[k+1][0]){a=stops[k];b=stops[k+1];break;}var t=(i-a[0])/(b[0]-a[0]||1);PAL.push([a[1]+(b[1]-a[1])*t|0,a[2]+(b[2]-a[2])*t|0,a[3]+(b[3]-a[3])*t|0]);}\n var BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5], GRY=[[255,255,255],[214,212,207],[170,167,161],[124,120,115],[82,79,76],[44,42,40]];\n var smoke=new Float32Array(W*H), sm=new Float32Array(W*H), ps=[], fr=0;\n function base(){for(var x=0;x<FW;x++){var e=Math.pow(Math.sin(x/FW*Math.PI),.6);var n=.5+.25*Math.sin(x*.29+fr*.23)+.25*Math.sin(x*.12-fr*.15+Math.sin(fr*.05)*2);var v=e*(11+13*n*n+Math.random()*2);heat[(FH-1)*FW+x]=Math.max(0,Math.min(24,v|0));}}\n function spread(){for(var x=0;x<FW;x++)for(var y=1;y<FH;y++){var s=y*FW+x,p=heat[s];if(!p){heat[s-FW]=0;continue;}var r=(Math.random()*3.6)|0,dx=x-(r>2?0:1)+1;if(dx<0||dx>=FW)continue;var q=Math.random(),dec=q<.42?0:q<.84?1:2;heat[(y-1)*FW+dx]=p>dec?p-dec:0;}}\n function step(){\n  fr++;base();spread();\n  // smoke puffs leave the flame tips and drift up and to the right\n  for(var k=0;k<2;k++)ps.push({x:FX0+12+Math.random()*(FW-24),y:FY+8+Math.random()*10,vx:.55+Math.random()*.35,vy:-(.45+Math.random()*.25),r:2.5+Math.random()*2,l:0,a:.6+Math.random()*.4});\n  smoke.fill(0);\n  for(var i=ps.length-1;i>=0;i--){var p=ps[i];p.l++;p.x+=p.vx+Math.sin((p.l+p.y)*.11)*.3;p.y+=p.vy;p.r+=.11;if(p.l>150||p.y<-8||p.x>W+8){ps.splice(i,1);continue;}\n   var R=p.r,amp=p.a*Math.min(1,p.l/8)*(1-p.l/150),x0=Math.max(0,p.x-R|0),x1=Math.min(W-1,p.x+R|0),y0=Math.max(0,p.y-R|0),y1=Math.min(H-1,p.y+R|0);\n   for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++){var q=((xx-p.x)*(xx-p.x)+(yy-p.y)*(yy-p.y))/(R*R);if(q<1)smoke[yy*W+xx]+=amp*(1-q)*.24;}}\n  for(var y=0;y<H;y++)for(var x=0;x<W;x++){\n   var o=(y*W+x)*4,th=BAY[(y&3)*4+(x&3)]/16,fx=x-FX0,fy=y-FY,h=0;\n   if(fx>=0&&fx<FW&&fy>=0)h=heat[fy*FW+fx];\n   if(h>2){var c=PAL[Math.min(36,(h*1.5)|0)];d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255;continue;}\n   var s=smoke[o>>2]*Math.min(1,y/34)*Math.min(1,(W-x)/30);var lv=Math.min(5,(s*6+th)|0);\n   if(lv<1){d[o+3]=0;continue;}var c2=GRY[lv];d[o]=c2[0];d[o+1]=c2[1];d[o+2]=c2[2];d[o+3]=255;}\n  g.putImageData(im,0,0);\n }\n for(var i=0;i<60;i++)step();\n var last=0;function loop(t){requestAnimationFrame(loop);if(t-last<90)return;last=t;if(document.hidden||window.frameElement&&window.frameElement.offsetParent===null)return;step();}\n requestAnimationFrame(loop);\n})();\n</script></body></html>\n";
  // Keep the homepage independent of iOS control styling and iframe text inflation.
  SRC = SRC.replace("</style>", `
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
#searchbox{position:relative;width:510px;max-width:100%;margin:auto}
#searchtools{position:absolute;top:0;left:100%;padding-left:10px;font:11px/1.35 Arial,sans-serif;text-align:left;white-space:nowrap}
#searchtools a{display:block}
.lst,.lsb{-webkit-appearance:none;appearance:none;color:#000;border-radius:0;box-sizing:border-box}
.lst{width:100%;min-width:0;height:26px;padding:2px 3px;background:#fff;border:1px solid #aaa;border-top-color:#666;box-shadow:inset 1px 1px 1px #ddd}
.lsb{font:13px Arial,sans-serif;height:25px!important;padding:1px 8px;background:linear-gradient(#fff,#e2e2e2);border:1px solid #999;border-bottom-color:#666;box-shadow:inset 1px 1px white;cursor:default}
.lsb:hover{border-color:#666}.lsb:active{background:#ddd;box-shadow:inset 1px 1px 2px #999}
#gnote .note-copy{min-width:0;overflow-wrap:anywhere}
#gnote span,#gnote b,#gnote a{font-size:inherit;line-height:inherit}
#gnote img{margin-top:1px}#gnote .zh a{white-space:nowrap}
@media(max-width:795px){
 #searchbox{width: min(510px, 100%)}#searchtools{position:static;padding:6px 0 0;text-align:center}
 #searchtools a{display:inline-block;margin:0 6px}
 #lgw{margin-top:25px}
 #gbar,#guser{float:none;height:auto;line-height:18px}
 #gbar nobr,#guser nobr{white-space:normal}
 #gbar{border-bottom:1px solid #c9d7f1}.gbh{display:none}
 #lgw{max-width:100%}#logo{max-width:100%;height:auto}
 #fire{width:min(400px,100vw);left:50%;transform:translateX(-50%)}
 #gnote{font-size:12px;line-height:1.5}
}
@media(max-width:440px){
 #gbar,#guser{font-size:12px}.gb1,.gb3{margin-right:.3em}
 .lsb{font-size:13px;padding:1px 6px}
 center>font,center>p{font-size:12px}
}
</style>`);
  var ifr = document.createElement('iframe'); ifr.setAttribute('title', 'Google'); ifr.srcdoc = SRC;
  var gTab = CW.open({ title: 'Google', fav: CW.FAV, host: 'www.google.com', path: '/', node: ifr }); CW.focus();
  var st = { mode: 'home', tab: 'web', query: '', page: 1, filter: 'all', showOpts: false, visited: {}, lang: 'zh', imgOpts: { size: 'any', color: 'any' }, vidOpts: { dur: 'any', src: 'any' }, previewImg: null, simImgId: '' };

  function curLang() { return document.body.classList.contains('l-en') ? 'en' : 'zh'; }

  function snapSt() {
    return {
      mode: st.mode, tab: st.tab, query: st.query, page: st.page,
      filter: st.filter, showOpts: st.showOpts,
      imgOpts: { size: st.imgOpts.size, color: st.imgOpts.color },
      vidOpts: { dur: st.vidOpts.dur, src: st.vidOpts.src },
      previewImg: st.previewImg ? Object.assign({}, st.previewImg) : null,
      simImgId: st.simImgId || ''
    };
  }

  function stateKey() {
    return [st.mode, st.tab, st.filter, st.showOpts ? 1 : 0, st.imgOpts.size, st.imgOpts.color, st.vidOpts.dur, st.vidOpts.src, st.simImgId || '', st.previewImg ? st.previewImg.u : ''].join('|');
  }

  function updateTabMeta(title, host, path) {
    if (!gTab) return;
    gTab.title = title;
    gTab.host = host || 'www.google.com';
    gTab.path = path;
    gTab._hstate = snapSt();
    gTab._hkey = stateKey();
    CW.select(gTab);
  }

  function attachGo(tab) {
    if (!tab) return;
    tab._hstate = snapSt();
    tab._hkey = stateKey();
    if (tab.hist && tab.hist[0]) tab.hist[0].state = tab._hstate;
    tab.go = function (path, entry) {
      var s = entry && entry.state;
      if (!s || s.mode === 'home' || path === '/') {
        goHome();
        return;
      }
      st.mode = s.mode;
      st.tab = s.tab || 'web';
      st.query = s.query || '';
      st.page = s.page || 1;
      st.filter = s.filter || 'all';
      st.showOpts = !!s.showOpts;
      st.imgOpts = s.imgOpts ? { size: s.imgOpts.size || 'any', color: s.imgOpts.color || 'any' } : { size: 'any', color: 'any' };
      st.vidOpts = s.vidOpts ? { dur: s.vidOpts.dur || 'any', src: s.vidOpts.src || 'any' } : { dur: 'any', src: 'any' };
      st.previewImg = s.previewImg ? Object.assign({}, s.previewImg) : null;
      st.simImgId = s.simImgId || '';
      renderSerp();
    };
  }
  attachGo(gTab);

  var _renderSeq = 0;
  var _pendingPush = false;
  function renderSerp() {
    if (!st.query && !st.simImgId) return;
    st.mode = 'serp';
    st.lang = curLang();
    var isHnav = !!(gTab && gTab._hnav);
    if (!isHnav) _pendingPush = true;
    if ((st.tab === 'images' || st.tab === 'videos') && !window.GMEDIA) {
      if (window.FNALazy) {
        var seqM = ++_renderSeq;
        var mHost = st.tab === 'images' ? 'images.google.com' : 'video.google.com';
        if (CW.setTabLoad) CW.setTabLoad(gTab, 'wait', '正在等待 ' + mHost + '...');
        FNALazy.ensureGMedia().then(function () {
          if (seqM !== _renderSeq) return;
          if (CW.setTabLoad) CW.setTabLoad(gTab, null);
          var keepHnav = isHnav && !_pendingPush;
          if (keepHnav && gTab) gTab._hnav = true;
          renderSerp();
          if (keepHnav && gTab) gTab._hnav = false;
        });
      }
      return;
    }
    _pendingPush = false;
    if (st.tab === 'images' && window.GMEDIA) {
      if (st.previewImg) {
        updateTabMeta(st.previewImg.t + ' - Google Images', 'images.google.com', '/imgres?imgurl=http://' + encodeURIComponent(st.previewImg.u));
      } else if (st.simImgId) {
        updateTabMeta((st.query || 'Similar images') + ' - Google Images', 'images.google.com', '/images?hl=' + st.lang + '&q=' + encodeURIComponent(st.query || '') + '&tbs=simg:' + encodeURIComponent(st.simImgId) + (st.page > 1 ? '&start=' + ((st.page - 1) * 16) : ''));
      } else {
        updateTabMeta(st.query + ' - Google Images', 'images.google.com', '/images?hl=' + st.lang + '&q=' + encodeURIComponent(st.query) + (st.page > 1 ? '&start=' + ((st.page - 1) * 16) : ''));
      }
      ifr.srcdoc = GMEDIA.renderImages(st);
      return;
    }
    if (st.tab === 'videos' && window.GMEDIA) {
      updateTabMeta(st.query + ' - Google Videos', 'video.google.com', '/videosearch?q=' + encodeURIComponent(st.query) + '&hl=' + st.lang + (st.page > 1 ? '&start=' + ((st.page - 1) * 10) : ''));
      ifr.srcdoc = GMEDIA.renderVideos(st);
      return;
    }
    if (!window.GSEARCH) {
      if (window.FNALazy) {
        var seqS = ++_renderSeq;
        if (CW.setTabLoad) CW.setTabLoad(gTab, 'wait', '正在等待 www.google.com...');
        FNALazy.ensureGSearch().then(function () {
          if (seqS !== _renderSeq) return;
          if (CW.setTabLoad) CW.setTabLoad(gTab, null);
          var keepHnav2 = isHnav && !_pendingPush;
          if (keepHnav2 && gTab) gTab._hnav = true;
          renderSerp();
          if (keepHnav2 && gTab) gTab._hnav = false;
        });
      }
      return;
    }
    var path = '/search?hl=' + st.lang + '&q=' + encodeURIComponent(st.query) + (st.page > 1 ? '&start=' + ((st.page - 1) * 10) : '');
    updateTabMeta(st.query + ' - Google Search', 'www.google.com', path);
    ifr.srcdoc = GSEARCH.render(st);
  }

  function goHome() {
    st.mode = 'home';
    st.tab = 'web';
    st.query = '';
    st.page = 1;
    st.filter = 'all';
    st.showOpts = false;
    st.previewImg = null;
    st.simImgId = '';
    updateTabMeta('Google', 'www.google.com', '/');
    ifr.srcdoc = SRC;
  }

  function hookHomeForm() {
    if (st.mode !== 'home') return;
    try {
      var doc = ifr.contentDocument;
      if (!doc || doc._gsearchHooked) return;
      doc._gsearchHooked = true;
      var form = doc.forms && doc.forms.f;
      if (form) {
        var qEl = form.querySelector('input[name="q"]');
        var btnG = form.querySelector('input[name="btnG"]');
        var lucky = doc.getElementById('lucky');
        var isLuckyClick = false;
        if (qEl && window.FNALazy) {
          var warmSearch = function () { FNALazy.ensureGSearch(); };
          qEl.addEventListener('focus', warmSearch, { once: true });
          qEl.addEventListener('input', warmSearch, { once: true });
        }
        if (lucky) lucky.addEventListener('mousedown', function () { isLuckyClick = true; });
        if (btnG) btnG.addEventListener('mousedown', function () { isLuckyClick = false; });
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          if (isLuckyClick) { isLuckyClick = false; return; }
          var q = qEl ? qEl.value.trim() : '';
          if (q) { st.query = q; st.page = 1; st.filter = 'all'; st.previewImg = null; renderSerp(); }
        });
      }
      // Hover prefetch Images / Videos / News links on homepage #gbar
      doc.addEventListener('mouseover', function (ev) {
        if (!window.FNALazy) return;
        var a = ev.target && ev.target.closest ? ev.target.closest('#gbar a') : null;
        if (!a) return;
        var txt = (a.textContent || '').trim();
        if (txt === 'Images' || txt === 'Videos') FNALazy.ensureGMedia();
        else if (txt === 'News') FNALazy.prefetchSite('cnn');
        else if (txt === 'Gmail') FNALazy.prefetchSite('gmail');
      }, { passive: true });
      // Wire Images / Videos / Maps links on homepage #gbar
      doc.addEventListener('click', function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest('#gbar a') : null;
        if (!a) return;
        var txt = (a.textContent || '').trim();
        var qEl2 = doc.querySelector('input[name="q"]');
        var qv = (qEl2 && qEl2.value.trim()) || (curLang() === 'zh' ? '2009' : 'California 2009');
        if (txt === 'Images') { ev.preventDefault(); st.tab = 'images'; st.query = qv; st.page = 1; st.previewImg = null; renderSerp(); }
        else if (txt === 'Videos') { ev.preventDefault(); st.tab = 'videos'; st.query = qv; st.page = 1; st.previewImg = null; renderSerp(); }
        else if (txt === 'Maps') { ev.preventDefault(); document.querySelectorAll('.cwin').forEach(function (w) { if (w._cwApi) w._cwApi.hide(); }); }
        else if (txt === 'News') { ev.preventDefault(); CW.openSite('cnn'); }
      }, true);
    } catch (e) {}
  }

  function syncLang() {
    st.lang = curLang();
    if (st.mode === 'serp' && st.query) {
      if (gTab) gTab._hnav = true;
      renderSerp();
      if (gTab) gTab._hnav = false;
    } else {
      try { ifr.contentWindow.postMessage({ cwlang: st.lang }, '*'); } catch (e) {}
    }
  }

  window.addEventListener('message', function (e) {
    if (!e.data || e.source !== ifr.contentWindow) return;
    var d = e.data;
    if (d.cw === 'lucky') CW.lucky();
    else if (d.cw === 'open' && d.key) {
      if (d.key === 'kcguide') {
        KCMap.openGuide(KC09.guideStop(st.query));
      } else if (d.key === 'maps') {
        KCMap.leave();
        if (typeof d.kc === 'string' && /^\d+$/.test(d.kc) && KC09.docs[+d.kc]) KCMap.open(+d.kc, false, 'map', 'reviews');
        else if (/^coast[0-7]$/.test(d.kc)) KCMap.coast(+d.kc.slice(-1),'reviews');
        else if (Coast09.find(st.query) >= 0) KCMap.coast(Coast09.find(st.query));
        else if (KC09.find(st.query) >= 0) KCMap.open(KC09.find(st.query));
        else if (window.Coulee && Coulee.find(st.query) >= 0) Coulee.open(Coulee.find(st.query));
        document.querySelectorAll('.cwin').forEach(function (w) { if (w._cwApi) w._cwApi.hide(); });
      } else {
        const image=st.previewImg;
        if(image && image.site===d.key && /^coast09_\d+$/.test(image.id))
          openKCSection(CW,d.key,'#photo-'+Number(image.id.slice(8)));
        else if(d.key==='spring360'){
          const direct=Coast09.resolve(st.query);
          const hash=image && /^cyclorama_[1-9]$/.test(image.id)?'#scene-'+image.id.slice(-1):direct?.hash;
          openKCSection(CW,d.key,hash||'');
        } else CW.openSite(d.key);
      }
    } else if (d.cw === 'gsearch' && d.q) {
      st.query = String(d.q).trim();
      st.page = d.p || 1;
      if (d.tab) st.tab = d.tab;
      st.filter = 'all';
      st.previewImg = null;
      st.simImgId = '';
      renderSerp();
    } else if (d.cw === 'gtab' && d.tab) {
      st.tab = d.tab;
      st.page = 1;
      st.previewImg = null;
      st.simImgId = '';
      if (!st.query) st.query = curLang() === 'zh' ? '2009' : 'California 2009';
      renderSerp();
    } else if (d.cw === 'gpage' && d.p) {
      st.page = d.p;
      st.previewImg = null;
      renderSerp();
    } else if (d.cw === 'gopts') {
      st.showOpts = !st.showOpts;
      renderSerp();
    } else if (d.cw === 'gflt' && d.f) {
      st.filter = d.f;
      st.page = 1;
      renderSerp();
    } else if (d.cw === 'gimgopt' && d.k) {
      if (d.k === 'reset') st.imgOpts = { size: 'any', color: 'any' };
      else st.imgOpts[d.k] = d.v;
      st.page = 1;
      st.previewImg = null;
      renderSerp();
    } else if (d.cw === 'gvidopt' && d.k) {
      if (d.k === 'reset') st.vidOpts = { dur: 'any', src: 'any' };
      else st.vidOpts[d.k] = d.v;
      st.page = 1;
      renderSerp();
    } else if (d.cw === 'gimgopen' && d.item) {
      st.previewImg = d.item;
      renderSerp();
    } else if (d.cw === 'gimgclose') {
      st.previewImg = null;
      renderSerp();
    } else if (d.cw === 'gimgsim') {
      st.tab = 'images';
      st.simImgId = d.id ? String(d.id) : '';
      st.page = 1;
      st.previewImg = null;
      renderSerp();
    } else if (d.cw === 'gvis' && d.u) {
      st.visited[d.u.replace(/^https?:\/\//i, '')] = 1;
    } else if (d.cw === 'ghome') {
      goHome();
    }
  });

  ifr.onload = function () {
    if (st.mode === 'home') {
      hookHomeForm();
      try { ifr.contentWindow.postMessage({ cwlang: curLang() }, '*'); } catch (e) {}
    }
  };
  new MutationObserver(syncLang).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  CW.googleSearch = function (q, tab) {
    q = String(q || '').trim();
    if (!q) return;
    CW.show();
    if (CW.tabs.indexOf(gTab) < 0) {
      gTab = CW.open({ title: 'Google', fav: CW.FAV, host: 'www.google.com', path: '/', node: ifr });
      attachGo(gTab);
    }
    st.query = q;
    st.tab = tab || 'web';
    st.page = 1;
    st.filter = 'all';
    st.previewImg = null;
    st.simImgId = '';
    renderSerp();
  };

  var KEYS = ['skulls', 'rasph', 'nurse'], nxt = (Math.random() * 3) | 0;
  CW.lucky = function () { CW.openSite(KEYS[nxt++ % 3]); };
})();
