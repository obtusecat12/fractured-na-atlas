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

## agg (DONE 2027-01-01, user-supplied via ChatGPT, branch wiki/agg-images)
Flag `flags/agg.png` (1534×1022) + `mb/agg_200.png`; `flags.js` entry `agg` (552×368, source note: 1905 Tennessee flag disc and fly stripe); infobox red link replaced (`md_build('agg', L, 'agg_200.png', ...)`).
Photos (220×165 JPEG): `agg_courthouse_2009.jpg` (en History > Council in Knoxville; zh 历史, above the June 6 paragraph), `agg_checkpoint_2009.jpg` (en Highland Companies; zh 政府), `agg_fontana_2009.jpg` (en Economy only). The flag on the pole in the June 6 courthouse photo is a plain green flag, not the disc flag first seen at Hillsville in July, so it does not contradict the Flag section.

## lds (DONE 2027-01-01, user-supplied via ChatGPT, branch wiki/lds-images)
Flag `flags/lds.png` (1534×1022) + `mb/lds_200.png`; `flags.js` entry `lds` (552×368, source note: beehive and sego lilies of the 1922–2011 flag of Utah, public domain); infobox red link replaced (`md_build('lds', L, 'lds_200.png', ...)`).
Images (JPEG q72; 220 px wide unless noted). To keep headings from being pushed sideways, images were moved to the top of their section where the TODO paragraph was too short, and `{{clear}}` (new, renders `<div style="clear:both;"></div>`) was put before headings that follow short sections; `[[Image:f|NNNpx|right|caption]]` (new, optional) gives a width and/or right float. Captions as specified.
- `lds_welfaresquare_2009.jpg` 220×147 — en top of History > February 2009 (left); zh 历史, above "3月初铁路…" (as specified).
- `lds_newspaper_20090310.jpg` 170×227 (portrait scan), right — en top of History > Relief Agreement.
- `lds_tv_parleys_2009.jpg` 220×165 — en top of History > Parleys Canyon.
- `lds_armband_2009.jpg` 220×165 (left) + `lds_reliefcard_2009.jpg` 220×147 (right) — side by side at the top of Administration, en and zh (the Relief cards subsection and zh 管理 are too short for either alone).
- `lds_schedulea_map_2009.jpg` 220×147 — en top of Territory (left); zh 辖区 (right), `{{clear}}` before 对外关系.
- `lds_notice_2009.jpg` 220×165 — en top of Criticism and controversy (after the {{Criticism section}} box).
Text in the images that does not match the article (images not edited, captions unchanged):
- Newspaper front page: "Rail yards still idle" says the shutdown is "now entering its third week" and that talks with union leaders continue; the article has Union Pacific traffic stopping on March 2 (eight days before) because of the crisis, not a labour dispute. The lead story frames the pact as a response to "the national economic downturn" and never mentions the February 16 events.
- Schedule A map: masthead reads "The Deseret Daily News", a title the paper never carried (it was *Deseret Evening News* until 1920 and *Deseret News* again from April 2008, as on the front page scan). The legend labels the light area around the Great Salt Lake "DESERET zone (Schedule A relief area)", although Deseret is not in Schedule A. The Arizona Strip is hatched whole, while the amendment added only the settlements reached from Hurricane.
- KUTV still: snow on the slopes and an icy shoulder for a July 18 shooting; the summit sign reads "Elev. 7,220 Ft." (the pass is 7,120 ft; the I-80 roadway crest 7,016 ft).
- Armband snapshot: a paper cup of coffee on the registration table (odd at a Church distribution point, though volunteers need not be members). Not text; left as is.
- Relief card (APR 06 2009, Salt Lake County), armband (2009/05/16) and notice (05/14/2009, West Valley City Community Center, lists Catholic Community Services and a school) agree with the article.
