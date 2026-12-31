"""Check the map receiver in Chromium. Set CHROMIUM to override the browser."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[2] / "site/index.html").as_uri()

# Inspect the signal without the ink plate, city names or desktop LCD emulation.
# Use the actual projected land and water paths as the reference for the matte.
TEST = """([mode, reduced]) => {
  setMode(mode);
  const surface = document.createElement('canvas');
  const w = surface.width = canvas.width, h = surface.height = canvas.height;
  const g = surface.getContext('2d', {willReadFrequently:true});
  const d = S.dpr, t = S.t;
  g.setTransform(d*t.k,0,0,d*t.k,d*t.x,d*t.y);
  g.fill(P(D.nation));
  g.globalCompositeOperation='destination-out';
  D.factions.forEach(f=>g.fill(P(f)));
  g.fill(P(D.lakes));
  g.lineWidth=.7/t.k;
  D.factions.forEach(f=>g.stroke(P(f)));
  const mask=g.getImageData(0,0,w,h).data;
  g.resetTransform();
  g.globalCompositeOperation='source-over';
  function read() {
    const save=ctx;
    g.clearRect(0,0,w,h);
    try { ctx=g; FX.snow(); } finally { ctx=save; }
    return g.getImageData(0,0,w,h).data;
  }
  const a=read(), b=read();
  let total=0, changed=0, black=0, white=0, energy=0;
  for (let i=0;i<b.length;i+=4) {
    if (a[i+3]!==mask[i+3] || b[i+3]!==mask[i+3]) throw Error('Mask changed at '+i/4);
    if (b[i+3]!==255) continue;
    if (b[i]!==b[i+1] || b[i]!==b[i+2]) throw Error('Chroma at '+i/4);
    total++;
    changed+=a[i]!==b[i]; black+=b[i]===0; white+=b[i]===255;
    energy+=b[i];
  }
  if (total<1000 || !black || !white) throw Error('Missing noise extremes');
  if (reduced ? changed!==0 : changed<total*.5) throw Error('Unexpected temporal variation');
  if (!reduced) {
    // Run the actual receiver at peak loss of sync. A clipped white tail must
    // be local, with unblown snow to its right, and leave the matte unchanged.
    const now=performance.now.bind(performance), random=Math.random;
    let peak;
    try {
      let clock=now()+5000*(1+['map','terrain','night'].indexOf(mode));
      Math.random=()=>.5;
      performance.now=()=>clock;
      read();
      clock+=70;
      peak=read();
    } finally {
      performance.now=now;
      Math.random=random;
    }
    let local=false;
    for (let y=0;y<h;y++) {
      let run=0, bright=false, dark=0;
      for (let x=0;x<w;x++) {
        const i=(y*w+x)*4;
        if (mask[i+3]!==peak[i+3]) throw Error('Tear displaced geography');
        if (peak[i+3]!==255) { run=0; continue; }
        run=peak[i]===255 ? run+1 : 0;
        if (run>24) bright=true;
        if (bright && peak[i]<120 && ++dark>10) local=true;
      }
    }
    if (!local) throw Error('No local white streak in '+mode+' at '+w);
  }

  // Compare the label plate with and without the early state dashes.
  function borders(feature) {
    const save=ctx, original=D.earlyStates;
    g.clearRect(0,0,w,h);
    try { ctx=g; D.earlyStates=feature; drawCivilBorders(); }
    finally { ctx=save; D.earlyStates=original; }
    return g.getImageData(0,0,w,h).data;
  }
  const withLines=borders(D.earlyStates), withoutLines=borders(null);
  let kept=0;
  for (let i=3;i<mask.length;i+=4) {
    if (withLines[i]===withoutLines[i]) continue;
    if (mask[i]===255) throw Error('State dash inside radio silence at '+(i-3)/4);
    kept++;
  }
  if (!kept) throw Error('State dashes missing in controlled areas');
  return {pixels:total, kept, mean:Math.round(energy/total), changed:changed/total};
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                 args=["--allow-file-access-from-files"])
    for width, height, scale in [(1340, 698, 1), (390, 844, 2)]:
        page = browser.new_page(viewport={"width": width, "height": height},
                                device_scale_factor=scale, is_mobile=scale > 1,
                                reduced_motion="no-preference")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script("""
            localStorage.setItem('fna-boot-played','1');
            sessionStorage.setItem('fna-session-v1',JSON.stringify({loggedIn:true}));
        """)
        page.goto(URL, wait_until="load")
        page.wait_for_function("window.S && S.frameT && !S.pending")
        page.evaluate("document.fonts.ready")
        page.evaluate("fitView(1900, 1600, 3350, 2530)")
        results = {mode: page.evaluate(TEST, [mode, False]) for mode in ("map","terrain","night")}
        assert results["night"]["mean"] < results["map"]["mean"]
        page.emulate_media(reduced_motion="reduce")
        page.evaluate(TEST, ["map", True])
        assert not errors, errors
        print(width, results)
        page.close()
    browser.close()
