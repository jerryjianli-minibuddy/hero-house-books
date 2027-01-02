/* Cartoon players for the team books (Jian, Dec 25): a body in the team's color with the team's name on the shirt, and a head.
   The head is the child's real one, cut out of the family's photo on this device (assets/heads.js). Until it's there, a blank head with a camera shows where it goes
   (Jian, Dec 25: the drawn heads looked finished, so nobody saw that the real one belongs there). A family without a photo picks one of twelve drawn heads. A blank head stops the print file.
   Bodies are drawn per sport, heads fit every sport. tools/players/README.md says how a sport is added. Loaded before team.js.
   A drawing has three layers: name-c.webp takes the team's color, name-s.webp the skin, name.webp is everything else.
   r = width / height, px = height on the drawing sheet, head = where the head goes (left top right bottom), shirt = middle of the chest, w = how wide the team name may be on a narrow shirt, chin and mid = where a head's chin is; all as shares. */
(function(){
const HERE=document.currentScript.src.replace(/[^/]*$/,"")+"players/",esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const HEADS={
 g1:{chin:.7853,px:680,mid:.5,r:.8214,say:"brown braids"},
 g2:{chin:.9653,px:606,mid:.5,r:1.1657,say:"two black puffs"},
 g3:{chin:.9634,px:547,mid:.5,r:1.0271,say:"straight black hair"},
 g4:{chin:.9669,px:635,mid:.4579,r:.8786,say:"red ponytail"},
 g5:{chin:.8152,px:660,mid:.5,r:.9386,say:"long wavy brown hair"},
 g6:{chin:.962,px:553,mid:.501,r:.9271,say:"short blond hair"},
 b1:{chin:.9626,px:561,mid:.5,r:.9143,say:"black curls"},
 b2:{chin:.9625,px:560,mid:.501,r:.9171,say:"short straight black hair"},
 b3:{chin:.9627,px:563,mid:.5057,r:.9329,say:"messy blond hair"},
 b4:{chin:.9622,px:555,mid:.5009,r:.9914,say:"wavy brown hair"},
 b5:{chin:.9597,px:521,mid:.499,r:.9843,say:"very short black hair"},
 b6:{chin:.9611,px:565,mid:.5,r:.9157,say:"red curls and glasses"},
 /* two grown-ups, for the coach */
 m1:{chin:.9691,px:551,mid:.499,r:.9186,say:"a man"},
 w1:{chin:.9547,px:552,mid:.498,r:.9143,say:"a woman"}};
const BODIES={
 bb1:{head:[.364,.0151,.8187,.3096],px:1321,shirt:[.5861,.4587],r:.5013},
 bb2:{behind:1,head:[.2963,.0151,.7623,.3096],px:1321,shirt:[.524,.4693],r:.4907},
 bb3:{head:[.2718,.0161,.7093,.328],px:1244,shirt:[.4578,.4791],r:.5533,up:3},
 bb4:{head:[.2627,.0151,.6768,.3096],px:1321,shirt:[.4704,.4663],r:.5507},
 bb5:{head:[.3075,.0151,.7244,.3096],px:1321,shirt:[.5125,.4633],r:.5467},
 bb6:{head:[.3304,.0144,.7798,.3074],px:1324,shirt:[.5327,.4592],r:.5073},
 bb7:{head:[.3304,.0144,.7798,.3074],px:1324,shirt:[.5327,.4592],r:.5073},
 bk1:{head:[.4054,.0152,.8051,.2855],px:1317,shirt:[.5946,.4708],r:.534,w:.92},
 bk2:{head:[.2983,.0149,.7017,.2798],px:1344,shirt:[.5014,.4665],r:.5167,up:3,w:.92},
 bk3:{head:[.3232,.0152,.7287,.2863],px:1317,shirt:[.519,.4632],r:.526,w:.92},
 bk4:{head:[.3962,.1182,.8381,.3601],px:1472,shirt:[.6148,.5455],r:.432,w:.92},
 bk5:{head:[.3171,.0152,.8066,.286],px:1318,shirt:[.561,.4772],r:.4353,w:.92},
 bk6:{head:[.2925,.0152,.6878,.286],px:1318,shirt:[.4895,.4772],r:.5393,w:.92},
 sc1:{head:[.2641,.0148,.7588,.2795],px:1349,shirt:[.5106,.4203],r:.4213},
 sc2:{head:[.2968,.0149,.7017,.2798],px:1344,shirt:[.5029,.4323],r:.5167,up:3},
 sc3:{head:[.3242,.0152,.7291,.286],px:1318,shirt:[.5101,.4272],r:.5267},
 sc4:{head:[.3064,.0152,.6978,.2853],px:1318,shirt:[.5014,.4408],r:.5447},
 sc5:{head:[.2899,.0152,.7209,.286],px:1318,shirt:[.5092,.4439],r:.4947},
 sc6:{head:[.3914,.0615,.8228,.3189],px:1383,shirt:[.6055,.4751],r:.4693},
 fb1:{head:[.4361,.0152,.8352,.286],px:1318,shirt:[.6364,.4272],r:.534},
 fb2:{head:[.2978,.0149,.7022,.2798],px:1344,shirt:[.4993,.4167],r:.5173,up:3},
 fb3:{head:[.3535,.0152,.74,.286],px:1318,shirt:[.5502,.4234],r:.5513},
 fb4:{head:[.3595,.0152,.7855,.2853],px:1318,shirt:[.571,.4211],r:.502},
 fb5:{head:[.3617,.0152,.8135,.2853],px:1318,shirt:[.5916,.4287],r:.472},
 fb6:{head:[.3783,.0449,.7903,.3066],px:1360,shirt:[.5806,.4434],r:.5013},
 vb1:{head:[.4202,.0152,.81,.2853],px:1318,shirt:[.6061,.4355],r:.5473},
 vb2:{head:[.2968,.0149,.7017,.2798],px:1344,shirt:[.5029,.4323],r:.5167,up:3},
 vb3:{head:[.3223,.0152,.7283,.286],px:1318,shirt:[.5101,.4279],r:.5253},
 vb4:{head:[.2732,.0152,.7301,.286],px:1318,shirt:[.4992,.4416],r:.4667},
 vb5:{head:[.3413,.0152,.8183,.286],px:1318,shirt:[.584,.4431],r:.4467},
 vb6:{head:[.4006,.0525,.8303,.3129],px:1371,shirt:[.6131,.4675],r:.4773},
 hk1:{head:[.3887,.0147,.7948,.2763],px:1361,shirt:[.5882,.4247],r:.5087},
 hk2:{head:[.2974,.0147,.7011,.2761],px:1362,shirt:[.4986,.4031],r:.5113,up:3},
 hk3:{head:[.3159,.0147,.7123,.2763],px:1361,shirt:[.488,.4071],r:.5207},
 hk4:{head:[.3154,.0144,.6954,.2706],px:1393,shirt:[.4946,.4171],r:.5327},
 hk5:{head:[.1932,.0147,.6441,.277],px:1361,shirt:[.4251,.4306],r:.456},
 hk6:{head:[.289,.0147,.7935,.2763],px:1361,shirt:[.5476,.424],r:.4093},
 tk1:{head:[.4054,.0152,.8051,.286],px:1318,shirt:[.5946,.4135],r:.5333},
 tk2:{head:[.2974,.0149,.7011,.2798],px:1344,shirt:[.4986,.4137],r:.518,up:3},
 tk3:{head:[.3228,.0152,.7277,.286],px:1318,shirt:[.5245,.4127],r:.5267},
 tk4:{head:[.3555,.0152,.7098,.286],px:1318,shirt:[.5302,.4181],r:.604},
 tk5:{head:[.3095,.0152,.8122,.286],px:1318,shirt:[.5653,.4188],r:.424},
 tk6:{head:[.2487,.015,.7513,.2837],px:1329,shirt:[.5027,.4063],r:.4207},
 ch1:{head:[.366,.0158,.6819,.2779],px:1328,shirt:[.5261,.436],r:.6767},
 ch2:{head:[.3629,.107,.6371,.3421],px:1476,shirt:[.5029,.4743],r:.702,up:3},
 ch3:{head:[.2848,.0166,.6031,.2779],px:1328,shirt:[.4417,.4383],r:.672},
 ch5:{head:[.2821,.0173,.6923,.3145],px:1326,shirt:[.4899,.4653],r:.5587},
 ch6:{head:[.161,.0181,.5744,.3145],px:1326,shirt:[.367,.4472],r:.5527},
 lx1:{head:[.4132,.0152,.8081,.286],px:1318,shirt:[.6036,.431],r:.542},
 lx2:{head:[.2968,.0149,.7017,.2796],px:1345,shirt:[.4986,.4283],r:.516,up:3},
 lx3:{head:[.2946,.015,.6833,.2835],px:1330,shirt:[.4896,.4383],r:.5433},
 lx4:{head:[.396,.0152,.7313,.2858],px:1319,shirt:[.5612,.439],r:.6373},
 lx5:{head:[.2842,.0137,.668,.2567],px:1465,shirt:[.4713,.413],r:.4993,k:.9},
 lx6:{head:[.2551,.015,.6647,.2835],px:1330,shirt:[.4621,.4391],r:.516},
 /* third sheet (Dec 28): px and head are matched to the older bodies, whose heads were drawn bigger */
 bb8:{head:[.2555,-.0657,.8834,.2529],px:1221,shirt:[.5667,.4059],r:.3927},
 bb9:{head:[.2168,-.0657,.8797,.2529],px:1221,shirt:[.5463,.4052],r:.372},
 bb10:{head:[.1789,-.0672,.8211,.2625],px:1180,shirt:[.5,.4141],r:.3973},
 bb11:{head:[.2168,-.0657,.8797,.2529],px:1221,shirt:[.5463,.4052],r:.372},
 bk7:{head:[.3566,-.0296,.8667,.2529],px:1260,shirt:[.6125,.4486],r:.4373,w:.85},
 bk8:{head:[.3355,-.0296,.8658,.2529],px:1260,shirt:[.6075,.4429],r:.4207,w:.85},
 bk9:{head:[.2726,-.0309,.7259,.2619],px:1216,shirt:[.4993,.4575],r:.51,w:.85},
 ch7:{head:[.2094,-.0714,.7906,.2527],px:1216,shirt:[.4992,.4006],r:.43},
 ch8:{head:[.2475,-.0714,.7343,.2527],px:1216,shirt:[.4895,.4056],r:.5133},
 ch9:{head:[.2813,-.0731,.7187,.2623],px:1175,shirt:[.5,.4138],r:.5913},
 fb7:{head:[.3002,-.0308,.8551,.2527],px:1259,shirt:[.5786,.3905],r:.402},
 fb8:{head:[.2561,-.0308,.7408,.2529],px:1258,shirt:[.4977,.3872],r:.4607},
 fb9:{head:[.1764,-.031,.6672,.2625],px:1216,shirt:[.425,.4037],r:.4707},
 hk7:{head:[.3494,-.0221,.8516,.2493],px:1312,shirt:[.613,.4108],r:.4267},
 hk8:{head:[.2794,-.0219,.7191,.2472],px:1323,shirt:[.4985,.3961],r:.4833},
 hk9:{head:[.3192,-.0222,.8389,.2586],px:1268,shirt:[.5756,.4242],r:.4267},
 lx7:{head:[.331,-.0308,.7721,.2527],px:1259,shirt:[.5523,.4034],r:.508},
 lx8:{head:[.3494,-.0301,.8574,.2532],px:1260,shirt:[.6042,.4067],r:.4407},
 lx9:{head:[.3559,-.0309,.7987,.2619],px:1219,shirt:[.5801,.4125],r:.5227},
 sc7:{head:[.2958,-.0216,.7056,.2529],px:1301,shirt:[.5,.4052],r:.5273},
 sc8:{head:[.152,-.0214,.6989,.2504],px:1314,shirt:[.4236,.4026],r:.3913},
 sc9:{head:[.2781,-.0215,.7622,.2621],px:1259,shirt:[.5201,.4113],r:.4613},
 tk7:{head:[.3596,-.0308,.8676,.2527],px:1259,shirt:[.6127,.3925],r:.4393},
 tk8:{head:[.2372,-.0308,.7595,.2527],px:1259,shirt:[.4992,.3925],r:.4273},
 tk9:{head:[.2395,-.0309,.7605,.2621],px:1218,shirt:[.5034,.399],r:.4427},
 vb7:{head:[.1412,-.0294,.8588,.2529],px:1261,shirt:[.4977,.3901],r:.3107},
 vb8:{head:[.3103,-.0294,.8001,.2529],px:1261,shirt:[.5505,.393],r:.4553},
 vb9:{head:[.2737,-.0299,.7278,.2626],px:1217,shirt:[.5,.4152],r:.5087},
 /* the coach: c = with a net of baseballs, d = for every other sport (their heads are set a little smaller than drawn) */
 /* the coach on the covers: e = with a trophy (front), f = open arms (title page) */
 em:{head:[.3952,.2236,.7408,.4484],px:1926,shirt:[.5581,.5793],r:.5320,k:.86},
 ew:{head:[.2377,.2244,.5974,.4505],px:1905,shirt:[.4199,.5769],r:.5193,k:.86},
 fm:{head:[.3224,.2241,.6919,.4482],px:1933,shirt:[.5000,.5789],r:.4960,k:.86},
 fw:{head:[.2961,.2256,.7001,.4509],px:1911,shirt:[.4987,.5783],r:.4607,k:.86},
 dm:{head:[.393,.085,.8,.3753],px:1492,shirt:[.6011,.5302],r:.5833,k:.86},
 dw:{head:[.267,.087,.754,.3766],px:1487,shirt:[.5034,.5259],r:.4913,k:.86},
 cm:{head:[.3276,.0122,.795,.3085],px:1313,shirt:[.5652,.4577],r:.4907},
 sw:{head:[.2655,.0122,.8,.3085],px:1313,shirt:[.5274,.4524],r:.43},/* cw with yellow balls */
 cw:{head:[.2655,.0122,.8,.3085],px:1313,shirt:[.5274,.4524],r:.43}};
/* what is drawn for each sport */
/* pose = player 1, 2, 3 and so on, the same body in the team picture and on their own page. The sixth is the catcher or goalie, because Zoe in our example talks about it; there is one for every twelve players */
/* volleyball: vb4, both hands straight up, is left out because the hands cover the sides of a real face */
const BALL={pose:["bb1","bb2","bb3","bb6","bb5","bb4","bb8","bb9","bb10","bb3","bb5","bb6"],coach:"c",place:"baseball-field"},SPORTS={Baseball:BALL,Softball:{...BALL,coachw:"sw",pose:BALL.pose.map(b=>({bb6:"bb7",bb9:"bb11"})[b]||b)}/* a yellow ball */,"T-ball":BALL,
 Basketball:{pose:["bk1","bk2","bk3","bk4","bk5","bk6","bk7","bk8","bk9"],place:"basketball-court"},
 Soccer:{pose:["sc1","sc2","sc3","sc6","sc5","sc4","sc7","sc8","sc9","sc3","sc5","sc6"],place:"soccer-field"},
 Football:{pose:["fb1","fb2","fb3","fb4","fb5","fb6","fb7","fb8","fb9"],place:"football-field"},
 Volleyball:{pose:["vb1","vb2","vb3","vb6","vb5","vb7","vb8","vb9"],place:"volleyball-court"},
 Hockey:{pose:["hk1","hk2","hk3","hk6","hk5","hk4","hk7","hk8","hk9","hk3","hk5","hk6"],place:"hockey-rink"},
 "Tackle football":{pose:["tk1","tk2","tk3","tk4","tk5","tk6","tk7","tk8","tk9"],place:"tackle-football-field"},
 Cheerleading:{pose:["ch1","ch2","ch3","ch5","ch6","ch7","ch8","ch9"],place:"cheer-gym"},
 Lacrosse:{pose:["lx1","lx2","lx3","lx4","lx6","lx5","lx7","lx8","lx9","lx3","lx6","lx4"],place:"lacrosse-field"}};
/* all bodies are drawn at one scale; a ball over the head makes the picture taller, not the player smaller */
const tall=t=>t.px/1321*(t.k||1);
/* arms, legs and neck. Nobody has to choose: then it's one middle tone for everybody, with any face (Jian, Dec 30: "Make the skin color neutral so white, black and Asian can all fit, not too white not too dark"). It never follows the photo: light and shade in it made arms that didn't belong to the face.
   Who wants to can pick one of six for every player and coach (Jian, Dec 31: "people should be able to choose skin color for their stars/characters"). p.tone = "1" to "6", kept in the answer spots s1, s2 ... (players), s0 (the coach), sa1 ... (assistant coaches) */
const TONES=[["Very light",[246,211,181]],["Light",[229,178,139]],["Medium",[205,154,114]],["Tan",[172,118,79]],["Brown",[129,83,54]],["Deep brown",[99,64,46]]],MID=3;
const toneOf=v=>/^[1-6]$/.test(v||"")?+v:0,skin=v=>TONES[(toneOf(v)||MID)-1][1],css=c=>`rgb(${c.join()})`;
/* a drawn head somebody picked, or "" (the letter at the end was a skin color once, orders may still have it) */
const has=s=>!!SPORTS[s],look=v=>/^([gb][1-6]|m1|w1)[a-e]?$/.test(v||"")?v.slice(0,2):"";
const grown=v=>/^[mw]/.test(v),kids=Object.keys(HEADS).filter(k=>!grown(k));
/* the made-up people in our example, already cut out: faces/<name>.webp. skin = the skin color we chose for them, like a family would */
const FACES={
 dan:{r:.723,chin:.982,mid:.502,tall:1.298},
 zoe:{skin:3,r:1.058,chin:.991,mid:.495,tall:1.281},
 mateo:{skin:3,r:.936,chin:.992,mid:.495,tall:1.421},
 owen:{skin:2,r:.813,chin:.991,mid:.486,tall:1.425},
 priya:{skin:4,r:.967,chin:.986,mid:.502,tall:1.362},
 theo:{skin:1,r:.797,chin:.994,mid:.496,tall:1.51},
 sam:{skin:2,r:.808,chin:.992,mid:.497,tall:1.347},
 lily:{skin:2,r:.879,chin:.985,mid:.502,tall:1.343},
 jamal:{skin:5,r:.727,chin:.989,mid:.495,tall:1.362},
 nora:{skin:2,r:1.211,chin:.978,mid:.497,tall:1.372},
 ava:{skin:3,r:1.01,chin:.985,mid:.5,tall:1.334}};
const lay=(f,k,c,nk)=>`<i${nk?` data-neck="${nk}"`:""} style="background:${nk?shade(nk):c};-webkit-mask-image:url('${HERE}${f}-${k}.webp');mask-image:url('${HERE}${f}-${k}.webp')"></i>`;
const head=(v,k)=>`${lay(v,"s",css(skin(k)))}<img src="${HERE}${v.slice(0,2)}.webp" alt="">`;
/* the name fills the chest: one line, or two when it is long and has a space. A number (Jian, Dec 26: optional) stands under it, and the name moves up and gets a little smaller */
function shirt(team,t,num){const w=String(team).trim().toUpperCase().split(/\s+/),one=w.join(" ");let L=[one];if(one.length>8&&w.length>1){let best=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(" "),b=w.slice(i).join(" "),m=Math.max(a.length,b.length);if(m<best){best=m;L=[a,b];}}}
  const two=L.length>1,mid=num?(two?21:27):50,fs=Math.min(num?(two?22:31):two?30:36,150/Math.max(...L.map(x=>[...x].reduce((s,c)=>s+(/[MW]/.test(c)?1.25:/[IJ1.' ]/.test(c)?.5:1),0))));
  return `<svg class="pl-nm" viewBox="0 0 100 100" aria-hidden="true" style="width:${(15.8*(t.w||1)/t.r/tall(t)).toFixed(1)}%;left:${t.shirt[0]*100}%;top:${t.shirt[1]*100}%">${L.map((x,i)=>`<text x="50" y="${(mid+(i-(L.length-1)/2)*fs*1.02+fs*.35).toFixed(1)}" font-size="${fs.toFixed(1)}">${esc(x)}</text>`).join("")}${num?`<text class="n" x="50" y="${two?92:89}" font-size="${two?58:62}">${esc(num)}</text>`:""}</svg>`;}
const WIDE=.6;
/* a number is one or two digits, 0 and 00 included */
const digits=v=>String(v==null?"":v).replace(/\D/g,"").slice(0,2);
/* very wide hair makes the whole head a little smaller, so that it stays off the words next to it */
const spot=(t,hh,h,low)=>{hh*=Math.min(1,WIDE*1321/t.px/(hh*h.r));const [x0,,x1,y1]=t.head,w=hh/t.r*h.r;return `left:${(((x0+x1)/2-w*h.mid)*100).toFixed(2)}%;top:${((y1+(low||.008)-hh*h.chin)*100).toFixed(2)}%;width:${(w*100).toFixed(2)}%;height:${(hh*100).toFixed(2)}%`;};
/* how much bigger than drawn a head is, on a body that shrinks to make room (the look Jian liked on Dec 26). 1 = as drawn */
const BIG=()=>window.HHBig||1.5;
/* room = how high the head may reach above the chin, as a part of the body's height: on a page with words over it a tall head gets a little smaller instead of covering them (Jian, Jan 2: "There was one left.") */
const real=(t,h,room)=>spot(t,Math.min(BIG()*(t.head[3]-t.head[1])*Math.min(1.75,.925*h.tall*(h.up||1))/(h.up||1),(+room||9)/h.chin),h,LOW);
/* a big head hides raised hands, so they come back in front of it: everything drawn beside the place of the head, down to the shoulders. Along the jaw the edge runs inward, so that long hair falls behind the shoulders instead of ending in a cut-off strip. behind = not for this one, the bat goes behind the head */
const hands=t=>{const [a,,b,y]=t.head,m=(a+b)/2,at=l=>l.map(([x,h])=>`${(x*100).toFixed(1)}% ${(h*100).toFixed(1)}%`).join();return `clip-path:polygon(${at([[-.2,-.2],[a,-.2],[a,y-.03],[m-.09,y+LOW],[m-.09,y+.04],[a,y+.04],[a,y+.08],[b,y+.08],[b,y+.04],[m+.09,y+.04],[m+.09,y+LOW],[b,y-.03],[b,-.2],[1.2,-.2],[1.2,y+.08],[-.2,y+.08]])})`;};
/* a real chin overlaps the neck, which is in the shade of the chin and turns into the color of the arms further down */
const LOW=.022,dim=(c,k)=>`rgb(${c.map(v=>Math.round(v*k)).join()})`;
const neck=(t,c)=>{const [x0,,x1,y1]=t.head,w=x1-x0;return [(x0+x1)/2,y1+LOW,w*.62,.075/(t.px/1321),dim(c,.68),dim(c,.88),css(c)].join("|");};
const shade=s=>{const [x,y,a,b,p,q,r]=s.split("|"),c=v=>(v*100).toFixed(2)+"%";return `radial-gradient(ellipse ${c(a)} ${c(b)} at ${c(x)} ${c(y)},${p} 12%,${q} 48%,${r} 100%)`;};
/* where the real head goes. The camera never stands on its head or reads backwards; n = tapping it adds that player's photo */
const open=(t,p)=>{const g0=p.only?1:BIG(),[a0,b0,a1,y1]=t.head,X0=(a0+a1)/2-g0*(a1-a0)/2,X1=a0+a1-X0,Y0=y1-g0*(y1-b0),k=p.only?0:.09,x0=X0-k*(X1-X0),x1=X1+k*(X1-X0),y0=Y0-2*k*(y1-Y0),at=`left:${x0*100}%;top:${(y0+(p.only?0:LOW))*100}%;width:${(x1-x0)*100}%;height:${(y1-y0)*100}%`,g=`<svg viewBox="0 0 100 126" aria-hidden="true"><path class="e" d="M50 3C76 3 97 36 97 70c0 32-21 53-47 53S3 102 3 70C3 36 24 3 50 3Z"/><g class="c"><path d="M30 52h9l5-8h12l5 8h9a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V58a6 6 0 0 1 6-6Z"/><path class="p" d="M50 59v20M40 69h20"/></g>${p.word?`<text x="50" y="107">Face</text>`:""}</svg>`;
  return p.tap?`<button type="button" class="pl-hd pl-open" data-ph="${esc(p.tap)}" aria-label="${esc(p.say||"Add the photo")}" style="${at}">${g}</button>`:`<div class="pl-hd pl-open" style="${at}">${g}</div>`;};
/* on a head that is already there: tap it to change the photo or take it out. The little camera says so */
const again=(t,p)=>{const g=BIG(),[a,b,c,y]=t.head,m=(a+c)/2,w=g*(c-a),h=g*(y-b);return `<button type="button" class="pl-hd pl-re" data-ph="${esc(p.tap)}" aria-label="${esc(p.redo||"Change the photo")}" style="left:${((m-w/2)*100).toFixed(1)}%;top:${((y-h)*100).toFixed(1)}%;width:${(w*100).toFixed(1)}%;height:${(h*100).toFixed(1)}%"><svg viewBox="0 0 100 126" aria-hidden="true"><circle cx="88" cy="16" r="15"/><path d="M80 10h4l2-3h5l2 3h4v13H80Z"/></svg></button>`;};
/* long hair falls behind the shoulders, so the team's name stays free: the whole head behind the body, and in front of it only what is above the chin */
const above=d=>`;clip-path:inset(-5% -5% ${((1-d.chin)*100-.9).toFixed(2)}% -5%)`;
/* p = {body, look, team, number, color, photo: url, flip, tap: the photo spot}. Fills the width of the box it's put in. */
/* whose head it is, so that a page can list everybody on it ("Change these pages") */
const mark=p=>p.aide||p.n!==undefined?` data-who="${p.aide?"a"+p.aide:"f"+p.n}"`:"";
/* with a big head the whole figure gets smaller, so that it needs the same room */
const less=t=>BIG()>1?1.03/(1+(BIG()-1)*1.25*(t.head[3]-t.head[1])):1;
function player(p){const t=BODIES[p.body],v=look(p.look),K=p.tone||(FACES[p.photo]||{}).skin,c=skin(K);let back="",front,nk="";
  if(p.photo){const f=FACES[p.photo],d=f?Object.assign({src:`${HERE}faces/${p.photo}.webp`},f):window.HHHeads&&HHHeads.now(p.photo);nk=neck(t,c);const long=d&&d.up<1;if(long)back=`<div class="pl-hd" style="${real(t,d,p.room)}"><img src="${d.back}" alt=""></div>`;front=d?`<div class="pl-hd" style="${real(t,d,p.room)}${long?above(d):""}"><img src="${d.src}" alt=""></div>`:`<div class="pl-hd wait" data-pl-head="${esc(p.photo)}" data-pl-body="${p.body}"${p.room?` data-pl-room="${p.room}"`:""} style="${spot(t,BIG()*(t.head[3]-t.head[1])*1.2,{r:.8,mid:.5,chin:.97})}"><img src="${esc(p.photo)}" alt=""></div>`;if(!d)later();}
  else if(!v)front=open(t,p);
  else{/* hair longer than the chin falls behind the shoulders */
    const h=HEADS[v],at=spot(t,BIG()*h.px/t.px*.95,h),cut=((1-h.chin)*100-.9).toFixed(2);back=`<div class="pl-hd ly" style="${at}">${head(v,K)}</div>`;front=`<div class="pl-hd ly" style="${at};clip-path:inset(-5% -5% ${cut}% -5%)">${head(v,K)}</div>`;}
  const g=BIG(),body=`${lay(p.body,"s",css(c),nk)}${lay(p.body,"c",p.color)}<img src="${HERE}${p.body}.webp" alt="">`,size=g>1?`;scale:${less(t).toFixed(3)};transform-origin:50% 100%`:"";
  return `<div class="pl${p.flip?" flip":""}"${mark(p)} style="aspect-ratio:${t.r}${size}">${back}<div class="ly">${body}</div>${p.team?shirt(p.team,t,digits(p.number)):""}${front}${g>1&&!t.behind?`<div class="ly" style="${hands(t)};pointer-events:none">${body}</div>`:""}${p.tap&&(p.photo||v)?again(t,p):""}</div>`;}
/* the body of one player, by their place on the list */
const boss=(p,S)=>{const g=p.build||look(p.look)[0]||"m";return S["coach"+g]||(S.coach||"d")+g;};
const own=(p,i,S)=>S.pose[((p.n||i+1)-1)%S.pose.length];
/* everybody together. l = players; a = width / height of the place; fold = the picture runs across two pages, and nobody may stand in the middle */
/* x = {bare: no place behind them, half: "l" or "r" = that half of the place, top: where the heads of the back row begin, low: the lowest the front row's feet may be; with top and low everybody is as big as fits} */
function squad(l,sport,a,fold,x={}){const S=SPORTS[sport],n=l.length,W=a*100,rows=n>(x.top?12:15)?3:n>4?2:1,per=n/rows,up=.42*(rows-1),h=x.top?Math.min((x.low-x.top)/(.94+up),(W-24)/Math.ceil(per)*2.55):Math.max(24,Math.min(rows>2?35:47,(W-24)/per*(rows>2?2.05:1.8))),last=x.bare?Math.max(108,x.top+h*(.94+up)):x.low,feet=x.top?Array.from({length:rows},(_,i)=>last-(rows-1-i)*.42*h):rows>2?[65,81,97]:rows>1?[96-Math.min(20,h*.45),96]:[94];
  /* evenly along the row; the coach gets more room, so that nobody stands in front of that face */
  const even=(q,x0,x1)=>{if(q.length<2)return q.map(()=>(x0+x1)/2);const w=q.map(p=>p.coach&&rows>1?2.3:1),g=w.slice(1).map((v,i)=>(v+w[i])/2),t=g.reduce((a,b)=>a+b);let x=x0;return q.map((_,i)=>i?x+=g[i-1]*(x1-x0)/t:x);},k=Math.ceil(n/2),e=fold?17:12,X=fold?[...even(l.slice(0,k),e,W/2-12),...even(l.slice(k),W/2+12,W-e)]:even(l,e,W-e);
  const all=l.map((p,i)=>({p,i,x:X[i],row:(fold&&i>=k?i-k+(k%rows):i)%rows}));all.forEach(q=>{if(q.p.coach)q.row=0;});
  /* with more than one coach each row is spaced by itself: the coaches in the back with some kids between them, the other rows in the gaps, so that nobody hides anybody */
  if(rows>1&&l.some(p=>p.aide)){const seat=(q,x0,x1)=>{const C=q.filter(z=>z.p.coach),K=q.filter(z=>!z.p.coach),a=Math.max(C.length,Math.ceil((q.length+(rows>>1))/rows))/* every second row has one fewer and stands in the gaps */,b=Math.min(K.length,a-C.length),at=j=>Math.floor((j+1)*b/K.length)>Math.floor(j*b/K.length),B=K.filter((_,j)=>at(j)),F=K.filter((_,j)=>!at(j)),R=Array.from({length:rows},()=>[]);
      F.forEach((z,j)=>{const y=1+j%(rows-1);R[rows>2&&y===1&&R[1].length>=a-1?2:y].push(z);});/* kid, coach, kid, coach */const m=B.length+C.length;C.forEach((z,j)=>B.splice(Math.min(B.length,Math.round((j+.5)*m/C.length-.5)),0,z));R[0]=B;
      R.forEach((r,y)=>{const g=R[0].length-1,X=y%2?r.map((_,j)=>{if(r.length>g)return x0+(j+.5)*(x1-x0)/r.length;const i=Math.floor((j+.5)*g/r.length);return (R[0][i].x+R[0][i+1].x)/2;}):even(r.map(z=>z.p),x0,x1);r.forEach((z,j)=>{z.row=y;z.x=X[j];});});};
    if(fold){seat(all.slice(0,k),e,W/2-12);seat(all.slice(k),W/2+12,W-e);}else seat(all,e,W-e);}
  return `<div class="pl-squad${x.bare?" bare":""}" style="aspect-ratio:${a}">${x.bare?"":place(S,x.half)}${x.half&&l[0]?party(l[0].color,"confetti2"):""}${all.sort((p,q)=>p.row-q.row||!!p.p.coach-!!q.p.coach).map(({p,i,x,row})=>{const b=p.coach?boss(p,S):own(p,i,S),t=BODIES[b],H=h*tall(t)*(rows>1&&!x.top?.94+.06*row:1)*(p.coach?rows>2?1.1:p.aide&&S.coach?1.1:1.24:1),w=H*t.r,f=feet[row]-(t.up||0)*H/47;
    return `<s style="left:${(x-H*.16).toFixed(1)}cqh;top:${(feet[row]-H*.055).toFixed(1)}cqh;width:${(H*.32).toFixed(1)}cqh;height:${(H*.08).toFixed(1)}cqh"></s><div class="pl-at" style="left:${(x-w/2).toFixed(1)}cqh;top:${(f-H).toFixed(1)}cqh;width:${w.toFixed(1)}cqh">${player(Object.assign({body:b,flip:!p.coach&&i%2===0},p))}</div>`;}).join("")}</div>`;}
/* both covers show one picture of the place: its left half on the back, its right half on the front */
const place=(S,half)=>`<img class="pl-place${half?" h"+half:""}" src="${HERE}${S.place}.webp" alt="">`;
/* the front cover: the coach alone, as big as the title leaves room for (Jian, Dec 27: "It should just be coach") */
function front(p,sport){const S=SPORTS[sport],b=boss(p,{coach:"e"}),t=BODIES[b],H=55*tall(t),w=H*t.r,g=95,m=(t.head[0]+t.head[2])/2;
  return `<div class="pl-squad one">${place(S,"r")}${party(p.color)}<s style="left:${(50-H*.2).toFixed(1)}cqh;top:${(g-H*.055).toFixed(1)}cqh;width:${(H*.4).toFixed(1)}cqh;height:${(H*.08).toFixed(1)}cqh"></s><div class="pl-at" style="left:${(50-w*m).toFixed(1)}cqh;top:${(g-H).toFixed(1)}cqh;width:${w.toFixed(1)}cqh">${player(Object.assign({body:b},p))}</div></div>`;}
/* on both covers: confetti in the sky and a cloth banner, both partly in the team's color */
const lay2=(n,color)=>`<div class="pl-${n}"><i style="background:${esc(color)};-webkit-mask-image:url(${HERE}${n}-c.webp);mask-image:url(${HERE}${n}-c.webp)"></i><img src="${HERE}${n}.webp" alt=""></div>`,party=(color,n)=>lay2(n||"confetti",color)+lay2("banner",color);
/* the coach alone on a page without a place: H = how tall, in shares of the page's width, his or her head in the middle */
/* up = how high the whole figure may stand, in hundredths of the page, when there are words above it */
const solo=(p,sport,H,k,up)=>{const S=SPORTS[sport],b=boss(p,k?{coach:k}:S),t=BODIES[b],w=H*(S.coach&&!k?.9:1)*tall(t)*t.r,m=(t.head[0]+t.head[2])/2,h=w/t.r*less(t),room=up?{room:+Math.max(.1,up/h-(1-t.head[3]-LOW)).toFixed(3)}:{};return `<div style="width:${w.toFixed(1)}cqw;margin-left:${(-w*m).toFixed(1)}cqw">${player(Object.assign({body:b},p,room))}</div>`;};
/* one or two players in front of the place, for a photo spot nobody has filled */
function scene(l,sport,i){const S=SPORTS[sport],x=l.length<2?[50]:[[28,72],[50],[34,68],[30,70]][i%4],n=x.length;
  return `<div class="pl-squad one"><img class="pl-place" style="object-position:${[12,88,50,30,70][i%5]}% 50%" src="${HERE}${S.place}.webp" alt="">${x.map((X,j)=>{const p=l[(i*2+j)%l.length],b=p.coach?boss(p,S):own(p,i+j*2,S),t=BODIES[b],H=(n>1?60:i===1?S.coach?72:82:66)/* 1 = the cover, where the coach stands alone in a small picture (the d bodies are drawn smaller) */*tall(t)*(p.coach?1.2:1),w=H*t.r,g=i===1?97:n<2?95:81/* two players stand a little higher, or the caption hides a shoe */,f=g-(t.up||0);
    return `<s style="left:calc(50cqw + ${(X-50-H*.16).toFixed(1)}cqh);top:${g-H*.055}cqh;width:${H*.32}cqh;height:${H*.08}cqh"></s><div class="pl-at" style="left:calc(50cqw + ${(X-50-w/2).toFixed(1)}cqh);top:${(f-H).toFixed(1)}cqh;width:${w.toFixed(1)}cqh">${player(Object.assign({body:b,flip:!p.coach&&j>0},p))}</div>`;}).join("")}</div>`;}
/* ---- the real heads come a moment later ---- */
let due=null,busy=0;const rough={egg:new Set(),weak:new Set()};/* heads that didn't cut well, for the print page */
const lib=()=>window.HHHeads?Promise.resolve():lib.p||(lib.p=new Promise((y,n)=>{const s=document.createElement("script");s.src=HERE.replace(/players\/$/,"heads.js");s.onload=y;s.onerror=()=>{lib.p=null;n();};document.head.append(s);}));
function later(){if(!due)due=setTimeout(()=>{due=null;fillIn();},30);}
async function fillIn(){busy++;try{await lib();const u=[...new Set([...document.querySelectorAll("[data-pl-head]")].map(e=>e.dataset.plHead))];
  for(const s of u){const d=await HHHeads.get(s).catch(()=>null);if(!d)continue;if(d.egg)rough.egg.add(s);else if(d.weak)rough.weak.add(s);document.querySelectorAll("[data-pl-head]").forEach(e=>{if(e.dataset.plHead!==s)return;e.setAttribute("style",e.dataset.plBody?real(BODIES[e.dataset.plBody],d,e.dataset.plRoom):only(d));e.classList.remove("wait");e.removeAttribute("data-pl-head");e.firstElementChild.src=d.src;if(e.dataset.plBody&&d.up<1){const h=e.cloneNode(true);h.firstElementChild.src=d.back;e.parentNode.prepend(h);e.style.clipPath=above(d).slice(11);}});}if(u.length)document.dispatchEvent(new Event("hh-heads"));}catch(e){}busy--;}
/* for the print page: all heads are in, and each layered drawing is one flat picture (a PDF moves masks a little) */
async function ready(){for(let i=0;i<600&&(due||busy);i++)await new Promise(r=>setTimeout(r,100));const left=document.querySelectorAll("[data-pl-head]").length,kept={};
  const load=async u=>{const i=new Image();i.src=u;await i.decode();return i;},sheet=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c.getContext("2d");};
  for(const e of document.querySelectorAll(".pl .ly,.pl-face")){const im=e.querySelector("img"),c=[...e.querySelectorAll("i")];if(!c.length)continue;const key=im.src+c.map(x=>x.style.background).join();
    if(!kept[key]){const b=await load(im.src),w=b.naturalWidth,h=b.naturalHeight,o=sheet(w,h);for(const x of c){const m=await load((x.style.maskImage||x.style.webkitMaskImage).replace(/^url\(["']?|["']?\)$/g,"")),t=sheet(w,h);t.drawImage(m,0,0,w,h);t.globalCompositeOperation="source-in";const nk=x.dataset.neck;if(nk){const [cx,cy,a,b,p,q,r]=nk.split("|");t.fillStyle=r;t.fillRect(0,0,w,h);t.globalCompositeOperation="source-atop";t.save();t.translate(cx*w,cy*h);t.scale(a*w,b*h);const g=t.createRadialGradient(0,0,0,0,0,1);g.addColorStop(.12,p);g.addColorStop(.48,q);g.addColorStop(1,r);t.fillStyle=g;t.beginPath();t.arc(0,0,1,0,7);t.fill();t.restore();}else{t.fillStyle=x.style.background;t.fillRect(0,0,w,h);}o.drawImage(t.canvas,0,0);}o.drawImage(b,0,0);kept[key]=o.canvas.toDataURL("image/png");}
    c.forEach(x=>x.remove());im.src=kept[key];await im.decode();}
  return left;}
/* the row of drawn heads on a card, for a family without a photo */
const picker=(n,v,k)=>`<details class="pl-pick" data-pick="${n}"${v?" open":""}><summary>No photo? Pick a cartoon head</summary><div class="pl-heads" role="group" aria-label="Cartoon head">${(+n?kids:["m1","w1"]).map(h=>`<button type="button" data-head="${h}" aria-pressed="${v===h}" aria-label="${HEADS[h].say}"><span class="pl-face" style="aspect-ratio:${HEADS[h].r}">${head(h,k)}</span></button>`).join("")}</div></details>`;
/* six skin colors to tap, for the answer spot k. Nothing tapped = the middle one, which shows as chosen */
const tones=(k,v,who)=>`<div class="pl-tones" role="group" aria-label="${esc(`Skin color${who?`, ${who}`:""}`)}">${TONES.map(([n,c],i)=>`<button type="button" data-skin="${i+1}" data-sk="${k}" aria-pressed="${(toneOf(v)||MID)===i+1}" aria-label="${n}" title="${n}"><i style="background:${css(c)}"></i></button>`).join("")}</div>`;
/* only the head, for a page where everybody's words stand together */
const only=d=>`aspect-ratio:${d.r}`;
function face(p){const v=look(p.look),f=FACES[p.photo],d=p.photo&&(f?Object.assign({src:`${HERE}faces/${p.photo}.webp`},f):window.HHHeads&&HHHeads.now(p.photo));
  if(d)return `<span class="pl-face"${mark(p)} style="${only(d)}"><img src="${d.src}" alt=""></span>`;
  if(p.photo){later();return `<span class="pl-face wait"${mark(p)} data-pl-head="${esc(p.photo)}" style="aspect-ratio:.9"><img src="${esc(p.photo)}" alt=""></span>`;}
  return v?`<span class="pl-face"${mark(p)} style="${only(HEADS[v])}">${head(v,p.tone)}</span>`:`<span class="pl-face"${mark(p)} style="aspect-ratio:.8">${open({head:[.06,0,.94,1]},{only:true})}</span>`;}
/* a trading card: head and chest of one player, all heads in the same place and about the same size (Jian, Dec 30: a page of loose heads "feels barren" and "very disorganized") */
function card(p,sport,i,name){const b=own(p,i,SPORTS[sport]),t=BODIES[b],[x0,y0,x1,y1]=t.head,g=BIG(),s=1.03/(1+(g-1)*1.25*(y1-y0)),w=58/(g*(x1-x0)*s),h=w/t.r,m=.5+((x0+x1)/2-.5)*s,chin=h-(1-y1)*h*s;
  return `<div class="pl-card"><div class="pl-cp"><div class="pl-at" style="left:${(50-w*m).toFixed(1)}cqw;top:${(77-chin).toFixed(1)}cqw;width:${w.toFixed(1)}cqw">${player(Object.assign({},p,{body:b,flip:false,number:""}))}</div></div><p style="--l:${Math.min(1,5.4/Math.max(1,[...String(name)].reduce((n,c)=>n+(/[mwMW@]/.test(c)?.9:/[A-Z\u00c0-\u00de]/.test(c)?.72:/[iljtfr.,' ]/.test(c)?.36:.58),0))).toFixed(2)/* as large as the card allows, by the width of the letters */}">${esc(name)}</p></div>`;}
/* cut these photos now, one after the other; "hh-heads" says when they are done */
async function cutAll(urls){try{await lib();for(const u of urls)await HHHeads.get(u).catch(()=>{});document.dispatchEvent(new Event("hh-heads"));}catch(e){}}
window.HHPlayers={tones,toneOf,rough,cutAll,card,party:c=>lay2("confetti",c),mid:b=>(BODIES[b].head[0]+BODIES[b].head[2])/2,digits,mix:n=>kids[(n*5)%kids.length],face,has,look,player,squad,scene,front,solo,picker,ready,poses:s=>SPORTS[s].pose,ratio:b=>BODIES[b].r*tall(BODIES[b])};
})();
