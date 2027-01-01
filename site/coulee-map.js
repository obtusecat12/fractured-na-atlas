// Local cartography in east/south metres divided by ten. The WA-17 lookout
// is (350,300). The river, rim, trails and buildings are scenario geometry.
window.CouleeMap = (function () {
  'use strict';
  const apron = 'M357 307L366 300 367 293 382 285 390 273 395 267 411 268 428 281 443 277 457 265 465 259 467 247 471 238 471 214 480 207 484 202 505 205 528 205 546 204 555 211 559 223 566 226 571 239 583 244 597 241 612 229 617 219 634 215 650 216 658 214 665 213 681 224 693 228 699 240 716 251 726 252 741 263 749 276 747 292 736 302 730 316 714 325 708 334 684 338 673 341 650 333 633 336 615 354 592 361 580 351 566 350 552 334 537 326 521 328 505 329 492 341 479 348 471 356 463 370 437 390 409 392 377 377 381 358 367 340Z';
  const rim = 'M294 442L305 414 336 401 348 371 338 344 351 321 347 301 374 277 393 267 409 268 430 271 446 262 452 251 453 217 464 195 491 181 518 180 547 187 563 199 580 227 593 220 617 200 640 195 672 202 696 216 721 238 744 246 763 260 772 289 756 305 742 334 710 352 680 359 653 349 625 365 602 378 577 375 561 364 540 346 518 344 503 353 494 368 467 399 458 429 437 445 418 480 384 511 358 526';
  const channels = [
    'M514 27L542 27 545 72 545 102 522 126 514 163 522 207 508 206 488 158 491 123 518 79 520 52Z',
    'M522 91L469 117 454 164 429 193 430 212 412 246 414 272 393 275 404 236 413 208 405 186 439 147 450 107 522 72Z',
    'M537 62L567 106 595 122 620 161 632 188 632 219 642 219 638 178 631 147 605 111 579 94 550 44Z',
    'M617 139L662 151 687 176 704 183 719 220 721 255 714 254 703 215 689 194 681 187 664 168 618 152Z',
    'M366 333L355 379 347 410 310 449 294 481 281 516 241 568 209 653 137 816 196 823 249 710 257 656 271 604 310 555 364 514 390 476 424 436 456 406 474 359 424 340Z',
    'M476 342L469 392 446 438 405 485 367 519 326 543 284 583 256 587 319 501 394 409 427 350Z'
  ];
  const falls = ['M393 269Q403 263 415 269','M508 205L520 206','M633 215L641 216','M714 250L720 253'];
  const park = 'M200 800L215 576 251 433 315 347 301 251 344 232 344 196 405 197 405 133 585 133 585 166 779 166 779 271 811 271 811 407 720 407 720 477 585 477 585 527 493 527 486 581 380 582 380 751Z';
  const highway = 'M72 812L131 668Q139 636 145 576L151 521 177 463 214 414 275 370Q315 344 311 315L303 240 319 204Q333 187 329 162L317 111Q308 79 332 62L411 4 424 -28 447 -67 482 -193';
  const backroad = 'M177 463L218 462 247 441 255 400 280 387 300 394 308 413 298 422 312 436M309 326L340 322 350 300 330 296 311 315M306 264L277 237 224 237 214 259 234 269 259 259 277 237M318 111L178 111 155 88 155 -170M178 111L176 317 135 360 65 362 -200 372M176 229L42 227 43 1 -150 1M65 362L60 670 -150 670M1240 100L912 100 847 76 809 77 809 133 764 164 741 203M911 100L911 480 878 535 880 781M910 421L747 421 705 458 575 459 538 441 480 473 430 518 393 546 406 730M911 273L1180 273M1052 277L1051 781M911 273L858 290 817 290 790 299 771 300 762 294M741 203L767 225 781 253 790 299M860 521L731 521 700 585 700 752';
  const trails = 'M350 300L345 281 357 252 382 229 372 200 378 173 364 164 344 175 329 162M300 394L310 378 323 367 330 357 328 349 340 322M298 422L267 459 271 476 241 525 234 569 199 588 163 584M393 546L415 505 457 476 463 447 516 398 532 383 551 392 555 405 531 429 484 450 465 496M705 458L690 426 640 397 607 407 576 387 529 368 464 435';
  // Umatilla Rock separates the two channels between the plunge pool and Park Lake.
  const islands = 'M264 560L280 524 299 499 305 478 332 458 353 431 394 400 404 383 427 374 431 383 413 419 405 448 384 475 360 488 341 508 310 519 295 541Z M229 578L241 524 261 489 285 471 297 456 288 477 262 509 255 544Z';
  const dam = 'M424 -28L444 -17 449 6 455 22 469 29 574 32 616 40';
  function path(d,fill,stroke,width,attr='') {
    return '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" '+attr+'/>';
  }
  function road(d,outer,inner,w) {
    return path(d,'none',outer,w+1.6)+path(d,'none',inner,w);
  }
  // Colours of the Google map tiles after the 23 Oct 2009 restyle (land F2EFE9, water 99B3CC, park B5D29C,
  // arterial FFFDA0/CCC4A0, local street FFFFFF/C4B9A5). Map view shows no relief, as on the real tiles;
  // the escarpment shading and contours are drawn only for the Terrain button.
  function sheet(){
    let h='<svg viewBox="-180 -160 1320 920" width="1320" height="920" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">'+
      '<defs><filter id="cf-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter></defs>'+
      '<rect class="cf-land" x="-180" y="-160" width="1320" height="920" fill="#f2efe9"/>';
    // Terrain: a soft shadow on the cliff side of the rim and four contour lines stepping back from it.
    h+='<g class="cf-relief">'+path(rim,'none','#7d7768',26,'opacity=".42" filter="url(#cf-soft)" transform="translate(5 9)"')+
      path(rim,'none','#ffffff',14,'opacity=".55" filter="url(#cf-soft)" transform="translate(-6 -9)"');
    for(let f of [0,.06,.12,.2,.29])h+=path(rim,'none','#bdb29b',.9,'transform="translate(540 302) scale('+(1+f)+') translate(-540 -302)"');
    h+='</g>'+path(park,'#b5d29c','none',0,'class="cf-park"');
    h+=path('M139 756Q185 567 254 481L277 468 218 645 199 756Z M438 -160L429 -124 434 -91 430 -58 437 -15 453 2 461 20 471 28 565 30 571 5 584 -17 586 -38 609 -72 624 -117 649 -160Z','#99b3cc','#99b3cc',1);
    h+=path('M405 582Q421 546 465 516L493 472 524 448 530 452 508 481 470 528 450 563 431 588Z M603 434L644 411 662 419 635 450 610 455Z M309 440L286 459 277 492 246 534 274 480Z','#99b3cc','#99b3cc',1);
    for(let d of channels.concat(apron))h+=path(d,'#99b3cc','#99b3cc',1.5);
    h+=path(islands,'#b5d29c','none',0);
    // Access roads, the generator outfall and the weir at the south end of Banks Lake.
    h+=path('M312 435L301 455 291 471','none','#99b3cc',4);
    h+=path('M266 307L286 316 296 335 273 341 258 328Z M313 297L326 287 347 293 337 317 315 319Z M231 420L268 420 275 449 233 452Z','#dfddd5','#c9c4b8',1);
    h+=road(dam,'#99978e','#f9f7eb',3)+road('M308 330L280 325M736 302L755 294M230 443L187 448','#c4b9a5','#fff',2);
    h+=path('M514 32L536 32','none','#88877e',9)+path('M519 32L531 32','none','#d9e2e2',5,'stroke-dasharray="1 10"');
    // No waterfall symbol on Google tiles; the lips only read as a lighter seam in the water.
    for(let d of falls) h+=path(d,'none','#c4d3e2',3);
    h+=path(trails,'none','#a39a86',1.1,'stroke-dasharray="2.5 3"')+road(backroad,'#c4b9a5','#fff',3.5)+road(highway,'#ccc4a0','#fffda0',6);
    for (let [x,y,w,l,a] of [[755,290,10,6,12],[335,304,10,6,12],[300,424,14,7,9],[290,433,10,6,9],[224,246,28,7,-8],[238,258,15,5,-8],[320,329,11,4,-4],[270,444,9,4,32]]){
      h+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+l+'" fill="#e0ddd5" stroke="#c9c4b8" stroke-width=".8" transform="rotate('+a+' '+x+' '+y+')"/>';
    }
    return h+'</svg>';
  }
  // Fictional low saddle at the head of Banks Lake. Both junctions use
  // vertices of the Columbia in this atlas, not the shore of a tile image.
  const reach=[
    [-118.971715,47.961689],[-118.991,47.953],[-119.002,47.938],[-119.024,47.932],
    [-119.054,47.904],[-119.061,47.877],[-119.094,47.859],[-119.115,47.844],
    [-119.119,47.818],[-119.156,47.779],[-119.19,47.778],[-119.22,47.755],
    [-119.257,47.737],[-119.265,47.707],[-119.285,47.686],[-119.313,47.666],
    [-119.329,47.658],[-119.349,47.619],[-119.356,47.606],[-119.363,47.596],
    [-119.389,47.561],[-119.397,47.55],[-119.407,47.514],[-119.421,47.497],
    [-119.432,47.464],[-119.449,47.436],[-119.478,47.409],[-119.48,47.388],
    [-119.468,47.37],[-119.459,47.33],[-119.419,47.303],[-119.41,47.281],
    [-119.363,47.241],[-119.34,47.21],[-119.335,47.18],[-119.314,47.161],
    [-119.335,47.127],[-119.307,47.094],[-119.32,47.054],[-119.303,47.023],
    [-119.318,46.977],[-119.302,46.934],[-119.319,46.909],[-119.357,46.898],
    [-119.407,46.873],[-119.52,46.847],[-119.555,46.853],[-119.637,46.839],
    [-119.67,46.837],[-119.716,46.821],[-119.75,46.825],[-119.79,46.813],
    [-119.85,46.836],[-119.919723,46.830832]
  ];
  let branch;
  function river(c,k,night){
    if(!D.projFwd||!S.opt.rivers||k<=1.5)return;
    if(!branch)branch=new Path2D(d3.line().curve(d3.curveCatmullRom)(reach.map(ll=>D.projFwd(ll))));
    c.save();c.lineWidth=1.3/k;c.strokeStyle=night?'#234363':'#91b2d7';c.stroke(branch);c.restore();
  }
  function world(c,t,point,night){
    const x=t.applyX(point[0]),y=t.applyY(point[1]), k=t.k;
    if(k<1.9||x< -50||x>S.w+50||y< -50||y>S.h+50)return;
    const step=D.projFwd([-119.35108,47.606672]);
    c.save();c.setTransform(S.dpr,0,0,S.dpr,0,0);c.translate(x,y);
    c.save();c.rotate(Math.atan2(step[1]-point[1],step[0]-point[0]));c.scale(k/(KM_PER_UNIT*100),k/(KM_PER_UNIT*100));c.translate(-350,-300);
    c.fillStyle=night?'#285379':'#83acd2';c.strokeStyle=c.fillStyle;c.lineWidth=1.2*KM_PER_UNIT*100/k;
    for(let d of channels.concat(apron)){const p=new Path2D(d);c.fill(p);c.stroke(p)}
    c.strokeStyle='#fff';for(let d of falls)c.stroke(new Path2D(d));
    c.restore();
    c.beginPath();c.arc(0,0,4.5,0,2*Math.PI);c.fillStyle='#397ac5';c.strokeStyle='white';c.lineWidth=1.6;c.fill();c.stroke();
    if(k>3.4){c.font='italic 12px Arial';c.textAlign='left';c.lineWidth=3;c.strokeStyle=night?'#0c1723':'white';c.fillStyle=night?'#b6e2ff':'#345e99';c.strokeText('Dry Falls',7,-6);c.fillText('Dry Falls',7,-6)}
    c.restore();
  }
  return {sheet,world,river};
})();
