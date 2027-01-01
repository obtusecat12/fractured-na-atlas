## jefferson (DONE 2026-11-07, user-supplied)
- 1941-11-27 roadblock on US 99 south of Yreka (historical photo) — for "1941年运动"
- Siskiyou County Courthouse, Yreka — for "2009年恢复宣言"

## lincoln
- Spokane County Courthouse (château style), winter, 2009-02-20 joint session / crowd — for "2009年临时政府"
- I-90 Snoqualmie Pass or Columbia River checkpoint with Lincoln State Guard, 2009 — optional, for "汉福德与哥伦比亚河"

## sup (DONE 2026-11-08: user photos sup_decl.jpg, sup_bridge.jpg)
- Marquette County Courthouse (1904 sandstone), snowy, 2009-03-27 proclamation — for "建州"
- Mackinac Bridge St. Ignace toll plaza turned checkpoint, spring 2009 — optional

## coulee (DONE 2026-12-31, user-supplied: coulee_umatilla_rock.jpg, coulee_survey_1860.jpg, coulee_aerial_1965.jpg added in Geology alongside the 2008 aerial)
Article `articles/coulee.{en,zh}.md` (Great Cataracts of Columbia / 哥伦比亚大瀑布群), 2026-12-31. Put files in `site/wiki/mb/`, 220 px wide JPEG (~10 KB), then add the line shown and rerun `python3 mkwiki.py` + `python3 bundle.py src.html index.html`.
Reused from the Place Page gallery (web09_coulee_N): #0 infobox, #32 aerial (covers the "oblique aerial of the four lips" slot, colour 2008 instead of 1960s B/W), #14 plunge pool, #6 August low water, #4 winter ice, #16 powerhouse 1936, #18 turbine hall 1941, #24 tram cabin, #19 coach 1957, #20 postcard 1948. Drawn: mb/coulee_locator.png, mb/coulee_course.png (mkcoulee.py).
Still pending (no matching gallery image):
- `coulee_umatilla_rock.jpg` — Umatilla Rock in summer from the valley floor, water running on both sides. en: in "Geography", directly above the paragraph that begins "Downstream of the pool the coulee floor is divided by Umatilla Rock", line `[[File:coulee_umatilla_rock.jpg|thumb|right|Umatilla Rock from the coulee floor, with the west and east channels, summer]]`. zh: in "地理" above "支流在潭下被[[乌马蒂拉岩]]", `[[File:coulee_umatilla_rock.jpg|thumb|right|从谷底看乌马蒂拉岩及两侧水道（夏季）]]`.
- `coulee_survey_1860.jpg` — 19th-century survey engraving/lithograph of the cataracts (Pacific Railroad Survey reports style, 1853 sketch, published 1860), sepia or B/W. en: in "History > Explorers and surveyors", above the paragraph, `[[File:coulee_survey_1860.jpg|thumb|right|The cataracts in a lithograph from the Pacific Railroad Survey reports, vol. XII (1860)]]`. zh: optional, in "历史" above the 1841 paragraph, `[[File:coulee_survey_1860.jpg|thumb|right|1860年太平洋铁路勘测报告中的瀑布群石版画]]`.
- Optional only: `coulee_aerial_1960s.jpg` — 1960s B/W oblique aerial of the four lips and plunge pools; would replace `coulee_aerial_2008.jpg` in "Geography" if preferred.

## cascadia (2027-01-01, article `articles/cascadia.{en,zh}.md`, branch wiki/cascadia)
Flag — PENDING (user generates in ChatGPT). Until then `md_build('cascadia', L, None, ...)` shows the 2009 MediaWiki missing-file red link `File:Flag of Cascadia (2009).svg` in the infobox, and `flags.js` has no `cascadia` entry (balloon shows no flag). When the image arrives:
1. save the clean full-size PNG as `flags/cascadia.png` (1534×1022, 3:2, like etx/mcs);
2. make `mb/cascadia_200.png` (200×133) from it;
3. add `cascadia: { src: <552×368 JPEG data URI>, w: 552, h: 368, src_zh: '原型：华盛顿州旗的绿色与俄勒冈州旗的深蓝、金色（两州州旗均为公有领域）', src_en: 'Based on the green of the Washington state flag and the navy and gold of the Oregon state flag (both public domain)' }` to `site/flags.js`;
4. in `mkwiki.py` change the cascadia `md_build` flag argument from `None` to `'cascadia_200.png'`; rerun `python3 mkwiki.py` + `python3 bundle.py src.html index.html`.
Design (as written in the article's "Flag"/"旗帜" section): green field; vertical navy-blue band at the hoist (about 1/3 of the length), edged in gold on the fly side; two gold five-pointed stars one above the other in the band. Must not resemble the Doug flag (no blue-white-green horizontal tricolor, no tree). Reference sketch: `work/cascadia_flag_sketch.png` in the project workspace (not in the repo).

Photos — none yet. Put files in `site/wiki/mb/`, 220 px wide JPEG (~10–15 KB, 2009 compression), then add the line shown (faction pages use `[[Image:…|caption]]`, rendered as a 220 px left thumb) and rebuild.
- `cascadia_olympia_2009.jpg` — Washington State Legislative Building, Olympia, grey March morning, a few Guard Humvees and reporters on the north steps (2009 point-and-shoot look, timestamp 2009/03/16 if any). en: in "History > Vancouver Conference and the Compact", directly above the paragraph that begins "The Joint Council met for the first time on March 16", line `[[Image:cascadia_olympia_2009.jpg|The Legislative Building in Olympia, where the Joint Council first met on March 16, 2009]]`. zh: in "历史 > 2009年2月至3月", directly above the paragraph that begins "3月5日，两州议会两院领袖", line `[[Image:cascadia_olympia_2009.jpg|2009年3月16日联合理事会首次开会的奥林匹亚州议会大厦]]`.
- `cascadia_ration_2009.jpg` — queue of cars at a Tacoma/Seattle gas station, hand-lettered sign "8 GAL LIMIT — RATION CARD REQUIRED", drizzle, spring 2009. en: in "Energy > Fuel", directly above the paragraph that begins "Gasoline has been rationed since March 24", line `[[Image:cascadia_ration_2009.jpg|Queue for rationed gasoline in Tacoma, April 2009]]`. zh: in "能源", directly above the paragraph that begins "普吉特海湾北部有五座炼油厂", line `[[Image:cascadia_ration_2009.jpg|2009年4月塔科马排队购买配给汽油的车辆]]`.
- Optional: `cascadia_wolfcreek_2009.jpg` — I-5 northbound inspection point north of Wolf Creek, Oregon: Oregon State Police cruiser, Guard truck, trucks queued, summer 2009. en only: in "Relations > State of Jefferson", above the paragraph, line `[[Image:cascadia_wolfcreek_2009.jpg|Common inspection point on I-5 north of Wolf Creek, July 2009]]`.

## agg (2027-01-01, article `articles/agg.{en,zh}.md`, branch wiki/agg)
Flag — PENDING (user generates in ChatGPT). Until then `md_build('agg', L, None, ...)` shows the 2009 MediaWiki missing-file red link `File:Flag of the Southern Highlands (2009).svg` in the infobox, and `flags.js` has no `agg` entry (balloon shows no flag). When the image arrives:
1. save the clean full-size PNG as `flags/agg.png` (1534×1022, 3:2, like etx/mcs);
2. make `mb/agg_200.png` (200×133) from it;
3. add `agg: { src: <552×368 JPEG data URI>, w: 552, h: 368, src_zh: '原型：1905 年田纳西州旗（公有领域）的圆盘与旗尾竖条', src_en: 'Based on the disc and fly stripe of the 1905 flag of Tennessee (public domain)' }` to `site/flags.js`;
4. in `mkwiki.py` change the agg `md_build` flag argument from `None` to `'agg_200.png'`; rerun `python3 mkwiki.py` + `python3 bundle.py src.html index.html`.
Design (as written in the article's "Flag" section): dark forest-green field; centred blue disc with a white ring, bearing four white five-pointed stars in a diamond (TN, NC, VA, GA); narrow blue vertical stripe edged in white at the fly. Must not look like the Franklin flag (no navy field, no ring of stars, no key, no mountains) or the Cascadia flag (no hoist band, no gold).

Photos — none yet. Put files in `site/wiki/mb/`, 220 px wide JPEG (~10–15 KB, 2009 compression), then add the line shown (rendered as a 220 px left thumb) and rebuild.
- `agg_courthouse_2009.jpg` — Old Knox County Courthouse (1886, red brick, Main Street, Knoxville), overcast June morning, two or three men in work clothes with orange cloth strips on the left arm by the steps, a green flag on a short pole, a city police cruiser at the kerb (timestamp 2009/06/06 if any). en: in "History > Council in Knoxville", directly above the paragraph that begins "The Knox County and Loudon County committees signed on June 2", line `[[Image:agg_courthouse_2009.jpg|The Old Knox County Courthouse in Knoxville, where the Highland Council has met since June 6, 2009]]`. zh: in "历史", directly above the paragraph that begins "6月6日，议会第一次在诺克斯维尔", line `[[Image:agg_courthouse_2009.jpg|2009年6月起高地议会开会的诺克斯县旧法院]]`.
- `agg_checkpoint_2009.jpg` — company post on a two-lane mountain road (US-411/US-129 look): two pickups, sawhorses, hand-lettered plywood sign "HIGHLAND CO. — STOP — STATE YOUR BUSINESS", men in camouflage jackets and ball caps with orange armbands, autumn leaves, faces small/not posed. en: in "Highland Companies", directly above the paragraph that begins "Company members are required under the Covenant", line `[[Image:agg_checkpoint_2009.jpg|A Blount County company post on U.S. Route 129, October 2009]]`. zh: in "政府", directly above the paragraph that begins "高地连队由各县委员会组建", line `[[Image:agg_checkpoint_2009.jpg|2009年10月129号公路上布朗特县连队的哨卡]]`.
- Optional: `agg_fontana_2009.jpg` — Fontana Dam (NC) crest road in autumn, TVA guard booth, a company volunteer and a TVA employee in hard hat talking. en only: in "Economy", directly above the paragraph that begins "TVA's headquarters staff", line `[[Image:agg_fontana_2009.jpg|Fontana Dam, still generating, September 2009]]`.
