/* Chimney Books test site: header, gift cards, product pages, sample books and the gift chooser.
   Nothing here takes orders. The first name typed is remembered on this device until the browser closes (NM below), nothing else is. */
(function(){
const A=window.HHArt, G=window.HHGifts, C=window.HHChoose;
/* Spanish (Jian, Dec 7): es.html and start.html?lang=es. Text in assets/es.js, not yet checked by a native speaker. */
const ES=!!window.HHEs&&(new URLSearchParams(location.search).get("lang")==="es"||document.documentElement.lang==="es");
const L=(en,es)=>ES?es:en;
/* The name a customer types stays for the whole visit, on every page and in new tabs (Jian, Dec 26, 2026: "can it stay persistent through the customer's session until browser is closed?").
   The name itself stays on this device, in localStorage. The cookie hh-visit says only "this visit is still on": it goes away when the browser closes, and the next visit then wipes the name. A book somebody started keeps its own names for 14 days, see assets/waiting.js.
   n = the name, from = the book whose form it was first typed in, b = names typed in one book's own form, which win for that book. */
const NM=(()=>{const KEY="hh-name",on=()=>/(?:^|; )hh-visit=1/.test(document.cookie),box=()=>on()?localStorage:sessionStorage;
  try{if(!on())localStorage.removeItem(KEY);}catch(e){}
  const clean=v=>String(v||"").replace(/[<>{}]/g,"").slice(0,40),read=()=>{try{const m=JSON.parse(box().getItem(KEY));return {n:clean(m&&m.n),from:m&&m.from||"",b:m&&m.b||{}};}catch(e){return {n:"",from:"",b:{}};}};
  const write=m=>{try{if(m.n||Object.keys(m.b).length){document.cookie="hh-visit=1; path=/; SameSite=Lax";box().setItem(KEY,JSON.stringify(m));}else box().removeItem(KEY);}catch(e){}document.dispatchEvent(new Event("hh-name"));};
  /* the one field a child's name belongs in. No field here = no name filled in: a coach, a teacher, a pet, a couple, somebody who died, a colleague */
  const star=g=>g&&!g.team&&!g.crowd?["Kid","Grandkid","Baby","Sib1","Grad","You","K2"].find(k=>g.fields.some(f=>f.k===k&&f.type!=="select"))||"":"";
  return {star,name:()=>read().n,set:v=>{const m=read();m.n=clean(v);m.from="";write(m);},clear:()=>write({n:"",from:"",b:{}}),
    of:g=>{const m=read(),k=star(g);return !k?"":clean(m.b[g.id]!==undefined?m.b[g.id]:m.n);},
    typed:(g,v)=>{const m=read();m.b[g.id]=clean(v);if(!m.n.trim()||m.from===g.id){m.n=clean(v);m.from=g.id;}if(!m.n){m.from="";if(!m.b[g.id])delete m.b[g.id];}write(m);},
    /* fills the name in on a page of one book, unless the link already brings one */
    fill:(g,given,qs)=>{const k=star(g),v=k&&NM.of(g).trim();NMK=k;if(k&&!qs.has(k)&&!qs.has("hint")&&v)given[k]=v;
      if(k)document.addEventListener("input",e=>{const t=e.target;if(!t.dataset||t.dataset.k!==k||!t.closest("#mine,#mine-book,#st-names,#qk-details"))return;NM.typed(g,t.value);const x=t.closest(".fld").querySelector(".nm-x");if(x)x.hidden=!t.value.trim();
        const u=new URL(location.href);if(u.searchParams.has(k)){u.searchParams.delete(k);history.replaceState(history.state,"",u);}});}};})();
let NMK="";
document.addEventListener("click",e=>{const x=e.target.closest(".nm-x");if(!x)return;e.preventDefault();const i=x.closest(".fld").querySelector("input");i.value="";i.dispatchEvent(new Event("input",{bubbles:true}));NM.clear();i.focus();});
if(ES)document.documentElement.lang="es";
const root=document.body.dataset.root||"";
/* with a mouse: photos can be dropped onto their spots (assets/drop.js) */
if(matchMedia("(any-pointer:fine)").matches){const me=document.currentScript,s=document.createElement("script");if(me){s.src=me.src.replace("site.js","drop.js");document.head.append(s);}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fillSvg=svg=>svg.replace("<svg ","<svg preserveAspectRatio=\"xMidYMid slice\" ");
/* Shop logo: a brick chimney, and one brick is a book. Files: assets/logo/ */
const logo=`<svg class="bm" viewBox="18 2 68 89.5" aria-hidden="true" fill="currentColor"><rect x="19" y="27" width="62" height="12.500" rx="2"/><rect x="27" y="43" width="27" height="13.500" rx="1.500"/><rect x="57.5" y="43" width="15.5" height="13.500" rx="1.500"/><rect x="27" y="60" width="15.5" height="13.500" rx="1.500"/><rect x="27" y="77" width="27" height="13.500" rx="1.500"/><rect x="57.5" y="77" width="15.5" height="13.500" rx="1.500"/><g fill="#f6c344"><g transform="translate(131 0) scale(-1 1)"><path d="M85 60H50.82142857142857a4.821428571428572 4.821428571428572 0 0 0-4.821428571428572 4.821428571428572V68.67857142857143a4.821428571428572 4.821428571428572 0 0 0 4.821428571428572 4.821428571428572H84a1 1 0 0 0 1-1V70.4H55.0a1.500 1.500 0 0 1-1.500-1.500V64.6a1.500 1.500 0 0 1 1.500-1.500H85V61a1 1 0 0 0-1-1z"/><rect x="56.5" y="65.45" width="26.5" height="2.6"/></g></g><g transform="translate(47 19) scale(1.15)" ><circle cx="0" cy="0" r="3.600"/><circle cx="7" cy="-8.500" r="5.600"/></g></svg>`,logoWord=`<svg class="bw" viewBox="104 14 486 84" role="img" aria-label="Chimney Books" fill="currentColor"><path d="M149.94 63.04Q149.47 65.89 147.91 68.52Q146.35 71.15 143.74 73.26Q141.13 75.36 137.52 76.61Q133.91 77.86 129.31 77.86Q121.55 77.86 115.88 74.25Q110.2 70.64 107.1 64.31Q104 57.97 104 49.74Q104 43.77 105.93 38.66Q107.86 33.55 111.25 29.73Q114.65 25.91 119.11 23.78Q123.58 21.66 128.69 21.66Q132.35 21.66 134.62 22.34Q136.88 23.02 138.18 23.71Q139.49 24.39 140.23 24.39Q141.01 24.39 141.34 23.71Q141.67 23.02 142.14 22.34Q142.61 21.66 143.7 21.66Q144.44 21.66 144.95 22.19Q145.46 22.71 145.93 24.43L149.67 37.3Q149.98 38.39 149.44 39.35Q148.89 40.3 147.64 40.5Q146.55 40.69 145.65 40.22Q144.75 39.76 144.21 38.43Q142.53 34.02 140.54 31.49Q138.55 28.95 136.06 27.88Q133.56 26.81 130.32 26.81Q126.89 26.81 124.14 28.39Q121.39 29.97 119.42 32.83Q117.45 35.7 116.4 39.62Q115.35 43.54 115.35 48.22Q115.35 55.2 117.59 60.17Q119.83 65.14 123.71 67.76Q127.59 70.37 132.51 70.37Q136.45 70.37 139.86 68.44Q143.27 66.51 145.85 62.41Q146.78 61.28 147.49 60.99Q148.19 60.7 148.85 60.89Q149.47 61.01 149.75 61.58Q150.02 62.14 149.94 63.04ZM164.57 53.68 162.54 51.3 164.06 49.7Q168.08 45.53 171.51 43.75Q174.94 41.98 178.1 41.98Q182.39 41.98 184.94 44.83Q187.5 47.67 187.5 52.82V69.16Q187.5 70.64 187.81 71.27Q188.12 71.89 188.82 72.16L189.88 72.52Q190.62 72.94 190.97 73.47Q191.32 74 191.32 74.82Q191.32 75.87 190.7 76.43Q190.07 77 188.94 77H176.38Q174.24 77 174.24 74.82Q174.24 73.53 175.41 72.79L176.5 72.4Q177.28 72.09 177.53 71.4Q177.79 70.72 177.79 69.16V55.32Q177.79 52.31 176.42 50.75Q175.06 49.19 172.76 49.19Q171.16 49.19 169.38 49.97Q167.61 50.75 165.78 52.51ZM165.54 21.62V69.16Q165.54 70.72 165.81 71.4Q166.09 72.09 166.83 72.4L167.96 72.79Q169.13 73.53 169.13 74.82Q169.13 77 166.95 77H154.39Q153.26 77 152.63 76.43Q152.01 75.87 152.01 74.82Q152.01 74 152.38 73.47Q152.75 72.94 153.45 72.52L154.5 72.16Q155.25 71.89 155.54 71.27Q155.83 70.64 155.83 69.16V29.46Q155.83 28.17 155.54 27.65Q155.25 27.12 154.5 26.88L152.98 26.73Q152.16 26.34 151.83 25.87Q151.5 25.4 151.5 24.7Q151.5 23.92 151.99 23.34Q152.48 22.75 153.72 22.24L159.38 20.1Q160.9 19.51 161.76 19.32Q162.62 19.12 163.32 19.12Q164.41 19.12 164.98 19.81Q165.54 20.49 165.54 21.62ZM206.26 44.71V69.16Q206.26 70.64 206.57 71.25Q206.88 71.85 207.58 72.16L208.64 72.52Q209.34 72.91 209.71 73.45Q210.08 74 210.08 74.82Q210.08 75.87 209.46 76.43Q208.83 77 207.7 77H195.1Q193.97 77 193.35 76.43Q192.73 75.87 192.73 74.82Q192.73 74 193.1 73.45Q193.47 72.91 194.17 72.52L195.22 72.16Q195.96 71.85 196.25 71.25Q196.55 70.64 196.55 69.16V52.55Q196.55 51.26 196.24 50.73Q195.92 50.21 195.22 49.97L193.66 49.82Q192.88 49.43 192.53 48.96Q192.18 48.49 192.18 47.79Q192.18 47.01 192.69 46.42Q193.19 45.84 194.44 45.33L200.1 43.19Q201.62 42.6 202.46 42.41Q203.29 42.21 204.04 42.21Q205.13 42.21 205.69 42.89Q206.26 43.58 206.26 44.71ZM200.99 37.02Q198.19 37.02 196.49 35.43Q194.79 33.83 194.79 31.17Q194.79 28.52 196.49 26.92Q198.19 25.33 200.99 25.33Q203.84 25.33 205.52 26.92Q207.19 28.52 207.19 31.17Q207.19 33.83 205.52 35.43Q203.84 37.02 200.99 37.02ZM225.13 44.71V69.16Q225.13 70.72 225.41 71.4Q225.68 72.09 226.42 72.4L227.51 72.79Q228.72 73.53 228.72 74.82Q228.72 77 226.54 77H213.98Q212.85 77 212.22 76.43Q211.6 75.87 211.6 74.82Q211.6 74 211.97 73.47Q212.34 72.94 213.04 72.52L214.1 72.16Q214.84 71.89 215.13 71.27Q215.42 70.64 215.42 69.16V52.55Q215.42 51.26 215.11 50.73Q214.8 50.21 214.1 49.97L212.54 49.82Q211.76 49.43 211.41 48.96Q211.06 48.49 211.06 47.79Q211.06 47.01 211.56 46.42Q212.07 45.84 213.32 45.33L218.97 43.19Q220.49 42.6 221.33 42.41Q222.17 42.21 222.91 42.21Q224 42.21 224.57 42.89Q225.13 43.58 225.13 44.71ZM224.12 53.68 222.13 51.3 223.65 49.7Q227.67 45.53 231.04 43.75Q234.42 41.98 237.54 41.98Q241.79 41.98 244.32 44.83Q246.86 47.67 246.86 52.82V69.16Q246.86 70.72 247.13 71.4Q247.4 72.09 248.14 72.4L249.24 72.79Q250.44 73.53 250.44 74.82Q250.44 77 248.26 77H235.74Q233.56 77 233.56 74.82Q233.56 73.53 234.77 72.79L235.86 72.4Q236.6 72.09 236.87 71.4Q237.15 70.72 237.15 69.16V55.32Q237.15 52.31 235.82 50.75Q234.49 49.19 232.23 49.19Q230.63 49.19 228.9 49.97Q227.16 50.75 225.37 52.51ZM245.84 53.68 243.81 51.3 245.38 49.7Q249.35 45.53 252.75 43.75Q256.14 41.98 259.26 41.98Q263.51 41.98 266.04 44.83Q268.58 47.67 268.58 52.82V69.16Q268.58 70.64 268.89 71.25Q269.2 71.85 269.91 72.16L270.96 72.52Q271.66 72.94 272.03 73.47Q272.4 74 272.4 74.82Q272.4 75.87 271.78 76.43Q271.15 77 270.02 77H257.47Q255.28 77 255.28 74.82Q255.28 73.53 256.49 72.79L257.58 72.4Q258.32 72.09 258.6 71.4Q258.87 70.72 258.87 69.16V55.32Q258.87 52.31 257.54 50.75Q256.22 49.19 253.96 49.19Q252.36 49.19 250.62 49.97Q248.88 50.75 247.09 52.51ZM287.3 44.71V69.16Q287.3 70.72 287.55 71.4Q287.81 72.09 288.55 72.4L289.68 72.79Q290.85 73.53 290.85 74.82Q290.85 77 288.7 77H276.11Q275.01 77 274.37 76.43Q273.73 75.87 273.73 74.82Q273.73 74 274.1 73.47Q274.47 72.94 275.17 72.52L276.26 72.16Q276.96 71.89 277.28 71.27Q277.59 70.64 277.59 69.16V52.55Q277.59 51.26 277.28 50.73Q276.96 50.21 276.22 49.97L274.7 49.82Q273.88 49.43 273.55 48.96Q273.22 48.49 273.22 47.79Q273.22 47.01 273.71 46.42Q274.2 45.84 275.44 45.33L281.14 43.19Q282.66 42.6 283.5 42.41Q284.34 42.21 285.04 42.21Q286.13 42.21 286.72 42.89Q287.3 43.58 287.3 44.71ZM286.29 53.6 284.26 51.22 285.78 49.62Q289.68 45.57 293.11 43.77Q296.54 41.98 299.82 41.98Q304.23 41.98 306.72 44.79Q309.22 47.59 309.22 52.55V69.16Q309.22 70.64 309.53 71.27Q309.84 71.89 310.54 72.16L311.64 72.52Q312.34 72.94 312.71 73.47Q313.08 74 313.08 74.82Q313.08 75.87 312.44 76.43Q311.79 77 310.7 77H298.1Q295.96 77 295.96 74.82Q295.96 73.53 297.13 72.79L298.26 72.4Q299 72.09 299.25 71.4Q299.51 70.72 299.51 69.16V55Q299.51 52.2 298.18 50.69Q296.86 49.19 294.48 49.19Q292.72 49.19 290.95 49.95Q289.17 50.71 287.46 52.43ZM346.11 55.04Q346.11 57.62 344.77 58.96Q343.42 60.31 340.93 60.31H320.76V56.52H333.94Q336.13 56.52 336.13 54.34Q336.13 50.91 334.51 48.98Q332.89 47.05 330.36 47.05Q328.25 47.05 326.63 48.26Q325.01 49.47 324.08 51.73Q323.14 53.99 323.14 57.27Q323.14 63.82 326.12 67.21Q329.11 70.6 333.94 70.6Q336.99 70.6 339.29 69.22Q341.59 67.84 342.88 65.85Q343.5 65.18 343.97 64.93Q344.44 64.68 344.86 64.68Q345.45 64.68 345.8 65.12Q346.15 65.57 346.15 66.51Q345.96 69.43 344.1 72.01Q342.25 74.58 338.99 76.18Q335.74 77.78 331.29 77.78Q326.11 77.78 322.26 75.58Q318.42 73.37 316.34 69.4Q314.25 65.42 314.25 60.19Q314.25 54.97 316.28 50.85Q318.31 46.74 322.22 44.36Q326.14 41.98 331.68 41.98Q336.05 41.98 339.29 43.69Q342.52 45.41 344.32 48.37Q346.11 51.34 346.11 55.04ZM369.86 71.97 363.86 81.48 350.75 50.44Q350.17 49.04 349.7 48.47Q349.23 47.91 347.98 47.4Q347.2 46.85 346.91 46.39Q346.62 45.92 346.62 45.22Q346.62 44.05 347.26 43.4Q347.91 42.76 349 42.76H363.43Q364.48 42.76 365.07 43.34Q365.65 43.93 365.65 44.98Q365.65 45.76 365.22 46.23Q364.79 46.7 363.94 47.16L362.88 47.55Q361.79 48.02 361.5 48.96Q361.2 49.89 361.83 51.42ZM361.59 85.78 364.6 78.21 366.86 73.45 375.17 51.34Q375.67 49.93 375.46 49.02Q375.25 48.1 374.04 47.55L372.87 47.16Q372.01 46.74 371.66 46.27Q371.31 45.8 371.31 44.98Q371.31 43.93 371.95 43.34Q372.59 42.76 373.72 42.76H382.62Q383.75 42.76 384.39 43.34Q385.03 43.93 385.03 44.98Q385.03 45.68 384.7 46.17Q384.37 46.66 383.55 47.2Q382.26 47.79 381.66 48.59Q381.06 49.39 380.16 51.53L366.59 85.39Q364.99 89.4 363.35 91.76Q361.71 94.12 359.74 95.15Q357.77 96.19 355.12 96.19Q350.91 96.19 348.53 93.75Q346.15 91.31 346.15 87.65Q346.15 85.35 347.22 84.04Q348.3 82.73 350.21 82.73Q351.57 82.73 352.49 83.47Q353.4 84.22 354.22 86.4L354.81 88.04Q355.2 89.48 355.82 90.03Q356.45 90.57 357.38 90.57Q358.16 90.57 358.87 90.12Q359.57 89.67 360.23 88.6Q360.89 87.53 361.59 85.78ZM444.08 63.86Q444.08 69.63 439.54 73.31Q434.99 77 425.71 77H400.95Q399.54 77 398.78 76.32Q398.02 75.64 398.02 74.39Q398.02 72.4 399.97 71.54L401.76 70.99Q402.86 70.56 403.32 69.9Q403.79 69.24 403.79 68.07V31.33Q403.79 30.16 403.36 29.5Q402.93 28.84 401.92 28.41L399.97 27.86Q398.02 27.04 398.02 25.01Q398.02 23.77 398.78 23.08Q399.54 22.4 400.95 22.4H420.17Q426.8 22.4 431.5 24.41Q436.2 26.42 438.72 30.01Q441.23 33.59 441.23 38.35Q441.23 42.21 439.22 45.25Q437.22 48.3 433.2 50.05Q429.18 51.81 423.14 51.81L425.24 50.32Q431.33 50.32 435.52 52.04Q439.71 53.76 441.9 56.8Q444.08 59.84 444.08 63.86ZM421.58 53.95H410.85V48.73H420.21Q423.57 48.73 425.94 47.56Q428.32 46.39 429.57 44.08Q430.82 41.78 430.82 38.47Q430.82 35.19 429.44 32.77Q428.05 30.36 425.28 29.01Q422.51 27.66 418.3 27.66H414.83V67.29Q414.83 69.47 416.02 70.58Q417.21 71.7 419.55 71.7H423.37Q426.65 71.7 428.83 70.66Q431.01 69.63 432.11 67.76Q433.2 65.89 433.2 63.31Q433.2 59.06 430.29 56.51Q427.39 53.95 421.58 53.95ZM464.55 42.02Q469.82 42.02 473.78 44.3Q477.74 46.58 479.96 50.62Q482.18 54.65 482.18 59.96Q482.18 64.95 479.9 68.99Q477.62 73.02 473.58 75.36Q469.55 77.7 464.2 77.7Q458.94 77.7 454.98 75.42Q451.02 73.14 448.8 69.08Q446.58 65.03 446.58 59.76Q446.58 54.73 448.86 50.71Q451.14 46.7 455.18 44.36Q459.21 42.02 464.55 42.02ZM467.21 72.52Q469.31 72.09 470.64 70.21Q471.96 68.34 472.3 65.32Q472.63 62.3 471.77 58.36Q470.91 54.11 469.35 51.49Q467.79 48.88 465.78 47.81Q463.77 46.74 461.51 47.2Q459.41 47.63 458.1 49.5Q456.79 51.38 456.48 54.4Q456.17 57.42 456.99 61.36Q457.85 65.57 459.41 68.21Q460.97 70.84 463 71.89Q465.02 72.94 467.21 72.52ZM502.38 42.02Q507.65 42.02 511.61 44.3Q515.57 46.58 517.79 50.62Q520.01 54.65 520.01 59.96Q520.01 64.95 517.73 68.99Q515.45 73.02 511.41 75.36Q507.38 77.7 502.03 77.7Q496.77 77.7 492.81 75.42Q488.85 73.14 486.63 69.08Q484.41 65.03 484.41 59.76Q484.41 54.73 486.69 50.71Q488.97 46.7 493.01 44.36Q497.04 42.02 502.38 42.02ZM505.04 72.52Q507.14 72.09 508.47 70.21Q509.79 68.34 510.13 65.32Q510.46 62.3 509.6 58.36Q508.74 54.11 507.18 51.49Q505.62 48.88 503.61 47.81Q501.6 46.74 499.34 47.2Q497.24 47.63 495.93 49.5Q494.62 51.38 494.31 54.4Q494 57.42 494.82 61.36Q495.68 65.57 497.24 68.21Q498.8 70.84 500.82 71.89Q502.85 72.94 505.04 72.52ZM524.65 77Q523.52 77 522.9 76.43Q522.27 75.87 522.27 74.82Q522.27 74 522.65 73.47Q523.02 72.94 523.72 72.52L524.77 72.16Q525.51 71.89 525.8 71.27Q526.1 70.64 526.1 69.16V29.46Q526.1 28.17 525.8 27.65Q525.51 27.12 524.77 26.88L523.25 26.73Q522.43 26.34 522.1 25.87Q521.77 25.4 521.77 24.7Q521.77 23.92 522.26 23.34Q522.74 22.75 523.99 22.24L529.65 20.1Q531.17 19.51 532.02 19.32Q532.88 19.12 533.58 19.12Q534.68 19.12 535.24 19.81Q535.81 20.49 535.81 21.62V69.16Q535.81 70.72 536.08 71.4Q536.35 72.09 537.09 72.4L538.23 72.79Q539.4 73.53 539.4 74.82Q539.4 77 537.21 77ZM532.65 60.46 545.99 49.31Q546.69 48.73 546.65 48.24Q546.61 47.75 545.87 47.44L544.54 46.97Q543.96 46.62 543.69 46.15Q543.41 45.68 543.41 45.02Q543.41 43.97 544.08 43.36Q544.74 42.76 545.99 42.76H557.45Q558.54 42.76 559.19 43.34Q559.83 43.93 559.83 44.94Q559.83 45.92 559.15 46.74Q558.47 47.55 556.36 47.83Q555.07 48.02 554.08 48.51Q553.08 49 551.37 50.4L533.97 64.79ZM545.05 52.51 556.52 69.55Q557.34 70.72 557.94 71.27Q558.54 71.81 559.32 72.2Q560.53 72.98 560.94 73.57Q561.35 74.15 561.35 74.93Q561.35 75.91 560.73 76.45Q560.1 77 558.97 77H545.71Q544.74 77 544.15 76.41Q543.57 75.83 543.57 74.82Q543.57 74.19 543.82 73.74Q544.08 73.3 544.62 72.94L545.71 72.55Q546.65 72.12 546.59 71.44Q546.53 70.76 545.4 69.12L537.8 57.93ZM575.78 46.27Q573.48 46.27 572.27 47.34Q571.06 48.41 571.06 50.09Q571.06 51.14 571.53 52Q572 52.86 573.27 53.58Q574.53 54.3 576.84 54.97Q582.06 56.45 584.99 58.12Q587.91 59.8 589.1 62Q590.29 64.21 590.29 67.25Q590.29 71.89 587.03 74.91Q583.78 77.94 577.15 77.94Q574.92 77.94 573.42 77.51Q571.92 77.08 570.93 76.65Q569.93 76.22 569.23 76.22Q568.72 76.22 568.37 76.65Q568.02 77.08 567.59 77.51Q567.16 77.94 566.38 77.94Q565.6 77.94 565.02 77.41Q564.43 76.88 564 75.44L562.48 70.72Q561.98 68.89 562.23 67.64Q562.48 66.39 563.54 65.96Q564.67 65.5 565.78 65.96Q566.89 66.43 567.75 67.72Q569.07 69.9 570.44 71.21Q571.8 72.52 573.31 73.1Q574.81 73.69 576.52 73.69Q579.29 73.69 580.54 72.5Q581.79 71.31 581.79 69.63Q581.79 68.42 581.16 67.44Q580.54 66.47 579.02 65.65Q577.5 64.83 574.73 64.09Q570.67 63.08 567.96 61.56Q565.25 60.03 563.91 57.83Q562.56 55.63 562.56 52.59Q562.56 49.43 564.16 47.05Q565.76 44.67 568.63 43.32Q571.49 41.98 575.35 41.98Q577.89 41.98 579.35 42.47Q580.81 42.95 581.55 43.46Q582.3 43.97 582.76 43.97Q583.35 43.97 583.66 43.46Q583.97 42.95 584.36 42.47Q584.75 41.98 585.49 41.98Q586.23 41.98 586.74 42.48Q587.25 42.99 587.44 44.2L588.65 49.5Q589.04 51.57 588.87 52.64Q588.69 53.72 587.64 53.99Q586.74 54.22 585.75 53.7Q584.75 53.17 583.89 51.84Q582.18 48.8 580.25 47.54Q578.32 46.27 575.78 46.27Z"/></svg>`;
if(!document.querySelector("link[rel=icon]")){const l=document.createElement("link");l.rel="icon";l.type="image/svg+xml";l.href=root+"assets/logo/favicon.svg";document.head.append(l);}
/* set only in the build that takes orders (shop/build.mjs). Without it this is the test site and nothing below changes. */
/* Paid extras we don't offer for now (Jian, Dec 27: "I don't think we should do all this extra stuff right now"; the voice stays). Take one out of this list to bring it back everywhere. */
const NOT_NOW=["wall","puzzle"];
const SHOP=window.HHShop||null,shopHas=k=>!NOT_NOW.includes(k)&&(!SHOP||SHOP.extras.includes(k));
if(SHOP)document.documentElement.classList.add("shop-on");
const money=n=>"$"+(Math.round(n*100)%100?n.toFixed(2):String(Math.round(n)));
/* every book after the first in an order is $5 off (Jian, Jan 1, 2027; it was $10) */
const addOn=g=>g.bulk&&!C.BUNDLE.families?g.bulk[0][1]:g.price-C.EXTRA_OFF, pairTotal=g=>g.price+addOn(g);
const OFFER="$5 off every extra book",HI=window.HHSeason&&HHSeason.hi?HHSeason:null; /* HI: the words of the holiday that is on, from season.js, or nothing */
/* the sale of the day, only in the shop (shop/pages/assets/sale.js). g.price is the sale price then, and g.was the regular one. No crossed-out prices (Jian) */
const SALE=SHOP&&SHOP.sale||null,was=g=>g.was?` <small>${L("regular","normal")} ${money(g.was)}</small>`:"";
const label=(list,k)=>(list.find(x=>x[0]===k)||[,""])[1];

/* ---------- names in samples ---------- */
/* I'm Older Now: [picture, what they said, what I know now, the line under it] */
const SAYINGS={"Money doesn't grow on trees":["money","Money doesn't grow on trees.","I know what things cost now. I'd like to take back some of what I asked for in third grade.","Understood."],"Close the door":["door","Close the door. We're not heating the whole street.","I've said it now, too. It just came out. It came out in your voice.","Understood."],"I'm resting my eyes":["eyes","I'm not asleep. I'm resting my eyes.","I rest mine now, too, usually in the middle of a movie. I can always tell you how it started.","Understood."],"We'll see":["see","We'll see.","It meant no. I always knew that one.","Understood at the time."],"Because I said so":["said","Because I said so.","I thought that wasn't a reason. Now I know what time it is when people say it. It's the end of the day, and they've used up all the other reasons.","Understood. Sorry."],"Call me when you get there":["phone","Call me when you get there.","I thought it was about the car. Then I was the one at home, waiting for somebody to get there.","Understood. I'm sorry about all of those times."],"I'm not mad, I'm disappointed":["stairs","I'm not mad. I'm disappointed.","That was so much worse. You knew that.","Understood."],"If everybody jumped off a bridge":["bridge","If everybody jumped off a bridge, would you do it, too?","I said yes. I'd like to change my answer.","Understood."],"Put on a sweater":["sweater","Put on a sweater.","You could tell from across the room. I can do it now, too, and nobody likes it.","Understood."],"Did you look?":["look","Did you look? With your eyes?","It was right where you said. Every single time, it was right where you said.","Understood."],"You'll thank me one day":["thank","You'll thank me one day.","It's today.","Thank you."]};
/* what the baby gave each person in line */
const BABY_GAVE=["a hiccup","one finger, held","a frown","a yawn, all the way open","a very small sneeze","one look, with one eye","a foot in the ribs","a sound like a door","a fist on the nose","a wet sleeve","nine minutes of sleep","half a smile (or gas)","a tug on the necklace","the other eye","a sigh","both feet","a squeak","a warm shoulder","a long stare at the ear","the whole smile"];
/* what comes out of the teacher's bottom drawer, one for each name on the class list */
/* the class signs: a line for every name on the list, and three more */
const signRows=l=>{const a=[...l,"","",""],h=Math.max(2,Math.floor(a.length/4)*2),t=x=>{let r="";for(let i=0;i<x.length;i+=2)r+=`<div>${[x[i],x[i+1]].map(n=>n===undefined?"<span></span>":`<span><i></i>${esc(n)||"&nbsp;"}</span>`).join("")}</div>`;return `<div class="signs${h>14?" tight":""}">${r}</div>`;};return {SignText:t(a.slice(0,h)),Sign2Text:t(a.slice(h))};};
const DRAWER=["a whistle","two rubber lizards","half a yo-yo","a very bouncy ball","a squeaky mouse","a paper clip chain","a magnet","a plastic spider","a pen with four colors","a kazoo","a tiny flashlight","51 playing cards","a cork with a face on it","the missing card","glow-in-the-dark stars","a small wooden snake","a rubber duck","a compass that points at lunch","some string","a wind-up robot","a marble, blue","a marble, green","a very long shoelace","a spinning top","a keychain, no keys","a pair of paper glasses","a button that says PRESS","a second whistle","a harmonica","one very small car"];
const WORDS=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const ord=n=>n+(["th","st","nd","rd"][(n%100-20)%10]||["th","st","nd","rd"][n%100]||"th");
function vars(g,given){
  const o={};g.fields.forEach(f=>{const v=given&&given[f.k];o[f.k]=(v===undefined||v===null||String(v).trim()==="")?(f.may==="none"&&given&&String(given.Kid||"").trim()?"":f.def):String(v).trim().slice(0,f.max||40);});
  /* a name from the family that is also one of our example names (June, in a book about Nora, Sam and June): the example takes the free name, so nobody is in the book twice */
  {const k=NM.star(g),f=k&&g.fields.find(x=>x.k===k),n=k&&String(given&&given[k]||"").trim();if(n&&n!==f.def)g.fields.forEach(x=>{if(x!==f&&!x.type&&x.def===n&&!String(given[x.k]||"").trim())o[x.k]=f.def;});}
  const fem=/^(mom|grandma)$/i.test(o.Rel||"")||o.Role==="Grandma";
  Object.assign(o,{he:fem?"she":"he",He:fem?"She":"He",his:fem?"her":"his",His:fem?"Her":"His",rel:(o.Rel||"").toLowerCase(),spouse:o.Role==="Grandma"?"grandfather":"grandmother",Spouse:o.Role==="Grandma"?"Grandpa":"Grandma",
    Other:{Mom:"Grandma",Dad:"Grandpa",Grandma:"Mom",Grandpa:"Dad"}[o.Rel]||"Grandma",Copy:/^grand/i.test(o.Rel||"")?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^grand/i.test(o.Rel||"")?"Mom & Dad":"Grandma & Grandpa"});
  if(g.team)HHTeam.vars(o);
  if(g.id==="far-youve-come")o.stage=o.Stage.toLowerCase();
  /* Mama, Papi, Nana: the name the child uses goes in the book; RelIs keeps which grown-up it is */
  if(g.id==="in-my-words"){o.RelIs=o.Rel;if(o.Call)Object.assign(o,{Rel:o.Call,rel:o.Call.toLowerCase()});o.BookTitle=o.Ttl==="All About"?`All About ${o.Rel}`:`${o.Rel}, According to ${o.Kid}`;}
  const age=Math.max(0,Math.min(18,parseInt(o.Age,10)||0));
  if(o.Age!==undefined){o.Age=String(age);o.AgeWord=WORDS[age];o.AgeWordCap=age===0?"Born":cap(WORDS[age]);
    o.Candles=age===0?"No candles yet. One very small hat":(age===1?"One candle":cap(WORDS[age])+" candles")+", a few loose teeth, one new bike";
    o.Grade=age<5?"Pre-K":age===5?"Kindergarten":ord(Math.min(12,age-5))+" grade";}
  /* The Year You Were: this age writes notes to the next one */
  if(o.AgeWord)Object.assign(o,{Me:cap(o.AgeWord),AgeWordLow:o.AgeWord,Next:cap(WORDS[age+1]),NextN:String(g.id==="same-age"?Math.min(10,Math.max(5,age+1)):age+1),
    PrevNote:age===0?"Nobody left me any notes. I had to find out about everything by myself.":`${cap(WORDS[age-1])} left me one note. It said HAND DRYER. I didn’t know what that meant. Then we went to the store.`,
    MissLine:age===0?"You’re right that we’ll miss you. Hurry up and tell us who’s next.":`You’re right that we’ll miss you. We missed ${cap(WORDS[age-1])}, too. And then there you were.`});
  if(o.Years!==undefined)o.Years=String(Math.max(1,parseInt(o.Years,10)||1));
  if(o.Sib!==undefined){o.sib=o.Sib.toLowerCase();o.Initial=(o.Kid||"M").charAt(0).toUpperCase();
    Object.assign(o,{AgeYrs:age===1?"one whole year":`${WORDS[Math.max(1,age)]} whole years`,door:String(o.Door).toLowerCase(),DoorKey:String(o.Door).toLowerCase()});
    if(g.id==="big-sibling"){const f=o.Sib!=="Brother";Object.assign(o,{he:f?"she":"he",He:f?"She":"He",his:f?"her":"his",His:f?"Her":"His",him:f?"her":"him",belly:/^Mom( and Dad)?$/.test(o.Folks)?"Mom’s belly":"the belly",Stage:age<3?"1 to 2":age<5?"3 to 4":age<8?"5 to 7":"8 to 10",SexPic:f?"girl":"boy",KidPic:`${age<3?1:age<5?3:age<8?5:8}-${f?"girl":"boy"}`,SkinKey:{Light:"light",Tan:"tan","Deep brown":"deep"}[o.Skin]||"brown"});}}
  if(o.Pet!==undefined){const f=o.Sex==="Girl",dog=o.Kind!=="Cat",mem=/^Forever/.test(o.Ed||""),kind=dog?"dog":"cat",yt=o.Years==="1"?"1 year":o.Years+" years",P=o.Pet,crew=String(o.Crew||"").split(/\s*(?:,|&|\band\b|\by\b)\s*/i).filter(Boolean).slice(0,9),num=Math.max(2,Math.min(9,parseInt(o.Count,10)||4)),he=f?"she":"he";
    Object.assign(o,{he:f?"she":"he",He:f?"She":"He",his:f?"her":"his",His:f?"Her":"His",kind,YearsTxt:yt,him:f?"her":"him",Kept:mem?"kept it for "+yt:"has kept it ever since",Hello:dog?"The back half wags first. Then the front half falls over.":"One slow blink from the top of the fridge, then a thump, then a lot of talking.",Copy:"another family member",CopyShort:"another family member",
      Title:mem?`Forever Our Good ${f?"Girl":"Boy"}`:`All About ${P}`,
      Sub:mem?`${P}, our ${kind}. ${+o.Years<=18?cap(WORDS[+o.Years]):o.Years} good year${o.Years==="1"?"":"s"}.`:`Our ${kind}, ${yt} and counting`,
      Has:mem?"had":"has",know:mem?"knew":"know",likes:mem?"liked":"likes",crime:String(o.Crime).charAt(0).toLowerCase()+String(o.Crime).slice(1),
      CountLine:crew.length>1?crew.map(n=>n.replace(/\.$/,"")+".").join(" "):WORDS.slice(1,num+1).map(w=>cap(w)+".").join(" "),
      Now1:mem?`${cap(he)} did it every night for ${yt}. ${cap(he)} never lost one of us.`:"Now that we know, we help.",
      Now2:mem?"We do the counting now. Last thing at night, somebody stops at every door.":`Last thing at night, somebody goes down the hall and stops at every door, and ${P} comes along to check our work.`,
      EndLine:mem?`And ${P}. Always ${P}.`:`And ${P}. That’s everybody.`,
      Intro:`${P} ${mem?"had":"has"} a job. Nobody gave it to ${f?"her":"him"}. It took us a long time to find out what it was.`,
      LastNote:mem?`Goodnight, ${P}. All here.`:`Counted by ${P}, every night.`});}
  if(o.Due!==undefined){const soon=o.Due!=="Already here",B=o.Baby;
    Object.assign(o,{Sub:soon?`A book for ${B}, before the very first hello`:`A book for ${B}, about the very first days`,
      Letter:soon?`We don't know yet what you'll look like, what will make you laugh or what your first word will be. We already know we love you. Welcome, ${B}.`:`You're here. Smaller than we thought, louder than we thought, and we love you more than we thought we could. Welcome, ${B}.`});}
  if(o.Loved!==undefined){const f=o.Role==="Grandma"||o.Role==="Mom";
    Object.assign(o,{he:f?"she":"he",He:f?"She":"He",his:f?"her":"his",His:f?"Her":"His",Copy:"another family",CopyShort:"other families",
      Saying:{Grandma:"Eat first. Then tell me everything.",Grandpa:"Measure twice, and call your mother.",Mom:"You can do hard things. Put a sweater on first.",Dad:"Did you check the oil?"}[o.Role]||"Eat first. Then tell me everything."});}
  if(o.Stage!==undefined){const K=o.Kid,st=o.Stage,little=st==="Preschool"||st==="Kindergarten";
    const S={"Preschool":["Five","Kindergarten"],"Kindergarten":["Six","First grade"],"8th grade":["Nine","High school"],"High school":["Thirteen","Wherever you go next"]}[st]||["Thirteen","Wherever you go next"];
    Object.assign(o,{N:S[0],Next:S[1],Years:little?`${S[0]} years`:`${S[0]} first days`,
      FirstLabel:little?"Your first birthday":"First day of kindergarten",
      FirstLine:little?`One candle, two teeth and cake in both ears. ${K} couldn't walk yet but clapped for everything.`:`A backpack bigger than ${K}, and a lunch that came home uneaten because there was too much to talk about.`,
      MidLabel:little?"Age three":st==="8th grade"?"Fourth grade":"Seventh grade",
      MidLine:little?`The year of rain boots, every day, even in the sun. ${K}'s first word at preschool was a very loud no.`:st==="8th grade"?"The science fair volcano that worked a little too well, and the first chapter book read under the covers.":"The braces year, the band year, the year of very strong opinions. We kept every one of those opinions, and most of them were right.",
      Letter:little?`You walked in on the first day holding the door frame. You walk out holding hands with your best friends. ${S[1]} is lucky to get you.`:st==="8th grade"?"You were the smallest one in that first photo. Look at you now. High school is lucky to get you.":"Thirteen first days. We'd do every one of them again, the blurry ones too. Wherever you go next is lucky to get you."});}
  if(o.Stall!==undefined&&o.Buddy!==undefined){const low=x=>x.charAt(0).toLowerCase()+x.slice(1);
    /* StallSay is the same excuse in front of "said Bedtime": a full stop turns into a comma */
    Object.assign(o,{BuddyImg:String(o.Buddy).toLowerCase(),SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",HairKey:{Black:"black",Blond:"blond",Red:"red"}[o.Hair]||"brown",StallSay:o.Stall.replace(/\.$/,","),loves:low(o.Loves),last:low(o.Last),Copy:"Grandma and Grandpa",CopyShort:"Grandma & Grandpa"});}
  if(o.Word!==undefined){const w=o.Word.replace(/["\u201c\u201d]/g,"").trim()||"Ba!";
    /* it is always spoken in front of "said": give it an end mark if they left it out */
    Object.assign(o,{Word:/[!?,\u2026]$/.test(w)?w:w.replace(/\.$/,"")+"!",WORD:(/[!?]$/.test(w)?w:w.replace(/[.,\u2026]$/,"")+"!").toUpperCase(),SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",PetImg:{"A cat":"cat","A teddy bear":"teddy"}[o.Fourth]||"dog",Copy:"Grandma and Grandpa",CopyShort:"Grandma & Grandpa"});}
  if(o.Thing!==undefined){const t=o.Thing.replace(/[.\s]+$/,"")||"a banana in the mailbox",w=o.Night.replace(/["\u201c\u201d]/g,"").replace(/[.,!\s]+$/,"")||"Night-night";
    Object.assign(o,{thing:/^(A|An|The|My|Our|Two|Three|Un|Una|El|La|Los|Las|Mi|Dos|Tres)\s/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t,Night:w.charAt(0).toUpperCase()+w.slice(1),SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",Copy:o.A,CopyShort:o.A});}
  if(o.Ask!==undefined){const a=o.Ask.replace(/["\u201c\u201d]/g,"").trim()||"How does the moon know where we live?";
    /* it is always asked out loud: make sure it ends in a question mark */
    Object.assign(o,{Ask:/[?!]$/.test(a)?a:a.replace(/[.,\s]+$/,"")+"?",SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",Copy:o.C,CopyShort:o.C});}
  if(o.Animal!==undefined)Object.assign(o,{SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",Copy:o.C,CopyShort:o.C});
  if(o.Extra!==undefined)Object.assign(o,{extra:o.Extra.charAt(0).toLowerCase()+o.Extra.slice(1),Copy:o.Far,CopyShort:o.Far});
  if(g.id==="goat-reason"||g.id==="goat-reason-drawn")Object.assign(o,{Say:String(o.Say||"").replace(/["\u201c\u201d]/g,"").replace(/[.\s]+$/,"")||"Sleep tight, bug",fav:String(o.Fav).toLowerCase(),Cat:String(o.Cat||"").trim()||"Pickle",Copy:"Grandma and Grandpa",CopyShort:"Grandma & Grandpa"});
  if(o.Street!==undefined&&o.Light!==undefined)Object.assign(o,{LightKey:o.Light.toLowerCase(),light:o.Light.toLowerCase(),buddy:o.Buddy.toLowerCase(),BuddyImg:o.Buddy.toLowerCase(),SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"light",
    CutKey:{Long:"long",Curly:"curly","Two puffs":"puffs"}[o.HairCut]||"short",HairKey:{Black:"black",Blond:"blond",Red:"red"}[o.Hair]||"brown",Copy:/^grand/i.test(o.Far)?o.Far:"Grandma and Grandpa",CopyShort:/^grand/i.test(o.Far)?o.Far:"Grandma & Grandpa"});
  /* Books that help with one hard thing: ready-made lines for each tap, so the plot never changes. SparkText, HumText, CreakText, PaneText and LookText hold markup (names already escaped); storyPage puts them in as they are. */
  if(o.Work!==undefined&&o.Bye!==undefined){const W={Emails:["emails","I'll answer nineteen emails. Eighteen of them are about the same thing.","answered an email.","answered another email. It was about the first email.","the emails","Answering emails"],
      "A meeting":["meeting","I'll sit in a meeting. It's a meeting about another meeting.","sat in a meeting.","was still in the meeting. Somebody drew a circle.","the meeting","Sitting in a meeting"],
      Laundry:["socks","I'll match nineteen socks. None of them will match.","picked up a sock and looked for the other one.","found the other sock. It was a different sock.","the socks","Matching socks"],
      "Waiting on the phone":["phone","I'll wait on the phone. A voice will say my call is very important, and then nobody will come.","listened to a song on the phone.","listened to the same song again.","the phone","Waiting on the phone"]}[o.Work]||[],keys=/keys/.test(o.First);
    const L1={"A sandwich":["a sandwich","sandwich"],Soup:["some soup","soup"],"A salad":["a salad","salad"]}[o.Lunch]||["a sandwich","sandwich"];
    Object.assign(o,{WorkImg:W[0],plan:W[1],mean1:W[2],mean2:W[3],workThe:W[4],WorkCap:W[5],FirstImg:keys?"keys":"parking",firstThing:keys?"my keys":"a parking spot",firstTheir:keys?"the keys":"a parking spot",firstMy:keys?"my keys":"a parking spot",
      lunch:L1[0],lunchThe:L1[1],LunchImg:L1[1],after:o.After.toLowerCase(),pal:o.Pal==="Teddy"?"teddy bear":o.Pal.toLowerCase(),PalImg:o.Pal.toLowerCase(),Copy:/^Grand/.test(o.Grown)?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^Grand/.test(o.Grown)?"Mom & Dad":"Grandma & Grandpa"});}
  if(o.Spark!==undefined){const K=esc(o.Kid),G=esc(o.Grown),S={"Toast cut the wrong way":["toast","the toast",`<p>${K} wanted the toast whole.</p><p>The toast was in two triangles.</p><p>You can't put toast back.</p>`],
      "A sock that feels wrong":["sock","the sock",`<p>The sock had a line in it. The line went right across ${K}'s toes.</p><p>"I don't see a line," said ${G}.</p><p>There was a line.</p>`],
      "Screen time is over":["tablet","the show",`<p>${K} was watching a show. It was just getting to the good part.</p><p>"Time's up," said ${G}.</p><p>The screen went dark.</p>`],
      "The tower fell down":["tower","the tower",`<p>${K} had built the best tower ever. It only needed one more block.</p><p>It got one more block.</p>`]}[o.Spark]||["toast","the toast",""];
    Object.assign(o,{SparkImg:S[0],spark:S[1],SparkText:S[2],FurImg:o.Fur.toLowerCase(),Copy:/^Grand/.test(o.Grown)?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^Grand/.test(o.Grown)?"Mom & Dad":"Grandma & Grandpa"});}
  if(g.id==="nervous-food")Object.assign(o,{SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",Copy:/^Grand/.test(o.Grown)?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^Grand/.test(o.Grown)?"Mom & Dad":"Grandma & Grandpa"});
  if(o.Look!==undefined){const K=esc(o.Kid),G=esc(o.Grown);if(o.Tell===o.Grown)o.Tell="the neighbor";
    const L={"At the shot":["arm","s",`<p>"I want to see it," said ${K}.</p><p>It was a lot smaller than the one ${K} had been thinking about all day.</p>`],"At my grown-up":["coat","s",`<p>${K} picked ${G}.</p><p>${G} had toast crumbs on one sleeve. They'd been there since breakfast.</p>`]}[o.Look]||["ceiling","",`<p>${K} picked the ceiling.</p><p>"There's a duck on your ceiling," said ${K}.</p><p>"That's where we keep it," said ${esc(o.Nurse)}.</p>`];
    Object.assign(o,{LookKey:L[0],LookLay:L[1],LookText:L[2],PetKey:o.SneezeKind==="Cat"?"cat":"dog",SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",
      Copy:/^Grand/.test(o.Grown)?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^Grand/.test(o.Grown)?"Mom & Dad":"Grandma & Grandpa"});}
  if(o.Sore!==undefined){const g=/^(Mom|Mama)/.test(o.Grown)?"mom":/^(Dad|Papa)/.test(o.Grown)?"dad":o.Grown.toLowerCase();
    Object.assign(o,{game:{Checkers:"checkers","A matching game":"the matching game","A board game":"a board game"}[o.Game]||"cards",GameKey:{Checkers:"checkers","A matching game":"matching","A board game":"board"}[o.Game]||"cards",SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",CutKey:{Long:"long",Curly:"curly","Two puffs":"puffs"}[o.HairCut]||"short",HairKey:{Black:"black",Blond:"blond",Red:"red"}[o.Hair]||"brown",
      Copy:/^Grand/.test(o.Grown)?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^Grand/.test(o.Grown)?"Mom & Dad":"Grandma & Grandpa"});
    o.GrKey=/^grand/.test(g)?g+"-gray":g+"-"+o.HairKey;}
  /* The fairy tales: one old story per family size (red-knew 1, crumbs-home 2, three-houses 3, never-bremen 4) */
  if(g.id==="red-knew"){const P={Peppermints:["peppermints","a peppermint"],"Butterscotch candies":["butterscotch candies","a butterscotch candy"],Tissues:["tissues","a tissue"],"Chewing gum":["chewing gum","a stick of gum"]}[o.Purse]||["peppermints","a peppermint"];
    Object.assign(o,{purse:P[0],purseOne:P[1],CallsYou:o.CallsYou.replace(/["\u201c\u201d]/g,"").replace(/[.,!\s]+$/,"")||"Peanut",Copy:o.Gran,CopyShort:o.Gran});}
  /* two voices: v-a is Sib1 (green), v-b is Sib2 (gold), v-ab is both */
  if(g.id==="crumbs-home"){const a=t=>`<p class="v-a">${t}</p>`,b=t=>`<p class="v-b">${t}</p>`,F={
      "Whose turn it is":[a("Then there was the crooked tree, where it was my turn.")+b("It was <i>my</i> turn, {Sib1}.")+a("{Sib2} had a turn. {Sib2} dropped it."),"Where it was my turn."],
      "Who started it":[a("Then there was the crooked tree, where {Sib2} started it.")+b("<i>{Sib1}</i> started it.")+a("Well, I finished it."),"Where {Sib1} started it."],
      "Breathing too loudly":[a("Then there was the crooked tree, where {Sib2} was breathing at me.")+b("I was just breathing, {Sib1}.")+a("<i>At</i> me."),"Where I was just breathing."]}[o.Fight]||[a("Then there was the crooked tree, where I went first.")+b("<i>I</i> went first, {Sib1}.")+a("We can't both go first, {Sib2}.")+b("We did, though."),"Where I went first."];
    Object.assign(o,{sweet:o.Sweet.charAt(0).toLowerCase()+o.Sweet.slice(1),FightText:F[0],BackText:a("And then I saw the crooked tree.")+b(F[1])+a("{Sib2}! We'd <i>been</i> there!")+b("Birds can't eat that.")});}
  if(g.id==="red-knew"||g.id==="crumbs-home"||g.id==="old-house-drawn"||g.id==="night-shift"||g.id==="boring-day"||g.id==="goat-reason-drawn")o.SkinKey={Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"";
  /* one-child tales told by a bystander (tale:true in gifts.js) */
  if(g.set==="jobs"){o.KID=o.Kid.toUpperCase();if(o.Band)o.Bands=String(o.Band).toLowerCase();}
  if(g.tale)Object.assign(o,{KID:o.Kid.toUpperCase(),pie:(o.Pie||"").toLowerCase(),apie:(/^[aeiou]/i.test(o.Pie||"")?"an ":"a ")+(o.Pie||"").toLowerCase(),breakfast:(o.Breakfast||"").toLowerCase(),where:(o.Where||"").toLowerCase(),cold:(o.Cold||"").toLowerCase(),bother:(o.Bother||"").toLowerCase(),SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",Copy:/^Grand/.test(o.Grown)?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^Grand/.test(o.Grown)?"Mom & Dad":"Grandma & Grandpa"});
  if(g.id==="three-houses")o.soup=o.Soup.toLowerCase();
  if(g.id==="never-bremen")o.shush=o.Shush.toLowerCase();
  if(g.id==="crumbs-home")Object.assign(o,{Copy:/^Grand/.test(o.Grown)?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^Grand/.test(o.Grown)?"Mom & Dad":"Grandma & Grandpa"});
  if(g.id==="not-a-hat")Object.assign(o,{PotKey:o.Pot&&o.Pot!=="Blue"?"-"+o.Pot.toLowerCase():"",SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",Copy:/^Grand/.test(o.Grown)?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^Grand/.test(o.Grown)?"Mom & Dad":"Grandma & Grandpa"});
  if(o.Creak!==undefined){const K=esc(o.Kid),G=esc(o.Grown),fr=o.Hum!=="The dishwasher",st=o.Creak!=="The radiator",tr=o.Pane!=="Cars going by";
    const D={Pancakes:["pancakes",0],"My bike":["a bike",1],"My kite":["a kite",2],"A beetle I know":["a beetle who lived under a log",3]},b=D[o.Best]||D.Pancakes,rest=Object.values(D).filter(x=>x!==b).map(x=>x[0]);
    Object.assign(o,{HumImg:fr?"fridge":"dishwasher",CreakImg:st?"stairs":"radiator",PaneImg:tr?"tree":"car",best:b[0],dayList:`a hill, ${rest[0]}, ${rest[1]} and ${rest[2]}`,
      humJob:fr?"Keeping the milk cold":"Washing the cups",creakJob:st?"Stretching":"Keeping toes warm",paneCap:tr?"The tree":"The cars",paneJob:tr?"Holding up the birds":"Driving the bakers to work",
      HumText:fr?`<p><i>Hummmm</i>, went the kitchen.</p><p>${K} pointed the flashlight.</p><p>"That's the fridge," said ${G}. "It keeps the milk cold all night. It hums so it won't get lonely."</p>`:`<p><i>Swish, swish</i>, went the kitchen.</p><p>${K} pointed the flashlight.</p><p>"That's the dishwasher," said ${G}. "It only works nights. It's doing your cup right now."</p>`,
      CreakText:st?`<p><i>Crick</i>, went the stairs.</p><p>"People walk on them all day," said ${G}. "At night they finally get to stretch."</p><p>${K} stretched, too, to see. Something went <i>crick</i>.</p>`:`<p><i>Tick, tick, clank</i>, went the radiator.</p><p>"It's keeping your toes warm," said ${G}.</p><p>"It isn't very quiet about it," said ${K}.</p><p>"No," said ${G}. "It's proud."</p>`,
      PaneText:tr?`<p><i>Tap, tap</i>, went the window.</p><p>"That's the tree," said ${G}. "It has nine birds asleep in it, and it's trying not to drop one."</p><p>${K} watched it for a whole minute. It didn't drop one.</p>`:`<p>A light slid all the way across the wall.</p><p>"That's a car," said ${G}. "Somebody's going to work at the bakery, so there's bread in the morning."</p><p>"At <i>night</i>?" said ${K}.</p><p>"That's when the bread is made."</p>`,
      Copy:/^Grand/.test(o.Grown)?"Mom and Dad":"Grandma and Grandpa",CopyShort:/^Grand/.test(o.Grown)?"Mom & Dad":"Grandma & Grandpa"});}
  /* the gift books of December 2026: one idea each, see /mnt/project-files/gifts */
  const yrs=n=>`${WORDS[+n]||n} year${+n===1?"":"s"}`,gp=()=>({Copy:"Grandma and Grandpa",CopyShort:"Grandma & Grandpa"});
  if(g.id==="same-age"&&o.GrownIs==="A mom"&&o.Grown==="Dad")o.Grown="Mom";
  if(g.id==="same-age")Object.assign(o,gp(),{next:WORDS[age+1],KIDUP:o.Kid.toUpperCase(),Owner:o.Elder||o.Grown||o.Parent,StartDay:o.Met==="The day we met"?"the day we met, and so did I.":"the day I was born, the same as me."});
  if(g.id==="except"||g.id==="two-mints")Object.assign(o,gp(),{Copy:"another grandparent",CopyShort:"another grandparent"});
  if(g.id==="you-were-right")Object.assign(o,{Kid:o.B,YearsTxt:yrs(o.Years)});
  if(g.id==="found-a-hand"){const f=o.Food.replace(/[.\s]+$/,"")||"Peas",w=o.Word.replace(/["\u201c\u201d]/g,"").replace(/[.,!\s]+$/,"")||"Ba";Object.assign(o,gp(),{Kid:o.Baby,food:f.charAt(0).toLowerCase()+f.slice(1),FoodCol:foodCol(f),Word:w});}
  if(g.id==="step-over")Object.assign(o,{Kid:o.Pet,YearsTxt:cap(yrs(o.Years)),yearsTxt:yrs(o.Years),where:{"In the kitchen doorway":"right in the kitchen doorway","At the bottom of the stairs":"right at the bottom of the stairs"}[o.Floor]||"right in the middle of the hall",sideLine:o.Floor==="In the hall"?`${o.Sex==="Girl"?"She":"He"} didn't sleep off to one side. There was plenty of room off to one side.`:`There were better places. ${o.Sex==="Girl"?"She":"He"} had been shown them.`});
  if(g.id==="two-mints"){const K=esc(o.Kid),E=esc(o.Elder),c={Butterscotches:"butterscotch"}[o.Candy]||o.Candy.toLowerCase().replace(/s$/,"");Object.assign(o,{Candies:o.Candy.replace("Lemon drops","Lemon Drops"),candies:o.Candy.toLowerCase(),candy:c,
    BirdsText:o.Birds==="They were only crumbs"?`<p>In the second pocket there were crumbs, and half a cracker.</p><p>${K} put them out on the step.</p><p>The birds came right away. Nobody had told them.</p>`:`<p>In the second pocket there were crumbs. They weren't crumbs, really. They were lunch, for the birds.</p><p>${K} put them out on the step.</p><p>The birds came right away. They looked past ${K}, to see who else was coming.</p>`,
    SpecsText:o.Specs==="They were just their glasses"?`<p>In the third pocket were the glasses.</p><p>${K} put them on, to see what ${E} saw.</p><p>Everything was very big, and a little blurry. Some of the blurry was ${K}'s.</p>`:`<p>In the third pocket were the glasses.</p><p>${E} had looked for those glasses all over the house. ${K} had helped.</p><p>"Found them," said ${K}, to the coat.</p>`});}
  if(g.id==="your-room"){const one=o.How==="One of us",N=esc(o.Pet);Object.assign(o,{Kid:given&&given.Kid||g.fields[0].def,We:one?"I":"We",we:one?"I":"we",Were:one?"I'm":"We're",PetImg:{"A cat":"-cat","No pet":"-none"}[o.PetKind]||"",Goes:one?"I go":"One of us goes",Uke:one?"Somebody here is learning the ukulele. It needed a room with a door.":"Somebody here is learning the ukulele, and somebody else said that it needed a room with a door.",
    PetText:o.PetKind==="No pet"?`<p>${one?"I":"We"} lay down on your bed for a minute, to see if it was still comfortable.</p><p>That was Monday.</p>`:`<p>${N} went in to look for you. ${N} looked under the bed, and then on the bed.</p><p>That was Monday. ${N} is still looking.</p>`});}
  if(g.id==="your-room")o.home={"The holidays":"the holidays","Spring break":"spring break","A long weekend":"a long weekend"}[o.Home]||o.Home;
  if(["some-left","spell-it","stay-there","we-forgot"].includes(g.id))Object.assign(o,gp());
  if(g.id==="some-left"){const n=Math.min(9,Math.max(4,+o.Next||6));Object.assign(o,{next:WORDS[n],now:WORDS[n-1],Now:cap(WORDS[n-1])});}
  if(g.id==="not-that-much"){const d=o.Dish.trim().replace(/[.!\s]+$/,"")||"Apple cake";Object.assign(o,{dish:d.charAt(0).toLowerCase()+d.slice(1),Dish:cap(d),LOVED:o.Loved.toUpperCase()});}
  if(g.id==="hold-you"){const l=o.Line.split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean).slice(0,20),d=g.fields.find(f=>f.k==="Line").def.split(", ");while(l.length<4)l.push(d.find(x=>!l.includes(x)));
    const h=Math.ceil(l.length/2),t=(a,k)=>`<table class="drawer inline${l.length>16?" tight":""}">${a.map((n,i)=>`<tr><td>${esc(n)}</td><td>${BABY_GAVE[i+k]}</td></tr>`).join("")}</table>`;Object.assign(o,gp(),{Kid:o.Baby,L1:l[0],L2:l[1],L3:l[2],L4:l[3],DrawText:t(l.slice(0,h),0),Draw2Text:t(l.slice(h),h)});}
  /* You're Welcome, {Kid}: what the monsters say about each thing a family can tap. Their claim, and what they answer when the list is read. Words of a family's own get lines that fit anything. */
  if(g.id==="youre-welcome"){const did=t=>{const x=String(t||"").trim().replace(/^you\s+/i,"").replace(/[.!\s]+$/,"");return x.charAt(0).toLowerCase()+x.slice(1);},food=did(o.Food).replace(/^(tried|ate)\s+/i,""),
      N={"rode a bike":["Mo was holding on the whole time. Mo let go for one second. It was a long second.","the bike"],
        "started school":["Mo was right behind you, all the way there. Mo went to the wrong school. It was a very nice school.","the first day of school"],
        "learned to swim":["Mo was holding you up the whole time. Later we found out that Mo was holding a pool noodle.","the swimming"],
        "lost a tooth":["Mo did all the wiggling. Mo wiggled the wrong tooth. It was Mo’s.","the tooth"],
        "wrote your own name":["Mo was holding the paper still. It was a different piece of paper.","the name"],
        "tied your own shoes":["Mo was holding the loops. Mo is still in one of them.","the shoelaces"],
        "read a whole book":["Mo turned all the pages. Mo turned a lot of them at the same time.","the book"]}[did(o.New)]||["Mo was helping the whole time. You didn’t see Mo, because Mo was behind you.",""],
      Y=["“All by yourself!” everybody said.","Who do you think was holding everything up?",`Who was helping ${o.Kid} that day?`,"I was holding everything else.","I was yelling.","I was having lunch."],
      B={"jumped into the deep end":["“All by yourself!” said everybody at the edge of the pool.","Who do you think was holding up the water?",`Who was holding ${o.Kid} up at the pool?`,"I was holding the water.","I was yelling.","I can’t swim."],
        "went down the tall slide":["“All by yourself!” said everybody at the bottom.","Who do you think was holding up the slide?",`Who was holding on to ${o.Kid} on the slide?`,"I was holding the slide.","I was yelling.","I was still on the ladder."],
        "took your first steps":["“All by yourself!” everybody said.","Who do you think was holding the floor?",`Who was holding ${o.Kid} up for the first steps?`,"I was holding the floor.","I was yelling.","I was sitting down."],
        "got a shot":["“That was very brave,” said everybody in the room.","Who do you think was being brave?","Who was being brave at the doctor’s?","I was holding the chair.","I was yelling.","I was under the chair."],
        "talked in front of the class":["“All by yourself!” everybody said.","Who do you think was holding up the floor?","Who was doing the talking in front of the class?","I was holding the floor.","I was yelling, but outside.","I forgot the words."],
        "stood on a stage":["“All by yourself!” everybody said, and they clapped.","Who do you think was holding up the stage?",`Who was up there with ${o.Kid} on the stage?`,"I was holding the stage.","I was yelling.","I was in the piano."],
        "walked into a new school":["“All by yourself!” everybody said.","Who do you think was holding the door?",`Who was walking next to ${o.Kid} at the new school?`,"I was holding the door.","I was yelling.","I was in the backpack."]}[did(o.Big)]||Y;
    Object.assign(o,gp(),{NewPic:did(o.New)==="rode a bike"?"p3-bike":"p3",FoodPic:/soup/i.test(food)?"p6-soup":"p6",new:did(o.New),newLine:N[0],newCheck:N[1]?`We checked ${N[1]}.`:`We checked who ${did(o.New)}.`,big:did(o.Big),bigSaid:B[0],bigWho:B[1],bigAsk:B[2],noMo:B[3],noDot:B[4],noPip:B[5],BigKey:did(o.Big)==="jumped into the deep end"?"-pool":"",
      food,smile:o.Smile==="On picture day"?"On picture day, you smiled.":"Somebody said “cheese,” and you smiled.",danced:o.Smile==="On picture day"?"on picture day":"for the smile"});}
  /* {Kid} Is Coming This Way: the family picks what the baby did, and the mice only say what they saw. "None of these" gets lines that are true of every baby. */
  if(g.id==="coming-this-way"){const K=o.Kid,f=o.Food.trim().replace(/[.!\s]+$/,"")||"carrots",
      A={"Rolled over":[`One day, ${K} rolled over.`,`"It turns," said Pearl. "How far?"`],"Laughed":[`One day, ${K} laughed.`,`"It's laughing at us," said Pearl. "How far?"`],"Held up the head":[`One day, ${K} held up that big head.`,`"It's looking for something," said Pearl. "How far?"`],"Got a tooth":[`One day, ${K} had a tooth.`,`"Only one," said Dill.|"How far?" said Pearl.`]}[o.FirstA]||[`One day, ${K} looked this way.`,`"It saw us," said Pearl. "How far?"`],
      B={"Sat up":[`${K} sat up and had a look around.`,`"Nobody move," said Pearl.`,"Dill waved."],"Waved":[`${K} waved.`,`"Don't wave back," said Pearl.`,"Dill waved back."],"Clapped":[`${K} clapped.`,`"Is it for us?" said Pearl.`,"Dill waved to the audience."],"Found both feet":[`${K} found both feet.`,`"Now it has feet," said Pearl.`,`"Good for ${K}!" said Dill.`]}[o.FirstB]||[`${K} looked again.`,`"Nobody move," said Pearl.`,"Dill waved."];
    const ba=o.Ba.replace(/["\u201c\u201d]/g,"").replace(/[.,!\s]+$/,"")||"Ba",len=ba.length+K.length;/* long ones get smaller letters, so they stay on their line and off the mice */
    const at=(k,p)=>g.kidAt?g.kidAt[k][p]:"";/* what the drawn baby does, and where it is in the opening */
    Object.assign(o,gp(),{KA:at("a",/^(Rolled|Held)/.test(o.FirstA)?"tummy":"sit"),KB:at("b",{"Waved":"wave","Clapped":"clap"}[o.FirstB]||"sit"),KW:o.How==="Holding on to things"||o.How==="On two feet, mostly"?"win-hold":"win-move",KM:at("move",{"On the tummy":"tummy","On the bottom":"sit","Holding on to things":"stand","On two feet, mostly":"stand","In somebody's arms":"carried"}[o.How]||"crawl"),Ba:ba,CallFit:K.length>17?"lng":"",SillFit:len>19?"s2":len>12?"s1":"",FoodFit:f.length*2+K.length>30?"s1":"",food:/^[A-Z][a-z]/.test(f)?f.charAt(0).toLowerCase()+f.slice(1):f,Chair:/^carrots?$/i.test(f.trim())?"":"-"+foodCol(f,1),FoodCol:foodCol(f,1),A1:A[0],ComeText:[...A[1].split("|"),'"Less far," said Dill.'].map(l=>`<p>${esc(l)}</p>`).join(""),B1:B[0],B2:B[1],B3:B[2],
      how:{"On hands and knees":"On hands and knees. Fast.","On the tummy":"On the tummy, like a seal.","On the bottom":"On the bottom, one bump at a time.","Holding on to things":"Holding on to everything.","On two feet, mostly":"On two feet, mostly.","In somebody's arms":"In somebody's arms, waving."}[o.How]||o.How});}
  /* {Kid} Do It!: without words of their own, the child shouts their own name */
  if(g.id==="do-it"){let t=String(o.Say||"").replace(/["\u201c\u201d]/g,"").trim();if(!t||t===g.fields.find(f=>f.k==="Say").def)t=`${o.Kid} do it!`;if(!/[.!?]$/.test(t))t+="!";
    Object.assign(o,gp(),{Say:cap(t),HeyFit:o.Kid.length>17?"lng":"",SAY:t.toUpperCase(),ShoutFit:shoutFit(t,[3.35,4.55,5.95,7.7]),BdayFit:o.Kid.length>16?"s2":o.Kid.length>12?"s1":"",DidFit:o.Kid.length>20?"s2":o.Kid.length>12?"s1":"",TitleFit:o.Kid.length>9?"s1":"",SayFit:t.length>19?"s2":t.length>14?"s1":"",/* one line each, so nothing runs into Octopus or a photo */Push:{"The doorbell":"I'll ring the doorbell,","The light":"I'll get the light,"}[o.Button]||"I'll push the button,",Ding:{"The doorbell":"Ding-dong.","The light":"Click."}[o.Button]||"Ding."});}
  /* Knock Knock. It's {Kid}.: the news at the door, and the child's own joke, one line for each sentence */
  if(g.id==="knock-knock"){const K=esc(o.Kid),low=t=>{t=String(t||"").trim().replace(/[.!\s]+$/,"");return /^[A-Z][a-z]/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;},F=String(o.Friend||"").trim(),two=!F&&!!(window.HHPhotos&&HHPhotos.get("friend")),/* two children in the door, and nobody typed the other name */J=String(o.Joke||"").trim()||g.fields.find(f=>f.k==="Joke").def;
    Object.assign(o,gp(),{KidFit:o.Kid.length>11?"long":"",can:low(o.Can).replace(/^can /,""),food:low(o.Food),third:F?`${o.Kid} and ${F}`:two?`${o.Kid} and a friend`:`${o.Kid}, taller than last year`,
      FoodTalk:/^Yes/.test(o.Liked)?'<p>"Was it good?" said Rhino.</p><p>"Yes."</p><p>"Did you finish it?"</p><p>"No."</p>':'<p>"Was it good?" said Rhino.</p><p>"No."</p>',
      FrPic:two||F&&window.HHPhotos&&HHPhotos.get("friend")?"me-green":F?"kid-friend":"kid-taller",/* no photo of the two: the drawn child stands in the door and waves */
      FriendTalk:F||two?`<p class="news">"${K} who made a friend."</p><p>"Me?" said Rhino.</p><p>"${F?esc(F):"Somebody else"}," said ${K}. "But you, too."</p><p>"Are you five?"</p><p>"Almost."</p><p>"ME TOO," said Rhino.</p>`:`<p class="news">"${K} who got taller."</p><p>"Come in," said Rhino. "Oh. Wait."</p><p>"Are you five?"</p><p>"Almost."</p><p>"Me too," said Rhino.</p>`,
      JokeLines:J.split(/\n+|(?<=[.!?])\s+/).filter(Boolean).map(l=>`<p>${esc(l)}</p>`).join("")});}
  /* Who Took {Kid}'s Six?: for every clue what the detective says, what Marge says (on the first one), his note, what it's called at the end, the thing in the evidence bag, and, where his line needs the photo, what he (and Marge) says about the bag */
  if(g.id==="who-took-six"){const T={"Riding a bike":["Tracks. Two wheels, and somebody was going very fast.","Everybody's fast to you.","RIDES A BIKE","the bike","bell","A helmet. Somebody was going very fast."],
        "A lost tooth":["There's a tooth missing. First a Six, now a tooth. This is big.","It's very small.","HAS A TOOTH MISSING","the tooth","tooth","First a Six goes missing, and now somebody has lost a tooth. This is big."],
        "Reading a whole book":["That book has been read. Right to the end. Who would do that?","I know who.","READS WHOLE BOOKS","the book","book"],
        "Swimming":["Wet footprints. They go all the way to the deep end.","You can't swim, can you?","CAN SWIM","the pool","goggles","These goggles are wet. Somebody went all the way to the deep end."],
        "Tying their own shoes":["This knot was tied by hand. I couldn't do that.","You don't have hands.","TIES THEIR OWN SHOES","the knots","shoe"],
        "A sleepover":["A bed that nobody slept in. And another one that nobody slept in either.","It was a sleepover.","SLEEPS IN OTHER HOUSES","the sleepover","pillow","A pillow. It's a long way from its bed."],
        "A goal, or a big game":["Grass. Mud. More mud. There was a struggle here.","There was a game here.","PLAYS TO WIN","the game","ball","A ball. Grass. There was a struggle here."],
        "A song or a recital":["Somebody played this again and again until it was right.","I heard. I was on the ceiling.","KNOWS A WHOLE SONG","the song","stand"],
        "Being in a show":["Stand back. There was a crowd here, and they all clapped.","What for?","GETS CLAPPED FOR","the show","crown"],
        "A new friend":["Two of them. So there was a helper.","That's a friend.","HAS A GOOD FRIEND","the friend","bracelets","Two bracelets. So there was a helper."],
        "A new pet":["Hair. It isn't mine.","You don't have any.","SMELLS A LITTLE LIKE A PET","the pet","fur"],
        "A new baby":["Somebody has been up all night, and it wasn't me.","It was the baby.","HAS A BABY IN THE HOUSE","the baby","rattle"],
        "Cooking something":["Flour on the ceiling. How did it get up there?","I was there. I'd rather not say.","COOKS","the cooking","whisk","An apron. A pot. Something went on in a kitchen."],
        "A big trip":["They were seen far away from here. That's just what I'd do.","It would take you years.","HAS BEEN A LONG WAY","the trip","suitcase"],
        "A cast":["Something broke here. Then everybody signed it.","That's a cast.","IS BRAVE","the cast","plaster","Something broke here. And look at that thumb."],
        "Stitches":["Something got hurt here, and somebody was brave about it.","Very.","DOESN'T GIVE UP","the stitches","plaster"],
        "Losing a game":["They lost, and they said, \u2018Good game.\u2019 Why would anybody do that?","It's good manners.","CAN LOSE","losing nicely","pawn"],
        "Building something":["It stands up by itself. Don't lean on it.","I'm leaning on it.","BUILDS THINGS","building things","blocks"],
        "Growing out of everything":["These pants are too short. So the person we want is getting bigger.","Write that down.","KEEPS GROWING","getting taller","pants"]},
      D=manyOf(g.fields.find(f=>f.k==="Did").def),picks=manyOf(o.Did);while(picks.length<4)picks.push(D.find(x=>!picks.includes(x)));
    const own=t=>{t=t.trim().replace(/[.!\s]+$/,"");const low=/^[A-Z][a-z]/.test(t)||/^A\s/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;return [`Look at this. ${cap(t)}. Who does a thing like that?`,"I know who.",t.toUpperCase(),low,"empty"];},q=t=>`<p>"${t}" said Marge.</p>`;
    picks.slice(0,4).forEach((t,i)=>{const r=T[t]||own(t),n=i+1;o["P"+n]=cap(t);const bag=!spotFull(g,"c"+n,o);Object.assign(o,{["X"+n]:bag&&r[5]||r[0],["N"+n]:r[2],["H"+n]:r[3],["E"+n]:r[4],["F"+n]:r[4]!=="empty"||spotFull(g,"c"+n)?" ":["Too big|for the|bag.","Also|too big.","This one,|too.","You see|the problem."][own.n=(own.n??-1)+1]});if(!i)o.MargeText=q(esc(bag&&r[6]||r[1]).replace(/\.$/,","))+(r[1]==="What for?"?'<p>"That\'s what I\'d like to know," said Detective Dash.</p>':"");});
    /* a clue without a photo: the drawn child in it, and the thing in its bag beside it where the child can't hold it */
    const CQ={"Riding a bike":["helmet","park"],"Reading a whole book":["read","room"],"Swimming":["towel","pool"],"A goal, or a big game":["ball","park"],"Being in a show":["stage","stage"],"Cooking something":["cook","kitchen"],"A big trip":["suitcase","road"],"A cast":["cast","room"],"Building something":["build","room"]},WN=[[12,12.18,77.36,61],[19.91,16.45,60,58.91],[12,21.36,60.27,45.36],[16.82,25.64,66.09,49.27]],WL=[[11,10.09],[51.91,10.09],[11,43],[51.91,43]].map(a=>[...a,35.55,27.91]),BG=["67 87 26","72 97 25","74 69 25","8 97.5 32"],TP=["72.8 63.8 8.6","77.6 74.7 8.4","","15.2 68.6 10.4"],
      rm=(k,a,e)=>{const w=Math.max(a[2]+3,(a[3]+3)*84/68);return `in-${k} ${(a[0]+a[2]/2-w/2).toFixed(1)} ${(a[1]+a[3]+1.5).toFixed(1)} ${w.toFixed(1)}!${e}`;};
    if(g.kidAt)picks.slice(0,4).forEach((t,i)=>{const n=i+1,c=CQ[t],k=c||[["hips","wave","sit","cheer"][i],"room"],e="c"+n;Object.assign(o,{["R"+n]:rm(k[1],WN[i],e),["K"+n]:g.kidAt[e][k[0]]+"!"+e,["B"+n]:c?"":`e-${o["E"+n]} ${BG[i]}!${e}`,/* the bag hangs on the wall by a strip of tape; the third lies on the floor */["V"+n]:c||!TP[i]?"":`e-tape ${TP[i]}!${e}`,["r"+n]:rm(k[1],WL[i],e),["k"+n]:g.kidAt["w"+n][k[0]]+"!"+e});});
    const wn=["one","two","three","four"],use=picks.slice(0,4).map((t,i)=>T[t]?T[t][3]:"");const say=[...use.filter(Boolean),...use.map((u,i)=>u?"":"clue number "+wn[i]).filter(Boolean)];o.H1=say[0]||"";o.H2=say[1]||"";
    Object.assign(o,{KID:o.Kid.toUpperCase(),HeadEm:Math.min(1.9,31/(o.Kid.length+7)).toFixed(2),ListWrap:[1,2,3,4].some(n=>o["N"+n].length>29)?"normal":"nowrap",ListEm:Math.min(2.5,Math.max(1.45,32.5/Math.max(...[1,2,3,4].map(n=>o["N"+n].length+1)))).toFixed(2),HallFit:o.Kid.length>8?"long":"",ShoutFit:shoutFit(o.Kid+"!",[3.05,3.9,5.1,6.5])});}
  /* But Why, {Kid}?: what happened, two reasons, and the last one, which wasn't in the book; the thing drawn beside it, its ground, and what to imagine in an empty frame */
  if(g.id==="but-why"){const T={"Putting on a jacket":["putting on a jacket. All by yourself.","Because it was cold.","Because the sun went home early.","It was tired.","sun-slippers","sky","Imagine one jacket.|Two sleeves."],
        "In a puddle":["in a puddle.","Because it rained.","Because the clouds were full.","They had soup.","cloud-soup","rose","Imagine water.|Everywhere."],
        "Petting a dog":["petting a dog.","Because dogs are soft.","Because dogs are all fur.","They put on two sweaters.","dog-two-sweaters","butter","Imagine a very|soft dog."],
        "In the snow":["in the snow.","Because it snowed.","Because it was too cold to rain.","The rain had put on a coat.","rain-coat","mint","This is the snow."],
        "Full of sand":["full of sand.","Because sand gets everywhere.","Because it's very small.","It wanted to see your house.","sand-house","sky","Imagine sand.|In both shoes."],
        "Asleep in the car":["asleep in the car.","Because the car was humming.","Because it only hums one song.","It forgot the words.","car-song","peach","Shh. Somebody|is asleep."],
        "With a lot of spaghetti":["with a lot of spaghetti.","Because it was a big bowl.","Because spaghetti is very long.","It ate all its dinner.","spaghetti-full","rose","Imagine spaghetti.|More."]},
      D=manyOf(g.fields.find(f=>f.k==="Did").def),picks=manyOf(o.Did);while(picks.length<2)picks.push(D.find(x=>!picks.includes(x)));
    const own=t=>{t=t.trim().replace(/[.!\s]+$/,"");return [(/^[A-Z][a-z]/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t)+".","Because you wanted to.","Because it was right there.","It was waiting for you.","point","butter","Imagine it.|It was great."];},
      R=picks.slice(0,2).map(t=>T[t]||own(t));if(R[0][5]===R[1][5])R[1]=Object.assign([],R[1],{5:R[0][5]==="mint"?"butter":"mint"});
    const ask=String(o.Ask||"").trim()||g.fields.find(f=>f.k==="Ask").def,A=String(o.Answer||"").trim(),cm=t=>t.replace(/\.$/,",");
    R.forEach((r,i)=>{const n=i+1;Object.assign(o,{["P"+n]:cap(picks[i]),["p"+n]:r[0],["B"+n]:cm(r[1]),["C"+n]:r[2],["D"+n]:cm(r[3]),["A"+n]:r[4],["G"+n]:r[5],["I"+n]:r[6]});});
    /* the drawn child in the two picture frames; where a dog or a car is needed, the frame keeps Hedgehog's note */
    const KD={"Putting on a jacket":["jacket","jacket"],"In a puddle":["puddle","puddle"],"In the snow":["snow","snow"],"Full of sand":["more","sand"],"With a lot of spaghetti":["spoon","spoon"]};
    [["p1","in-# 131 82.1 56","frame"," 122 91 74!p1"],["p2","in-# 125.7 88.2 48.2","frame-behind"," 118 95.7 63.6!p2"]].forEach((f,i)=>{const n=i+1,k=g.kidAt&&KD[picks[i]];Object.assign(o,{["W"+n]:k?f[1].replace("#",k[1])+"!"+f[0]:"",["V"+n]:f[2]+(k?"":"-empty")+f[3],["H"+n]:k?g.kidAt[f[0]][k[0]]+"!"+f[0]:""});if(k)o["I"+n]="\u00a0";});
    const two=(t,m=11)=>t.split(" ").reduce((l,w)=>{const e=l[l.length-1];if(e&&(e+" "+w).length<=m)l[l.length-1]=e+" "+w;else l.push(w);return l;},[]).join("|");/* short lines, so all of it is written in one size */
    Object.assign(o,{HidBr:o.Friend.length>9?"|":" ",Moon:/\bmoon\b/i.test(ask)?"moon 104.7 18 9":"",FrFit:(o.Kid+o.Friend).length>24?"fr":"",L1:two(R[0][1]),L2:two(R[0][3],13),L3:two(R[1][2]),L4:two(R[1][1]),L6:two(R[1][3]),Ask:cap(ask.replace(/[\s.!?]+$/,""))+"?",PsText:A?`<p class="hand ps${A.length>40?" long":""}">P.S. ${esc(A)}</p>`:""});o.TtlFit=Math.max(...o.Kid.split(/[\s-]+/).map(x=>x.length))>9?"long":"";o.AskFit=o.Ask.length>56?"s2":o.Ask.length>34?"s1":"";}
  /* And the Crowd Goes Wild for {Kid}: a line for Buck and one for Linda for each highlight, the thing that went wrong, and the quiet one */
  if(g.id==="crowd"){const T={"A goal, or a big game":["THE BALL! THE LEGS! THE NOISE! OH, MY FEATHERS!","That was a game, Buck. People were playing.","ball"],
        "Reading a very long book":["A WHOLE BOOK! NO PICTURES! HOW DID {KID} KNOW WHAT EVERYBODY LOOKED LIKE?","It says so in the words, Buck. Hundreds of pages of them.","book"],
        "Swimming":["UNDER! UP! UNDER! UP! IS THAT ON PURPOSE?","That's swimming, Buck.","goggles"],
        "Music":["THAT WAS THE WHOLE SONG! ALL THE WAY TO THE END!","{Kid} only started over a hundred times.","recorder"],
        "Being in a show":["{KID} KNEW EVERY WORD OF THE PLAY! I DON'T KNOW MY WORDS!","You're reading them off a card, Buck.","crown"],
        "Cooking or baking":["{KID} MADE THAT! AND SOMEBODY ATE IT!","Everybody ate it, Buck. There was a line.","whisk"],
        "A friend":["THERE ARE TWO OF THEM! THERE ARE TWO OF THEM NOW!","That's a friend, Buck.","bracelets"],
        "Biking or skating":["THE WHEELS! THE CORNER! NOBODY'S HOLDING ON!","Nobody needs to, Buck.","wheel"],
        "Drawing or making things":["THERE WAS NOTHING THERE! AND NOW THERE'S THAT!","It took all afternoon and all the glue.","glue"],
        "A pet":["IT'S LOOKING AT {KID}! IT'S LOOKING AT {KID} AGAIN!","{Kid} has the food, Buck.","leash"],
        "A big trip":["WHERE IS THAT? WHERE ARE THEY? HOW DID THEY GET THERE?","They went, Buck. That's a trip.","suitcase"],
        "Camping or a hike":["IT'S DARK! IT'S COLD! AND THEY PAID FOR THAT?","They want to go again, Buck.","tent"],
        "A new school or class":["A NEW DOOR! {KID} WENT IN!","And came out again at three.","bag"],
        "Something in science or math":["NUMBERS! LETTERS! THEY'RE ON THE SAME LINE, LINDA!","That's how it's done, Buck.","magnet"],
        "Growing":["LOOK HOW TALL! STAND UP, LINDA! STAND NEXT TO THAT!","I am standing, Buck.","can"]},
        M={"A cake":["The cake fell in the middle, Buck.","cake"],"A lost game":["They lost, Buck.","flat-ball"],"A fall":["{Kid} fell off, Buck.","fallen-bike"],"A test":["The test had other ideas, Buck.","test"],"A wrong note":["It was the wrong note, Buck. It was very loud.","broken-recorder"],"Something that broke":["It fell over, Buck. All of it.","tower"],"Something new that was hard":["{Kid} couldn't do it, Buck. Not yet.","rope"]},
        Q={"Sat with somebody who was alone":"Somebody was sitting alone, and {Kid} went and sat there, too.","Told the truth when it was hard":"{Kid} told the truth, and it wasn't easy.","Helped somebody in secret":"{Kid} helped somebody, and didn't tell anybody.","Gave away the last one":"{Kid} gave away the last one.","Said sorry first":"{Kid} said sorry first.","Was kind to somebody on a bad day":"{Kid} was kind to somebody who was having a bad day."};
    const F=g.fields.find(f=>f.k==="Best"),D=manyOf(F.def),picks=manyOf(o.Best);while(picks.length<3)picks.push(D.find(x=>!picks.includes(x)));const k=t=>t.replace(/\{KID\}/g,o.Kid.toUpperCase()).replace(/\{Kid\}/g,o.Kid),bare=t=>String(t||"").trim().replace(/[.!\s]+$/,"");
    [1,2,3].forEach(i=>{const p=bare(picks[i-1]),t=T[p]||[`${p.toUpperCase()}! DID YOU SEE THAT? ${p.toUpperCase()}!`,"I saw it, Buck. I'm sitting right here.","star"];Object.assign(o,{["N"+i]:p.charAt(0).toLowerCase()+p.slice(1),["B"+i]:k(t[0]),["L"+i]:k(t[1]),["C"+i]:t[2]});});
    /* a highlight without a photo: the drawn child on the screen, and the thing beside them where they can't hold it */
    const CR={"A goal, or a big game":["ball","park"],"Reading a very long book":["read","room"],"Swimming":["towel","pool"],"Being in a show":["stage","stage"],"Cooking or baking":["cook","kitchen"],"Biking or skating":["helmet","park"],"Drawing or making things":["paint","room"],"A big trip":["suitcase","road"],"Camping or a hike":["hike","camp"],"Music":["cheer","stage",1],"A friend":["wave","park",1],"A pet":["wave","room",1],"A new school or class":["wave","road",1],"Something in science or math":["hips","room",1],"Growing":["hips","park",1]};
    /* and closer still, 2.1 times, the face in the middle */
    const closest=(t,r)=>{const z=2.1,[n,x,y,h]=t.split(" "),q=g.kidp[n.slice(4)],H=h/(1-q.foot/50),f=+y+H*q.foot/100-H+H*(q.kid[1]+q.kid[3])/200,at=(a,b)=>`${(50+(a-50)*z).toFixed(1)} ${(68.5+(b-f)*z).toFixed(1)}`;return {K5:`${n} ${at(+x,+y)} ${(h*z).toFixed(1)}!h2`,R5:`in-${r} ${at(8,91)} ${(84*z).toFixed(1)}!h2`};};
    if(g.kidAt)[1,2,3].forEach(i=>{const c=CR[bare(picks[i-1])]||["cheer","burst",1],e="!h"+i;Object.assign(o,{["R"+i]:`in-${c[1]} 0 73 82${e}`,["K"+i]:g.kidAt[c[2]?"left":"mid"][c[0]]+e,["O"+i]:c[2]?`t-${o["C"+i]} 48 61 27 27${e}`:""});if(i===2)Object.assign(o,{R4:`in-${c[1]} 8 91 84${e}`,K4:g.kidAt.near[c[0]]+e},closest(g.kidAt.near[c[0]],c[1]));});
    const m=bare(o.Miss),ms=M[m]||[`${cap(m)}, Buck.`,/* the paper with the sad mouth goes with anything */"test"],q=String(o.Quiet||"").trim(),known=Q[bare(q)];
    Object.assign(o,gp(),{KID:o.Kid.toUpperCase(),KidFit:o.Kid.length>12?"s2":o.Kid.length>7?"s1":"",MissLine:k(ms[0]),MissPic:ms[1],MissKid:{"cake":"kid-stir 70 79.8 58","flat-ball":"kid-ball 71 79.8 58","fallen-bike":"kid-helmet 71 79.8 58","test":"kid-read 71 79.8 46","tower":"kid-paint 71 79.8 58"}[ms[1]]||"kid-hips 71 79.8 58",QuietLine:known?k(known):q?(/[.!?]$/.test(q)?cap(q):cap(q)+"."):`Some days were hard, Buck. And the next morning ${o.Kid} got up and tried again. Every time.`,HowLinda:q?"I was outside, eating the grass.":"I'm a goat. I'm up early."});/* the quiet line fills the scoreboard: the largest letters (in hundredths of a page) with which every line stays inside it */
    const W=o.QuietLine.replace(/&[^;]+;/g,"x").split(/\s+|(?<=\w-)(?=\w)/),fits=f=>{let n=1,x=0;for(const w of W){const l=w.length*f*.6;if(l>41)return false;if(x&&x+f*.25+l>41){n++;x=l;}else x+=(x?f*.25:0)+l;}return n*f*1.12<=(n>3?19:20.5);};let f=5.4;while(f>2.4&&!fits(f))f-=.1;o.QuietEm=(f/4.38).toFixed(2);}
  /* {Kid}: Based on a True Kid: three sentences that finish "{Kid} ...", and the credits, one name to a line */
  if(g.id==="true-kid"){/* the thing at the seal's flippers; what we don't know stays out of the picture */const TH={"jumped off the high board":"goggles","learned a whole song":"guitar","stood up in front of everybody and talked":"microphone","read a book as thick as a brick":"thick-book","scored, and then did it again":"ball","made dinner for the whole family":"spoon","slept in a tent":"peg-with-rope","climbed something very high":"rope","took care of an animal":"leash","built something that really works":"hammer","went a long way from home":"suitcase","started at a new school":"school-bag","fixed something that was broken":"hammer","was brave at the doctor's":"bandage"};
    const F=g.fields.find(f=>f.k==="Did"),D=manyOf(F.def),picks=manyOf(o.Did);while(picks.length<3)picks.push(D.find(x=>!picks.includes(x)));
    [1,2,3].forEach(i=>{let d=picks[i-1].trim().replace(/[.!\s]+$/,"");if(d.toLowerCase().startsWith(o.Kid.toLowerCase()+" "))d=d.slice(o.Kid.length+1);if(/^[A-Z][a-z]/.test(d))d=d.charAt(0).toLowerCase()+d.slice(1);const h=TH[d]||"";Object.assign(o,{["Tg"+i]:h,/* in the movie it hangs on a string, or lies on his flippers */["Mv"+i]:h?`t-${h} ${["28 28.5 17 12","53.5 44.3 12 12","25.7 47.8 12 12"][i-1]}`:"",["Ms"+i]:h&&i===1?"t-string 36 23.5 1 9":"",["D"+i]:d,["F"+i+"Fit"]:(d+o.Kid).length>90?"s3":(d+o.Kid).length>62?"s2":(d+o.Kid).length>34?"s1":""});});
    /* what happened, without a photo: the drawn child does it, with the thing beside them where they can't hold it */
    const TR={"jumped off the high board":["towel","board"],"learned a whole song":["cheer","stage",1],"stood up in front of everybody and talked":["stage","stage"],"read a book as thick as a brick":["read","room"],"scored, and then did it again":["ball","park"],"lost, and shook hands anyway":["wave","park"],"made dinner for the whole family":["cook","kitchen"],"slept in a tent":["hike","camp"],"climbed something very high":["cheer","road",1],"made a new friend":["wave","park"],"took care of an animal":["hips","park",1],"built something that really works":["build","room"],"went a long way from home":["suitcase","road"],"started at a new school":["wave","road",1],"practiced until it worked":["jump","park"],"said no when it was hard to say":["hips","road"],"fixed something that was broken":["build","kitchen"],"was brave at the doctor's":["hips","room",1],"looked after somebody smaller":["wave","room"]},used={};
    if(g.kidAt)[1,2,3].forEach(i=>{const c=TR[o["D"+i]]||["cheer","burst"],e="!f"+i;let k=c[0];if(used[k]&&!c[2])k=["jump","wave","hips","cheer"].find(n=>!used[n]);used[k]=1;Object.assign(o,{["R"+i]:`in-${c[1]} 8 78 84${e}`,["K"+i]:g.kidAt[c[2]?"left":"mid"][k]+e,["O"+i]:c[2]&&o["Tg"+i]?`t-${o["Tg"+i]} 58 66 24 26${e}`:"",["Q"+i]:`sq-${c[1]} ${i===2?50.4:0} ${i===3?100:49.6} 49.6${e}`,["P"+i]:g.kidAt["s"+i][k]+e});});const c1=spotFull(g,"f1",o);o.Wind=c1?"the wind":esc(o.Kid);o.WindSt=/-/.test(o.Wind)?"white-space:nowrap"+(o.Kid.length>19?`;font-size:${(19/o.Kid.length).toFixed(2)}em`:""):"";
    const K=esc(o.Kid),names=String(o.Help||"").split(/\s*[,;\n]\s*|\s+and\s+|\s*&\s*/).map(x=>x.trim()).filter(Boolean).slice(0,6);
    Object.assign(o,gp(),{KID:o.Kid.toUpperCase(),TitleFit:Math.max(...o.Kid.split(" ").map(w=>w.length))>9?"s1":"",KidFit:o.Kid.length>12?"s2":o.Kid.length>8?"s1":"",Credits:`<dl>${[[K.toUpperCase(),K],["STUNTS",K],["SNACKS",K],...(names.length?[["HELP",names.map(esc).join("<br>")]]:[]),["WIND","Forty hamsters"],["DRAGON","Keith"],["TIME TO MAKE","Ten years"],["VOLCANO","Not needed"]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`});}
  /* It Took Ten Years to Make {Kid}: she or he or the name, three answers to "Do we ever...?", the toy and the label */
  if(g.id==="ten-years"){const K=esc(o.Kid),w={Girl:["she","her"],Boy:["he","his"]}[o.Sex]||[K,K+"\u2019s"],F=g.fields.find(f=>f.k==="Can"),D=manyOf(F.def),picks=manyOf(o.Can),T={"learn to swim":["swim","pool"],"sleep in a tent":["camp","camp"],"make dinner for the whole family":["cook","kitchen"],"ride a bike":["bike","park"],"read a really thick book":["read","library"],"score a goal":["goal","goal"],"sing in front of everybody":["sing","stage"],"take care of an animal":["pet","yard"],"build something that really works":["build","garage"],"go a long way from home":["trip","train"],"stop being scared of the dark":["dark","night"]},M=[["proud","hill"],["jump","beach"],["cheer","yard"]];while(picks.length<3)picks.push(D.find(x=>!picks.includes(x)));
    [1,2,3].forEach(i=>{let d=picks[i-1].trim().replace(/[.!?\s]+$/,"").replace(/^do we ever\s+/i,"");if(/^[A-Z][a-z]/.test(d))d=d.charAt(0).toLowerCase()+d.slice(1);const t=T[d]||M.shift();Object.assign(o,{["Z"+i]:d,["W"+i]:"p-"+t[1],["K"+i]:g.kidAt?g.kidAt[t[0]]+"!f"+i:""});});
    const toy={"A bear":"bear","A dog":"dog"}[o.Toy]||"bunny",own=String(o.ToyName||"").trim(),names=String(o.Help||"").split(/\s*[,;\n]\s*|\s+and\s+|\s*&\s*/).map(x=>x.trim()).filter(Boolean).slice(0,6);
    Object.assign(o,gp(),{she:w[0],She:cap(w[0]),her:w[1],Toy:toy,ToyN:esc(!own||own==="Bunny"?{bunny:"Bunny",bear:"Bear",dog:"Doggy"}[toy]:own),KidFit:o.Kid.length>12?"s2":o.Kid.length>7?"s1":"",MadeBy:`${K}${names.length?", with "+(names.length>1?names.slice(0,-1).map(esc).join(", ")+" and "+esc(names[names.length-1]):esc(names[0])):""}`});}
  /* The Museum of {Kid}: the sign, what the guide says, and what the bat asks in room two, for each thing the family picked */
  if(g.id==="museum"){const T={"A sport, a goal, a big game":["{KID} AND THE BALL","This is from the Ball Period. In those days every lamp was nervous.","Every lamp?","There are fewer now.","ball"],
        "Baking or cooking":["{KID} IN THE KITCHEN","Here {Kid} has made something to eat. We still don't know what it was.","Where is it now?","All that was left was one plate.","whisk"],
        "A friend":["{KID} AND FRIEND","{Kid} and a friend. We asked them what was so funny. They told us, and then they couldn't stop.","Was it funny?","They said you had to be there.","hats"],
        "Riding a bike or a scooter":["{KID} ON WHEELS","Notice the wheels. In those days people went to the corner and back all day long.","What was at the corner?","The corner.","wheel"],
        "Swimming":["{KID} IN WATER","This is from the Wet Period. Everything in this room is still a little damp.","Is that why there's a bucket?","Yes.","goggles","Did {Kid} ever come out?","Once. For a sandwich."],
        "Reading a long book":["{KID} WITH BOOK","{Kid} read this by flashlight. Everybody in the house believed it was dark in there.","Did anybody find out?","Everybody.","book"],
        "Music":["{KID}, LOUD","{Kid} played this every day until it was right. The neighbors know it by heart, too.","Do they like it?","They do now.","recorder"],
        "Being in a show":["{KID} ON STAGE","Here {Kid} is on a stage. {Kid} knew every word. So did the front row, by then.","Who's in the front row?","Family. You can tell by the phones.","curtain"],
        "Drawing or making things":["{KID} AND ALL THE PAINT","This took {Kid} a whole Sunday and all the paint in the house.","What is it?","It's finished.","tape"],
        "A pet":["{KID} WITH ANIMAL","{Kid} and an animal. We believe the animal was in charge.","What makes you think so?","Look who brings the food.","leash"],
        "A new baby":["{KID} AND SOMEBODY SMALL","This is very small and very loud. We keep it in a separate room.","May I hold it?","Sit down first.","rattle"],
        "A big trip":["{KID}, FAR FROM HOME","{Kid} traveled a very long way to stand in front of this. Then {Kid} asked for a snack.","Did {Kid} get one?","Three. We have the wrappers.","suitcase"],
        "Lost teeth":["{KID} WITH GAPS","These gaps are original. The teeth were sold.","Who to?","A fairy. She paid cash.","tooth"],
        "Camping":["{KID} OUTDOORS","Everybody slept in this. Nobody slept in this.","Which?","Both.","tent"],
        "Building with bricks or blocks":["{KID} AND TWO THOUSAND PIECES","This has two thousand pieces. One of them is still in the rug.","How do you know?","I stepped on it.","brick"],
        "A new school or class":["{KID}, FIRST DAY","The first day. Notice the shirt. It was never this clean again.","What happened?","The second day.","bag"],
        "Something hard":["{KID}, NOT GIVING UP","{Kid} couldn't do this, and couldn't do this, and couldn't do this. And then one day\u2026","What?","You're looking at it.","hill"]};
    const F=g.fields.find(f=>f.k==="Rooms"),D=manyOf(F.def),picks=manyOf(o.Rooms);while(picks.length<3)picks.push(D.find(x=>!picks.includes(x)));const k=t=>t.replace(/\{KID\}/g,o.Kid.toUpperCase()).replace(/\{Kid\}/g,o.Kid);
    const comma=t=>/[.]$/.test(t)?t.slice(0,-1)+",":t;
    [1,2,3].forEach(i=>{const p=picks[i-1].trim().replace(/[.!\s]+$/,""),low=p.charAt(0).toLowerCase()+p.slice(1),t=T[p]||["{KID}: "+p.toUpperCase(),"This one is very rare. It has only happened once.","Who did it?","Read the sign on the building.","empty"],s=k(t[0]);
      Object.assign(o,{["N"+i]:low,["S"+i]:s,["S"+i+"Fit"]:s.length>40?"s2":s.length>24?"s1":"",["T"+i]:k(t[1]),["Q"+i]:k(t[2]),["A"+i]:k(comma(t[3])),/* with a photo there is no cushion, so nobody asks about the thing on it */["P"+i]:k(t[5]||t[2]),["B"+i]:k(comma(t[6]||t[3])),["C"+i]:t[4]});});
    /* a room without a photo: the drawn child in the frame, and the thing beside them where they can't hold it */
    const MR={"A sport, a goal, a big game":["ball","park"],"Baking or cooking":["cook","kitchen"],"A friend":["wave","park"],"Riding a bike or a scooter":["helmet","park"],"Swimming":["towel","pool"],"Reading a long book":["read","room"],"Music":["cheer","stage",1],"Being in a show":["stage","stage"],"Drawing or making things":["paint","room"],"A pet":["hips","park",1],"A new baby":["sit","room",1],"A big trip":["suitcase","road"],"Lost teeth":["hips","room",1],"Camping":["hike","road"],"Building with bricks or blocks":["sit","room",1],"A new school or class":["wave","road",1],"Something hard":["cheer","road"]};
    if(g.kidAt){const used={},put=(i,n,sp,c,x,y,w,wy,ww)=>{const e="!r"+i,k=c[0];return {["R"+n]:`in-${c[1]} ${x} ${y} ${w}${e}`,["K"+n]:g.kidAt[sp+(c[2]?"l":"")][k]+e,["O"+n]:c[2]?`t-${o["C"+i]} ${wy} ${ww}${e}`:""};};
      [1,2,3].forEach(i=>{let c=MR[picks[i-1].trim().replace(/[.!\s]+$/,"")]||["cheer","burst"];if(used[c[0]]&&!c[2])c=[["hips","cheer","wave"].find(n=>!used[n]),c[1]];used[c[0]]=1;
        Object.assign(o,i===1?put(1,1,"r1",c,104,72,84,"147.5 64",'13 14'):i===2?put(2,2,"r2",c,17,72,84,"59 62","13 13"):{...put(3,3,"r3",c,101,69,84,"147 63.5","19 20"),...put(3,"u","up",c,99,70,84,"145 64.5","19 20")});});
      o.Kd=g.kidAt.door.wave+"!now";o.Kt=g.kidAt.tour.run;}
    Object.assign(o,gp(),{KID:o.Kid.toUpperCase(),TitleFit:Math.max(...o.Kid.split(" ").map(w=>w.length))>9?"s1":"",KidFit:o.Kid.length>12?"s2":o.Kid.length>8?"s1":"",...ruleSign(String(o.Rule||"").trim()),WhenText:!o.When||o.When==="This year"?'"This year," said Mr. Plunk. "Before lunch."':`"${o.When}," said Mr. Plunk.`});}
  /* The {Kid} Parade: what the goose shouts for each float. Two versions, so no two floats in a row start with "Here comes". Everything in them is true because the family picked the float. */
  if(g.id==="kid-parade"){const T={"A lost tooth":["tooth","Here comes the tooth!","Please don’t touch the tooth!","Is that a tooth? It’s a tooth!","Nobody touch it!"],
        "Riding a bike":["bike","Here comes the bike!","Everybody out of the road!","Everybody out of the road!","It’s the bike!"],
        "Swimming":["wave","Here comes the water!","The ducks would like to say they’re impressed.","Is that water? It’s water!","The ducks are very impressed."],
        "Putting on their own shoes":["shoes","Here come the shoes!","On feet! Nobody helped! We all saw it.","Shoes! On feet!","Nobody helped! We all saw it."],
        "One bite of a new food":["food","Here comes one bite!","It counts! We checked!","One bite!","It counts! We checked!"],
        "First day of school or preschool":["school","Here comes the first day of school!","Somebody needs a tissue.","Backpack coming through!","Somebody needs a tissue."],
        "A goal, or a big game":["net","Here comes the ball! Duck!","The duck looked up.","Watch out for the ball! Duck!","The duck looked up."],
        "Writing their name":["paper","Here comes the name!","All the letters! In a row!","All the letters! In a row!","It’s the name!"],
        "Sleeping in a big bed":["bed","Here comes the big bed!","Shh. Cheer quietly.","Shh. Cheer quietly.","It’s the big bed."],
        "Saying sorry":["flowers","Here comes a sorry!","Hats off, please.","Hats off, please.","It’s a sorry."],
        "A haircut":["scissors","Here comes the haircut!","The hedgehog has some questions.","Make way for the haircut!","The hedgehog has some questions."],
        "Stitches or a big bandage":["bandage","Here comes the bandage!","Make room, please!","Make room, please!","It’s the bandage!"],
        "A cast":["cast","Here comes the cast!","Nobody bump it!","Nobody bump it!","It’s the cast!"],
        "Getting a shot":["bandage","Here comes the shot!","It’s over! It’s already over!","It’s over! It’s already over!","That was the shot."],
        "A new friend":["hands","Here comes a new friend!","High five!","High five, everybody!","It’s a new friend!"],
        "A song or a recital":["music","Here comes the song!","The frogs know the words.","Everybody sing!","The frogs know the words."],
        "A new pet":["basket","Here comes the pet!","It’s on the wrong float. That’s fine.","Who is that on the wrong float?","It’s the pet. That’s fine."],
        "A new baby":["bottle","Here comes the baby!","The bear needs to sit down.","Everybody whisper! It’s the baby!","The bear needs to sit down."],
        "Moving to a new home":["house","Here comes the whole house!","Mind the trees!","Mind the trees!","It’s the whole house!"],
        "Reading a book":["book","Here comes the book!","Nobody had to read it to anybody!","Look, a book!","Nobody had to read it to anybody!"],
        "A big trip":["suitcase","Here comes the suitcase!","Four elephants are sitting on it to close it.","Is that suitcase closed?","Almost. Four elephants are sitting on it."],
        "Finding something lost":["teddy","Here comes the thing we were all looking for!","Everybody can stop looking!","Everybody can stop looking!","It’s here!"],
        "Being on a stage":["stage","Here comes the curtain!","Sit down in front, please!","Sit down in front, please!","It’s the curtain!"],
        "The big slide":["slide","Here comes the big slide!","The giraffe says it’s high.","That is a big slide!","The giraffe says it’s very high."]};
    const picks=manyOf(o.Floats),D=manyOf(g.fields.find(f=>f.k==="Floats").def);while(picks.length<7)picks.push(D.find(x=>!picks.includes(x)));
    [1,2,3,4,5,6,7].forEach(i=>{const p=picks[i-1],f=T[p]||["star","Look at this one!",`${cap(p).replace(/[.!\s]+$/,"")}!`,"Everybody look!",`${cap(p).replace(/[.!\s]+$/,"")}!`],b=i%2?1:3,seen=i===1&&{shoes:"On feet! Nobody helped! A pig fainted.",school:"The hippo needs a tissue."}[f[0]]; /* the pig and the hippo stand on the first float's page only */Object.assign(o,{["K"+i]:f[0],["Q"+i]:{shoes:"shoes",food:"fork",school:"backpack",paper:"pencil",slide:"slide",wave:"pool",net:"jump",music:"arms",stage:"arms",hands:"wave",tooth:"proud",bike:"jump",cast:"proud",bandage:"proud",house:"arms",suitcase:"wave"}[f[0]]||["wave","arms","proud","jump"][i%4],["P"+i]:f[0]==="shoes"?"pig-faint":"",["S"+i]:f[0]==="shoes"?"shade":"",["T"+i]:f[b],["L"+i]:seen||f[b+1],["N"+i]:p.charAt(0).toLowerCase()+p.slice(1)});paradeFloat(o,i,f[0]);});}
  if(g.id==="spell-it")o.KID=[...o.Kid.toUpperCase().replace(/[^\p{L} ]/gu,"")].join("-").replace(/-? -?/g," ");
  if(g.id==="im-fine"){const f=o.Food.trim().replace(/[.!\s]+$/,"")||"Toast";Object.assign(o,{Kid:o.B,dish:o.Dish.toLowerCase(),alt:o.Dish==="Pizza"?"tacos":"pizza",food:f.charAt(0).toLowerCase()+f.slice(1),Copy:"your oldest friends",CopyShort:"your oldest friends"});}
  if(g.id==="heard-half")o.KidLen=Math.max(...String(o.Kid).split(/[\s-]+/).map(w=>w.length))>8?"long":"";
  if(g.id==="call-back")o.Owner=o.Caller,o.KidL=[...o.Kid.toUpperCase().replace(/[^\p{L}]/gu,"")].join(", ");
  if(g.id==="you-asleep")o.Kid=o.B;if(g.id==="clang")o.Kid=o.Baby;
  if(g.id==="socks")o.Kid=o.You;
  if(g.id==="shh")o.Kid=o.Name;
  /* the other graduates are made up; one who shares a first name with the graduate or the row gets another name */
  if(g.id==="applause"){o.Kid=o.Grad;const mine=new Set([o.Grad,o.Full,o.G1,o.G2,o.Sib].join(" ").toLowerCase().split(/[^\p{L}]+/u));
    for(const n of ["Olivia Sofia Lauren","Omar Karim Tariq","Kevin Brian Trevor","Marcus Andre Jerome","Emily Rachel Kimberly","Jacob Aaron Caleb","Destiny Jasmine Brianna","Tyler Logan Cody","Luis Diego Mateo","Hannah Paige Natalie","Samuel Walter Preston","Rosa Elena Marisol","Ryan Keith Derek","Megan Kelsey Shannon","Darnell Terrence Curtis","Dennis Roger Howard","Joanna Valerie Bianca"].map(l=>l.split(" ")))o["n"+n[0]]=n.find(x=>!mine.has(x.toLowerCase()))||n[0];}
  if(g.id==="stork"||g.id==="bear-smaller")Object.assign(o,gp(),{Kid:o.Baby});
  if(g.id==="bear-smaller"){const bear=/bear|teddy|\bted\b|\bos[oa]\b|osit[oa]/i.test(o.Toy);o.Floor=bear?"":"-empty";o.CoverAlt=bear?"A small stuffed bear, all alone on a big wooden floor":"A big wooden floor in the sun, with nobody on it";}
  /* First Everything: the parents pick what was true, and two pictures and three pages follow */
  if(g.id==="first-everything"){const K=o.Kid,nap=/^Slept/.test(o.Neck),s=o.Smile;
    Object.assign(o,gp(),{SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",giver:String(o.Giver).replace(/^(The|My|Our|His|Her|Their) (?=\S)/,m=>m.toLowerCase()),NameFit:K.length>12?"s2":K.length>7?"s1":"",Room:/^One|big belly/.test(o.Arms)?"-room":"",One:/^One/.test(o.Arms)?"-one":"",Nap:nap?"-nap":"",
      MidText:(nap?[`${K}'s first nap on ${o.Driver}.`,`${o.Driver} couldn't move for two hours.`,'"That\'s how I started," said Winifred.']:[`${K}'s head went up. ${K} had a look around. ${K}'s head went down.`,'"It\'s heavy, a head," said Winifred. "I keep mine indoors."']).map(t=>`<p>${esc(t)}</p>`).join(""),
      LookText:(/^Just/.test(s)?[`${K} looked at Winifred.`,`${K} kept looking.`]:/^Asleep/.test(s)?[`${K} was sound asleep.`,`And ${K} smiled.`]:[`${K} looked at Winifred.`,`And ${K} smiled.`]).map(t=>`<p>${esc(t)}</p>`).join(""),did:/^Just/.test(s)?"looked":"smiled"});}
  if(g.id==="stork"){const w=String(o.Weight).trim().replace(/[.!\s]+$/,"");o.WeightText=!w||/know/i.test(w)?"The needle went up, and up, and up.":w+"!";}
  if(g.id==="nothing-to-see"){const I=o.How==="I";Object.assign(o,{Kid:o.To,Owner:o.To,Copy:"the other grandparents",CopyShort:"the other grandparents",We:I?"I":"We",we:I?"I":"we",our:I?"my":"our",us:I?"me":"us",dont:"don't",Were:I?"I'm":"We're",were:I?"I'm":"we're",
    Cloud1:I?"a big cloud":"a big cloud, and another big cloud",it:I?"it":"them",HiFit:String(o.New).split(/[ -]/).some(w=>w.length>12)?"lg":"",Both:I?"I said it very loudly.":"We both said it at the same time, very loudly."});}
  if(g.id==="our-words")Object.assign(o,gp(),{Kid:o.Fam,Us:o.Fam.trim().replace(/^The /,"the ")});
  if(g.id==="stay-there")o.Owner=o.Elder,o.E1=(o.Elder.trim().charAt(0)||"M").toUpperCase();
  if(g.id==="we-forgot")o.place=o.Place.trim().replace(/[.!\s]+$/,"").replace(/^(The|A|My|Our) /,x=>x.toLowerCase());
  if(g.id==="your-wish"){Object.assign(o,{old:WORDS[+o.Old]||o.Old,wish:wishText(o.Wish),Copy:"Grandma and Grandpa",CopyShort:"Grandma & Grandpa"});}
  if(g.id==="two-stars")Object.assign(o,{But:o.When==="The night we got home"?"But the night we got home":"But on the last night",Copy:"Grandma and Grandpa",CopyShort:"Grandma & Grandpa"});
  if(g.id==="older-than")o.Kid=o.Name;
  /* a word that says it itself wins over the menu, so "Grandpa" is never "she" */
  const HE=/^(grand ?(pa|father|dad)|gramps|granddaddy|papa|papi|pop|pops|poppy|opa|abuelo|abuelito|nonno|dad|daddy|dada|pap[aá]|father|uncle\b.*|t[ií]o\b.*)$/i,
    SHE=/^(grand ?(ma|mother|mom)|granny|grammy|nana|oma|abuela|abuelita|nonna|mom|mommy|momma|mam[aá]|mami|mum|mummy|mother|aunt\b.*|auntie\b.*|t[ií]a\b.*)$/i;
  /* "Grandpa Joe" counts by its first word, "Grand Pa Joe" by its first two; "Mom and Dad" is left to the menu */
  const man=(word="",pick)=>{const t=word.trim().split(/\s+/),w=/(^|\s)(and|&|y|\+)(\s|$)/i.test(word)?[]:[word.trim(),t[0],t.slice(0,2).join(" ")],she=w.some(x=>SHE.test(x));
    return !she&&(w.some(x=>HE.test(x))||/^A (grandfather|father|man)$/.test(pick));};
  if(g.id==="disappear")for(const k of ["A","B"]){o[k+"Img"]=man(String(o[k]).trim(),o[k+"Is"])?"dad":"mom";o.KidLook=o.Sex==="Boy"?"":"-girl";}
  if(["goat-reason-drawn","old-house-drawn","big-bedtime"].includes(g.id))o.KidLook=o.Sex==="Boy"?"":"-girl";
  /* the child is drawn as a boy; "-girl" is the other one. Whoever tucks in stands in the doorway */
  /* on the two darker skins the painted dark brown hair looks gray: they get their own warmer brown, umber */
  if(g.id==="goodnight"){const t=String(o.Tuck).trim(),b=/^(Boy|Short)/.test(o.Sex);Object.assign(o,{KidLook:b?"":"-girl",HairKey:o.HairKey==="brown"&&/^(brown|deep)$/.test(o.SkinKey)?"umber":o.HairKey,DoorKey:(/\b(and|y)\b|&/i.test(t)?"both":/^(grand ?(ma|mother|mom)|granny|grammy|nana|oma|abuela|abuelita|nonna)\b/i.test(t)?"grandma":man(t,o.TuckIs||given&&given.TuckIs)?"dad":"mom")+"-"+(o.SkinKey||"light")});}
  if(g.id==="goat-reason-drawn")o.TuckImg=man(String(o.Tuck).trim(),o.TuckIs)?"dad":"mom";
  if(["has-feet","except","some-left","we-forgot","you-were-there","spell-it","stay-there","not-that-much"].includes(g.id)){
    const w={Girl:["she","her","hers"],Boy:["he","his","his"]}[o.Sex]||[o.Kid,o.Kid+"'s",o.Kid+"'s"];
    const m=man(o.Elder,o.ElderIs),d=man(o.Parent||o.Grown,o.ParentIs||o.GrownIs);
    Object.assign(o,{he:w[0],He:cap(w[0]),his:w[1],mine:w[2],she:m?"he":"she",She:m?"He":"She",hers:m?"his":"her",phe:d?"he":"she",PHe:d?"He":"She"});
    if(g.id==="except")Object.assign(o,{KG:o.Sex==="Boy"?"":"g",EP:m?"p":"",PD:d?"d":""});   /* pictures: r18gpd is the girl with Grandpa and Dad */
    if(g.id==="has-feet")Object.assign(o,{KG:o.Sex==="Boy"?"":"g",EP:m?"p":""});   /* p16gp is the girl with Grandpa */
    if(g.id==="stay-there")Object.assign(o,{KG:o.Sex==="Boy"?"":"g",HW:man(o.Help,o.HelpIs)?"":"w"});   /* k14gw is the girl with a woman helping */
  }
  if(g.id==="same-age")o.eg={front:"K","front-g":man(o.Grown,"A man")?"D":"M"};   /* whose example face */
  if(g.id==="best-loser")o.eg={front:"K","front-u":"U","front-p":"P","front-g":"G"};
  if(g.id==="has-feet")Object.assign(o,{elder:/^grand(ma|pa|mother|father)$/i.test(o.Elder)?o.Elder.toLowerCase():o.Elder,Copy:o.Elder,CopyShort:o.Elder});
  /* "Mom" fills the line beside the round badge; a longer name gets smaller letters */
  if(g.id==="you-were-there"){o.His=cap(o.his);o.Teacher=String(o.Teacher||"").trim()||"Ms. Park";o.TitleK=Math.min(1,3.3/[...o.Par].reduce((n,c)=>n+(/[mwMW]/.test(c)?1.2:/[iljft. ]/.test(c)?.5:/[A-Z]/.test(c)?1.05:.9),0)).toFixed(3);}
  /* six sayings out of eleven, never the same one twice; words the customer wrote get the plain picture */
  if(g.id==="older-now"){const big=o.Big.replace(/^(and|plus)\s+/i,"").replace(/[.\s]+$/,"").replace(/^(The|My|All|Every|That|Those|A|An|When)\b/,m=>m.toLowerCase());o.TR=big||"all the things I told you about at nine o'clock the night before";const opts=g.fields.find(f=>f.k==="S1").opts,used=[];o.Kid=o.Elder;for(let i=1;i<=6;i++){let n=o["S"+i];if(used.includes(n)||!SAYINGS[n])n=opts.find(x=>!used.includes(x)&&![1,2,3,4,5,6].some(j=>j>i&&o["S"+j]===x));used.push(n);const [im,q,a,u]=SAYINGS[n],own=window.HHPhotos&&HHPhotos.book===g.id&&HHPhotos.words("q"+i).trim();Object.assign(o,{["SI"+i]:own?"plain":im,["SQ"+i]:q,["SA"+i]:own?"I get it now.":a,["SU"+i]:own?"":u});if(i===4&&o.Own)Object.assign(o,{SI4:"plain",SQ4:o.Own.replace(/^["“”\s]+|["“”\s]+$/g,"").replace(/[^.!?…]$/,m=>m+(/^(who|what|where|when|why|how|did|do|does|are|is|were|was|have|can|could|would|will)\b/i.test(o.Own.replace(/^["“\s]+/,""))?"?":".")),SA4:o.OwnA||"I get it now.",SU4:o.OwnA?"Understood.":""});}}
  /* girl, boy, or only the name */
  if(g.set==="jobs"&&o.Sex){const w={Girl:["she","her","her"],Boy:["he","his","him"]}[o.Sex]||[o.Kid,o.Kid+"'s",o.Kid];Object.assign(o,{he:w[0],He:cap(w[0]),his:w[1],him:w[2]});
    /* which pictures: the child as drawn is a boy, the grown-up a woman; "-girl" and "-dad" are the other two */
    o.KidLook=/^(Boy|Short)/.test(o.Sex)?"":"-girl";o.GrownLook=o.GrownIs&&man(o.Grown,o.GrownIs)?"-dad":"";
    o.Gray=o.Grown&&GRANDS.test(o.Grown)?(o.GrownLook?"dad":"mom"):"";}
  /* What Cat? The child, a friend like the child, and the cat each have their own words. Pictures: w14gk is the girl with the black cat. */
  if(g.id==="what-cat"){const p=x=>({Girl:["she","her","her"],Boy:["he","his","him"]}[x]),k=p(o.Sex)||[o.Kid,o.Kid+"'s",o.Kid],f=p(o.Sex)||[o.Friend,o.Friend+"'s",o.Friend],c=p(o.CatSex);
    Object.assign(o,gp(),{he:k[0],He:cap(k[0]),his:k[1],fhe:f[0],fhim:f[2],cshe:c[0],CShe:cap(c[0]),cher:c[1],CHer:cap(c[1]),chim:c[2],/* a girl with a girl cat or a boy with a boy cat: say who */bowl:o.CatSex===o.Sex?o.Cat+"'s":c[1],saw:o.CatSex===o.Sex?o.Cat:c[2],Then:o.CatSex===o.Sex?cap(c[0]):o.Cat,gone:o.CatSex===o.Sex?o.Cat+" would":c[0]+"'d",CAT:o.Cat.toUpperCase(),KID:o.Kid.toUpperCase(),KG:o.Sex==="Boy"?"":"g",GD:man(String(o.Grown).trim(),o.GrownIs)?"d":"",FK:{"Gray striped":"y",Black:"k"}[o.Fur]||"o",SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||""});}
  /* Peanut Heard the Refrigerator: pictures p4 = girl, p4-b = boy, p4-m and p4-bm the same with Mom helping; ct = the guinea pig's coat */
  if(g.id==="peanut"){const c={Girl:["she","her","her"],Boy:["he","his","him"]}[o.PetSex]||["she","her","her"],b=o.Sex==="Boy",m=o.Help==="Mom helps";
    Object.assign(o,{pshe:c[0],PShe:cap(c[0]),pher:c[1],phim:c[2],Socks:b?"He wore his socks. He used one finger.":o.Sex==="Girl"?"She wore her socks. She used one finger.":"In socks. With one finger.",_K:(o.Kid.length<9?"\u00a0":" ")+o.Kid,KG:b?"-b":"",K3:m?"-m":"",KH:b?m?"-bm":"-b":m?"-m":"",Hlp:m?o.Mom:o.Dad,Bd:m?o.Dad:o.Mom,HShe:m?"She":"He",bhim:m?"him":"her",SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||""});}
  /* Theo Has a Dragon: k = the child, p = the lizard; KG picture of the girl, GC the lizard's color. Rosa and Omar step aside when the child or the lizard has their name */
  if(g.id==="has-a-dragon"){const p=o.PetSex==="Girl"?["she","her","her","herself"]:["he","his","him","himself"],K=nbName(o.Kid),k={Girl:["she","her"],Boy:["he","his"]}[o.Sex]||[K,"the"],is=n=>[o.Kid,o.Pet].some(x=>x.trim().toLowerCase()===n.toLowerCase());
    Object.assign(o,{pshe:p[0],PShe:cap(p[0]),PSHE:p[0].toUpperCase(),phis:p[1],PHis:cap(p[1]),phim:p[2],phimself:p[3],Mon:k[0]===K?`On Monday, ${K} told ${is("Rosa")?"Ruby":"Rosa"}, “I have a dragon.”`:`On Monday, ${K} told ${is("Rosa")?"Ruby":"Rosa"} that ${k[0]} had a dragon.`,kshe:k[0],KShe:cap(k[0]),khis:k[1],KIDS:o.Kid.toUpperCase()+"'S",Rosa:is("Rosa")?"Ruby":"Rosa",Omar:is("Omar")?"Amir":"Omar",
      KG:o.Sex==="Girl"?"-g":"",GC:{Orange:"-orange",Gray:"-gray"}[o.Coat]||"",SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||""});}
  /* How to Tell If Clover Is Happy: k = the child, p = the rabbit; KG picture of the girl */
  if(g.id==="clover-happy"){const p=o.PetSex==="Boy"?["he","him"]:["she","her"],K=nbName(o.Kid),k={Girl:["she","her","all by herself"],Boy:["he","him","all by himself"]}[o.Sex]||[K,"",""],M=(o.Mom||"").trim()||"Mom";
    Object.assign(o,{pshe:p[0],PShe:cap(p[0]),phim:p[1],kshe:k[0],KShe:cap(k[0]),...(k[1]?{kBuilt:`${cap(k[0])} got every box and every pillow in the house. ${cap(k[0])} got ${M}'s good coat.`,kSaw:`${cap(k[0])} looked at it. It was the best thing ${k[0]}'d ever made.`,kDown:`${cap(k[0])} took down both towers. ${cap(k[0])} carried back every pillow, and ${M}'s good coat.`,kDid:`${cap(k[0])} did it ${k[2]}`,kall:`ALL of ${k[1]}`,kPlan:`So ${K} got to work. ${cap(k[0])} was going to make ${nbName(o.Pet)} the happiest rabbit there was.`}:{kBuilt:`In came every box and every pillow in the house. In came ${M}'s good coat.`,kSaw:`It was the best castle there ever was.`,kDown:`Then both towers. Then every pillow went back, and ${M}'s good coat.`,kDid:`${K} did it all alone`,kall:`ALL of ${K}`,kPlan:`${K} had a plan. ${nbName(o.Pet)} was going to be the happiest rabbit there was.`}),Mom:M,Moms:M+"'s",MOM:M.toUpperCase(),KG:o.Sex==="Girl"?"-g":"",SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||""});}
  /* Pepper Is Not a Rex: the three wrong names step aside when the dog really has one of them; same = child and dog are both "she" or both "he", so the dog is named */
  if(g.id==="not-a-rex"){const P=o.PetSex==="Girl"?["she","her","her"]:["he","his","him"],b=o.Sex==="Boy",K=nbName(o.Kid),N=o.Pet,w=k=>N.trim().toLowerCase()===k.toLowerCase(),nm=k=>w(k)?"Duke":k,A=nm("Rex"),B=nm("Prince"),C=nm("Captain"),
      c=b?["he","his","him"]:o.Sex==="Girl"?["she","her","her"]:null,same=c&&c[0]===P[0],nu=!c,long=N.length>8||/\s/.test(N.trim()),nb1=t=>t.split(" ").map(nbName).join(" ");
    Object.assign(o,{Pet:nb1(N),Bloom:nb1(o.Bloom||""),Grandpa:nb1(o.Grandpa||""),pshe:P[0],PShe:cap(P[0]),pher:P[1],phim:P[2],PShe2:"He",she:c?c[0]:K,She:c?cap(c[0]):K,her:c?c[2]:K,NA:A,NB:B,NC:C,nb:B.toLowerCase(),WA:A.toUpperCase(),WB:B.toUpperCase(),WC:C.toUpperCase(),dog:same?"the puppy":P[0],Dog:same?"The puppy":cap(P[0]),Shout:nb1(N.trim()).replace(/\s+/g,"\n"),NS:Math.min(4.2,26.5/(Math.max(...N.trim().split(/\s+/).map(x=>x.length))+2)).toFixed(2),
      Max:w("Max")?"Milo":"Max",Ziggy:w("Ziggy")?"Zoe":"Ziggy",word:/\s/.test(N.trim())?"name":"word",
      Had:(nu?`${K} had thought of it in the first minute.`:`${cap(c[0])}'d had it since the first minute.`)+` But it was a ${long?"quiet":"small"} one, and it wasn't on the list, and nobody had asked.`,
      Told1:nu?`At bedtime, when it was dark, ${K} lay down next to the puppy's basket.`:`At bedtime, when it was dark, ${c[0]} put ${c[1]} mouth next to ${same?"the puppy's":P[1]} ear.`,
      Told2:`${nu?K:cap(c[0])} told ${same?"the puppy":P[2]}, very quietly, so that nobody else would hear.`,
      Knelt1:nu?`${K} didn't run. ${K} knelt down in the wet grass.`:`${K} didn't run. ${cap(c[0])} got down on ${c[1]} knees in the wet grass.`,
      Knelt2:nu?`${K} had told ${P[2]} only once, in the dark.`:`${cap(c[0])}'d told ${same?"the puppy":P[2]} only once, in the dark.`,
      Knelt3:`Maybe ${same?"the puppy had":P[0]+"'d"} been asleep.`,
      Again:`That night, ${K} told ${same?`the puppy again, just to be sure.`:`${P[2]} again, in case ${P[0]} forgot.`}`,
      KG:b?"-b":"",SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||""});}
  if(g.id==="picked-us"){const f=o.Sex==="Girl";Object.assign(o,{he:f?"she":"he",He:f?"She":"He",his:f?"her":"his",him:f?"her":"him",khe:{Girl:"she",Boy:"he"}[o.KidIs]||o.Kid,KHe:{Girl:"She",Boy:"He"}[o.KidIs]||o.Kid,Copy:"the shelter",CopyShort:"the shelter"});}
  if(g.id==="older-than"){const w=String(o.Own||"").trim().replace(/^you[’']re older than\s+/i,"").replace(/[.\s]+$/,"");Object.assign(o,{Own1Text:w?"":"<p>You're older than every phone you've ever told us to put down.</p>",Own2Text:w?`<p>You're older than ${esc(w)}.</p>`:""});}
  /* a class list: K1 to K3 speak in the story, and everybody gets a line of their own when the drawer is emptied */
  if(g.id==="bottom-drawer"){const own={},l=o.Names.split(/[,;\n]+/).map(x=>{const [n,...r]=x.split(":"),w=r.join(":").trim(),k=n.trim();if(k&&w)own[k]=w;return k;}).filter(Boolean).slice(0,30),d=g.fields.find(f=>f.k==="Names").def.split(", ");while(l.length<3)l.push(d.find(x=>!l.includes(x)));
    const row=(n,i)=>`<tr><td>${esc(n)}</td><td>${i>2&&own[n]?esc(own[n]):DRAWER[i]}</td></tr>`,h=Math.ceil(l.length/2),t=(a,k)=>`<table class="drawer${l.length>20?" tight":""}">${a.map((n,i)=>row(n,i+k)).join("")}</table>`;
    Object.assign(o,{Kid:o.Teacher,K1:l[0],K2:l[1],K3:l[2],DrawText:t(l.slice(0,h),0),Draw2Text:t(l.slice(h),h),...signRows(l),Copy:"the classroom",CopyShort:"the classroom"});}
  if(g.id==="not-monday"){const f={"The coffee machine":"the coffee machine","The front door":"the front door","The heater":"the heater"}[o.Fix]||"the printer";const H=esc(o.Honoree),B=esc(o.P2),J={"Watered the plant":["plant","the plant fell over",`It was ${H} who watered it. We thought it was that kind of plant.`,"a plant","The plant drinks on Mondays."],"Remembered birthdays":["cake",`it was ${B}'s birthday, and nothing happened`,`It was ${H} who knew all the birthdays. We thought the cakes just came.`,"birthdays","Birthdays are on the back of this."],"Kept a spare umbrella":["umbrella","it rained",`It was ${H} who kept a spare umbrella by the door. We had each borrowed it, and thought we were the only one.`,"umbrellas","Buy more umbrellas than you think."],"Filled the candy bowl":["candy","the candy bowl was empty. It had never been empty",`It was ${H} who filled it. We thought it was just a deep bowl.`,"candy","Fill the candy bowl when nobody's looking. That's the whole trick."],"Made the coffee":["coffee","there was no coffee. There had always been coffee",`It was ${H} who made it. None of us had ever seen it happen.`,"coffee","Coffee: one more scoop than it says."],"Washed the cups":["cups","there wasn't one clean cup",`It was ${H} who washed them. We thought that was the sink.`,"cups","The cups don't do it by themselves. I checked."]},ks=Object.keys(J),used=[];
    [["At ten",1],["At noon",2],["At four",3]].forEach(([t,i])=>{let k=o["J"+i];if(used.includes(k)||!J[k])k=ks.find(x=>!used.includes(x)&&![1,2,3].some(j=>j>i&&o["J"+j]===x));used.push(k);const j=J[k];Object.assign(o,{["JI"+i]:j[0],[`Job${i}Text`]:`<p>${t}, ${j[1]}.</p><p>${j[2]}</p>`,["JS"+i]:j[3],["JL"+i]:j[4]});});
    Object.assign(o,{Kid:o.Honoree,yearsTxt:yrs(o.Years),fix:f,FixCap:cap(f),Copy:"the office",CopyShort:"the office"});}
  if(g.id==="our-bed"){const A=esc(o.A),B=esc(o.B),m={"The cat":["cat","The Third Country",`<p>Nobody invited the cat. The cat walked across the border one night as if it weren't there.</p><p>The cat now has more land than ${B}.</p>`],"The kids":["kids","The Visitors",`<p>They came in at night, one at a time, with cold feet of their own. They get those from ${A}.</p><p>By morning they had more land than ${B}.</p>`],"Nobody yet":["none","The Middle",`<p>There's some land in the middle where nobody lives.</p><p>${A} and ${B} have each been seen leaving a book there.</p>`]}[o.Mid]||["dog","The Third Country",`<p>Nobody invited the dog. The dog came up one night, just to see what it was like.</p><p>The dog now has more land than ${B}.</p>`];
    Object.assign(o,{Kid:o.B,Owner:`${o.A} ${L("and","y")} ${o.B}`,yearsTxt:+o.Years===1?"year":yrs(o.Years),SideFit:o.B.length>17?"lng":"",MidImg:m[0],MidHead:m[1],MidText:m[2]});}
  /* Two Butterscotches: the face shows on one page, so a mom, an aunt or a grandma gets her own picture there; everybody else is the one in the hood */
  if(g.id==="two-mints")o.GrownImg=/^(my\s+)?(mom|mommy|momma|mum|mummy|mam[aá]|mami|ma|mother|step-?mom|aunt|auntie|aunty|t[ií]a|titi|grandma|grandmother|grammy|grammie|granny|gram|gran|nana|nanny|nonna|abuela|abuelita|oma|sister|big sister|sis)(?![a-zà-ÿ])/i.test(o.Grown)?"m":"";
  if(g.id==="the-year-you-were")o.DryKey=`${o.Sex==="Boy"?"boy":"girl"}-${{Light:"light",Tan:"tan","Deep brown":"deep"}[o.Skin]||"brown"}-${{Black:"black",Blond:"blond",Red:"red"}[o.Hair]||"brown"}`;
  if(o.Skin!==undefined&&o.SkinKey===undefined)o.SkinKey={Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"";
  if(g.parts&&o.Hair!==undefined&&o.HairKey===undefined)o.HairKey={Black:"black",Blond:"blond",Red:"red"}[o.Hair]||(g.id==="big-bedtime"&&/^(Brown|Deep brown)$/.test(o.Skin)?"umber":"brown");
  /* the newer bedtime books (bed:true in gifts.js) */
  if(g.bed){const pet={"A cat":"cat","A teddy bear":"teddy"}[o.Fourth]||"dog",clean=(t,d)=>String(t||"").replace(/["\u201c\u201d]/g,"").replace(/[.,!\s]+$/,"").trim()||d,bed=/^\d+:\d\d$/.test(o.Bed||"")?o.Bed:"8:00",[bh,bm]=bed.split(":"),HR={7:"seven",8:"eight",9:"nine"};
    Object.assign(o,{SkinKey:{Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"",PetImg:pet,TedKey:pet==="teddy"?"teddy":"",PetNose:pet==="teddy"?"Fuzzy.":"Wet.",PetWalk:pet==="teddy"?`And ${o.D} came by one foot.`:`And ${o.D}, who could walk, walked.`,BedOne:`${bh}:${bm==="30"?"31":"01"}`,bedSay:HR[bh]+(bm==="30"?" thirty":" o'clock"),Copy:"Grandma and Grandpa",CopyShort:"Grandma & Grandpa"});
    o.KID=String(o.Kid).toUpperCase();if(o.Grab!==undefined)o.Grab=clean(o.Grab,"Mine");if(o.Night!==undefined)o.Night=clean(o.Night,"Night-night");if(o.Toy!==undefined)o.Toy=clean(o.Toy,"Bunny");}
  if(g.id==="goodnight-warm")Object.assign(o,{FAR:String(o.Far).toUpperCase(),aRoar:String(o.Noise||"A roar").toLowerCase(),meal:String(o.Meal||"Toast").toLowerCase(),Copy:o.Far,CopyShort:o.Far});
  if(g.id==="pretending"){const t=String(o.Snore||"").replace(/[.\s]+$/,"").replace(/^like\s+/i,"")||"a lawn mower";Object.assign(o,{snore:/^(A|An|The|My|Our|Two|Un|Una|El|La|Los|Las|Mi)\s/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t,And:ES&&/^h?i(?!e)/i.test(o.Kid2)?"e":L("and","y"),Copy:o.A,CopyShort:o.A});o.Both=`${o.Kid} ${o.And} ${o.Kid2}`;}
  if(g.mix)mixVars(g,o,given);
  if(g.trio)trioVars(g,o);if(g.trio&&g.cast)castVars(g,o);
  if(g.siblings)siblingVars(g,o);
  if(o.Old!==undefined)o.old=WORDS[+o.Old]||String(o.Old);
  /* "a Nora", "an Al" */
  if(o.Kid)o.aKid=(/^(eu|ew)/i.test(o.Kid)||!/^[aeiou]/i.test(String(o.Kid).normalize("NFD"))?"a ":"an ")+o.Kid;
  /* color choices: a field with lay:"j:pj" paints letter j with the layers hero/pj-<picture>-<color>; its first choice is the color in the picture itself, unless the field has all:true (then that choice has layers too) */
  o.Lays={};g.fields.forEach(f=>{if(f.lay){const [c,p]=f.lay.split(":"),v=o[f.k];o.Lays[c]=v&&(f.all||v!==f.opts[0])&&f.opts.includes(v)?[p,v.toLowerCase().replace(/ /g,"-"),f.one]:[p,""];}});
  if(g.id==="first-everything")o.Lays.q=["gv",{Light:"light",Tan:"tan","Deep brown":"deep"}[o.GiverSkin]||""];/* the hands that hold the book */
  if(g.id==="peanut")o.Lays.o=["ct",{"Black and white":"black","Cream and white":"cream"}[o.Fur]||"",1];
  if(g.id==="what-cat")o.Lays.r=["gr",GRANDS.test(o.Grown)?"gray":""];
  if(g.set==="jobs")o.Lays.g=["gr",o.Gray||"",true];   /* gray hair for a grandparent, over any skin */
  return o;
}
/* One story for each mix of girls and boys (g.mix in gifts.js): who is she, who is he, and the parent. A name nobody typed is a girl's for a girl and a boy's for a boy. */
const MIXN={g:["Nora","June","Mae","Ivy"],b:["Sam","Theo","Leo","Max"]};
const mixOf=(g,are)=>g.mix[Math.max(0,((g.fields.find(f=>f.k==="Are")||{opts:[]}).opts).indexOf(are))]||g.mix[0];
function mixNames(kids,typed){const used=new Set(typed.filter(Boolean).map(x=>x.toLowerCase()));return kids.map((s,i)=>{if(typed[i])return typed[i];const n=MIXN[s].find(x=>!used.has(x.toLowerCase()));used.add(n.toLowerCase());return n;});}
function mixVars(g,o,given){const kids=mixOf(g,o.Are),names=mixNames(kids,kids.map((_,i)=>String(given&&given["Sib"+(i+1)]||"").trim().slice(0,40)));
  kids.forEach((s,i)=>{const n=i+1,w=s==="g"?["she","her","her"]:["he","his","him"];Object.assign(o,{["Sib"+n]:names[i],["K"+n]:names[i],["he"+n]:w[0],["He"+n]:cap(w[0]),["his"+n]:w[1],["His"+n]:cap(w[1]),["him"+n]:w[2]});});
  if(o.Par===undefined)return;
  const HE=/^(dad(dy|a)?|pap(a|i|\u00e1)|pop(s|pa|py)?|father|baba|abba|grand ?(pa|dad|father)|gramps|opa|abuel(o|ito)|uncle\b.*)$/i,SHE=/^(mom(my|ma)?|mam(a|i|\u00e1)|mum(my)?|mother|ma|eomma|umma|grand ?(ma|mom|mother)|gran(ny)?|nana|oma|abuel(a|ita)|aunt(ie)?\b.*)$/i,
    P=o.Par.trim(),d=HE.test(P)||!SHE.test(P)&&o.ParIs==="A dad";
  Object.assign(o,{Par:P,PP:P.toUpperCase(),pp:d?"dad":"mom",pg:GRANDS.test(P)?d?"grandpa":"grandma":d?"dad":"mom",phe:d?"he":"she",phis:d?"his":"her",phim:d?"him":"her",kk:kids[0]==="g"?"girl":"boy",one:kids[0]==="g"?"sister":"brother",many:kids[1]==="g"?"sister":"brother",Owner:P});}
/* "Mom, You're in Trouble!": the story has one version each for one, two and three kids (n:[2] on a spread). The sentences a family picks are made to fit into ours */
function castVars(g,o){o.nn=String(o.kidPics.length);const S=o.kidPics.map(p=>p[1]),used={g:0,b:0},clean=(t,d)=>{t=String(t||"").trim()||d;t=t.replace(/["\u201c\u201d]/g,"'").replace(/(^|[\s(])'/g,"$1\u2018").replace(/'/g,"\u2019").replace(/[.\s]+$/,"");return t.charAt(0).toUpperCase()+t.slice(1)+(/[!?\u2026]\u2019?$|[.]\u2019$/.test(t)?"":".");};
  /* whose example face: a girl's for a girl, a boy's for a boy */o.eg={"front-m":"M"};S.forEach((s,i)=>{o.eg[["front","front-b","front-c","front-d"][i]]=i===2?(g.id==="burnt-one"&&s==="g"?"G":"J"):(s==="g"?g.id==="burnt-one"?"NWG":"NGW":"SLT")[used[s]++];o["bro"+(i+1)]=s==="g"?"sister":"brother";});/* the photo spots of kids this family doesn't have are hidden, but their labels still need words */["second","third","fourth"].forEach((w,i)=>{if(!o["K"+(i+2)])o["K"+(i+2)]=`the ${w} child`;});
  o.PAR=o.Par.toUpperCase();
  if(g.id==="burnt-one"){const d=o.pp==="dad",b=/birthday/i.test(o.Day||"");if(d)o.eg["front-m"]="D";Object.assign(o,{pd:d?"-d":"",TitleK:Math.min(1,11/(o.Par.length+6)).toFixed(3),Phe:cap(o.phe),PHE:o.phe.toUpperCase(),Day:b?`${o.Par}\u2019s birthday`:d?"Father\u2019s Day":"Mother\u2019s Day",Happy:b?"Happy birthday":d?"Happy Father\u2019s Day":"Happy Mother\u2019s Day"});return;}
  o.TitleK=Math.min(1,11.5/(o.Par.length+8)).toFixed(3);const own=manyOf(o.Does),def=manyOf(g.fields.find(f=>f.k==="Does").def);o.C1=clean(own[0],def[0]);o.C2=clean(own[1],def.find(x=>x!==own[0]));
  o.Night="when "+String(o.Night||"").trim().replace(/^when\s+/i,"");o.Fall=String(o.Fall||"The swing").toLowerCase();o.fk=/bar/.test(o.Fall)?"bars":/slide/.test(o.Fall)?"slide":"swing";o.Sub=o.nn==="1"?`${o.K1} asks the questions. ${o.K1} also has the spoon.`:`${o.K1} asks the questions. ${o.K2} has the spoon.${+o.nn>2?` ${o.K3} has the flashlight.`:""}${+o.nn>3?` ${o.K4} has the animals.`:""}`;}
/* The Family Epic trips: one to three children (four in "Mom, You're in Trouble!"), any mix, oldest first. A, B and C are three jobs in the story; with fewer children one child has more than one. kidPics and a, b, c name their drawings. */
function trioVars(g,o){const kids=mixOf(g,o.Are),n=kids.length,N=kids.map((_,i)=>o["K"+(i+1)]),P=kids.map((s,i)=>`${i+1}${s}`),at=[[0,0,0],[0,1,1],[0,1,2],[0,1,2]][n-1];
  o.SibCount=String(n);o.Kids=N.length<2?N[0]:N.slice(0,-1).join(", ")+" and "+N[n-1];o.kidPics=P;P.forEach((p,i)=>{o["s"+(i+1)]=p[1];});
  ["A","B","C"].forEach((k,i)=>{o[k]=N[at[i]];o[k.toLowerCase()]=P[at[i]];});o.sk=o.SkinKey?"-"+o.SkinKey:"";}
/* Sibling books: two to five children, oldest first. Sib2 and KL are the same child in a family of two, so in the stories those two never talk to each other. */
function siblingVars(g,o){const n=Math.max(2,Math.min(5,g.sibSize||parseInt(o.SibCount,10)||3)),ks=[1,2,3,4,5].slice(0,n).map(i=>o["Sib"+i]),list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
  const clean=(t,d)=>String(t).replace(/["\u201c\u201d]/g,"").replace(/[.,\s]+$/,"").trim()||d,low=t=>/^(A|An|The|My|Our|His|Her|Their|Two|Three)\s/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;
  Object.assign(o,{nn:String(n),n:WORDS[n],n1:WORDS[n+1],Kids:list(ks),Rest:list(ks.slice(1)),KL:ks[n-1],Kid:list(ks),Copy:"Grandma and Grandpa",CopyShort:"Grandma & Grandpa",
    SignLines:ks.map(k=>`<span><i></i>${esc(k)}</span>`).join(""),RemMid:n>2?esc([`${ks[1]} remembered who threw up.`,`${ks[2]} remembered whose hat blew away.`,`${ks[3]} remembered a bucket, and what it was for.`].slice(0,n-2).join(" ")):"They both remembered who threw up.",
    /* the middle children share the lines out: P is the third child and Q the fourth, and in a smaller family both are the second. The last child (KL) never talks to P, Q or Sib2 on a page, because with two children they are the same one. */
    P:n>3?ks[2]:ks[1],PN:n>3?"3":"2",Q:n>4?ks[3]:ks[1],QN:n>4?"-4":"",...(c=>({C1:c[0],C2:c[1],C3:c[2]}))(n>2?ks.slice(-3):[ks[1],ks[0],ks[1]]),
    Jobs:(n<3?[["Crayon",0],["Lookout and flashlight",1]]:[["Crayon",0],["Lookout",1],...(n>3?[["Pillows",2]]:[]),...(n>4?[["Snacks",3]]:[]),["Flashlight",n-1]]).map(([j,i])=>`${j}: ${esc(ks[i])}.`).join("<br>"),
    HandsSay:ks.slice(0,-1).join(", ")+", me",PointRest:n<3?ks[1]:ks.slice(1,-1).join(", and at ")+", and at "+ks[n-1],GoodNights:ks.map(k=>"Good night, "+k).join(". "),KLUp:ks[n-1].toUpperCase(),
    /* E1 to E4 are the older ones (never the youngest); in a small family they are the same child more than once */
    E1:ks[0],E2:n>2?ks[1]:ks[0],E3:n>3?ks[2]:ks[0],E4:n>4?ks[3]:n>2?ks[1]:ks[0],Elders:list(ks.slice(0,-1)),
    KidsBoone:list(ks.concat("Boone")),TheyWait:n>2?"They wait":ks[0]+" waits",NoGo:n>2?"nobody went":ks[0]+" didn't go",WaitLast:n>2?"They were":ks[0]+" was",
/* the running page and the last page share their lines between the left and the right side */
    ...((run,wait)=>{const L=n<3?0:n<4?1:2;return {ComingL:run.slice(0,L).join(" "),ComingR:run.slice(L).join(" "),WaitL:wait.slice(0,2).join(" "),WaitR:wait.slice(2).map(t=>t+" ").join("")};})(
      [`${ks[0]} let go of the swing.`,`${ks[1]} climbed down from the bars.`,`${ks[2]} came out of the tunnel backward.`,`${ks[3]} got off the seesaw, and the other end came down.`].slice(0,n-1),
      [`${ks[0]} leaned on the light pole.`,`${ks[1]} sat down on the curb.`,`${ks[2]} counted cars.`,`${ks[3]} practiced whistling.`].slice(0,n-1)),
    DidTitle:n<4?ks[0]+" Did It. "+ks.slice(1).map(k=>`So Did ${k}.`).join(" "):`${ks[0]} Did It. So Did ${list(ks.slice(1))}.`,
    Glue:ks.slice(0,-1).map((k,i)=>`${k} did the ${["head","wings","feet","neck"][i]}.`).join(" ")+` ${ks[n-1]} did the tail.`,
    NoShoe:ks.slice(0,-1).map(k=>k+" didn't have it.").join(" "),
    LeftThings:ks.slice(0,-1).map((k,i)=>`${k}'s ${["hat was in the bread box","book was behind the clock","toothbrush was in the piano","other sock was on the lamp"][i]}.`).join(" "),
    SoDid:ks.slice(0,-1).map(k=>`"So did I," said ${k}.`).join(" ")});
  if(g.id==="each-other"){o.Rel="each other";o.BookTitle=`${o.Kids}, According to Each Other`;for(let j=0;j<13;j++){const a=j%n;o["X"+j]=ks[a];o["Y"+j]=ks[(a+1+Math.floor(j/n)%(n-1))%n];}}
  if(o.Skin!==undefined)o.SkinKey={Tan:"tan",Brown:"brown","Deep brown":"deep"}[o.Skin]||"";
  if(o.Loud1!==undefined){[1,2,3,4,5].forEach(i=>{const t=clean(o["Loud"+i],"yelling");o["Loud"+i]=/^[A-Z][a-z]/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;});o.LoudAll=list(ks.map((k,i)=>`${k} ${o["Loud"+(i+1)]}`));}
  if(o.Always!==undefined)o.always=clean(o.Always,"In a minute");
  if(o.Makes!==undefined)o.makes=low(clean(o.Makes,"pancakes"));
  if(o.Slow!==undefined){o.slow=clean(o.Slow,"slowpoke");if(/^[A-Z][a-z]/.test(o.slow))o.slow=o.slow.charAt(0).toLowerCase()+o.slow.slice(1);o.SlowCap=cap(o.slow);o.SlowT=o.slow.replace(/(^|\s)\w/g,c=>c.toUpperCase());}
  if(o.Leave!==undefined)o.Leave=cap(clean(o.Leave,"Well, we should get going"));
  if(o.Bake!==undefined)o.bake=low(clean(o.Bake,"cake"));
  if(o.Treat!==undefined)o.treat=low(clean(o.Treat,"ice cream"));
  if(o.Joke!==undefined)o.JokeCap=cap(clean(o.Joke,"soup pants"));
  if(o.Went!==undefined)o.went=low(clean(o.Went,"the lake"));}
/* the spreads of a ready-made story for this family (a spread marked n is only for that many children) */
/* photoLast: the title page has the name in it and is page 1, and the family's photo stands on the last page. Saves two pages. */
/* the preview of a book with photo spots shows its first pages as they print: the name page, then the photo page across from the title */
/* titled (Jian, Dec 28: "I mean the left page, it should say something"): the title page is page 1, and the giver's message lies across from "This book belongs to" */
const titled=g=>!!(g.spots&&g.sample.titled);
const previewSpreads=(g,o)=>{const S=storySpreads(g,o),name={cls:"os-name",html:`<p>${g.id==="step-over"?L("In memory of","En memoria de"):L("This book belongs to","Este libro es de")}</p><p class="nm">${o.Owner?"{Owner}":"{Kid}"}</p>${ageLine(o)}`,last:1};return !g.spots?S:g.sample.photoLast?[...S,[{ded:1},{html:""}],...(g.sample.back?[[Object.assign({shut:true},backPage(g))]]:[])]:[...(titled(g)?[S[0],[{ded:1},name]]:[[S[0][0],name],[{ded:1},S[0][1]]]),...S.slice(1),...(g.end?[[{end:"photo"},{end:"words"}]]:[]),...(g.sample.back?[[Object.assign({shut:true},backPage(g))]]:[])];};
/* the book as it lies on the table (Jian, Dec 28: "This left page is the cover right? Then what's actually on the left page?"): closed, front cover up;
   then the inside of the cover, which the printer leaves white (help.lulu.com, "Hardcover endsheets"), across from page 1 */
/* the page count we sell (priceNote, or pagesBy for 2 to 5 children), two more when the family's closing photo or words don't fit in it. The same sum as `want` in tools/print/story-book.html */
const soldPages=(g,o)=>{const g0=G.find(x=>x.id===g.id)||g,want=(g0.pagesBy&&g0.pagesBy[o.nn])||+(/(\d+) (?:pages|páginas)/.exec(g0.priceNote)||[,24])[1],add=endUsed(g)?2:endKept(g)?1:0,told=(g.sample.photoLast?1:3)+2*(storySpreads(g,o).length-1)+add;return add&&told>=want?told+1:want;};
/* a book shown by assets/book.js as a sample: pairs of pages in the whole printed book, from the page count we sell where it is fixed */
const wholeOf=(g,b)=>{const m=/(\d+)[ -]p(?:age|ágina)/.exec((G.find(x=>x.id===g.id)||g).priceNote);return m&&!g.team?m[1]/2:b.spreads.length;};
const wholeBook=(g,o)=>{const [first,...rest]=previewSpreads(g,o);return [[Object.assign({},first[0],{shut:"front"})],/* nothing can be printed on the inside of the cover, so page 1 is shown alone */titled(g)?[Object.assign({},first[1],{shut:"page"})]:[{inside:true},first[1]],...rest];};
/* the drawn back cover (Jian, Dec 28: "don't we need to design cover too? Front and back"): sample.back = a page with a picture, the words are g.back.
   In the sample it comes last and alone, as the closed book (Jian, Dec 28: "Can we see the back cover too?"): next to another page it read as one more inside page */
const backPage=g=>Object.assign({at:"t",html:`<p class="bk-say">${ES&&g.backEs||g.back}</p>`,hdAt:"back"},g.sample.back);
const ageLine=o=>o.Old?`<p class="yr">${L(`Age ${esc(o.Old)}`,`${esc(o.Old)} año${+o.Old===1?"":"s"}`)}</p>`:"";
/* A treasury (parts:[{id,map}]): several finished stories in one book. Its own spreads are [cover, title], then one spread before each story and one after the last.
   map says which of its answers each story's field gets ("=Dad" is a fixed one); a field that isn't in map takes the answer with the same key, or else the story's own example.
   Each story keeps its pictures, colors and letters, and its photo and word spots, under new keys, so two stories never share one. */
const PARTC=new WeakMap(),pkey=(i,k)=>`p${i}_${k}`;
/* a story whose own book has real heads now, told inside a treasury with its first pictures, where the whole child is drawn (book.drawn) */
const drawnBook=b=>{const d=b.drawn;if(!d)return b;const pg=x=>{if(!x.img)return x;const {on,...y}=x,no=d.plain.includes(x.img);return Object.assign(y,no?{}:{img:x.img+"{KidLook}",whole:true,lay:"sj"},(d.more||{})[x.img],(d.more||{})[x.img+"-"+x.wide]);};
  return Object.assign({},b,{id:d.id,drawn:null,looks:d.looks,kidp:null,face:null,edge:undefined,fields:[...b.fields.map(f=>Object.assign({},f,(d.fix||{})[f.k])),...d.fields],spots:b.spots.filter(x=>x.aim!=="head"&&!/^skin/.test(x.k)),sample:Object.assign({},b.sample,{back:undefined,spreads:b.sample.spreads.map(s=>{const t=s.map(pg);/* up = its words stand at the end of the left page */if(t[1]&&t[1].up)[t[0].html,t[1].html]=[t[0].html+t[1].html,undefined];return t;})})});};
function partsOf(g){if(g.partList)return g.partList;if(PARTC.has(g))return PARTC.get(g);
  const l=g.parts.map((p,i)=>{const b=drawnBook(esGift(G.find(x=>x.id===p.id))),sp=(b.spots||[]).filter(x=>x.k!=="ded"&&!(b.end&&b.end.k===x.k)),ks=new Set(sp.map(x=>x.k)),
    kk=t=>t.replace(/\{(w|ph):(\w+)\}/g,(m,a,k)=>`{${a}:${ks.has(k)?pkey(i,k):k}}`).replace(/\{if:(\w+)\|/g,(m,k)=>`{if:${ks.has(k)?pkey(i,k):k}|`),
    page=x=>Object.assign({},x,{part:i},x.html?{html:kk(x.html)}:{},x.ph?{ph:x.ph.map(u=>Object.assign({},u,{k:ks.has(u.k)?pkey(i,u.k):u.k}))}:{});
    return {map:p.map||{},g:Object.assign({},b,{spots:sp.map(x=>Object.assign({},x,{k:pkey(i,x.k)}))}),spreads:b.sample.spreads.map(s=>s.map(page))};});
  PARTC.set(g,l);return l;}
/* the stories' spots join the treasury's own list, with their names and notes in the treasury's words */
G.filter(g=>g.parts&&!g.partSpots).forEach(g=>{g.partSpots=true;const add=partsOf(g).flatMap(q=>{const w=t=>typeof t==="string"?t.replace(/\{(\w+)\}/g,(m,k)=>{const v=q.map[k];return v===undefined?m:v[0]==="="?v.slice(1):`{${v}}`;}):t;
    return q.g.spots.map(x=>Object.assign({},x,x.frame?{frame:`../${q.g.id}/${x.frame}`}:{},Object.fromEntries(["name","nameEs","note","noteEs","def","defEs"].map(k=>[k,w(x[k])]))));});
  const e=g.spots.findIndex(x=>g.end&&x.k===g.end.k);g.spots.splice(e<0?g.spots.length:e,0,...add);});
const partVars=(g,o)=>partsOf(g).map(q=>V(q.g,Object.fromEntries(q.g.fields.map(f=>{const m=q.map[f.k];return [f.k,m===undefined?(g.fields.some(x=>x.k===f.k)?o[f.k]:undefined):m[0]==="="?m.slice(1):o[m]];}).concat(o.TuckIs?[["TuckIs",o.TuckIs]]:[]))));   /* TuckIs also goes to a story that doesn't ask it, so the one who reads is the same person in all of them */
const partBase=(g,p,base)=>base.replace(/[^/]+\/$/,partsOf(g)[p.part].g.id+"/");
/* the look of the book a page belongs to */
const lookOf=(g,p)=>g.parts&&p&&p.part!==undefined?partsOf(g)[p.part].g:g;
const storyCls=(g,p)=>{const b=lookOf(g,p),m=b.sample;return ["bedtime","night-book",m.big&&"big-words",m.day&&"day-book",m.bleed&&"bleed-book",m.look&&m.look+"-book",(b.bed||m.paper)&&"bk-"+b.id].filter(Boolean).join(" ");};
const storySpreads=(g,o)=>g.parts?g.sample.spreads.flatMap((s,i)=>i?[s,...(partsOf(g)[i-1]||{spreads:[]}).spreads]:[s]):g.siblings||g.cast?g.sample.spreads.filter(s=>!s[0].n||s[0].n.includes(+o.nn)):g.sample.spreads;
const V=(g,given)=>{const o=ES?HHEs.vars(g,vars(g,given)):vars(g,given);if(g.parts)o.PV=partVars(g,o);return o;};
/* The short way into a ready-made story (Jian, Dec 25): the order page asks only for g.quick.ask (the list is at the end of gifts.js), and the pages say "my teacher" or "the dog"
   where nobody gave a name. short() returns the book as it stands with the answers so far. The order page, the preview and tools/print all go through it, so they can't differ. English only. */
const quickOn=g=>!!g.quick&&!ES,told=(given,k)=>String(given&&given[k]!=null?given[k]:"").trim()!=="";
function bareJson(x,rules){let t=JSON.stringify(x);const js=y=>JSON.stringify(y).slice(1,-1);
  rules.forEach(([a,b])=>{const A=js(a),B=js(b),one=/^\{\w+\}$/.test(a);let out="",at=0,i;while((i=t.indexOf(A,at))>=0){out+=t.slice(at,i)+(one&&/(:"|>|\\"|“|[.!?](\\"|”)?\s)$/.test(t.slice(Math.max(0,i-8),i))?B.charAt(0).toUpperCase()+B.slice(1):B);at=i+A.length;}t=out+t.slice(at);});return JSON.parse(t);}
function short(g,given){if(!quickOn(g))return g;
  const q=g.quick,pick=k=>told(given,k)?given[k]:(g.fields.find(f=>f.k===k)||{}).def,
    rules=(bare,map)=>Object.keys(bare).filter(k=>{const m=map[k]||k;return m[0]!=="="&&!told(given,m);}).flatMap(k=>bare[k].map(([a,b])=>[a,b.replace(/@(\w+)/g,(m,w)=>String(pick(w)).replace(/^An? /,"").toLowerCase())])),
    parts=(g.parts||[]).map(x=>{const b=G.find(y=>y.id===x.id),q=b.quick||b.drawnQuick;return q?rules(q.bare,x.map||{}):[];}),
    own=rules(q.bare,{}).concat(parts.flatMap((l,i)=>l.map(([a,b])=>[a.replace(/\{(\w+)\}/g,(m,k)=>`{${(g.parts[i].map||{})[k]||k}}`),b]))),
    x=bareJson({title:g.sample.title,spreads:g.sample.spreads,back:g.back||"",spots:g.spots||null},own),alone=k=>(own.find(r=>r[0]===`{${k}}`)||[])[1];
  const c=Object.assign({},g,{sample:Object.assign({},g.sample,{title:x.title,spreads:x.spreads}),back:x.back,
    fields:g.fields.filter(f=>f.type!=="number"||q.ask.includes(f.k)||told(given,f.k)).map(f=>!told(given,f.k)&&!f.type&&alone(f.k)?Object.assign({},f,{def:alone(f.k)}):f)});
  /* our words stay on the first page also without a photo, so it is never empty; the two pages at the end are there only once they have something on them */
  if(x.spots)c.spots=x.spots.map(s=>s.k==="ded"&&s.max?Object.assign(s,{keep:true}):s);
  if(!endUsed(g))delete c.end;
  if(g.parts)c.partList=partsOf(g).map((y,i)=>Object.assign({},y,bareJson({spreads:y.spreads},parts[i]),{g:Object.assign({},y.g,{spots:bareJson(y.g.spots,parts[i])})}));
  return c;}
/* a field for the fourth child is no use to a family of three */
const kidIn=(f,given)=>{const n=/^(?:Sib|Loud)(\d)$/.exec(f.k);return !n||+n[1]<=+(given.SibCount||3);};
/* a text that is in the story but isn't known to be true: the family sees it named as ours, and can change it */
const oursLeft=(g,given)=>g.fields.filter(f=>!f.type&&kidIn(f,given)&&!told(given,f.k)&&!g.quick.ask.includes(f.k)&&!g.quick.bare[f.k]&&!(g.parts||[]).some(p=>{const b=G.find(y=>y.id===p.id),m=p.map||{},q=b.quick||b.drawnQuick;return q&&Object.keys(q.bare).some(k=>(m[k]||k)===f.k);}));
/* a name with a hyphen stays on one line */const nbName=n=>/-/.test(n)&&n.length<19?n.replace(/-/g,"\u2060-\u2060"):n;
const fill=(s,o)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>k in o?esc(o[k]):m);
function art(key,arg){const x=artRaw(key,arg);return ES?HHEs.art(x):x;}
function artRaw(key,arg){if(!key)return"";const m=/^cake(\d+)$/.exec(key);if(m)return A.cake(+m[1]);if(key==="cake")return A.cake(5);return A[key]?A[key](arg):"";}

/* ---------- dates ---------- */
const DAY=864e5;
const today=()=>{const d=new Date();d.setHours(12,0,0,0);return d;};
const fmt=d=>d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const parse=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");return m?new Date(+m[1],+m[2]-1,+m[3],12):null;};
/* No delivery or arrive-by dates anywhere on the site (Jian, Nov 27): no estimates, no start-by dates, no countdowns. */

/* ---------- what we sell, by category ----------
   The home page (tiles, shelves, filter buttons) and the header all read this list, in this order: most likely to sell first (Jian, Dec 23).
   Nothing has sold yet, so the order comes from what sells at the big personalized-book shops. Change it here once we have our own orders.
   A book lands on the shelf of its `set`; `has` catches the ones without one. `lead` go first, and may also borrow a book from another shelf.
   extra = something on the shelf that isn't a book in gifts.js. nav = its name in the header. after = our own pages for the days it is bought for. */
/* a book made from another one (like, in gifts.js) goes by the same entry in every list by id */
const likes=m=>{G.forEach(g=>{if(g.like&&m[g.like]&&!m[g.id])m[g.id]=m[g.like];});return m;};
const SHELVES=[
 {id:"bedtime",name:"Bedtime stories",nav:"Bedtime",line:"Finished stories for kids up to 10 who say they're not tired. Their name is in it all the way through. How old is yours?",pic:"goat-reason",show:7,ages:[[0,2],[3,4],[5,6],[7,10]],lead:["goat-reason","keys-asleep","old-house","eight-oh-one","goodnight","big-bedtime","heard-half"],has:g=>!g.set&&/bedtime/i.test(g.forLine)},
 {id:"birthday",name:"Birthdays",nav:"Birthdays",line:"A funny story about the year they just had, with their name and face in it. One photo is enough. How old will they be?",pic:"youre-welcome",lead:["youre-welcome","kid-parade","coming-this-way","do-it","knock-knock","but-why","who-took-six","museum","crowd","true-kid","found-a-hand","fridge-gallery"],show:3,sets:["birthday"],after:[["party-gift","Going to a party?"]],turning:true},
 {id:"parents",name:"Mom & Dad",nav:"Mom & Dad",line:"Gifts for Mother's Day, Father's Day or a birthday. From the kids who live there, or the ones who moved out and don't call back.",pic:"in-my-words",lead:["in-my-words","you-were-there","mom-in-trouble","burnt-one","same-age","call-back","voted-to-keep"],sets:["parents"],after:[["mothers-day","Mother's Day"],["fathers-day","Father's Day"]]},
 {id:"couples",name:"Couples",nav:"Couples",line:"For a husband, a wife, a partner, or the parents who still can't agree on how they met.",pic:"two-sides",lead:["two-sides","you-asleep","our-words"],sets:["couples"],after:[["valentines","Valentine's Day"],["paper-anniversary","1st anniversary"]]},
 {id:"art",name:"Art gallery",nav:"Art gallery",line:"The refrigerator is full. Put their drawings in a hardcover book, in an online gallery for the grandparents, or on the wall all year.",pic:"fridge-gallery",lead:["fridge-gallery"],has:g=>g.id==="fridge-gallery",
  extra:[{href:"gallery/maya.html",pic:"art-gallery",name:"The online art gallery",line:"Every drawing framed in one place, with a private link to share.",price:"Included",small:"with the art book",count:"1 gallery"},{href:"calendar.html",pic:"calendar",name:"The art calendar",line:"Twelve of their drawings, one for each month.",price:"$39",small:"$29 with the art book",count:"1 calendar"}],after:[["art-box","Save their art all year, free"]]},
 {id:"baby",name:"New baby",nav:"New baby",line:"For the one who just got here, and the one who was here first.",pic:"welcome-baby",lead:["first-everything","welcome-baby","stork","big-sibling","nothing-to-see","bear-smaller","clang","other-sock","wave","first-big-bedtime"],sets:["baby"]},
 {id:"fairy-tales",name:"Fairy tales",line:"The old stories, with your child in the middle of them, asking what everybody always wanted to ask.",pic:"put-him-back",lead:["put-him-back","in-the-hair","three-houses","terribly","uh-oh","sit-down","fairest","still-up","mitten-fits","never-bremen"],has:g=>g.tale||g.id==="red-knew"||g.id==="crumbs-home"},
 {id:"jobs",name:"Dream jobs",line:"Not someday. In these books your child already has the job, and the hat.",pic:"needs-something",lead:["doctor-now","not-yet-hose","needs-something","lost-grown-ups"],sets:["jobs"]},
 {id:"hard-things",name:"Big feelings & firsts",line:"You've explained it forty times. Here's a funny story about it, with something to practice at the end.",pic:"loudest-no",lead:["loudest-no","best-loser","night-shift"],has:g=>!g.set&&g.sample&&g.sample.night&&!/bedtime/i.test(g.forLine)},
 {id:"pets",name:"Pets",line:"Their side of it, and yours. A puppy with too many names, cats, one loud guinea pig, a rabbit who gives nothing away, and a dragon of about a foot.",pic:"our-pet",lead:["not-a-rex","what-cat","clover-happy","peanut","has-a-dragon","our-pet","socks"],sets:["pets"]},
 {id:"siblings",name:"Siblings",nav:"Siblings",line:"Two to five kids in one book. Everybody's name is in it, so nobody can say you forgot them.",pic:"very-old",lead:["very-old","each-other","oldest-quits"],sets:["siblings"]},
 {id:"grandparents",name:"Grandparents",line:"Their stories written down, even the ones you've heard, or a book to read to the grandkids.",pic:"grandpas-stories",lead:["grandpas-stories","old-house","a-pear","in-my-words"],sets:["grandparents"]},
 {id:"family",name:"The whole family",line:"One book for everybody who lives there. Who gets to keep it is up to you.",pic:"family-epic",lead:["family-epic","our-words"],sets:["trip","group"],has:g=>!g.set},
 {id:"coach",name:"Coaches",nav:"Coaches",line:"One book for each sport: a page for each kid on the team, from the whole team. The coach has enough mugs.",pic:"thank-you-coach",show:10,lead:["coach-basketball","coach-soccer","thank-you-coach","coach-football","coach-flag-football","coach-softball","coach-cheer","coach-volleyball","coach-hockey","coach-lacrosse"],sets:["coach"],sport:true},
 {id:"thanks",name:"Teachers & graduates",nav:"Teachers & graduates",line:"For the end of a school year or a job. They have enough mugs, too.",pic:"everybodys-here",show:6,lead:["everybodys-here","tell-you-something","again","far-youve-come","from-all-of-us"],sets:["teacher","graduation"],after:[["teacher","Teacher thank-you"],["farewell","Farewells"]]},
 {id:"memory",name:"In memory",line:"For a family missing somebody, on two legs or four.",pic:"in-loving-memory",lead:["in-loving-memory","our-pet"],sets:["memory"]}
];
/* Birthdays by age (Jian, Dec 25: a dropdown with 0, 1 ... 10, and then 11...120, typed like that). age -> the books made for it, best first; a draft doesn't count.
   Every age has an address: index.html#age-1 to #age-10, and #age-11 for everybody older. The birthday shelf answers it.
   0 is a new baby, already born (Jian, Dec 30: "don't put baby shower here, because how would you have a baby's photos during a baby shower?"). No book is offered for a shower anywhere. Every row of ages is numbers only, and the words come after the tap. index.html#age-0; the older #baby-shower still opens it. Only books with a drawing on nearly every spread go there: nobody pays $40 for a lot of words and one picture. */
const AGE_BOOKS={0:["first-everything","stork","other-sock","everybodys-nose"],1:["coming-this-way","found-a-hand"],2:["do-it"],3:["but-why"],4:["kid-parade"],5:["knock-knock"],6:["youre-welcome"],7:["who-took-six"],8:["museum"],9:["crowd"],10:["ten-years"]},
 OLDEST=120; /* where the dial ends (Jian). The oldest age ever verified is 122: Jeanne Calment (Guinness World Records) */
/* The four big categories (Jian, Dec 25: "there should be only 4 big categories, under which we can see more collections"). They make the menu, the four tiles on the home page and the filter buttons.
   in = the shelves inside, in the order shown; a shelf without books stays out by itself. parts = collections that are only a part of one shelf: [name, `set` in gifts.js].
   A category with one collection is a plain link to it. New collections (birthdays by age, a coach's sport) go in here, never as a fifth category. Art gallery stays near the top of Kids: Jian looked for it twice. */
const GROUPS=[
 {id:"birthday",name:"Birthdays",pic:"youre-welcome",in:["birthday"],ages:true},
 {id:"for-kids",name:"Kids",pic:"goat-reason",in:["bedtime","art","siblings","hard-things","jobs","fairy-tales"]},
 {id:"for-family",name:"Family",pic:"stay-there",in:["parents","couples","grandparents","baby","family","pets","memory"]},
 {id:"thanks",name:"Coaches & teachers",pic:"thank-you-coach",in:["coach","thanks"],parts:[["Coaches","coach"],["Teachers","teacher"],["Graduates","graduation"]]}
];
/* from-all-of-us shares a set with a family book, but it is for a coworker or a coach */
const homeShelf=g=>g.id==="from-all-of-us"?"thanks":(SHELVES.find(s=>s.sets&&s.sets.includes(g.set))||SHELVES.find(s=>s.has&&s.has(g))||SHELVES.find(s=>s.id==="family")).id;
/* books with the family's own heads, cut out of their photos, come first in every collection (Jian, Jan 1, 2027: they "feel much more personalized"). Nothing to fill in: a book counts as soon as it has a photo spot for a head, and a coach book always has the team's. */
const realHeads=g=>g.set==="coach"||photoSpots(g).some(s=>s.aim==="head"||s.aim==="hood"),headsFirst=l=>[...l].sort((a,b)=>realHeads(b)-realHeads(a));
const onShelf=s=>{const l=s.lead.map(id=>G.find(g=>g.id===id)).filter(Boolean);return headsFirst(l.concat(G.filter(g=>homeShelf(g)===s.id&&!l.includes(g))));};
/* the collections of a big category: {name, shelf, href}. On the home page the links stay on the page. */
const homeUrl=h=>`${document.getElementById("shelves-a")?"":root+"index.html"}${h}`;
const collections=c=>c.ages?[...Object.keys(AGE_BOOKS).map(n=>n==="0"?{name:"0",label:"0, books for a new baby",shelf:"birthday",href:homeUrl("#age-0")}:{name:n,label:`Birthday books for age ${n}`,shelf:"birthday",href:homeUrl(`#age-${n}`)}),{name:`11...${OLDEST}`,label:`11...${OLDEST}, birthday books`,shelf:"birthday",href:homeUrl("#age-11")}]:c.parts?c.parts.map(([name,set])=>({name,shelf:c.in.includes(set)?set:c.in[c.in.length-1],href:homeUrl(`?for=${set}#gifts`)})):c.in.map(id=>SHELVES.find(s=>s.id===id)).filter(s=>s&&onShelf(s).length).map(s=>({name:s.nav||s.name,shelf:s.id,href:homeUrl("#"+s.id)}));
const menu=()=>GROUPS.map(c=>{const l=collections(c);return l.length<2?`<a href="${l[0].href}" data-shelf="${l[0].shelf}">${esc(c.name)}</a>`:
  `<div class="nav-g"><button type="button" aria-expanded="false" aria-controls="nav-${c.id}" data-shelf="${l[0].shelf}">${esc(c.name)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button><div class="nav-p" id="nav-${c.id}" hidden><div class="nav-l${c.ages?" ages":""}">${c.ages?"<span>How old are they turning?</span>":""}${l.map(x=>`<a href="${x.href}" data-shelf="${x.shelf}"${x.label?` aria-label="${x.label}"`:""}>${esc(x.name)}</a>`).join("")}<a class="nav-all" href="${homeUrl("#gifts")}">All books</a></div></div></div>`;}).join("")+`<a class="nav-all" href="${homeUrl("#gifts")}">All books</a>`;
/* The menu button on the left, the cart and the account (Jian, Dec 30: "account icon and cart icon", "a hamburger menu ... on the left-hand side").
   On phones the menu takes the place of the row of categories; on computers the row stays. The account shows only where signing in works: in the shop (window.HHShop). */
const inside=()=>/(?:^|; )hh-in=1/.test(document.cookie),inCart=()=>SHOP&&+localStorage.getItem("hh-cart")||0;
const ICON={menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',cart:'<path d="M3 4h2.2l2.3 11h10l2-8H6"/><circle cx="9" cy="19" r="1.4"/><circle cx="16" cy="19" r="1.4"/>',me:'<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.6-4 3.5-6 7.2-6s6.6 2 7.2 6"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const burger=()=>`<button type="button" class="hd-i hd-menu" aria-haspopup="dialog" aria-label="${ES?"Abrir el menú":"Open the menu"}">${ico("menu")}</button>`;
const cartSays=n=>ES?`Carrito, ${n} ${n===1?"libro":"libros"}`:n?`Cart, ${n} ${n===1?"book":"books"}`:"Cart, empty";
const icons=()=>`<div class="hd-r">${SHOP?`<a class="hd-i hd-me${inside()?" on":""}" href="${root}account.html" aria-label="${inside()?"Your account":"Sign in"}">${ico("me")}</a>`:""}<a class="hd-i hd-cart" href="${root}cart.html" aria-label="${cartSays(inCart())}">${ico("cart")}<b${inCart()?"":" hidden"}>${inCart()}</b></a></div>`;
function side(){
  const li=(href,t,x="")=>`<li><a href="${href}"${x}>${esc(t)}</a></li>`,en=ES?' lang="en" hreflang="en"':"";
  const books=ES?`<ul>${li(root+"es.html#libros","Todos los libros")}${li(root+"es.html#como","Cómo funciona")}</ul>`:
    GROUPS.map(c=>{const l=collections(c);return l.length<2?`<ul>${li(l[0].href,c.name)}</ul>`:`<details name="side"><summary>${esc(c.name)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></summary>${c.ages?"<p>How old are they turning?</p>":""}<ul${c.ages?' class="ages"':""}>${l.map(x=>li(x.href,x.name,x.label?` aria-label="${x.label}"`:"")).join("")}</ul></details>`;}).join("")+`<ul>${li(homeUrl("#gifts"),"All books")}</ul>`;
  return `<dialog class="side" aria-label="${ES?"Menú":"Menu"}"><div class="side-top"><a class="btn" href="${root}${ES?"es.html#libros":"choose.html"}">${ES?"Empieza tu libro":"Start your book"}</a><button type="button" class="hd-i" data-side="x" aria-label="${ES?"Cerrar el menú":"Close the menu"}">${ico("x")}</button></div>
  ${SHOP?`<section><h2>Your account</h2><ul>${inside()?li(root+"account.html","Your orders"):li(root+"account.html","Sign in")}${li(root+"cart.html","Your cart")}</ul></section>`:""}
  <section><h2>${ES?"Libros":"Books"}</h2>${books}</section>
  <section><h2>${ES?"Ayuda":"Help"}</h2><ul>${li(root+"contact.html","Message us",en)}${ES?"":li(homeUrl("#how"),"How it works")+li(homeUrl("#faq"),"Questions")}${li(root+"help.html#shipping","Shipping",en)}${li(root+"help.html#changes","Changes and refunds",en)}${li(root+"help.html#photos","Your photos and privacy",en)}${ES?li(root+"index.html","English",en):""}</ul></section>
  ${SHOP&&inside()?`<section><button type="button" class="linkish" data-side="out">Log out</button></section>`:""}</dialog>`;}
/* logging out also forgets the orders of that account on this device, so the next person at this computer doesn't find them */
window.HHOut=async()=>{const a=await fetch("/api/account").then(r=>r.json()),r=await fetch("/api/account/out",{method:"POST"});if(!r.ok)throw new Error("out");
  try{const m=JSON.parse(localStorage.getItem("hh-orders")||"{}");(a.orders||[]).forEach(o=>delete m[o.id]);localStorage.setItem("hh-orders",JSON.stringify(m));}catch(e){}location.href=root+"index.html";};
function sideWork(){
  const d=document.querySelector("dialog.side"),b=document.querySelector(".hd-menu");
  b.addEventListener("click",()=>{d.showModal();d.scrollTop=0;document.documentElement.classList.add("side-on");});
  d.addEventListener("close",()=>document.documentElement.classList.remove("side-on"));
  /* a tap beside the menu, on the cross or on any link closes it; a link on this same page has to close it too */
  d.addEventListener("click",async e=>{const x=e.target.closest("[data-side]");
    if(x&&x.dataset.side==="out"){x.disabled=true;try{await HHOut();}catch(err){x.disabled=false;x.textContent="That didn't work. Try again.";}return;}
    if(x||e.target===d||e.target.closest("a"))d.close();});
  document.addEventListener("hh-cart",()=>{const c=document.querySelector(".hd-cart"),n=inCart();c.setAttribute("aria-label",cartSays(n));c.lastElementChild.textContent=n;c.lastElementChild.hidden=!n;});
}
/* ---- for people who use a keyboard, or hear the page instead of seeing it ---- */
/* a new step starts at its heading, so a screen reader reads on from there and Tab goes to the first field */
const toHeading=el=>{const h=[...el.querySelectorAll("h1")].find(x=>x.getClientRects().length);if(!h)return;h.tabIndex=-1;h.focus({preventScroll:true});};
/* many parts of a page are drawn again after a tap, and the button that was tapped is gone with the old drawing. Then the place on the page would be lost and Tab would start at the top.
   This gives the place back to the same button in the new drawing. Nothing moves on the screen. Text boxes only when the keyboard was used, so a phone never opens its keys by itself. */
{let last=null,sig=null,path=[],keys=false;const MARK=["id","name","value","href","aria-label"],same=(a,b)=>a.tagName===b.tagName&&a.type===b.type&&MARK.every(k=>a.getAttribute(k)===b.getAttribute(k))&&Object.keys(a.dataset).every(k=>a.dataset[k]===b.dataset[k]),
  seen=e=>e.getClientRects().length&&!e.disabled;
 const note=e=>{if(!e||e===document.body||e===document.documentElement)return;last=e;sig=e.cloneNode(false);path=[];for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement)path.push(x);};
 const back=()=>{const now=document.activeElement;if(now&&now!==document.body||!last||last.isConnected&&seen(last)||document.querySelector("dialog[open]"))return;
   const root=path.find(x=>x.isConnected&&x.getClientRects().length)||document.getElementById("app");if(!root)return;
   const to=[...root.querySelectorAll(sig.tagName)].find(x=>seen(x)&&same(sig,x));
   if(to){if(!keys&&to.matches("textarea,input:not([type=checkbox]):not([type=radio]),select"))return;to.focus({preventScroll:true});}
   else if(root!==document.getElementById("app")){if(!root.hasAttribute("tabindex"))root.tabIndex=-1;root.focus({preventScroll:true});}};
 addEventListener("focusin",e=>note(e.target),true);addEventListener("pointerdown",()=>{keys=false;},true);addEventListener("keydown",()=>{keys=true;},true);
 const soon=()=>[60,400,1200].forEach(t=>setTimeout(back,t));["click","change","close"].forEach(t=>addEventListener(t,soon,true));}
/* the row of collections under a big category: opens with a tap, a click, Enter, or by resting the mouse on it. Escape, a tap elsewhere or leaving it closes it. */
function menuWork(){
  const head=document.querySelector(".site-head"),gs=[...head.querySelectorAll(".nav-g")];if(!gs.length)return;
  let t=0,byMouse=0;const now=()=>gs.find(g=>!g.lastElementChild.hidden);
  const set=(g,on)=>{g.lastElementChild.hidden=!on;g.firstElementChild.setAttribute("aria-expanded",on);},open=g=>{clearTimeout(t);gs.forEach(x=>set(x,x===g));};
  gs.forEach(g=>{const b=g.firstElementChild;
    /* a click right after the mouse opened it must not close it again */
    b.addEventListener("click",()=>{clearTimeout(t);if(now()===g&&Date.now()-byMouse>600)open(null);else open(g);});
    b.addEventListener("pointerenter",e=>{if(e.pointerType!=="mouse")return;clearTimeout(t);t=setTimeout(()=>{if(now()!==g)byMouse=Date.now();open(g);},now()?140:90);});
    g.lastElementChild.addEventListener("pointerenter",()=>clearTimeout(t));
    g.addEventListener("click",e=>{if(e.target.closest("a"))open(null);});});
  head.addEventListener("pointerleave",e=>{if(e.pointerType!=="mouse")return;clearTimeout(t);t=setTimeout(()=>open(null),350);});
  head.querySelectorAll(".nav>a,.brand").forEach(a=>a.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){clearTimeout(t);t=setTimeout(()=>open(null),200);}}));
  head.addEventListener("focusout",e=>{const g=now();if(g&&e.relatedTarget&&!g.contains(e.relatedTarget))open(null);});
  document.addEventListener("keydown",e=>{const g=now();if(e.key==="Escape"&&g){const f=g.contains(document.activeElement);open(null);if(f)g.firstElementChild.focus();}});
  document.addEventListener("pointerdown",e=>{if(now()&&!head.contains(e.target))open(null);});
}

/* ---------- page chrome ---------- */
function chrome(){
  const head=document.createElement("div");
  const enUrl=(()=>{if(document.body.dataset.page==="paper")return `${root}paper-anniversary.html`;if(document.body.dataset.page!=="start")return `${root}index.html`;const q=new URLSearchParams(location.search);q.delete("lang");return `${root}start.html?${q}`;})();
  head.innerHTML=ES?`<div class="testbar">Sitio de prueba. Todas las personas, frases, dibujos y fotos son inventados, y nada está a la venta todavía. <b lang="en">Spanish text not yet checked by a native speaker.</b></div>
  <div class="offerbar">${SALE?`<b>${SALE.es}: ${SALE.pct}% menos en casi todos los libros hasta el ${SALE.hasta}.</b>`:HI?`<b>${HI.es}.</b> $5 menos en cada libro extra.`:"<b>$5 menos en cada libro extra.</b>"}<span class="ob-more"> ${SALE?"Y $5 menos en cada libro extra":"Uno para mamá, otro para la abuela"}. Sin código.</span></div>
  <header class="site-head"><div class="wrap">${burger()}<a class="brand" href="${root}es.html">${logo}${logoWord}</a>
  <nav class="nav" aria-label="Menú"><a href="${root}es.html#libros">Todos los libros</a><a class="nav-hide" href="${root}es.html#como">Cómo funciona</a><a class="lang-sw" href="${enUrl}" lang="en" hreflang="en">English</a></nav><a class="nav-cta" href="${root}es.html#libros">Empieza<span class="cta-more"> tu libro</span></a>${icons()}</div></header>`:`<div class="testbar">Test site.<span class="ob-more"> Every person, quote, drawing and photo here is made up, and nothing is for sale yet.</span><span class="ob-short"> Nothing is for sale yet.</span></div>
  <div class="offerbar">${SALE?`<b>${SALE.name}: ${SALE.pct}% off most books through ${SALE.until}.</b>`:HI?`<b>${HI.hi}.</b> ${OFFER}.`:`<b>${OFFER}.</b>`}<span class="ob-more"> ${SALE?`${OFFER}, too`:"One for Mom, one for Grandma, no hurt feelings"}. No code needed.</span></div>
  <header class="site-head"><div class="wrap">${burger()}<a class="brand" href="${root}index.html">${logo}${logoWord}</a>
  <nav class="nav" aria-label="Main">${menu()}</nav><a class="nav-cta" href="${root}choose.html">Start<span class="cta-more"> your book</span></a>${icons()}</div></header>`;
  head.insertAdjacentHTML("beforeend",side());document.body.prepend(...head.childNodes);menuWork();sideWork();
  {const m=document.getElementById("app"),s=document.createElement("a");if(m){s.className="skip";s.href="#app";s.textContent=L("Skip to the page","Ir al contenido");s.onclick=e=>{e.preventDefault();m.tabIndex=-1;m.focus();};document.body.prepend(s);}}
  const foot=document.createElement("footer");foot.className="site-foot";
  foot.innerHTML=ES?`<div class="wrap"><div class="foot-grid"><div class="foot-brand"><span class="brand">${logo}${logoWord}</span><p>Libros que tienen de protagonista a quien más quieres.</p></div>
   <div><h4 role="heading" aria-level="2">Libros</h4><ul><li><a href="${root}es.html#libros">Todos los libros</a></li><li><a href="${root}es.html#como">Cómo funciona</a></li><li><a href="${root}index.html">English</a></li></ul></div>
   <div><h4 role="heading" aria-level="2">Ayuda</h4><ul><li><a href="${root}contact.html" lang="en" hreflang="en">Message us</a></li><li><a href="${root}emails.html">Los correos que recibes</a></li><li><a href="${root}thanks.html">Después de pedir</a></li></ul></div><div></div></div>
   <div class="foot-bottom"><span>© ${new Date().getFullYear()} Chimney Books</span><span>Un sitio de prueba: sin pedidos, sin archivos subidos, nada se guarda.</span></div></div>`:`<div class="wrap"><div class="foot-grid"><div class="foot-brand"><span class="brand">${logo}${logoWord}</span><p>Books that star the people you love, in their own words and drawings.</p></div>
   <div><h4 role="heading" aria-level="2">Books</h4><ul><li><a href="${root}index.html#gifts">All books</a></li><li><a href="${root}listen.html">Listen to our books</a></li><li><a href="${root}index.html#art">Art gallery</a></li><li><a href="${root}gifts/fridge-gallery.html">My First Art Book</a></li><li><a href="${root}gifts/goodnight.html">Goodnight, Little Hero</a></li><li><a href="${root}calendar.html">Art calendar</a></li><li><a href="${root}clients.html">Client gifts</a></li></ul></div>
   <div><h4 role="heading" aria-level="2">Occasions</h4><ul><li><a href="${root}birthday-books.html">Birthdays, 1 to 10</a></li><li><a href="${root}party-gift.html">Birthday parties</a></li><li><a href="${root}party-invitation.html">Free birthday invitation</a></li><li><a href="${root}party-thanks.html">Free thank-you card</a></li><li><a href="${root}valentines.html">Valentine's Day</a></li><li><a href="${root}lunar-new-year.html">Lunar New Year</a></li><li><a href="${root}mothers-day.html">Mother's Day</a></li><li><a href="${root}fathers-day.html">Father's Day</a></li><li><a href="${root}teacher.html">Teacher thank-you</a></li></ul></div>
   <div><h4 role="heading" aria-level="2">Help</h4><ul><li><a href="${root}contact.html">Message us</a></li><li><a href="${root}index.html#how">How it works</a></li><li><a href="${root}index.html#faq">Questions</a></li><li><a href="${root}emails.html">The emails you get</a></li><li><a href="${root}help.html#shipping">Shipping</a></li><li><a href="${root}help.html#changes">Changes and refunds</a></li><li><a href="${root}help.html#photos">Your photos and privacy</a></li><li><a href="${root}art-box.html">Free Art Box</a></li><li><a href="${root}accessibility.html">Accessibility</a></li></ul></div></div>
   <div class="foot-bottom"><span>© ${new Date().getFullYear()} Chimney Books</span><span>A test site: no orders, no uploads, nothing saved.</span></div></div>`;
  /* a way to reach us at the end of every page */
  if(!ES&&!document.getElementById("msg")){const a=document.createElement("aside");a.className="ask-band";a.innerHTML=`<div class="wrap"><p><b>Can't find it, or have a question?</b></p><a class="btn ghost" href="${root}contact.html${document.body.dataset.gift?`?about=book&book=${encodeURIComponent(document.body.dataset.gift)}`:""}">Message us</a></div>`;document.body.append(a);}
  document.body.append(foot);
  const d=document.createElement("dialog");d.id="soon";
  d.innerHTML=ES?`<div class="dlg"><h3>Todavía no tomamos pedidos</h3><p>Este es un sitio de prueba para probar ideas. Nada de lo que hagas aquí se guarda ni se cobra.</p><form method="dialog"><button class="btn">Entendido</button></form></div>`:`<div class="dlg"><h3>Not taking orders yet</h3><p>This is a test site for trying out ideas. Nothing you click here is saved or charged, so click all you like.</p><p class="notice">After a real order you'd see <a href="${root}thanks.html${document.body.dataset.gift?"?gift="+document.body.dataset.gift:""}">this thank-you page</a>, with a free printable "on its way" card and a $10 code to share.</p><form method="dialog"><button class="btn">Got it</button></form></div>`;
  document.body.append(d);
  document.addEventListener("click",e=>{const t=e.target.closest("[data-soon]");if(t){e.preventDefault();d.showModal();}});
  /* tap choices: set the hidden input and tell the page, as typing would */
  document.addEventListener("click",e=>{const b=e.target.closest(".tapset button");if(!b)return;e.preventDefault();const s=b.closest(".tapset"),h=s.querySelector("input");if(!h)return;
    s.querySelectorAll("button").forEach(x=>x.setAttribute("aria-checked",x===b));h.value=b.dataset.v;
    h.dispatchEvent(new Event("input",{bubbles:true}));h.dispatchEvent(new Event("change",{bubbles:true}));});
  document.addEventListener("keydown",e=>{const b=e.target.closest&&e.target.closest(".tapset button");if(!b||!/^Arrow/.test(e.key))return;e.preventDefault();
    const bs=[...b.parentNode.querySelectorAll("button")],n=bs[(bs.indexOf(b)+(/Right|Down/.test(e.key)?1:-1)+bs.length)%bs.length];n.focus();n.click();});
}

/* ---------- sample book ---------- */
/* motion.js loads after this file: run f once it is there */
function hhLater(f){if(window.HHMotion||document.readyState!=="loading")f();else document.addEventListener("DOMContentLoaded",f);}
/* one page of a ready-made story, shared by the site preview and tools/print/story-book.html.
   Letters in lay: s skin, h or t hair, b buddy, w light, c the table in front, n the friend on the plate, v the nervous food, p the pet, x the bandage, m the grown-up's hair, k the game; any other letter comes from a field's own lay (see vars).
   The hero's skin and hair are thin color layers over the same picture (assets/books/<id>/hero); light skin is the picture itself.
   Sibling books have one picture, and one layer, per family size: y11-3 and hero/sk-y11-3-tan.
   In other books the versions of a picture (c7-cat, c7-dog) share one layer, sk-c7-tan, unless the page says whole:true: then each has its own, sk-p3-fridge-tan.
   A choice with one:true (the bandage in Doctor Nora) keeps one layer for all versions even then. */
const GRANDS=/(^|[\s-])(grand\w*|gran|grann(y|ie)|gram\w*|nana|nanna|nonn[ao]|abuel\w*|oma|opa|pop-?pop|paw-?paw|papaw|mee-?maw|mimi|gigi|bubbe|zayde|yia-?yia|pappou|nai ?nai|ye ?ye|po ?po|gong ?gong|lao ?lao|halmoni|harabeoji)(?![\w])/i;
function storyLays(g,o,p,base){if(p.part!==undefined&&g.parts)return storyLays(partsOf(g)[p.part].g,o.PV[p.part],Object.assign({},p,{part:undefined}),partBase(g,p,base));const f0=fill(p.img||"",o),f=p.skin?fill(p.skin,o):g.siblings||p.whole?f0:f0.split("-")[0];return fill(p.lay||"",o).split("").map(c=>c==="w"?`wl-${f}-${o.LightKey}`:c==="t"?`ht-${f}-${o.CutKey}-${o.HairKey}`:c==="b"?`bd-${p.cam||f}-${o.BuddyImg}`:c==="g"&&!(o.Lays&&o.Lays.g)?`dw-${o.DoorKey}`:c==="c"?`fr-${f}`:c==="n"?`nd-${f}-${o.PalKey}`:c==="v"?`fd-${f}-${o.FoodKey}`:c==="p"?`pt-${f}-${o.PetKey}`:c==="x"?`bg-${f}-${o.BandKey}`:c==="m"?`gh-${f}-${o.GrKey}`:c==="k"?`gm-${f}-${o.GameKey}`:o.Lays&&o.Lays[c]?o.Lays[c][1]&&`${o.Lays[c][0]}-${o.Lays[c][2]?f0.split("-")[0]:f}-${o.Lays[c][1]}`:c==="s"?o.SkinKey&&`sk-${f}-${o.SkinKey}`:`hr-${f}-${o.HairKey}`).filter(Boolean).map(x=>`${base}hero/${x}.webp`);}
/* printer's quotes: straight " and ' in a story become curly ones, also in names and in the parents' own words */
function curly(h){let last="";return String(h).split(/(<[^>]*>)/).map((x,i)=>{if(i%2){if(!/^<\/?(i|b|em|strong|span|small|u)\b/i.test(x))last="";return x;}
  return x.replace(/&quot;|&#34;/g,'"').replace(/&#0?39;/g,"'").replace(/["']|[^"']+/g,m=>{const open=!last||/[\s(\[\u2014\u2013\u201c\u2018\u00bf\u00a1]/.test(last);if(m==='"')m=open?"\u201c":"\u201d";else if(m==="'")m=open?"\u2018":"\u2019";last=m.slice(-1);return m;});}).join("");}
function storyHtml(g,o,h,base){if(g.nb==="all")o=Object.assign({},o,Object.fromEntries(g.fields.filter(f=>!f.opts&&/-/.test(o[f.k])&&o[f.k].length<19).map(f=>[f.k,o[f.k].replace(/-/g,"\u2060-\u2060")])));else if(g.nb&&!/<h4/.test(h)&&o.Kid&&/-/.test(o.Kid)&&o.Kid.length<19)o=Object.assign({},o,{Kid:o.Kid.replace(/-/g,"\u2060-\u2060")});/* a name with a hyphen stays on one line */return curly(fill(ownBits(g,o,h,base).replace(/\{(SignText|Sign2Text|Own1Text|Own2Text|SparkText|HumText|CreakText|PaneText|LookText|SignLines|Jobs|RemMid|FightText|BackText|BirdsText|SpecsText|MidText|DrawText|Draw2Text|PetText|Job1Text|Job2Text|Job3Text|ComeText|FoodTalk|FriendTalk|JokeLines|Credits|PsText|MargeText)\}/g,(m,k)=>o[k]||""),o)).replace(/\{base\}/g,base);}
/* A picture page can also carry words, and one 2:1 picture can run across both pages:
   left {img:"b16",wide:"l"}, right {img:"b16",wide:"r",html:"<p>...</p>",at:"tr",ink:"dark"}. at: tl t tr bl b br. ink: dark or light. Keep faces and words out of the middle 6%. */
/* A name set on a blank surface inside a picture (a door sign, a cup): {img:"b3",tags:[{t:"{Kid}",x:62,y:30,w:18,h:6,r:-4,ink:"#3a3340",f:"hand"}]}.
   x and y are the middle of the surface, w and h its size, all in % of the picture (on a wide picture x and w run 0 to 200). Names are always whole: a long one shrinks to fit w, and only when it would get too small to read does a double name take two lines. f: hand, print, caps or story (the book's own text letters). a:"start" begins the words at x instead of centering them there. n:[4,5] shows it only for that many children. own:"reel" with alt:"Me." swaps in the other words once the family has written their own for that word spot. */
const TAGF={bold:'"Bricolage Grotesque",sans-serif',hand:'"Caveat","Segoe Print",cursive',print:'"Fraunces",Georgia,serif',caps:'"Fraunces",Georgia,serif',story:'"Source Serif 4",Georgia,serif'};
/* fit:true sizes a name by the real widths of its letters (a to z, then A to Z, in 1/100 of the letter size), so a long one fills its card. Only for f hand and story. */
const TAGW={hand:[44,44,36,40,33,29,36,47,19,21,37,17,56,45,36,38,38,36,34,33,37,33,52,34,34,31,50,52,47,58,53,46,49,57,40,31,50,43,72,61,50,46,50,54,49,46,48,49,72,52,50,52],story:[45,54,43,53,46,32,48,56,27,26,51,27,84,56,50,54,51,39,39,30,54,46,70,46,46,41,61,55,57,64,54,51,60,70,32,33,61,52,81,67,64,51,64,61,47,57,66,61,89,61,59,50]};
/* the child's own rule goes on the sign large, in one, two or three lines of about the same length */
const ruleSign=t=>{const w=t.split(/\s+/),n=Math.min(w.length,t.length>42?3:t.length>14?2:1),long=l=>Math.max(...l.map(z=>z.length)),cut=(a,k)=>k<2?[a.join(" ")]:a.slice(1).map((_,i)=>[a.slice(0,i+1).join(" "),...cut(a.slice(i+1),k-1)]).sort((x,y)=>long(x)-long(y))[0]||[a.join(" ")],l=cut(w,n);return {Rule:"",Rule2:"",Rule3:"",["Rule"+(l.length>1?l.length:"")]:l.join("|")};};
const tagWidth=(l,f)=>[...l.replace(/&[^;]+;/gi,"x")].reduce((n,ch)=>{const c=ch.normalize("NFD")[0],i=/[a-z]/.test(c)?c.charCodeAt(0)-97:/[A-Z]/.test(c)?c.charCodeAt(0)-39:-1;return n+(i<0?(c.charCodeAt(0)>0x2ff&&!/[\u2018-\u201d]/.test(c)?100:35):TAGW[f][i]);},0)/100;
function storyTags(o,p,g){if(!p.tags||!p.tags.length)return "";const W=p.wide?200:100;
  return `<svg class="lay name-tags" viewBox="0 0 ${W} 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p.tags.filter(u=>!u.n||u.n.includes(+o.nn)).filter(u=>(!u.no||!u.no.some(k=>spotFull(g,k,o)))&&(!u.has||u.has.every(k=>spotFull(g,k,o))))/* no: words for a frame whose photo wasn't sent */.map(u=>{const raw=fill((u.own&&window.HHPhotos&&HHPhotos.words(u.own).trim()?u.alt:u.t)||"{Kid}",o),t=u.f==="caps"?raw.toUpperCase():raw,
      size=l=>u.fit?Math.min(u.h||8,(u.w||20)/Math.max(...l.map(x=>tagWidth(x,u.f==="story"?"story":"hand")))):Math.min(u.h||8,(u.w||20)/(Math.max(1,...l.map(x=>[...x.replace(/&[^;]+;/gi,"x")].length))*(u.f==="hand"||!u.f?.46:u.f==="caps"?.74:.58)));
    let lines=[t],s=size(lines);if(u.like){/* like: two names in one list have the same size, also when the other one is long and breaks at its hyphen */const x=fill(u.like,o),q=/^(\S+?-|\S+(?=\s))\s*(\S.*)$/.exec(x);s=Math.min(s,Math.max(size([x]),q?Math.min(size([q[1],q[2]]),(u.h||8)*.55):0));}const m=!u.one&&/* one: rows of a list, no room for a second line */(u.fit||s<2.2)&&/^(\S+?-|\S+(?=\s))\s*(\S.*)$/.exec(t),two=m&&[m[1],m[2]];
    if(raw.includes("|")){lines=t.split("|");s=size(lines);if(u.hy){const z=lines.flatMap(l=>l.split(/(?<=-)/));if(size(z)>s*1.2){lines=z;s=size(z);}}/* hy: a long name may break at its hyphen */}/* "Me.|Asleep.": our own line breaks */else if(two&&Math.min(size(two),(u.h||8)*.55)>s){lines=two;s=Math.min(size(two),(u.h||8)*.55);}
    return lines.map((l,i)=>{const y=(u.y+(i-(lines.length-1)/2)*s).toFixed(2);return `<text x="${u.x}" y="${y}" font-size="${s.toFixed(2)}" text-anchor="${u.a||"middle"}" dominant-baseline="central" fill="${u.ink||"#3a3340"}"${u.sy?` transform="translate(0 ${(y*(1-u.sy)).toFixed(2)}) scale(1 ${u.sy})"`:u.r?` transform="rotate(${u.r} ${u.x} ${u.y})"`:""} style="font-family:${TAGF[u.f]?TAGF[u.f].replace(/"/g,"'"):TAGF.hand.replace(/"/g,"'")};font-weight:500">${l}</text>`;}).join("");}).join("")}</svg>`;}
/* The parent's own words and photos inside a page's text:
   {w:night} the words of spot "night" (ours until they write their own; on the site a tap opens the box), {ph:id} a small photo, {if:tree|A photograph.} words that show only once photo "tree" is there. */
const ownWords=(g,o,k)=>{const s=wordSpot(g,k),P=window.HHPhotos;if(s.qk&&P&&P.words(s.qk).trim()&&!P.words(k).trim())return L("Their answer goes here.","Aquí va su respuesta.");if(P&&P.sealed&&P.sealed(k))return L("Sealed until the book opens.","Sellada hasta que se abra el libro.");let t=P?(P.words(k)||(s.from?P.words(s.from):"")).trim():"";if(!t)return s.wrap?`\u201c${fill(L(s.def,s.defEs),o)}\u201d`:fill(L(s.def,s.defEs),o);if(s.wrap)return `\u201c${esc(t.replace(/^["\u201c]|["\u201d]$/g,"")).replace(/\{/g,"&#123;")}\u201d`;if(s.stop&&!/[.!?\u2026]["\u201d]?$/.test(t))t+=".";return esc(t).replace(/\{/g,"&#123;");};
const plain=h=>{const d=document.createElement("i");d.innerHTML=h;return d.textContent;};
function wordsHtml(g,o,k){let t=ownWords(g,o,k);if(wordSpot(g,k).lit)t=t.split(esc(o.Kid)).join(`<b>${esc(o.Kid)}</b>`);if(!window.HHPrintRun&&window.HHPhotos&&HHPhotos.sealed(k))return `<span class="ws-seal">${t}</span>`;return wordsTap(g,o,k,t,wordSpot(g,k).wrap&&!HHPhotos.words(k)&&!HHPhotos.words(wordSpot(g,k).from||""));}
/* the same tap target around any html: eg = these are our example's words */
function wordsTap(g,o,k,t,eg){return window.HHPrintRun||!window.HHPhotos?t:`<span class="ws${eg?" eg":""}" role="button" tabindex="0" data-ws="${k}" data-name="${esc(spotName(wordSpot(g,k),o))}" data-note="${esc(plain(fill(L(wordSpot(g,k).note,wordSpot(g,k).noteEs),o)))}" data-now="${esc(plain(fill(L(wordSpot(g,k).def,wordSpot(g,k).defEs),o)))}" title="${esc(L("Tap to write your own","Toca para escribir lo tuyo"))}">${t}</span>`;}
/* {has:c1|words for a photo~words without one}: on the site an empty spot counts as filled */
const ownBits=(g,o,h,base)=>!g.spots?h:h.replace(/\{has:(\w+)\|((?:[^{}]|\{\w+\})*?)~((?:[^{}]|\{\w+\})*)\}/g,(m,k,a,b)=>spotFull(g,k,o)?a:b).replace(/\{same:(\w+)\|([^~}]*)~([^}]*)\}/g,(m,k,a,b)=>((window.HHPhotos&&HHPhotos.get(k))||{}).same?a:b).replace(/\{if:(\w+)\|([^}]*)\}/g,(m,k,t)=>window.HHPhotos&&HHPhotos.get(k)?t:"").replace(/\{w:(\w+)\}/g,(m,k)=>wordsHtml(g,o,k)).replace(/\{ph:(\w+)\}/g,(m,k)=>{const f=photoFrame(g,k,base,"");return f&&`<div class="ph-in-page">${f}</div>`;});
/* The parent's own photo in a frame. On the site an empty spot is a button that opens the photo picker; in the print file an empty spot is left out.
   In a picture: {img:"s5",ph:[{k:"wall",x:56.5,y:5,w:38.6,h:30}]}, in % of the picture (x and w run 0 to 200 on a wide one). The spot itself is in the book's spots list. A spot with no frame fills its page to the edges. */
/* a word spot can have more ready ones to tap (alts:[...]). With pick:true ours is only an example: it says something happened, so one has to be chosen or written before the order goes on (pickLeft), and tools/print stops without it. */
const altsOf=(g,s)=>s.alts?[s.def,...s.alts].map(t=>plain(fill(t,V(g,LAST_GIVEN)))):null,spotOn=(s,o)=>s.nn?s.nn.includes(o.nn):!s.on||s.on.includes(o.Stage),pickLeft=g=>{const o=V(g,LAST_GIVEN);return (g.spots||[]).filter(s=>spotOn(s,o)&&(s.pick&&!HHPhotos.words(s.k).trim()||(g.plot||g.mustPics)&&s.ratio&&s.must&&!s.same&&!HHPhotos.get(s.k)));};let LAST_GIVEN={};
/* two spots that belong together, like a word (mate:"o1m") and its meaning (of:"o1w"): tapping one of our words brings its own meaning, and a word of your own never keeps a meaning of ours */
if(window.HHPhotos)document.addEventListener("hh-photo",()=>{const g=G.find(x=>x.id===HHPhotos.book);((g&&g.spots)||[]).filter(s=>s.mate).forEach(s=>{const m=g.spots.find(x=>x.k===s.mate),W=altsOf(g,s),M=altsOf(g,m),w=HHPhotos.words(s.k).trim(),now=HHPhotos.words(m.k).trim(),i=W.indexOf(w),to=i>=0?(!now||M.includes(now)?M[i]:now):M.includes(now)?"":now;
  if(to!==now){HHPhotos.setWords(m,to);document.querySelectorAll(`[data-wk="${m.k}"]`).forEach(x=>{x.value=to;});}});});
/* one head for the whole book, and another one on a single page if the parent wants (Jian, Dec 30: "Need option to change headshot on any page"): its photo is kept as "front-at-7", 7 = the pair of pages it stands on (0 the front cover, "back" the back) */
/* "age3" = the photo from when they were three, on everybody who is three (ages:true, the book for ten) */
/* a book where several people have their own photo (g.cast, "Mom, You're in Trouble!"): "m:7" = the head of person m on pages 7. Kid 1 is "front" as always, the others "front-b", "front-c", "front-d", "front-m" */
const whoOn=at=>{const m=/^([a-z]):(.*)$/.exec(at);return m?{k:"front-"+m[1],s:"-"+m[1],at:m[2]}:{k:"front",s:"",at:at===undefined?"":at};},castOn=(g,o,who,at)=>{const c=g.cast&&who&&g.cast[who],s=c&&(c[o.nn]||c.s).trim();return s?`${s}:${at===undefined?"":at}`:at;};
/* front-u = a second, grumpy photo of the same child, for the pages where they lost ("The Best Loser in the World"). Nobody has to add one: without it the first photo is there, too */
const headOn=at=>{const P=window.HHPhotos,w=whoOn(at);return P&&(/^age\d$/.test(at)&&P.get(at)||w.at!==""&&P.get(w.k+"-at-"+w.at)||P.get(w.k)||w.k==="front-u"&&P.get("front"));};
function photoSpot(g,k){const own=/^(front(?:-[a-z])?)-at-/.exec(k),s=(g.spots||[]).find(x=>x.k===(own?own[1]:k)&&x.ratio);return own&&s?Object.assign({},s,{k}):s;}
const wordSpot=(g,k)=>(g.spots||[]).find(x=>x.k===k&&x.max),photoSpots=g=>(g.spots||[]).filter(x=>x.ratio),wordSpots=g=>(g.spots||[]).filter(x=>x.max&&!/^(skin|spine$)/.test(x.k));
/* books with the child's own head on a drawn body: the skin color the family picked, "" = like the photo */
if(G)G.forEach(g=>{if(photoSpots(g).some(s=>s.k==="front"&&s.aim==="head")&&g.sample)g.spots.push({k:"skin",max:1,opt:true,hide:true,name:"Skin color",nameEs:"Color de piel",note:"",def:""});});
/* skin:"-m" on a photo spot: a second person in the drawings, without a head of their own (cutLay), whose skin color can be picked beside that photo */
if(G)G.forEach(g=>{if(g.sample)photoSpots(g).filter(s=>s.skin).forEach(s=>g.spots.push({k:"skin"+s.skin,max:1,opt:true,hide:true,name:"Skin color",nameEs:"Color de piel",note:"",def:""}));});
if(G)G.forEach(g=>{if(g.cast&&g.sample)photoSpots(g).filter(s=>/^front-(?!u$)/.test(s.k)).forEach(s=>g.spots.push({k:"skin"+s.k.slice(5),nn:s.nn,max:1,opt:true,hide:true,name:"Skin color",nameEs:"Color de piel",note:"",def:""}));});
/* a line for the spine of a Mother's or Father's Day book, with the year (Jian, Jan 1, 2027: "Happy Mother's Day 2026 something like that. optional for people to check and pick"). Off until it is ticked; printed by spineHtml in size.js */
const SPINE_DAYS=[["mothers","Mother\u2019s Day","Happy Mother\u2019s Day","Feliz D\u00eda de la Madre",4,2],["fathers","Father\u2019s Day","Happy Father\u2019s Day","Feliz D\u00eda del Padre",5,3]],spineDays=g=>{const occ=(g.fit||{}).occ||[];return SPINE_DAYS.filter(d=>occ.includes(d[0]));};
if(G)G.forEach(g=>{if(g.spots&&spineDays(g).length)g.spots.push({k:"spine",max:40,opt:true,hide:true,name:"A line on the spine",nameEs:"Una l\u00ednea en el lomo",note:"",def:""});});
const spineNext=d=>{const t=new Date(),on=y=>{const f=new Date(y,d[4],1).getDay();return new Date(y,d[4],1+(7-f)%7+7*(d[5]-1)+1);};return t<on(t.getFullYear())?t.getFullYear():t.getFullYear()+1;};
function spineBox(g){const D=spineDays(g);if(!D.length||!wordSpot(g,"spine")||!window.HHPhotos)return "";const now=String(HHPhotos.words("spine")||""),next=D.slice().sort((a,b)=>spineNext(a)-spineNext(b)||a[4]-b[4])[0],d=D.find(x=>now.startsWith(ES?x[3]:x[2]))||next,Y=spineNext(d),y=+(/\d{4}$/.exec(now)||[Y])[0],years=[...new Set([Y,Y+1,Y-1,y])].sort();
  return `<div class="panel stack spine-box" id="spine-box"><label class="st-ok"><input type="checkbox" id="spine-on"${now?" checked":""}> <span><b>${L("A line on the spine, free.","Una l\u00ednea en el lomo, gratis.")}</b> ${L("So you still know which year it was when it's been on the shelf for ten.","Para saber de qu\u00e9 a\u00f1o es cuando lleve diez en el estante.")}</span></label><div class="spine-pick"${now?"":" hidden"}>${D.length>1?`<label class="fld"><span>${L("The day","El d\u00eda")}</span><select id="spine-day">${D.map(x=>`<option value="${x[0]}"${x===d?" selected":""}>${ES?x[3]:x[2]}</option>`).join("")}</select></label>`:""}<label class="fld"><span>${L("The year","El a\u00f1o")}</span><select id="spine-year">${years.map(v=>`<option${v===y?" selected":""}>${v}</option>`).join("")}</select></label><p class="notice">${L("It will say:","Va a decir:")} <b>${esc(now||`${ES?d[3]:d[2]} ${y}`)}</b></p></div></div>`;}
document.addEventListener("change",e=>{const box=e.target.closest&&e.target.closest("#spine-box");if(!box)return;const g=window.HHSpineBook,D=spineDays(g),on=box.querySelector("#spine-on").checked,id=e.target.id,sel=box.querySelector("#spine-day"),d=D.find(x=>sel&&x[0]===sel.value)||(D.length<2?D[0]:D[0]);
  HHPhotos.setWords(wordSpot(g,"spine"),on?`${ES?d[3]:d[2]} ${box.querySelector("#spine-year").value}`:"");const t=document.createElement("div");t.innerHTML=spineBox(g);box.replaceWith(t.firstChild);const f=document.getElementById(id);if(f)f.focus({preventScroll:true});if(on&&window.HHSpineShow)HHSpineShow();});
if(G)G.forEach(g=>{if(photoSpots(g).some(s=>s.k==="front"&&s.aim)&&g.sample)(g.sample.spreads||[]).forEach((s,i)=>s.forEach(p=>{p.hdAt=i;}));});
/* eg: our example photo, shown in the sample until the parent adds one; never on the order page and never in print. egFor:["P1","Riding a bike"]: only while the words beside it are the ones it shows. as: the same photo a second time, in another frame. */
const egOn=(g,s,o)=>!!s.eg&&(!s.egFor||(o&&o[s.egFor[0]]!=null?o:V(g,LAST_GIVEN))[s.egFor[0]]===s.egFor[1]);
function photoFrame(g,k,base,style,o,as){const s=Object.assign({},photoSpot(g,k),as),P=window.HHPhotos,pr=!!window.HHPrintRun,own=P&&P.get(k),one=!own&&oneIn(g),eg=!own&&!pr&&!one&&egOn(g,s,o)&&document.body.dataset.page!=="start",p=eg?{url:`${base}${s.eg}.webp`}:own,w=s.win||[0,0,100,100],st=`style="${style||""}"`;if(!p&&(pr||one&&as))return "";
  /* tiny: a photo shown once more, very small, has no words on its button.
     over: the photo goes on something already painted in the picture, so an empty spot leaves the painting alone */
  if(!p&&(s.over||one))return !P?"":`<button type="button" class="ph-slot ph-over${one?" ph-more":""}${s.dots?" ph-dots":""}" data-ph="${k}" ${st} aria-label="${esc(L("Add your photo","Agregar tu foto"))}: ${esc(spotName(s,V(g,o||LAST_GIVEN)))}">${s.win&&w[2]<60&&!one?`<span class="ph-win" style="left:${w[0]}%;top:${w[1]}%;width:${w[2]}%;height:${w[3]}%"><span class="ph-chip">+ ${phChip(s)}</span></span>`:`<span class="ph-chip${s.tiny?" one":""}">+${s.tiny?"":" "+phChip(s)}</span>`}</button>`;
  const pic=`<span class="ph-win${s.round?" round":""}${s.dots?" dots":""}${p?"":" empty"}" style="left:${w[0]}%;top:${w[1]}%;width:${w[2]}%;height:${w[3]}%${s.tilt?`;transform:rotate(${s.tilt}deg)`:""}">${p?`<img src="${esc(p.url)}" alt="${esc(eg?L("An example photo","Una foto de ejemplo"):L("Your photo","Tu foto"))}"${s.zoom?` style="transform:scale(${s.zoom});transform-origin:50% ${s.pos?"20%":"34%"}${s.pos?`;object-fit:cover;object-position:${s.pos}`:""}"`:s.pos?` style="object-fit:cover;object-position:${s.pos}"`:""}>${eg&&!s.tiny?`<span class="ph-chip">+ ${phChip(s)}</span>`:""}`:`<b>+</b><em>${L("Your photo","Tu foto")}</em>`}</span>${s.frame?`<img class="ph-fr" src="${base}${o?fill(s.frame,o):s.frame}.webp" alt="">`:""}`;
  return pr||!P?`<div class="ph-slot" ${st}>${pic}</div>`:`<button type="button" class="ph-slot" data-ph="${k}" ${st} aria-label="${esc(own?L("Move or change your photo","Mover o cambiar tu foto"):L("Add your photo","Agregar tu foto"))}: ${esc(spotName(s,V(g,o||LAST_GIVEN)))}">${pic}</button>`;}
/* on / over: cut-out things that stand on a page's picture, under the photos and in front of them. "wagon 12 88 82" = picture, left edge, where it stands (both in hundredths of a page, across the fold up to 200), width.
   A fifth number is the height of the box it is fitted into. "-" after it mirrors it. "?f1" keeps it for a page whose photo f1 is there, "!f1" for one without. On the website an empty photo spot counts as filled. */
/* The {Kid} Parade: what stands on float i, as entries for `on`. {A1} = the thing, {B1} = the child, {C1} = company in front. [thing x, y, w, h], [child x, y, h], middle of the wagon, the slide's left edge and height.
   With the drawn child: the shoes are on the feet, the child comes down the slide, and the new friend is there */
const FLOATS={big:[[16.5,65,20,30],[63,67,52],53,30,50],f4:[[16,69.5,28,38],[60,71,37],48,27,44],f4b:[[139.5,69.5,14.5,24],[172,71,33],168,150,35],f5:[[17.5,69.5,21,27],[57,71,27.5],50,33,31],f6:[[106,69.5,21,27],[146,71,27.5],138.5,121,31]};
const paradeFloat=(o,i,k)=>{const put=(l,tag)=>{const [t,c,mid,sx,sh]=FLOATS[l],no="!f"+i,yes="?f"+i,at=v=>v.map(n=>+n.toFixed(1)).join(" "),kid=n=>`kid-${n} `;let A=`t-${k} ${at(t)}`,B=kid(o["Q"+i])+at(c)+no,C="";
    if(k==="shoes"){A+=yes;B=kid("shoes")+at([mid,c[1]+.16*c[2],c[2]])+no;/* seat and hands on the boards, the legs over the edge */}
    if(k==="slide"){const s=.94*sh,x=sx+.03*sh,y=t[1]+1.7;/* all four feet on the boards */A+=yes;C=kid("slide")+at([x+.31*s,y-1-.13*s,.7*s])+no;B=`t-slide ${at([x,y,.914*s,s])}-${no}`;}
    if(k==="hands")C=`frog ${at([c[0]-.44*c[2],c[1]+1,.27*c[2]])}${no}`;
    Object.assign(o,{["A"+tag]:A,["B"+tag]:B,["C"+tag]:C});};
  put(i===4?"f4":i===5?"f5":i===6?"f6":"big",i);if(i===4)put("f4b","4b");};
/* the child's name on the scroll. A long one runs along the side of the wagon, all the letters in a row, and the pencil stands alone */
const longName=n=>[...n].length>6,scroll=(n,st)=>`<svg class="lay lay-on lay-name" viewBox="0 0 1006 1115" preserveAspectRatio="xMidYMax meet" style="${st}" aria-hidden="true"><text transform="translate(575 560) rotate(-5)" text-anchor="middle" dominant-baseline="central" font-size="${Math.round(Math.min(250,830/[...n].length))}">${esc(n)}</text></svg>`,
  banner=(n,x,y,w,W,base)=>{const st=`left:${x/W}%;bottom:${+(100-y).toFixed(2)}%;width:${w/W}%;height:${+(w/5).toFixed(2)}%`;return `<img class="lay lay-on" src="${base}banner.webp" alt="" decoding="async" style="${st}"><svg class="lay lay-on lay-name" viewBox="0 0 1950 390" style="${st}" aria-hidden="true"><text transform="translate(975 205)" text-anchor="middle" dominant-baseline="central" font-size="${Math.round(Math.min(270,3000/[...n].length))}">${esc(n)}</text></svg>`;};
/* is there a photo in this spot? On the website an empty one counts as filled, unless it has the thing itself behind it (over:true) */
/* a birthday book works with one photo: once that is in, every other empty spot shows what will print there, with a small button for a photo */
const oneIn=g=>!!(g&&g.mustPics&&window.HHPhotos&&!window.HHPrintRun&&HHPhotos.get("front"));
const spotFull=(g,k,o)=>{const s=(g&&g.spots||[]).find(x=>x.k===k)||{};return !!(window.HHPhotos&&HHPhotos.get(k))||!window.HHPrintRun&&!oneIn(g)&&(!s.over||!!o&&egOn(g,s,o));};
/* "kid-wave 45 65 30-" = looking the other way. Only the drawn body turns: a turned photo would have the parting on the wrong side */
const FLIPS=new Map(),flipKid=k=>{if(!k)return k;if(!FLIPS.has(k)){const W=100*k.asp,c=s=>s.split(";").map(l=>l.split(",").map(v=>v.replace(/^\s*([-\d.]+)%/,(m,x)=>`${+(100-x).toFixed(2)}%`)).join()).join(";"),b=v=>[+(W-v[2]).toFixed(2),v[1],+(W-v[0]).toFixed(2),...v.slice(3)];
  FLIPS.set(k,Object.assign({},k,{kid:b(k.kid),clip:c(k.clip)},k.tilt?{tilt:k.tilt}:{},k.sh?{sh:[+(100-k.sh[1]).toFixed(1),+(100-k.sh[0]).toFixed(1)]}:{},k.kidTop?{kidTop:k.kidTop.replace(/([ML])([-\d.]+) /g,(m,a,x)=>`${a}${+(W-x).toFixed(2)} `)}:{},k.more?{more:k.more.map(u=>Object.assign({},u,{kid:b(u.kid),clip:c(u.clip)}))}:{}));}return FLIPS.get(k);};
const layOn=(l,p,base,o,g)=>!l?"":l.map(t=>{/* "@23 kid-june ...": only in the book for two or three kids */if(t[0]==="@"){const i=t.indexOf(" ");if(!t.slice(1,i).includes(o.nn))return "";t=t.slice(i+1);}const m=/^(\S+) (-?[\d.]+) ([\d.]+) ([\d.]+)(?: ([\d.]+))?(-)?(?:([?!])(\w+))?$/.exec(fill(t,o)),W=p.wide?2:1;if(!m)return "";const x=+m[2],w=+m[4];if(m[7]&&spotFull(g,m[8],o)!==(m[7]==="?"))return "";
  /* a loose child: "kid-wave 45 65 30" = the middle of the head, the soles, how tall; a fifth number = turned by so many degrees (350 = a little to the left). g.kidp = the numbers of each pose (piece() in tools/print/kid.py) */
  if(/^kid-/.test(m[1])&&g&&g.kidp){const n=m[1].slice(4),k=m[6]?flipKid(g.kidp[n]):g.kidp[n],at=k&&(k.age!==undefined&&window.HHPhotos&&HHPhotos.get("age"+k.age)?"age"+k.age:castOn(g,o,k.who,p.hdAt));if(!k)return "";/* full:1 = the whole page is one drawing */const h=w/(1-2*k.foot/100),left=k.full?0:x-h*(k.kid[0]+k.kid[2])/200,wd=h*k.asp;if(p.wide&&(p.wide==="l"?left>=100:left+wd<=100))return "";const top=+((((p.maxOf||{})[n]||p.kidMax||3.2)-(+m[3]+h*k.foot/100-h))/h*100).toFixed(2),q=kidLay(g,{img:`kid-${n}`,full:k.full,kid:[...k.kid,top],kidTop:k.kidTop,kidOver:k.kidOver,asp:k.asp,hdAt:at,shade:k.shade,tilt:k.tilt,hat:k.hat},base,o),clip=(c0,sk)=>c0.split(";").map(c=>`<div class="kd-clip" style="clip-path:polygon(${c})">${sk}</div>`).join(""),/* more people in the same drawing, each with a head of their own */more=(k.more||[]).map(u=>{const r=kidLay(g,{img:`kid-${n}`,full:k.full,kid:[...u.kid,top],asp:k.asp,hdAt:castOn(g,o,u.who,p.hdAt)},base,o);return [clip(u.clip,r[0]),r[1]];}),turn=m[6]?` style="transform:scaleX(-1)"`:"";
    /* shade:true = the shadow of somebody: only their own head, all in the color of the drawn shadow (Dad Is Six, Too) */if(k.shade)return `<div class="lay kd-pc kd-shade" style="left:${(left/W).toFixed(2)}%;bottom:${(100-m[3]).toFixed(2)}%;width:${(wd/W).toFixed(2)}%;height:${h.toFixed(2)}%${k.tilt?`;--tl:${k.tilt}deg`:""}">${q[1]}</div>`;
    return `<div class="lay kd-pc" style="left:${(left/W).toFixed(2)}%;bottom:${(100-m[3]-h*k.foot/100).toFixed(2)}%;width:${(wd/W).toFixed(2)}%;height:${h.toFixed(2)}%${k.tilt?`;--tl:${k.tilt}deg`:""}${m[5]?`;rotate:${m[5]}deg`:""}">${k.back||k.noBk?"":k.kidBk&&q[3]?k.kidBk.split(";").map(c=>`<div class="kd-bkw" style="clip-path:polygon(${c})">${q[3]}</div>`).join(""):q[3]||""}${k.sh?`<i class="kd-sh" style="left:${k.sh[0]}%;width:${(k.sh[1]-k.sh[0]).toFixed(1)}%;bottom:${k.foot}%"></i>`:""}${clip(k.clip,q[0])}${more.map(u=>u[0]).join("")}<img class="kd-body" src="${base}kid-${n}.webp" alt=""${turn}>${/* hood = the opening of a drawn hood: the head looks out of it, and hair never leaves it */k.back?"":k.hood?`<div class="kd-clip kd-hood" style="clip-path:polygon(${k.hood})">${q[1]}</div>`:q[1]}${m[6]?(q[2]||"").replace("<img ",`<img${turn} `):q[2]||""}${more.map(u=>u[1]).join("")}</div>`;}/* back:true = seen from behind, no head is laid on */
  if(p.wide&&(p.wide==="l"?x>=100:x+w<=100))return "";if(m[1]==="t-paper"&&o.Kid&&longName(o.Kid)){const big=w===20,bw=big?62:52;return `<img class="lay lay-on" src="${base}t-pencil.webp" alt="" decoding="async" style="left:${x/W}%;bottom:${+(100-m[3]).toFixed(2)}%;width:${w/W}%;height:${m[5]}%;object-fit:contain;object-position:bottom">`+banner(o.Kid,x+(big?5:6),+m[3]+(big?14:11.5),bw,W,base);}
  return `<img class="lay lay-on" src="${base}${m[1]}.webp" alt="" decoding="async" style="left:${x/W}%;bottom:${+(100-m[3]).toFixed(2)}%;width:${w/W}%${m[5]?`;height:${m[5]}%;object-fit:contain;object-position:bottom`:""}${m[6]?";transform:scaleX(-1)":""}${/^win-.*-fr$/.test(m[1])?";z-index:1":""}">${m[1]==="t-paper"&&o.Kid?scroll(o.Kid,`left:${x/W}%;bottom:${+(100-m[3]).toFixed(2)}%;width:${w/W}%;height:${m[5]}%`):""}`;}).join("");
/* the color of a food somebody typed */
const foodCol=(f,red)=>red&&/strawberr|raspberr|cherr|beet|watermelon|tomato|ketchup|spaghetti sauce/i.test(f)?"red":/carrot|sweet ?potato|yam|pumpkin|squash|mango|apricot|peach|papaya|orange|tomato|salmon|cantaloupe|lentil/i.test(f)?"orange":/pea(s|\b)|avocado|guacamole|bean|broccoli|spinach|kale|zucchini|courgette|asparagus|green|kiwi|cucumber|lettuce|edamame|celery|artichoke/i.test(f)&&!/chickpea|peanut|baked bean|white bean|green apple/i.test(f)?"green":"pale";
const photoLay=(g,p,base,o)=>!p.ph||!g.spots?"":p.ph.filter(u=>!p.wide||(p.wide==="r"?u.x+u.w>100:u.x<100)).filter(u=>{/* has, no: a page that is laid out by which photos are there; on the site an empty spot counts as filled */const h=k=>spotFull(g,k,o);return (u.has||[]).every(h)&&!(u.no||[]).some(h);}).map(u=>{const W=p.wide?2:1;return photoFrame(g,u.k,base,`left:${u.x/W}%;top:${u.y}%;width:${u.w/W}%;height:${u.h}%${u.r?`;transform:rotate(${u.r}deg)`:""}${u.br?`;border-radius:${u.br};overflow:hidden`:""}`,o,u.as);}).join("");
/* a book made of the customer's own answers (own:true): its spots come from its pages (HHBook.spots), and this is how those pages show them */
const ownSpots=()=>G.forEach(g=>{const BK=g.own&&window.HHBook&&window.HHBooks&&HHBooks[g.id];if(BK&&!g.spots)g.spots=HHBook.spots(BK,window.HHEs&&HHEs.books&&HHEs.books[g.id]);});ownSpots();
const ownPages=g=>!g.own||!g.spots||!window.HHPhotos?null:{url:k=>{const p=HHPhotos.get(k);return p?p.url:"";},words:(k,o)=>wordsHtml(g,o,k),has:k=>HHPhotos.words(k).trim(),tap:(k,h,o,eg)=>wordsTap(g,o,k,h,eg),def:(k,o)=>{const s=wordSpot(g,k);return fill(L(s.def,s.defEs),o);},real:!!window.HHPrintRun||document.body.dataset.page==="start",
  photo:(k,h,o)=>{const s=photoSpot(g,k),p=HHPhotos.get(k);return window.HHPrintRun?h:`<button type="button" class="ph-own" data-ph="${k}" aria-label="${esc(p?L("Move or change your photo","Mover o cambiar tu foto"):L("Add your photo","Agregar tu foto"))}: ${esc(spotName(s,o))}">${h}${p?"":`<span class="ph-chip">+ ${phChip(s)}</span>`}</button>`;}};
/* a spot is often named after the question beside it, which the family may have changed */
const spotName=(s,o)=>{const v=Object.assign({},o),W=k=>k&&window.HHPhotos?HHPhotos.words(k).trim():"";if(s.nq)v.NQ=W(s.nq)||plain(fill(L(s.q,s.qe),v));return W(s.qk)||plain(fill(L(s.name,s.nameEs||s.name),v));};
const phChip=s=>s.chip?L(s.chip,s.chipEs):L("Your photo","Tu foto");
/* the photo page across from the title: the photo and a few words under it */
function dedPage(g,o,base){const P=window.HHPhotos,own=P&&P.words("ded").trim(),pr=!!window.HHPrintRun,has=P&&P.get("ded");if(pr&&!has&&!own&&!wordSpot(g,"ded").keep)return `<div class="page"></div>`;
  return `<div class="page os-ded">${photoFrame(g,"ded",base,(x=>x&&x.box?`aspect-ratio:${x.box};width:74%`:"")(photoSpot(g,"ded")),o)}<p>${(t=>/* our own line of two sentences stands on two lines */!own&&wordSpot(g,"ded").lines?t.replace(/\. (?=[A-Z])/,".<br>"):t)(curly(wordsHtml(g,o,"ded"))).split(esc(o.Kid||"\u0000")).join(esc(nbName(o.Kid||"\u0000")))}</p></div>`;}
/* a word spot with keep:true prints our words when the parent wrote none, also without a photo */
const endKept=g=>!!(g.end&&!endUsed(g)&&(wordSpot(g,g.end.k)||{}).keep);
/* the last two pages: a photo that fills the left one, and the parent's words on the right. Left out of the print file when the parent gave neither. */
const endUsed=g=>!!(g.end&&window.HHPhotos&&(HHPhotos.get(g.end.k)||HHPhotos.words(g.end.k).trim()));
const endPage=(g,o,p,base)=>p.end==="photo"?`<div class="page ph-full">${photoFrame(g,g.end.k,base,"")}</div>`:`<div class="page end-note"><h4>${curly(fill(L(g.end.title,g.end.titleEs),o))}</h4><p>${curly(wordsHtml(g,o,g.end.k))}</p></div>`;
/* a type-only cover with the family's photo stuck on it (stick:true, spot "front"). In print without a photo there is no frame, and the cover is only its title. */
const stick=(g,o,base)=>{const f=g.sample.stick?photoFrame(g,"front",base,"",o):"";return f&&`<div class="cv-stick">${f}</div>`;};
/* the round badge on a birthday cover, so everybody sees what the book is for (Jian, Dec 28): bday = [x, y, radius in hundredths of the cover, color, words, number] */
function bdayBadge(g,p,o){if(!p.bday)return "";const [x,y,r,bg,ink,num]=p.bday,n=+(o||{}).Age||g.fit.ages[0],th=n===1?"st":n===2?"nd":n===3?"rd":"th",wide=n>9,t=(w,ty,z,c,tx=0,at="middle")=>`<text x="${tx}" y="${ty}" font-size="${z}" text-anchor="${at}" fill="${c}">${w}</text>`;
  return `<svg class="lay bday" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Happy ${n}${th} birthday"><g transform="translate(${x} ${y}) rotate(-7) scale(${r/100})"><circle r="100" fill="${bg}"/>${t("Happy",-51,28,ink)}${t(n,40,wide?106:122,num,-9)}${t(th,-14,33,num,wide?41:n===1?12:25,"start")}${t("birthday",71,28,ink)}</g></svg>`;}
/* kidUnder:"#dbedff" = the head is behind the picture, in a window; that is the color of the sky behind it. */
/* the child in the drawing, with their own head cut out of the one photo (Jian, Dec 28: "There should be a holder for the kids head, using head crop"). A page has kid:[left, top, right, bottom, bigger]: where the blank head was, in hundredths of the page.
   The picture (made by tools/print/kid.py) has no head, and holes where the skin is: the child's own skin color lies behind it, the head on top. g.face = the head in our example, already cut. How to add a page: tools/print/KID.md */
const kidFace=(g0,base,on,o)=>{const p=headOn(on),g=g0.cast?{face:(e=>(g0.faces||{})[(g0.egAt||{})[e+":"+whoOn(on).at]||e])(((o||{}).eg||{})[whoOn(on).k])}:g0;/* egAt: {"J:11":"Y"} = another example photo on spread 11 */if(p)return window.HHHeads&&kidTone(HHHeads.now(p.url),on)||{wait:p.url,on:on===undefined?"":on};return g.face&&!window.HHPrintRun&&document.body.dataset.page!=="start"?kidTone(Object.assign({eg:true},g.face,{src:`${base}${g.face.src}.webp`},g.face.rim?{rim:`${base}${g.face.rim}.webp`}:{}),on):null;};
/* small hands inside a dark line look darker than the big lit face over them, so they get the color of the lit cheeks: brighter than the arms in the coach books */
/* or the color the family picked (Jian, Dec 31: "people should be able to choose skin color for their stars/characters"). It wins over the photo. The same six as the coach books, TONES in players.js */
const SKINS=[["Very light","Muy clara",[246,211,181]],["Light","Clara",[229,178,139]],["Medium","Media",[205,154,114]],["Tan","Bronceada",[172,118,79]],["Brown","Morena",[129,83,54]],["Deep brown","Morena oscura",[99,64,46]]];
const skinPick=on=>{const v=window.HHPhotos&&HHPhotos.words?String(HHPhotos.words("skin"+whoOn(on).s.replace("-u",""))||"").trim():"";return /^[1-6]$/.test(v)?SKINS[v-1][2]:null;};
const skinRow=(s,name)=>{const ks="skin"+(s||""),now=String(HHPhotos.words(ks)||"").trim();return `<div class="tm-skl" data-skk="${ks}"><span>${name?L(`${name}’s skin color in the drawings`,`El color de piel de ${name} en los dibujos`):L("Skin color of the drawn arms and hands","Color de piel de los brazos y las manos dibujados")}</span><div class="pl-tones" role="group" aria-label="${L("Skin color","Color de piel")}"><button type="button" class="auto" data-kskin="" aria-pressed="${!now}">${name?L("Like the child’s","Como la del niño o la niña"):L("Like the photo","Como la foto")}</button>${SKINS.map((x,i)=>`<button type="button" data-kskin="${i+1}" aria-pressed="${now===String(i+1)}" aria-label="${L(x[0],x[1])}" title="${L(x[0],x[1])}"><i style="background:rgb(${x[2].join()})"></i></button>`).join("")}</div></div>`;};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-kskin]");if(!b||!window.HHPhotos)return;const v=b.dataset.kskin,at=b.closest("#ga-one,.pe-list,.ph-cards"),ks=b.closest("[data-skk]").dataset.skk;HHPhotos.setWords({k:ks,max:1},v);document.querySelectorAll(`[data-skk="${ks}"] [data-kskin]`).forEach(x=>x.setAttribute("aria-pressed",x.dataset.kskin===v));if(at&&!b.isConnected){const x=at.querySelector(`[data-skk="${ks}"] [data-kskin="${v}"]`);if(x)x.focus({preventScroll:true});}});
const kidTone=(d,on)=>{const own=d&&skinPick(on);if(own)return Object.assign({},d,{lit:true,neck:own,tone:`rgb(${own.join()})`});if(!d||!d.tone||!d.neck||d.lit)return d;const t=d.tone.match(/\d+/g).map((v,i)=>(+v+d.neck[i])/2),y=.3*t[0]+.59*t[1]+.11*t[2],f0=(y<145?1.2:Math.max(1,1.2-(y-145)*.0055))+.11*Math.max(0,1-Math.abs(y-136)/24)/* a light child photographed indoors: the arms are as light as the lit cheek */,
  /* never much lighter than that cheek: a flat hand needs a little more light than it, because the eye compares it with the shine on the face. How dark a cheek is can't tell a dim photo from brown skin, but its color can: brown skin has less blue in it */Y=v=>.3*v[0]+.59*v[1]+.11*v[2],n=Y(d.neck),pale=d.cheek?Math.min(1,Math.max(0,(d.cheek[2]/d.cheek[0]-.5)/.055)):0,/* light from one side: the whole face counts, not only its lit half */even=d.cheek?Math.min(1,Math.max(0,(n/Y(d.cheek)-.84)/.06)):0,top=d.cheek?Math.min(Math.max(n,Y(d.cheek))*(1.03+.19*pale),n*(1.07+(.16+.1*even)*pale)):999,f=Math.min(Math.max(f0,1+.32*pale*even*Math.min(1,Math.max(0,(165-y)/35))),top/y),c=t.map((v,i)=>v*f),/* red cheeks make red hands: a drawn hand is as red as skin that light usually is */red=.7*Math.max(0,c[0]-c[1]-Math.min(54,Math.max(30,54-(y*f-145)*.42)));const q=[c[0],c[1]+red,c[2]+.6*red],g=Math.min(1,top/Y(q));const z=q.map(v=>Math.min(250,Math.round(v*g)));return Object.assign({},d,{lit:true,neck:z.map((v,i)=>Math.round((v+d.neck[i])/2)),tone:`rgb(${z.join()})`});};
const bare=on=>{const c=skinPick(on);return c?`rgb(${c.join()})`:"#e9bb95";};/* before there is a photo */
const kidSkin=(d,b,W,on)=>{const t=d&&d.tone||bare(on);if(!d||!d.neck)return `background:${t}`;const n=k=>`rgb(${d.neck.map(v=>Math.round(v*k)).join()})`,w=b[2]-b[0],h=b[3]-b[1];return `background:radial-gradient(ellipse ${(w*.62/W).toFixed(2)}% ${(h*.3).toFixed(2)}% at ${((b[0]+b[2])/2/W).toFixed(2)}% ${(b[3]+h*.05).toFixed(2)}%,${n(.76)} 12%,${n(.92)} 48%,${t} 100%)`;};
const kidSpot=(d,b,W)=>{const e=b[3]-b[1],mid=(b[0]+b[2])/2,k=b[4]||1.42;if(!d||!d.src){const h=e*k*1.02,w=h/1.26;return `left:${((mid-w/2)/W).toFixed(2)}%;top:${(b[3]+e*.05-h).toFixed(2)}%;width:${(w/W).toFixed(2)}%;height:${h.toFixed(2)}%`;}
  const up=d.up||1;/* long hair hangs below the chin: only the head itself is measured */let h=e*k*Math.min(1.4,.88*d.tall*up)/up;h*=Math.min(1,e*k*1.24/(h*d.r));/* a tall head ends below the title, the words or the page's edge: b[5], in hundredths of the page or the pose (kidLay, layOn) */if(b.length>5)h=Math.min(h,(b[3]+e*.07-b[5])/d.chin);const w=h*d.r;return `left:${((mid-w*d.mid)/W).toFixed(2)}%;top:${(b[3]+e*.07-h*d.chin).toFixed(2)}%;width:${(w/W).toFixed(2)}%;height:${h.toFixed(2)}%;--ho:${(100*d.mid).toFixed(1)}% ${(100*(d.chin-.145*e*k/h)).toFixed(1)}%`;/* --ho: a lying head turns around a point just above the chin, also with braids below it */};
/* arms that are up lie over long hair. A bit of hair that comes out below the sleeve and no longer hangs together with the head looked like a curl in the armpit: it is cut off. Gives a clip for the head */
function kidTrim(d,b,W,path){if(!d||!d.map||!path)return "";const R=d.map.split("|"),h=R.length,w=R[0].length,n=w*h,on=new Uint8Array(n),up=new Uint8Array(n),[l,t,cw,ch]=kidSpot(d,b,W).match(/-?[\d.]+(?=%)/g).map(Number),
  loops=path.split("M").slice(1).map(q=>q.replace("Z","").split("L").map(v=>v.trim().split(/\s+/).map(Number)));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,X=(l+(x+.5)/w*cw)*W,Y=t+(y+.5)/h*ch;let c=false;for(const q of loops)for(let k=0,j=q.length-1;k<q.length;j=k++)if((q[k][1]>Y)!==(q[j][1]>Y)&&X<(q[j][0]-q[k][0])*(Y-q[k][1])/(q[j][1]-q[k][1])+q[k][0])c=!c;up[i]=c?1:0;on[i]=R[y][x]==="1"&&!c?1:0;}
  const around=(i,r,f)=>{const x=i%w,y=i/w|0;for(let v=Math.max(0,y-r);v<=Math.min(h-1,y+r);v++)for(let u=Math.max(0,x-r);u<=Math.min(w-1,x+r);u++)if(f(v*w+u))return true;return false;},
    grow=(from,ok)=>{const k=new Uint8Array(n),s=from.filter(i=>ok(i));s.forEach(i=>k[i]=1);while(s.length){const i=s.pop(),x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&!k[j]&&ok(j)){k[j]=1;s.push(j);}}return k;};
  /* a strand of two or three points beside the sleeve doesn't count as hanging together */
  const core=Uint8Array.from(on,(v,i)=>v&&!around(i,1,j=>!on[j])?1:0),face=Math.round(h*(d.chin-.35/d.tall))*w+Math.round(w*d.mid),head=grow([face],i=>core[i]),loose=i=>on[i]&&!around(i,2,j=>head[j]),off=grow([...on.keys()].filter(i=>loose(i)&&around(i,2,j=>up[j])),loose);
  /* where a sleeve goes up, the ends of long hair lay on the collar like two black tips: there the hair falls behind the shoulder. The line of the shirt from the neck to the drawn arm, in shares of the head */
  let fall="";{const stk=window.HHLine==="sticker",mid=(b[0]+b[2])/2,ew=b[2]-b[0],e=b[3]-b[1],P=loops.flat(),X=v=>((v/W-l)/cw).toFixed(4),Y=v=>((v-t)/ch).toFixed(4);for(const s of [-1,1]){const q=P.filter(v=>(v[0]-mid)*s>0),u=Math.min(...q.map(v=>(v[0]-mid)*s));if(!q.length||u>.32*ew)continue;
    const near=q.filter(v=>(v[0]-mid)*s<u+.03*ew),y=Math.max(Math.min(...near.map(v=>v[1])),b[3]-.09*e),z=b[3]+e;if(window.HHHigh&&d.jaw){/* the shirt reaches up to the chin (high:true): off along the jaw */const n1=Math.min(...near.map(v=>v[1])),/* as high as the strap or sleeve reaches under the jaw: hair left between the two lay on the shirt like black scraps. Farther out the shoulder slopes down, and the cut goes along (prof) */in_=q.filter(v=>(v[0]-mid)*s<.46*ew),hp=in_.reduce((m,v)=>v[1]<m[1]?v:m,[0,1e9]),low=Math.min(n1,hp[1])>b[3]+.1*e/* the arm's layer begins at the strap, the collar is in the picture below */,y0=low?b[3]-.08*e:Math.max(b[3]-.08*e,Math.min(n1,hp[1])+.012*e),
      prof=x=>{if(low||(x-hp[0])*s<=0)return y0;let m=1e9;for(const r of loops)for(let k=0,j=r.length-1;k<r.length;j=k++)if((r[k][0]>x)!==(r[j][0]>x))m=Math.min(m,r[j][1]+(x-r[j][0])/(r[k][0]-r[j][0])*(r[k][1]-r[j][1]));return m>1e8?y0:Math.max(y0,m+.012*e);},
      xe=mid+s*.5*ew,x1=+X(xe),J=d.jaw.filter(v=>(v[0]-X(mid))*s>0&&(v[0]-x1)*s<0).sort((p,q)=>(p[0]-q[0])*s);if(J.length){JL.push([s,+Y(y0)]);const at=v=>Math.max(v[1],+Y(prof((v[0]*cw+l)*W)));fall+=`M${X(mid)} ${J[0][1]}`+J.map(v=>`L${v[0]} ${at(v)}`).join("")+`L${x1} ${Y(prof(xe))}V${Y(z)}H${X(mid)}Z`;continue;}}
    fall+=`M${X(mid+s*.13*ew)} ${Y(b[3]+(stk?.035:.085)*e)}L${X(mid+s*(u+.04*ew))} ${Y(y+.02*e)}V${Y(z)}H${X(mid+s*.13*ew)}Z`;}}
  if(!fall&&!off.some(v=>v))return "";const cut=Uint8Array.from(off,(v,i)=>v||!(on[i]&&around(i,1,j=>head[j]))&&around(i,2,j=>off[j])||up[i]&&around(i,4,j=>off[j])?1:0),is=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&cut[y*w+x];
  /* one line around each piece, no squares side by side: their seams showed in print */
  const go={},add=(a,b)=>(go[a]=go[a]||[]).push(b);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(is(x,y)){if(!is(x,y-1))add([x,y],[x+1,y]);if(!is(x+1,y))add([x+1,y],[x+1,y+1]);if(!is(x,y+1))add([x+1,y+1],[x,y+1]);if(!is(x-1,y))add([x,y+1],[x,y]);}
  let o="M0 0H1V1H0Z";for(const k of Object.keys(go))while(go[k].length){let v=go[k].pop(),q=[k.split(",").map(Number)];while(String(v)!==k){q.push(v);v=go[v].pop();}
    /* the little squares of the map looked like dark steps at the collar: the line is rounded off */for(let r=0;r<4&&q.length>8;r++)q=q.map((v,i)=>{const a=q[(i||q.length)-1],c=q[(i+1)%q.length];return [(a[0]+2*v[0]+c[0])/4,(a[1]+2*v[1]+c[1])/4];});o+=`M${q.map(v=>`${(v[0]/w).toFixed(4)} ${(v[1]/h).toFixed(4)}`).join("L")}Z`;}
  const id="kdt"+ ++kdN;return ` style="clip-path:url(#${id})"><svg class="kd-cut" width="0" height="0" aria-hidden="true">${fall?`<clipPath id="${id}b" clipPathUnits="objectBoundingBox"><path clip-rule="evenodd" d="M-1 -1H2V3H-1Z${fall}"/></clipPath>`:""}<clipPath id="${id}" clipPathUnits="objectBoundingBox"${fall?` clip-path="url(#${id}b)"`:""}><path clip-rule="evenodd" d="${o}"/></clipPath></svg`;}
let kdN=0,JL=[];
/* high:true, long hair: the face lies in front of straps and sleeves, and where it touches cloth it has the drawn line that every other head has, from one side to the other (in kd-top, over the front layer). d.jaw = the jaw in shares of the picture, JL = per side how high the shirt reaches (kidTrim) */
const jawTop=(d,b,W,path)=>{if(!window.HHHigh||!d||!d.jaw||!path)return "";JL=[];kidTrim(d,b,W,path);if(!JL.length)return "";const [l,t,cw,ch]=kidSpot(d,b,W).match(/-?[\d.]+(?=%)/g).map(Number),r=d.r,Y=s=>(JL.find(v=>v[0]===s)||JL[0])[1],q=d.jaw.map(v=>[v[0]*r,v[1]]),z0=.035/d.tall;if(q.length<7)return "";/* and a little way up the cheeks, for sleeves that reach that high */for(let k=0;k<4;k++){q.unshift([q[0][0]-.12*z0,q[0][1]-z0]);const e=q[q.length-1];q.push([e[0]+.12*z0,e[1]-z0]);}const n=q.length-1;
  const loops=path.split("M").slice(1).map(u=>u.replace("Z","").split("L").map(v=>v.trim().split(/\s+/).map(Number))),cloth=(x,y)=>{const X=(l+x/r*cw)*W,V=t+y*ch;let c=false;for(const g of loops)for(let k=0,j=g.length-1;k<g.length;j=k++)if((g[k][1]>V)!==(g[j][1]>V)&&X<(g[j][0]-g[k][0])*(V-g[k][1])/(g[j][1]-g[k][1])+g[k][0])c=!c;return c;};
  for(let k=0;k<3;k++){const o=q.map(v=>v[1]);for(let m=1;m<n;m++)q[m][1]=(o[m-1]+2*o[m]+o[m+1])/4;}
  const N=q.map((v,m)=>{const a=q[Math.max(0,m-1)],c=q[Math.min(n,m+1)],z=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return [-(c[1]-a[1])/z,(c[0]-a[0])/z];}),on=q.map((v,m)=>v[1]>Y(v[0]<d.mid*r?-1:1)-.012||[.02,.05].some(z=>cloth(v[0]+N[m][0]*z/d.tall,v[1]+N[m][1]*z/d.tall)));
  let m=q.reduce((a,v,k)=>v[1]>q[a][1]?k:a,0),i0=m,i1=m;while(i0>0&&(on[i0-1]||i0>1&&on[i0-2]))i0--;while(i1<n&&(on[i1+1]||i1<n-1&&on[i1+2]))i1++;i0=Math.max(0,i0-2);i1=Math.min(n,i1+2);
  const w=.019/d.tall,A=[],B=[];for(let k=i0;k<=i1;k++){const e=Math.min(1,Math.min(k-i0,i1-k)/2.5),v=q[k],z=N[k];A.push([v[0]-z[0]*w*.5*e,v[1]-z[1]*w*.5*e]);B.unshift([v[0]+z[0]*w*.5*e,v[1]+z[1]*w*.5*e]);}
  const f=v=>v.map(c=>c.toFixed(4)).join(" "),run=g=>g.slice(1,-1).map((v,k)=>`Q${f(v)} ${f([(v[0]+g[k+2][0])/2,(v[1]+g[k+2][1])/2])}`).join("")+`L${f(g[g.length-1])}`,all="position:absolute;inset:0;width:100%;height:100%!important;max-width:none;margin:0;border:0;border-radius:0;box-shadow:none;filter:none!important";
  return `<div class="kd-jaw" style="position:absolute;${kidSpot(d,b,W)}"><img src="${d.src}" alt="" style="${all};object-fit:fill;clip-path:polygon(${q.map(v=>`${(100*v[0]/r).toFixed(2)}% ${(100*v[1]).toFixed(2)}%`).join()})"><svg style="${all}" viewBox="0 0 ${r.toFixed(4)} 1" preserveAspectRatio="none" aria-hidden="true"><path fill="#342620" d="M${f(A[0])}${run(A)}L${f(B[0])}${run(B)}Z"/></svg></div>`;};
/* a slim jaw leaves a gap between chin and collar where the wall showed: a bit of neck lies behind the head, in the lower end of the drawn egg */
const kidFill=(d,b,W,path)=>{const [l,t,cw,ch]=kidSpot(d,b,W).match(/-?[\d.]+(?=%)/g).map(Number),mx=(b[0]+b[2])/2,rx=(b[2]-b[0])/2,ry=(b[3]-b[1])/2,X=u=>((mx+u*rx)/W-l)/cw*100,Y=u=>(b[1]+ry+ry*.985*Math.sqrt(1-u*u)-t)/ch*100,c=d.neck&&`rgb(${d.neck.map(v=>Math.round(v*.78)).join()})`;
  const cut=kidTrim(d,b,W,path);let q="";for(let u=-.5;u<.51;u+=.05)q+=`${q?"L":"M"}${X(u).toFixed(2)} ${Y(u).toFixed(2)}`;
  return `${c?`<svg class="kd-nk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="${c}" d="${q}Z"/></svg>`:""}<img src="${d.src}" alt=""${cut}>`;};
/* long hair on a page that is one drawing (full:1): the wall showed between the hair and the neck. The same hair once more behind the head, narrower and in the shade, down to the chin */
const hairBack=d=>`<img src="${d.src}" alt="" style="transform-origin:${(100*d.mid).toFixed(1)}% 50%;transform:scaleX(.82);clip-path:inset(40% 0 ${(100-100*d.chin-1).toFixed(1)}% 0);filter:brightness(.55)!important">`;
/* the opening of the shirt shows neck, not the hair behind it: skin between the two, seen only through the opening */
const neckSkin=(d,b,W)=>{if(!d.neck)return "";const [l,t,cw,ch]=kidSpot(d,b,W).match(/-?[\d.]+(?=%)/g).map(Number),mx=(b[0]+b[2])/2,w=b[2]-b[0],h=b[3]-b[1],X=v=>((v/W-l)/cw*100).toFixed(2),Y=v=>((v-t)/ch*100).toFixed(2);
  return `<svg class="kd-nk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="rgb(${d.neck.map(v=>Math.round(v*.78)).join()})" d="M${X(mx-.27*w)} ${Y(b[3]-.09*h)}H${X(mx+.27*w)}V${Y(b[3]+.09*h)}H${X(mx-.27*w)}Z"/></svg>`;};
/* long hair beside a raised arm falls behind the shoulder (kidTrim takes it off the shirt) and comes out again below the arm: the same head once more, behind the drawn child */
/* low:true: the lock behind the raised arm hangs a little lower, so it comes out below the sleeve and not only as a tip */
const kidBack=(d,b,W,path,low)=>d&&d.rim?`<img src="${d.rim}" alt="">`:d&&d.src&&kidTrim(d,b,W,path)?`${low&&d.up?`<img src="${d.src}" alt="">`:""}<img src="${d.src}" alt=""${low&&d.up?` style="clip-path:inset(${(100*d.chin).toFixed(1)}% -20% -20% -20%);transform-origin:50% ${(100*d.chin).toFixed(1)}%;transform:scaleY(1.45)"`:""}>${window.HHHigh?neckSkin(d,b,W):""}`:"";
const KDEGG=`<svg viewBox="0 0 100 126" aria-hidden="true"><path class="e" d="M50 3C76 3 97 36 97 70c0 32-21 53-47 53S3 102 3 70C3 36 24 3 50 3Z"/><g class="c"><path d="M30 52h9l5-8h12l5 8h9a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V58a6 6 0 0 1 6-6Z"/><path class="p" d="M50 59v20M40 69h20"/></g></svg>`;
/* something the child wears on the real hair (pose.hat): a picture that is laid on the top of this head, as wide as this hair. HATS = the size of each picture: [height to width, left and right end of the part around the head, where that part touches the top of the hair (share of the height), how far below the top that is, in face widths]. Long hair has a map (heads.js), all other heads fill their cut */
/* a cap covers the hair: a fifth number of -1 and up = where its lower edge lies, in face heights above the chin. Hair never comes out of the cap's sides or top: capOn cuts it along the cap */
const HATS={ears:[.537,.194,.791,.56,.03],crown:[.491,.093,.899,.87,.2],cap:[.847,.235,.963,.592,.8]};
const isCap=h=>/(^|\/)cap(-\w+)?\.webp/.test(h||"");
const capOn=(inn,d,hat)=>{if(!isCap(hat))return inn;const m=/left:([-\d.]+)%;top:([-\d.]+)%;width:([-\d.]+)%;height:([-\d.]+)%/.exec(hatOn(d,hat)).slice(1).map(Number),X=x=>(m[0]+m[2]*x/100).toFixed(1)+"%",Y=y=>(m[1]+m[3]*y/100).toFixed(1)+"%";
  return `<span class="kd-cp" style="clip-path:polygon(${[[-16,150],[-10,122],[0,104],[11,91],[20,84],[21,62],[25,46],[38,14],[56,5],[72,12],[84,26],[93,46],[97,58],[97,82],[108,88],[119,101],[127,120],[132,150]].map(p=>X(p[0])+" "+Y(p[1])).join()},${X(132)} 300%,${X(-16)} 300%)">${inn}</span>`;};
function hatOn(d,src){const H=HATS[(/(\w+)(?:-\w+)?\.webp/.exec(src)||[])[1]];if(!H)return "";const e=d&&d.src?d:{r:.794,chin:.976,mid:.5,tall:1.26},fw=e.chin/e.tall,r=e.r;let top=d&&d.src?0:.024,l=.06,w=.88;
  if(e.map){const R=e.map.split("|"),h=R.length,n=R[0].length,c=Math.min(n-1,Math.max(0,Math.round(e.mid*n))),t=R.findIndex(x=>x[c]==="1");top=Math.max(0,t)/h;const y=Math.min(h-1,Math.round((top+.38*fw)*h)),x=R[y];l=Math.max(0,x.indexOf("1"))/n;w=(x.lastIndexOf("1")+1)/n-l;}
  if(isCap(src)){/* on the face, not on top of the hair: high and wide hair goes under it */const k=Math.min(1.06*fw,Math.max(.9*fw,w*r)),W=k/(H[2]-H[1]),x=e.mid*r-W*(H[1]+H[2])/2,y=e.chin-H[4]*fw-W*H[0]*H[3],q=v=>(100*v).toFixed(2);return `<i class="kd-hat" style="left:${q(x/r)}%;top:${q(y)}%;width:${q(W/r)}%;height:${q(W*H[0])}%"><img src="${src}" alt=""></i>`;}
  const k=Math.min(1.42*fw,Math.max(.94*fw,w*r)),W=k*1.03/(H[2]-H[1]),x=Math.min(Math.max((l+w/2)*r,e.mid*r-.08*fw),e.mid*r+.08*fw)-W*(H[1]+H[2])/2,y=top+H[4]*fw-W*H[0]*H[3],q=v=>(100*v).toFixed(2);
  return `<i class="kd-hat" style="left:${q(x/r)}%;top:${q(y)}%;width:${q(W/r)}%;height:${q(W*H[0])}%"><img src="${src}" alt=""></i>`;}
function kidLay(g,p,base,o){if(!p.kid||p.kidFor&&(o||{})[p.kidFor[0]]!==p.kidFor[1])return ["",""];window.HHLine=g.edge==="paper"?false:g.sticker?"sticker":true;window.HHNeck=g.slim===true?.105:g.slim||0;window.HHRound=!!g.round;window.HHHigh=!!g.high;/* heads.js: an ink line around the head, like around everything drawn */const d=kidFace(g,base,p.hdAt,o),W=p.asp||(p.wide?2:1),b=p.kid.length>5?p.kid:[...p.kid.slice(0,4),p.kid[4]||1.42,p.kidMax||3.2],on=p.hdAt===undefined?"":p.hdAt,at=`data-kd="${b.join()}|${W}" data-on="${on}"`,pr=!!window.HHPrintRun;if(d&&d.wait)kidLater();
  const /* hair is not trimmed on a head that lies down */inn=d&&d.src?(p.full&&d.up?hairBack(d):"")+kidFill(d,b,W,Math.abs(p.tilt)>45?"":p.kidTop):KDEGG,hat=p.hat?`${base}${fill(p.hat,o)}.webp`:"",cls=`kd-hd${p.kidUnder?" kd-under":""}${d&&d.src?"":" kd-open"}${d&&d.wait?" wait":""}`,st=`style="${kidSpot(d,b,W)}"${hat?` data-hat="${hat}"`:""}`,hatH=hat?hatOn(d,hat):"",head=capOn(inn,d,hat);
  /* the other half of a wide picture: only the skin, the head is across the fold */
  if(p.wide&&(p.wide==="l"?b[0]>=100:b[2]<=100))return [`<i class="kd-skin" ${d&&d.wait?at:""} style="${kidSkin(d,b,W,on)}"></i>`,""];
  /* hands that are up lie in front of big hair: their shape in the skin color, and the drawn lines on it */
  const over=p.kidTop||p.kidOver/* the same, but all of the hair stays behind them */,kidTop=over?`<div class="kd-top"><svg viewBox="0 0 ${W*100} 100" preserveAspectRatio="none" aria-hidden="true"><path class="kd-tone" ${d&&d.wait?`data-kd data-on="${on}"`:""} fill="${d&&d.tone||bare(on)}" d="${over}"/></svg><img src="${base}${fill(p.img,o)}-top.webp" alt="">${d&&d.src&&p.kidTop?jawTop(d,b,W,p.kidTop):""}</div>`:"",bk=(p.kidTop||g.sticker&&p.kidBk)&&!p.kidUnder&&!p.noBk?`<div class="kd-bk" ${d&&d.wait?at:""} data-top="${p.kidTop||""}"${g.low?` data-low="1"`:""} ${st}>${d&&d.wait?"":kidBack(d,b,W,p.kidTop,g.low)}</div>`:"";
  return [p.kidUnder?`<i class="kd-skin" style="background:${p.kidUnder}"></i>`:`<i class="kd-skin" ${d&&d.wait?at:""} style="${kidSkin(d,b,W,on)}"></i>`,pr||p.shade||!window.HHPhotos?`<div class="${cls}" ${at} ${st}>${head}${hatH}</div>`:`<button type="button" class="${cls}" data-ph="${(k=>k==="front-u"&&!window.HHPhotos.get("front")?"front":k)(whoOn(on).k)}" ${at} ${st} aria-label="${esc((d&&!d.eg?L("Change the headshot","Cambiar la foto de la cara"):L("Add a photo of their face","Agrega una foto de su cara"))+(g.cast?": "+spotName(photoSpot(g,whoOn(on).k),o):""))}">${head}${hatH}${d&&d.src?(d.eg&&p.bday?"":`<svg class="kd-cam" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="14"/><path d="M7 10h4l2-3h5l2 3h4v13H7Z"/></svg>`):""}</button>${d&&d.eg&&p.bday?`<span class="kd-chip" aria-hidden="true">+ ${L("Photo","Foto")}</span>`:""}`,kidTop,bk];}
/* a newborn is always wrapped up: the drawing has a hood with an open oval, and only the face goes in it, fitted by the parent (aim:"hood" in photos.js, First Everything). g.hoods = {picture: [middle x, middle y, half width, half height]} in hundredths of the picture's height */
function hoodLay(g,p,base,o){const b=g.hoods&&p.img&&g.hoods[fill(p.img,o)];if(!b)return "";const W=p.asp||(p.wide?2:1);if(p.wide&&(p.wide==="l"?b[0]-b[2]>=100:b[0]+b[2]<=100))return "";
  const P=window.HHPhotos,own=headOn(p.hdAt),pr=!!window.HHPrintRun,eg=!own&&g.face&&!pr&&document.body.dataset.page!=="start",u=own?own.url:eg?`${base}${g.face}.webp`:"",
    st=`style="left:${((b[0]-b[2])/W).toFixed(2)}%;top:${(b[1]-b[3]).toFixed(2)}%;width:${(2*b[2]/W).toFixed(2)}%;height:${(2*b[3]).toFixed(2)}%"`,inn=u?`<img src="${esc(u)}" alt="">`:`<b aria-hidden="true">+</b>`;
  return pr||!P?`<div class="hd-op${u?"":" hd-open"}" ${st}>${inn}</div>`:`<button type="button" class="hd-op${u?"":" hd-open"}" data-ph="front" data-on="${p.hdAt===undefined?"":p.hdAt}" ${st} aria-label="${esc(own?"Change the headshot":"Add a photo of their face")}">${inn}</button>`;}
/* the head of a new photo is cut out a moment later, on this device. The print page waits for it (HHPrint.kids) */
let kdDue=null;
const kidLater=()=>{if(!kdDue)kdDue=new Promise(r=>setTimeout(r,30)).then(kidsIn).catch(()=>0).then(()=>{kdDue=null;});};
async function kidsIn(){if(!window.HHHeads)await new Promise((y,n)=>{const s=document.createElement("script");s.src=[...document.scripts].find(x=>/\/site\.js/.test(x.src)).src.replace("site.js","heads.js");s.onload=y;s.onerror=n;document.head.append(s);});
  /* most books have one head, some have another one on a page or two: each is cut once */
  const due=new Set([...document.querySelectorAll(".kd-tone[data-kd],.kd-skin[data-kd],.kd-bk[data-kd],.kd-hd.wait")].map(e=>e.dataset.on||""));for(const on of due){const at=on===""?undefined:on,p=headOn(at);if(!p)continue;const d=kidTone(await HHHeads.get(p.url),at);if((headOn(at)||{}).url!==p.url)return kidsIn();const mine=e=>(e.dataset.on||"")===on;
  [...document.querySelectorAll(".kd-tone[data-kd]")].filter(mine).forEach(e=>{e.setAttribute("fill",d.tone||bare(at));e.style.color=d.tone||bare(at);e.removeAttribute("data-kd");});[...document.querySelectorAll(".kd-bk[data-kd]")].filter(mine).forEach(e=>{const [b,W]=e.dataset.kd.split("|"),B=b.split(",").map(Number);e.setAttribute("style",kidSpot(d,B,+W));e.removeAttribute("data-kd");e.innerHTML=kidBack(d,B,+W,e.dataset.top,e.dataset.low);});[...document.querySelectorAll(".kd-skin[data-kd],.kd-hd.wait")].filter(mine).forEach(e=>{const [b,W]=e.dataset.kd.split("|"),B=b.split(",").map(Number);if(e.matches(".kd-skin")){e.setAttribute("style",kidSkin(d,B,+W,at));e.removeAttribute("data-kd");}else{e.setAttribute("style",kidSpot(d,B,+W));e.classList.remove("wait","kd-open");const t=e.parentElement.querySelector(":scope>.kd-top path");e.innerHTML=capOn(kidFill(d,B,+W,t&&!/--tl:-?[5-9]\d/.test(e.parentElement.getAttribute("style"))&&t.getAttribute("d")),d,e.dataset.hat)+(e.dataset.hat?hatOn(d,e.dataset.hat):"");if(t){const k=t.closest(".kd-top"),h=k.querySelector(".kd-jaw");if(h)h.remove();k.insertAdjacentHTML("beforeend",jawTop(d,B,+W,t.getAttribute("d")));}}});}if(due.size)document.dispatchEvent(new Event("hh-heads"));}
const kidsDone=async()=>{while(kdDue)await kdDue;return document.querySelectorAll(".kd-hd.kd-open,.hd-op.hd-open").length||[...document.querySelectorAll(".kd-hd")].filter(e=>{const p=headOn(e.dataset.on||undefined),h=p&&window.HHHeads&&HHHeads.now(p.url);return h&&h.egg;}).length;};
/* last birthday's face beside this year's (Jian, Dec 31: approved for ages 2 to 10), under the name on "This book belongs to". Optional: without a photo nothing prints. This year's is the photo from the cover. */
function lastYear(g,o,base){const P=window.HHPhotos,s=photoSpot(g,"last");if(!s||!P)return "";const pr=!!window.HHPrintRun,now=P.get("front");if(!P.get("last"))return pr?"":`<button type="button" class="ly-add" data-ph="last">+ ${L("Last birthday’s face","Su último cumpleaños")}</button>`;
  if(!now&&pr)return "";return `<div class="ly"><figure>${photoFrame(g,"last",base,"",o)}<figcaption>${L("Turned","Cumplió")} ${turning(g)-1}</figcaption></figure><figure>${now?`<span class="ly-now"><img src="${now.url}" alt=""></span>`:`<button type="button" class="ly-now" data-ph="front">+</button>`}<figcaption>${L("Turning","Cumple")} ${turning(g)}</figcaption></figure></div>`;}
/* a scene with the same head many times, turned, small, half hidden behind a phone or cut by the edge of a photo ("You Were There, Mom"). The picture has no heads, and holes where skin is. p.cut, in hundredths of the page's height:
   heads = [x, y of the chin, width of the head, its turn and lean as a matrix or 0, how high hair may reach, outline it stays inside or 0]; top = skin that lies over a head (fingers), drawn by <img>-front; mom = boxes whose skin is the other person's (spot skin-m, otherwise like the child's); thumb = a blurred thumb over a photo. Made by gifts/wheres-mom/source/layers.py */
function cutLay(g,p,base,o){const C=p.cut,W=p.wide?2:1,d=kidFace(g,base,p.hdAt,o),wait=d&&d.wait,pr=!!window.HHPrintRun,tone=d&&d.tone||bare(p.hdAt),mt=skinPick("m:"),own=m=>m&&mt?`fill="rgb(${mt.join()})"`:`fill="${tone}"${wait?` data-kd data-on="${p.hdAt===undefined?"":p.hdAt}"`:""}`,vb=`viewBox="0 0 ${W*100} 100" preserveAspectRatio="none" aria-hidden="true"`,
    half=x0=>!p.wide||(p.wide==="l"?x0[0]<100:x0[1]>100),rect=(b,m)=>`<path class="kd-tone" ${own(m)} d="M${b[0]} ${b[1]}H${b[2]}V${b[3]}H${b[0]}Z"/>`,
    skin=C.skin?`<svg class="kd-skin cut-skin" ${vb}>${rect([0,0,W*100,100])}${(C.mom||[]).map(b=>rect(b,1)).join("")}</svg>`:"";
  const heads=(C.heads||[]).map((h,i)=>{const [x,y,w,m,top,hull]=h,H=w/.8631,e=H/1.91;if(!half(hull?[Math.min(...hull.map(v=>v[0])),Math.max(...hull.map(v=>v[0]))]:[x-.75*w,x+.75*w]))return "";
      let l=kidLay(g,{img:p.img,kid:[+(x-.4*e).toFixed(2),+(y-1.07*e).toFixed(2),+(x+.4*e).toFixed(2),+(y-.07*e).toFixed(2),1.42,top],asp:W,hdAt:p.hdAt},base,o)[1];
      if(!pr&&(w<11||i))l=l.replace(/^<button type="button"/,"<div").replace(/ data-ph="[^"]*"| aria-label="[^"]*"/g,"").replace(/<svg class="kd-cam".*?<\/svg>/,"").replace(/<\/button>$/,"</div>");
      const t=m?` style="transform:matrix(${m.join()},0,0);transform-origin:${(x/W).toFixed(2)}% ${y}%"`:"";l=`<div class="cut-h"${t}>${l}</div>`;return hull?`<div class="cut-h" style="clip-path:polygon(${hull.map(v=>`${(v[0]/W).toFixed(2)}% ${v[1]}%`).join()})">${l}</div>`:l;}).join("");
  const t=C.thumb,thumb=t?`<svg class="lay lay-on cut-thumb" ${vb}><g class="kd-tone" ${own()} style="color:${tone}"><defs><radialGradient id="cth${++kdN}"><stop offset=".72" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient></defs><ellipse cx="${t[0]}" cy="${t[1]}" rx="${t[2]}" ry="${t[3]}" transform="rotate(${t[4]} ${t[0]} ${t[1]})" fill="url(#cth${kdN})"/></g></svg>`:"";
  return [skin,heads,heads?`<div class="kd-top">${C.top?`<svg ${vb}><path class="kd-tone" ${own()} d="${C.top}"/></svg>`:""}<img src="${base}${fill(p.img,o)}-front.webp" alt=""></div>`:"","",thumb];}
function storyPage(g,o,p,base){if(p.last)return storyPage(g,o,Object.assign({},p,{last:0}),base).replace(/<\/div>\s*$/,()=>lastYear(g,o,base)+"</div>");/* bare:"hat g-lilac" = the picture without the drawn child, once the family's own photo stands there */if(p.bare){const [k,b]=p.bare.split(" ");if(spotFull(g,k,o))p=Object.assign({},p,{img:b});}if(p.part!==undefined&&g.parts)return storyPage(partsOf(g)[p.part].g,o.PV[p.part],Object.assign({},p,{part:undefined}),partBase(g,p,base));if(p.ded)return dedPage(g,o,base);if(p.end)return endPage(g,o,p,base);
  const im=p.img?`<img src="${base}${fill(p.img,o)}.webp" alt="" decoding="async">`:"",
  words=p.img&&p.html?`<div class="wt at-${p.at||"t"}${p.ink==="light"?" lt":""}">${storyHtml(g,o,p.html,base)}</div>${(p.also||[]).map(u=>/* words in more than one place on a page */`<div class="wt at-${u.at}">${storyHtml(g,o,u.html,base)}</div>`).join("")}`:"",
  cls=`page art-page img-page${p.wide?" wide-"+p.wide:""}${words?" has-wt":""}`;
  if(g.draft&&!g.drawn&&p.img&&!window.ORDER)return `<div class="page pic-todo">${words?storyHtml(g,o,p.html,base):`<p>Picture to come</p>`}</div>`;
  /* g.kids = where the child stands in each picture of this book, by the picture's name (without its last part, if that doesn't matter: "p17" for p17-6) */
  if(g.kids&&p.img){const f=fill(p.img,o),k=g.kids[f]||g.kids[f.replace(/-\w+$/,"")];if(k)p=Object.assign({},p,k);}
  const kd=p.cut?cutLay(g,p,base,o):kidLay(g,p,base,o),hd=hoodLay(g,p,base,o);if(p.lay||p.tags||p.ph||p.on||p.kid||p.cut||hd)return `<div class="${cls}${p.kid||p.cut?" has-kid":""}"><div class="lay-box">${kd[0]}${p.kidUnder?kd[1]:""}${im}${layOn(p.on,p,base,o,g)}${p.kidBk&&kd[3]?p.kidBk.split(";").map(c=>`<div class="kd-bkw" style="clip-path:polygon(${c})">${kd[3]}</div>`).join(""):""}${p.kidUnder?"":kd[1]}${kd[2]||""}${p.lay?storyLays(g,o,p,base).map(u=>`<img class="lay" src="${u}" alt="">`).join(""):""}${hd}${storyTags(o,p,g)}${photoLay(g,p,base,o)}${kd[4]||""}${layOn(p.over,p,base,o,g)}${bdayBadge(g,p,o)}</div>${words}</div>`;
  if(p.img)return `<div class="${cls}">${im}${words}</div>`;
  if(p.art)return `<div class="page art-page">${art(fill(p.art,o),p.arg?p.arg.replace(/\{(\w+)\}/g,(m,k)=>k in o?o[k]:m):undefined)}</div>`;
  /* the title page carries the publisher's name at its foot (Jian, Dec 25: books are credited to Chimney Books only). The style sheet writes it, so the voice doesn't read it. */
  return `<div class="page${p.cls?" "+p.cls:""}${storySpreads(g,o)[0].includes(p)?" imprint":""}">${p===g.sample.spreads[0][0]?stick(g,o,base):""}${storyHtml(g,o,p.html,base)}</div>`;}
/* A custom order (tools/custom): the same words, with pictures drawn for this one child. The skin and hair layers belong to the ready-made pictures, so they go.
   Names set inside a picture stay only where the order gives their place again: order.tags = {"p17":[...]} (same form as tags). */
function customGift(g,order){const T=order&&order.tags||{};return Object.assign({},g,{sample:Object.assign({},g.sample,{spreads:g.sample.spreads.map(s=>s.map(p=>{if(!p||!p.img)return p;const q=Object.assign({},p);delete q.lay;delete q.tags;const t=T[String(p.img).split("-")[0]]||T[p.img];if(t)q.tags=t;return q;}))})});}
/* long names or a long answer: shrink a page's words a little so nothing is cut off; returns the smallest size used */
/* books without a story layout of their own: shrink only a page whose words really leave it (a title with a very long name, a full page) */
function pageFit(rootEl){rootEl.querySelectorAll(".page:not(.img-page):not(.ph-full):not(.ph-page)").forEach(x=>{if(!x.clientHeight||x.querySelector(":scope > svg.big,:scope > .huge"))return;x.style.fontSize="";const base=parseFloat(getComputedStyle(x).fontSize),r=x.getBoundingClientRect(),low=r.bottom-(x.matches(".imprint")?r.height*(x.matches(".rd")?.173:.138):0)/* our logo at the foot of the title page */,over=()=>{const t=document.createRange();t.selectNodeContents(x);return [...x.children].some(c=>{if(getComputedStyle(c).position==="absolute")return false;t.selectNodeContents(c);const b=t.getBoundingClientRect();return b.width&&(b.top<r.top||b.bottom>low||b.left<r.left-1||b.right>r.right-r.width*.02);});};for(let k=1;k>.6&&over();)x.style.fontSize=base*(k-=.04)+"px";});}
function storyFit(rootEl){let least=1;rootEl.querySelectorAll(".page:not(.img-page):not(.ph-full)").forEach(x=>{x.style.removeProperty("--fit");for(let k=1;k>.6&&x.clientHeight&&x.firstElementChild&&x.firstElementChild.getBoundingClientRect().top<x.getBoundingClientRect().top+x.clientHeight*.045;){x.style.setProperty("--fit",k-=.04);least=Math.min(least,k);}});
  /* words on a picture stay in their own half of the page */
  rootEl.querySelectorAll(".page.has-wt").forEach(x=>{const W=[...x.querySelectorAll(".wt")];x.style.removeProperty("--fit");for(let k=1;k>.6&&x.clientHeight&&W.some(w=>w.offsetHeight>x.clientHeight*(+getComputedStyle(w).getPropertyValue("--room")||(w.matches(".at-col")?.84:.5))||w.scrollWidth>w.clientWidth+1);){x.style.setProperty("--fit",k-=.04);least=Math.min(least,k);}});return least;}
/* Choices the words can follow but the pictures can't yet (Dec 21). Take a line out when its pictures are made. */
function artNote(g,o){
  if(g.team&&!g.like&&o.Sport&&!/^(Baseball|Softball|T-ball)$/.test(o.Sport))return `The photos and stories in this example are from a baseball team. Your ${o.Sport==="Another sport"?"":o.Sport.toLowerCase()+" "}book has your own.`;
  if(g.id==="in-my-words"&&(o.RelIs||o.Rel)!=="Dad"&&document.body.dataset.page!=="start")return L("The photos and drawings in this example are of a dad. Yours will be your own.","Las fotos y los dibujos de este ejemplo son de un papá. Los tuyos serán los de ustedes.");
  if(g.id==="our-pet"&&o.Kind==="Cat")return "You picked a cat. The words are right, but these pictures still show a dog. The cat pictures aren't ready, so we can't print this one yet.";
  if(g.id==="big-sibling"&&document.body.dataset.page!=="start"&&(o.Sib==="Brother"||o.Stage!=="3 to 4"||o.SkinKey!=="brown"))return "The playground photo is only our example. Your own photo of your child goes there.";
  if(g.id==="far-youve-come"&&o.Stage!=="High school")return document.body.dataset.page==="start"?"":`This sample is the high school book. ${o.Stage==="8th grade"?"An 8th grade book goes from kindergarten to 8th grade, 28 pages":`A ${String(o.Stage).toLowerCase()} book has a page for each year since they were one, 24 pages`}. You see yours in the next steps.`;
  if(g.id==="boring-day"&&/^(Dad|Papa|Grandpa)$/.test(o.Grown))return `The words say ${o.Grown}. The grown-up in these pictures wears a hat and a big coat and has brown hair to the shoulders.`;
  return "";}
/* assets/size.js and assets/cover.css: the printed cover, as the size picture and the closed front cover of a sample show it. Loaded once, with the page's own version number. */
let sizeKit;const withSize=()=>sizeKit||(sizeKit=new Promise(ok=>{const me=[...document.scripts].find(x=>/assets\/site\.js/.test(x.src)),v=me?new URL(me.src).search:"",c=document.createElement("link"),s=document.createElement("script"),both=()=>{if(c.sheet&&window.HHSize)ok(window.HHSize);};
  c.rel="stylesheet";c.href=`${root}assets/cover.css${v}`;c.onload=both;s.src=`${root}assets/size.js${v}`;s.onload=both;document.head.append(c,s);}));
/* assets/pic-words.js: what the pictures in a book show, for people who hear the page. Loaded once, when a book is on the page. */
let picKit;const withPics=()=>picKit||(picKit=new Promise(ok=>{const me=[...document.scripts].find(x=>/assets\/site\.js/.test(x.src)),s=document.createElement("script");s.onload=ok;s.src=`${root}assets/pic-words.js${me?new URL(me.src).search:""}`;document.head.append(s);}));
window.HHPics=(el,id,name,team)=>{if(ES)return;withPics().then(()=>{if(el.isConnected)HHPicSay(el,id,name,team);});};
/* how the finished book was last turned */
const SPUN={};window.HHSpineShow=()=>{const b=document.querySelector(".sn-go"),e=b&&b.closest(".sn");if(e&&e.dataset.side==="front")b.click();};
/* a drawn cover whose page carries no words: its title is set only on the printed cover */
const coverBare=(g,p)=>!!(p&&p.img&&!p.html);
/* opt (the private preview of one custom order, assets/preview.js): base = where the pictures are, map = turns each page's html (sets the order's own pictures) */
function book(el,g,given,opt){
  /* books whose finished layout has its pictures (assets/books/<id>/book.js, sampleSpreads set) show the first ~15 pages of it */
  const BKS=!ES&&window.HHBook&&window.HHBooks&&HHBooks[g.id],orig=(window.HHGifts||[]).find(x=>x.id===g.id),B=opt&&opt.base!=null?opt.base:`${root}assets/books/${g.id}/`,M=opt&&opt.map||(h=>h);
  if(!opt&&BKS&&BKS.sampleSpreads&&orig&&g.sample===orig.sample){let cur=given;el.classList.remove("bedtime","night-book");
    const bk=HHBook.mount(el,{book:Object.assign({},BKS,{whole:wholeOf(g,BKS),spreads:document.body.dataset.page==="start"&&(BKS.plan||BKS.trim)?BKS.spreads:BKS.spreads.slice(0,BKS.sampleSpreads)}),base:`${root}assets/books/${g.id}/`,vars:()=>vars(g,cur),note:()=>artNote(g,vars(g,cur)),own:ownPages(g),style:LOOK,pick:BKS.pages&&BKS.styles?pickLook:null,...pageChg(g,()=>cur)});
    return {get index(){return bk.index;},go:(k,q)=>bk.go(k,q),edit:f=>bk.edit(f),update(ng){cur=ng;bk.update();},title:()=>fill(BKS.title,vars(g,cur))};}
  let i=0,SP=wholeBook(g,V(g,given)),n=SP.length;
  el.innerHTML=`<div class="spread"></div><div class="pager"><button type="button" data-p="-1">${L("Back","Atrás")}</button><span></span><button type="button" data-p="1">${L("Next","Siguiente")}</button></div><p class="notice"></p>`;
  const sp=el.querySelector(".spread"),lab=el.querySelector(".pager span"),[b,f]=el.querySelectorAll(".pager button"),note=el.querySelector(".notice");
  let o=V(g,given);
  const lays=p=>storyLays(g,o,p,B),page=p=>p.inside?`<div class="page in-cov"><p>${L("Inside of the cover. Blank in the printed book.","Interior de la tapa. En blanco en el libro impreso.")}</p></div>`:M(storyPage(g,o,p,B));
  if(g.sample.night)el.classList.add("bedtime","night-book");el.classList.toggle("big-words",!!g.sample.big);el.classList.toggle("day-book",!!g.sample.day);(g.bed||g.tale||g.set==="jobs"||g.sibSize||g.drawn||g.sample.paper)&&el.classList.add("bk-"+g.id);["chalk","ink","tile","wall","tissue"].forEach(k=>el.classList.toggle(k+"-book",g.sample.look===k));el.classList.toggle("bleed-book",!!g.sample.bleed);el.classList.toggle("pen-book",g.sample.look==="pen");el.classList.toggle("paper-book",g.sample.look==="paper");
  /* real page numbers, as in the printed book and its page count (Jian, Jan 2, 2027: "Spread 13 of 16" read like a book of 16 pages). Page 1 is alone on the right, so pair i holds pages 2i-2 and 2i-1;
     a book without photo spots prints a name page and a blank one before its title. late = the last pair is the very last page beside the white inside of the back. tools/qc/page-numbers.mjs compares this with the print pages */
  const late=()=>!!g.sample.photoLast&&!SP[i][0].shut&&!SP[i+1+(g.sample.back?1:0)],sold=()=>soldPages(g,o),
    pageOf=()=>{const a=2*i-2+(g.spots?0:2),T=sold();if(i===1)return g.spots?L(`Page 1 of ${T}`,`Página 1 de ${T}`):L("Title page","Portadilla");return late()?L(`Page ${T} of ${T}`,`Página ${T} de ${T}`):L(`Pages ${a} and ${a+1} of ${T}`,`Páginas ${a} y ${a+1} de ${T}`);},
    /* the closing photo and words of a book that has no room for them are two pages more, only once somebody adds them */
    extra=()=>{const s=SP[i][0];return s.end&&!endUsed(g)&&!endKept(g)&&2*i-1>=sold();},
    /* what the printed book has after the last pair shown here */
    after=()=>{const nx=SP[i+1];if(i<2||late()||nx&&!nx[0].shut||extra())return "";const T=sold(),a=2*i+(g.spots?0:2),k=T-a+1;return k===1?L(`Then comes page ${T}, with our logo.`,`Después viene la página ${T}, con nuestro logotipo.`):k>1?L(`Then come pages ${a} to ${T}: room to write, and our logo.`,`Después vienen las páginas ${a} a ${T}: espacio para escribir y nuestro logotipo.`):"";};
  /* phones show one page at a time (q counts single pages), and the page turns over from its left edge */
  let one=false,q=0,P=n*2;
  /* a drawn cover gets its title from the printed cover (assets/size.js), as soon as that is here */
  const bare=coverBare(g,SP[0][0]),real=()=>{const c=sp.querySelector(".cv-real>div");if(c)c.style.transform=`scale(${c.parentElement.clientWidth/(8.74*96)})`;};let cv=null,now=given;
  /* the finished book on the order page: closed, it can be turned by hand, spine and all (HHSize.spin in assets/size.js, Jian, Dec 30) */
  const turns=document.body.dataset.page==="start"&&!opt&&isReady(g),lid=()=>SP[i][0].shut&&SP[i][0].shut!=="page",spun=()=>turns&&!!window.HHSize&&lid();let lidAt=null;
  new ResizeObserver(()=>{if(bare)real();if(fitNow)fitNow();}).observe(sp);let fitNow=null; /* a phone turned sideways: the words are measured again */
  if(bare||turns){if(!window.HHSize)withSize().then(()=>{if(sp.isConnected&&(turns?lid():!i))show();});}
  const turns0=document.body.dataset.page==="start"; /* the order page: the way back to the earlier steps is always there */
  function show(){const s=SP[i],front=s[0].shut==="front",sole=s[0].shut==="page";el.dataset.at=i;(SP[i+1]||[]).filter(p=>!p.inside).forEach(p=>lays(p).forEach(u=>{new Image().src=u;}));if(g.parts){const m="bedtime night-book big-words day-book bleed-book pen-book paper-book ink-book chalk-book tile-book wall-book tissue-book".split(" ");el.classList.remove(...m,...[...el.classList].filter(c=>/^bk-/.test(c)));el.classList.add(...storyCls(g,s[1]||s[0]).split(" "));}sp.classList.toggle("one",one);sp.classList.toggle("shut",!!s[0].shut);sp.classList.toggle("spin",!!spun());sp.innerHTML=spun()?`<div class="sn"></div>`:s[0].shut?`<div class="shut-bk${front?" front":sole?" sole":""}">${front&&bare&&window.HHSize?`<div class="cv-real"><div>${M((cv=HHSize.cover(g,now,B)).html).replace("<h1 ",'<h1 role="heading" aria-level="3" ')}</div></div>`:page(s[0])}${front||sole?"":'<i class="cb-logo" role="img" aria-label="Chimney Books"></i>'}</div>`:one?page(s[q%2]||s[0]):s.map(page).join("");
    if(spun()){const at=front?"front":"back",k=g.id+at,first=!SPUN.id;if(SPUN.id!==g.id)Object.assign(SPUN,{id:g.id,yaw:0,close:0});const sn=sp.firstChild;sn.addEventListener("sn-side",e=>{lab.textContent={front:L("Front cover","Portada"),spine:L("The spine","El lomo"),back:L("Back cover","Contraportada")}[e.detail];chg(e.detail);});
      /* drawn again for a new photo or name, it stays the way it was turned */
      HHSize.spin(sn,g,now,B,{at:lidAt===k||lidAt===null&&SPUN.at===k?null:at,st:SPUN,intro:first&&front,map:M,open:()=>turn(front?1:-1)});lidAt=SPUN.at=k;}else lidAt="";
    /* measured again once the story font is in: the stand-in font is wider and would shrink the words for nothing */
    const fit=()=>{if(g.sample.night)storyFit(sp);pageFit(sp);const c=sp.querySelector(".cv-real>div");if(c&&cv){cv.fit(c);real();}};fitNow=fit;fit();if(document.fonts)document.fonts.ready.then(fit);HHPics(sp,g.id,o.Kid);
    if(!spun())lab.textContent=front?L("Front cover","Portada"):s[0].shut&&!sole?L("Back cover","Contraportada"):one?L(`Page ${q+1} of ${P}`,`Página ${q+1} de ${P}`):extra()?L("Two optional pages","Dos páginas opcionales"):pageOf();
    if(!spun())chg();b.disabled=one?q===0:i===0;f.disabled=one?q===P-1:i===n-1;
    /* on a book's own page the names and choices sit under the sample, so "above" becomes a link down to them */
    const cap=fill(g.sample.caption,o);
    note.innerHTML=opt?"":spun()?front?L("Drag the book to see its spine and its back. Tap it to open.","Arrastra el libro para ver el lomo y la parte de atrás. Tócalo para abrirlo."):L("Drag the book to turn it around.","Arrastra el libro para girarlo."):g.mine?esc(g.mine):(document.getElementById("mine")?cap.replace(/\babove\b/,'<a href="#mine">below</a>'):cap)+(artNote(g,o)?" "+esc(artNote(g,o)):"")+(g.sample.link?` <a href="${root}${g.sample.link[1].replace("../","")}">${esc(g.sample.link[0])}</a>`:"");
    const then=opt||g.mine?"":after();if(then)note.append(` ${then}`);
    if(!opt&&g.sample.back&&!(spun()&&front))note.insertAdjacentHTML("beforeend",` <button type="button" class="linkish" data-cov>${s[0].shut&&!front&&!sole?L("See the front cover","Ver la portada"):L("See the back cover","Ver la contraportada")}</button>`);}
  /* one small button beside Back and Next for everything that can be changed on the open pages, headshot and words (Jian, Dec 30: two big ones below pushed the book off the screen).
     On a book's own page it keeps its place but only shows where there is something to change, so Next never moves under the thumb */
  let editor=null,side="";const cb=document.createElement("button");cb.type="button";cb.className="hb-chg";cb.hidden=true;cb.innerHTML=CHG();cb.onclick=()=>editor&&editor(half());f.after(cb);
  const half=()=>side&&sp.querySelector(".sn-"+side)||sp; /* a closed book has its front and its back in the page at once */
  function chg(s){side=s||"";if(!editor)return;cb.hidden=false;cb.classList.toggle("off",!turns0&&!canChange(g,half()));cb.setAttribute("aria-label",CHG(1));}
  /* a click, tap or swipe turns the page over like paper, with a soft paper sound (keyboard arrows stay instant) */
  const cur=()=>[...sp.querySelectorAll(":scope > .page")];
  let rd=null; /* the voice that reads the sample aloud, for books that have one */
  const turn=(d,instant)=>{let fwd=d>0;const old=cur().map(x=>x.cloneNode(true));
    if(one){const r=Math.max(0,Math.min(P-1,q+d));if(r===q)return;q=r;i=q>>1;}else{const j=Math.max(0,Math.min(n-1,i+d));if(j===i)return;i=j;q=i*2;}
    sp.setAttribute("aria-live","polite");show();if(rd)rd.turned();if(instant||!window.HHMotion)return;
    const ok=one?HHMotion.flip1(sp,old[0],cur()[0],fwd):HHMotion.flip(sp,old,cur(),fwd);if(!ok)HHMotion.turn(sp,fwd);else HHMotion.rustle&&HHMotion.rustle(rd&&rd.reading()?"":g.id);};
  el.onclick=e=>{const p=e.target.closest("[data-p]");if(p)turn(+p.dataset.p);if(e.target.closest("[data-cov]"))turn(i===n-1?-n:n);};
  hhLater(()=>{if(window.HHMotion){HHMotion.turnGestures(sp,d=>turn(d));sp.style.cursor="pointer";if(HHMotion.soundButton&&!el.querySelector(".hb-sound"))el.querySelector(".pager").append(HHMotion.soundButton());if(HHMotion.fullButton&&!el.querySelector(".hb-full"))el.querySelector(".pager").append(HHMotion.fullButton(el));
    if(!opt&&!ES&&(document.body.dataset.gift||/^(listen|start)$/.test(document.body.dataset.page))&&HHMotion.reader&&(rd=HHMotion.reader(el,g.id,{base:`${root}assets/voices/`,titled:titled(g),at:()=>i,total:()=>n,cut:orig&&orig.end&&!g.end?1:0,go:d=>turn(d,Math.abs(d)>1),named:()=>{const v=V(g,{}),d=g.fields.filter(f=>f.def&&o[f.k]!==undefined&&String(o[f.k])!==String(v[f.k]));return d.some(f=>f.opts||f.tap||f.type)?"names and details":d.length?"names":"";}}))){sp.after(rd.bar);rd.bar.prepend(rd.btn);}}});
  el.onkeydown=e=>{if(e.key==="ArrowRight")turn(1,true);if(e.key==="ArrowLeft")turn(-1,true);};
  if(!opt&&!turns0&&g.spots&&window.HHPhotos)editor=r=>pageEdit(g,now,r,[]);
  show();
  if(g.spots){const on=()=>{if(!sp.isConnected){document.removeEventListener("hh-photo",on);return;}show();};document.addEventListener("hh-photo",on);}
  return {get index(){return i;},go(k){turn(one?k*2-q:k-i,true);},edit(f){editor=f;chg(side);},update(ng){sp.removeAttribute("aria-live");/* a turned page is read out, a letter typed in the name box is not */now=ng;o=V(g,ng);SP=wholeBook(g,o);n=SP.length;P=n*2;if(i>=n){i=n-1;q=i*2;}show();if(rd)rd.draw();},title:()=>fill(g.sample.title,o)};
}
const img=(n,alt,cls,sm)=>`<img${cls?` class="${cls}"`:""} src="${root}assets/img/${n}${sm?"-sm":""}.webp" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const pic=g=>g.photo?img(g.id,g.photo,"",true):fillSvg(art(g.card));
/* Ready-made books are our own finished stories with the family's names and choices in them; the rest are made from the family's own words, drawings and photos.
   "Add your photos" shows by itself on any ready-made book that has photo spots, and on a made-for-you book with own:true. */
const isReady=g=>!!(g.sample&&g.sample.night),takesPhotos=g=>isReady(g)?photoSpots(g).length>0:!!g.own,turning=g=>g.set==="birthday"&&g.fit&&g.fit.ages&&g.fit.ages[0]===g.fit.ages[1]?g.fit.ages[0]:0,turnTag=g=>`<span class="badge turn">${turning(g)?`Turning ${turning(g)}`:"New baby"}</span>`,
 /* `gift` in gifts.js = who gives it to whom, for the books made for Mother's Day and Father's Day (Jian, Dec 28). They sell all year, so the lines next to it name a birthday, too. */
 dayOf=g=>((g.fit||{}).occ||[]).includes("fathers")?"Mother's Day or Father's Day":"Mother's Day"/* a book with only Mom in it */,giftTag=g=>`<span class="badge turn">${dayOf(g).replace("Day or","&")}</span>`,
 /* a birthday book is made for one age, and that is the first thing to know about it (Jian, Dec 28) */
 photoTag=g=>turning(g)?turnTag(g):g.gift?giftTag(g):takesPhotos(g)?`<span class="badge">Add your photos</span>`:"";
window.HHReady={isReady,realHeads:id=>realHeads(G.find(g=>g.id===id)),takesPhotos,shelfName:id=>(SHELVES.find(x=>x.id===id)||{}).name,shelf:id=>{const s=SHELVES.find(x=>x.id===id);return s?onShelf(s).map(g=>g.id):[];}};
function card(g){return `<a class="card" href="${root}gifts/${g.id}.html" data-tags="${g.tags.join(" ")} ${isReady(g)?"ready":"made"}"><div class="art">${photoTag(g)}${pic(g)}</div><div class="body"><span class="for">${esc(g.gift||g.forLine)}</span><h3>${esc(g.name)}</h3><p>${esc(g.tagline)}</p><span class="price">${money(g.price)}${was(g)||` <small>${GROUP(g)?splitCard(g):"$5 off a second book"}</small>`}</span><span class="card-cta">Personalize</span></div></a>`;}
/* Different books for the same person or moment (Jian, Dec 23: "there needs to be a couple books for each product"). Books with the same set in gifts.js show each other on their pages,
   each with its cover photo and its pick line, which says how it differs. The names already typed go along. Add the heading here. */
const SETS={coach:"books for a coach",teacher:"books for a teacher",parents:"gifts for Mom or Dad",grandparents:"books for a grandparent",couples:"books for two people",baby:"books for a new baby",pets:"books about a pet",memory:"books to remember somebody by",graduation:"books for a graduation",birthday:"birthday books",group:"books from a whole group",trip:"books about a family trip",siblings:"books with every sibling's name",jobs:"books where your child has the job"},COUNTS=["","","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten"];
function setHtml(g,given){const l=g.set&&SETS[g.set]?headsFirst(G.filter(x=>x.set===g.set).sort((a,b)=>turning(a)-turning(b))):[];if(l.length<2)return "";
  if(g.set==="coach")return `<nav class="g-set g-sports" aria-label="Pick your sport"><h2>What does the team play?</h2><ul>${onShelf(SHELVES.find(s=>s.id==="coach")).map(x=>`<li><a href="${giftUrl(x,Object.fromEntries(Object.entries(given||{}).filter(([k])=>k!=="Sport")))}"${x===g?' aria-current="page"':""}>${esc(x.name.replace(/^Thank You, | Coach$/g,""))}</a></li>`).join("")}<li><a href="${root}index.html#coach">Something else?</a></li></ul></nav>`;
  return `<nav class="g-set" aria-label="${COUNTS[l.length]||l.length} ${SETS[g.set]}"><h2>${COUNTS[l.length]||l.length} ${SETS[g.set]}</h2><ul>${l.map(x=>`<li${x===g?' class="on"':""}><a href="${giftUrl(x,given)}"${x===g?' aria-current="page"':""}><img src="${root}assets/img/${x.id}-sm.webp" alt="" width="640" height="480" loading="lazy">${turning(x)?turnTag(x):""}<span><b>${esc(x.name)}</b><small>${esc(x.pick||x.tagline)}</small><em>${money(x.price)}</em></span></a></li>`).join("")}</ul></nav>`;}
const giftUrl=(g,given,need)=>{const q=new URLSearchParams();g.fields.forEach(f=>{if(given&&given[f.k]!==undefined&&String(given[f.k]).trim()!=="")q.set(f.k,given[f.k]);});if(need)q.set("need",iso(need));const s=q.toString();return `${root}gifts/${g.id}.html${s?"?"+s:""}`;};

/* ---------- home ---------- */
/* A page about one book, while that book is hidden (HHHidden in gifts.js): [the book, where a visitor goes instead, whether links to it stay]. Such a link leads to the other place, or goes away. */
const PAGE_BOOK={paper:["two-sides","index.html#couples"],helper:["in-my-words","mothers-day.html"],farewell:["from-all-of-us","index.html"],clients:["in-my-words","index.html"],teacher:["from-all-of-us","index.html?for=teacher#gifts",true]},
 PAGE_FILE={paper:"paper-anniversary",helper:"secret-helper"},hasBook=id=>G.some(g=>g.id===id);
/* true = this page is closed, and the visitor is on the way to the other one */
/* a book that was replaced: its old address leads to the new one */
const REPLACED={"own-room":"burnt-one"};
const closedPage=()=>{const old=document.body.dataset.gift||new URLSearchParams(location.search).get("gift"),now=REPLACED[old];if(now&&!hasBook(old)&&hasBook(now)){location.replace(root+"gifts/"+now+".html");return true;}
  const p=PAGE_BOOK[document.body.dataset.page],id=new URLSearchParams(location.search).get("gift");
  if(p&&!hasBook(p[0])){location.replace(root+p[1]);return true;}
  if(document.body.dataset.page==="start"&&(window.HHHidden||[]).includes(id)&&!hasBook(id)){location.replace(root+"index.html#gifts");return true;}return false;};
function closedLinks(){
  for(const [k,[id,to,stay]] of Object.entries(PAGE_BOOK))if(!hasBook(id))document.querySelectorAll(`a[href*="${PAGE_FILE[k]||k}.html"]`).forEach(a=>{if(stay)a.href=root+to;else (a.closest("li,.cta-band")||a).remove();});
  (window.HHHidden||[]).filter(id=>!hasBook(id)).forEach(id=>document.querySelectorAll(`a[href*="start.html?gift=${id}&"],a[href$="start.html?gift=${id}"]`).forEach(a=>(a.closest(".cta-band")||a).remove()));
  /* a hidden book somebody left halfway: nothing is deleted, the line just isn't shown */
  const w=document.getElementById("waiting"),d=w&&window.HHDraft&&HHDraft.read();if(d&&!hasBook(d.gift))w.hidden=true;}
function home(){
  const grid=document.getElementById("grid");if(!grid)return;
  /* ready-made books first, the ones that take photos ahead of the rest, older kids before babies */
  const rank=g=>isReady(g)?(takesPhotos(g)?0:1):2;
  /* the first dozen shows the whole range (Jian: not too babyish), one book of each kind with real heads at the front, then the rest in order */
  const TOP=["mom-in-trouble","you-were-there","youre-welcome","thank-you-coach","first-everything","goat-reason","in-my-words","two-sides","very-old","best-loser","grandpas-stories","old-house","fridge-gallery","far-youve-come","one-second-ouch","our-pet"],top=g=>{const i=TOP.indexOf(g.id);return i<0?99:i;};
  grid.innerHTML=[...G].sort((a,b)=>top(a)-top(b)||rank(a)-rank(b)||(isReady(a)?(b.fit.ages||[0,99])[1]-(a.fit.ages||[0,99])[1]:0)).map(card).join("");
  shelves();
  const q=document.getElementById("quote-art");if(q)q.innerHTML=img("fridge-gallery","A fridge covered in children's drawings, with an open hardcover book of the same drawings on the counter below");
  const box=document.querySelector("#gifts .chips");
  if(!box)return;
  /* the big categories; tap one and its collections show in a second row */
  const shelved=Object.fromEntries(SHELVES.map(s=>[s.id,onShelf(s).map(g=>g.id)])),OLD={partner:"couples",coworkers:"thanks",kids:"for-kids"},cardId=k=>k.getAttribute("href").match(/([\w-]+)\.html/)[1],SUB={};
  GROUPS.forEach(c=>{SUB[c.id]=c.parts?c.parts.map(([n,t])=>[t,n]):c.in.filter(id=>shelved[id].length).map(id=>[id,SHELVES.find(s=>s.id===id).name]);if(!shelved[c.id]||c.in.length>1)shelved[c.id]=c.in.flatMap(id=>shelved[id]);(c.parts||[]).forEach(([,t])=>{shelved[t]=G.filter(g=>g.set===t).map(g=>g.id);});});
  const chip=([t,n])=>`<button type="button" data-tag="${t}" aria-pressed="false">${esc(n)}</button>`;
  box.innerHTML=[["all","Everyone"],...GROUPS.map(c=>[c.id,c.name]),...((window.HHHidden||[]).every(hasBook)?[["ready","Ready-made"],["made","Made for you"]]:[])].map(chip).join("");
  GROUPS.forEach(c=>{if(SUB[c.id].length>1)box.insertAdjacentHTML("beforeend",`<div class="chips sub" data-of="${c.id}" role="group" aria-label="${esc(c.name)}" hidden>${SUB[c.id].map(chip).join("")}</div>`);});
  const chips=box.querySelectorAll("button"),subs=[...box.querySelectorAll(".sub")];
  const fits=(k,t)=>shelved[t]?shelved[t].includes(cardId(k)):k.dataset.tags.split(" ").includes(t);
  /* the first dozen, with the rest one tap away; a filter always shows everything that fits it */
  const asBuilt=[...grid.querySelectorAll(".card")],real=new Set(G.filter(realHeads).map(g=>g.id)),FIRST=12,moreBtn=document.getElementById("grid-more");let allShown=false,tag="all";
  const filter=t=>{tag=t;const of=subs.find(x=>x.dataset.of===t||x.querySelector(`[data-tag="${t}"]`));subs.forEach(x=>x.hidden=x!==of);chips.forEach(x=>x.setAttribute("aria-pressed",x.dataset.tag===t||!!of&&x.dataset.tag===of.dataset.of));const cards=t==="all"?asBuilt:[...asBuilt.filter(k=>real.has(cardId(k))),...asBuilt.filter(k=>!real.has(cardId(k)))];grid.append(...cards);cards.forEach((k,i)=>k.hidden=t==="all"?!allShown&&i>=FIRST:!fits(k,t));
    if(moreBtn){moreBtn.hidden=t!=="all"||allShown||cards.length<=FIRST;moreBtn.textContent=`Show all ${cards.length} books`;}};
  if(moreBtn)moreBtn.addEventListener("click",()=>{allShown=true;filter(tag);const c=grid.querySelectorAll(".card")[FIRST];if(c)c.focus({preventScroll:true});});
  filter("all");
  /* a cover with no small copy yet shows the full picture */
  document.querySelectorAll('img[src*="assets/covers/"]').forEach(im=>{const f=()=>{im.onerror=null;im.src=im.src.replace(/covers\/([\w-]+?)--/,"books/$1/");};if(im.complete&&!im.naturalWidth&&im.currentSrc)f();else im.onerror=f;});
  chips.forEach(c=>c.addEventListener("click",()=>filter(c.dataset.tag)));
  /* ?for=kids#gifts (from the header and the "who is it for" tiles) opens the catalog already filtered */
  const ask=new URLSearchParams(location.search).get("for"),pre=OLD[ask]||ask;
  if(pre&&[...chips].some(c=>c.dataset.tag===pre))filter(pre);
  document.querySelectorAll('a[href^="?for="]').forEach(a=>a.addEventListener("click",e=>{const t=new URLSearchParams(a.getAttribute("href").split("#")[0].slice(1)).get("for");if(!t)return;e.preventDefault();filter(t);history.replaceState(null,"",`?for=${t}#gifts`);document.getElementById("gifts").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}));
  tryIt();
}
/* the tiles at the top of the home page and one shelf per category, in the order of SHELVES. A long shelf shows its first few books and links to the rest. */
const HOME_LINES={"same-age":"They started on the same day, so they're exactly the same age.","carry":"Too tired to walk to bed. So is everybody else.","goat-reason":"Dreams make sense. You just keep missing the beginning.","keys-asleep":"They were tired. Somebody had to put them to bed.","old-house":"For the first sleepover. The noises are looking for somebody else.","everybodys-nose":"Dad got their nose. Now nobody else has one either.","good-dad":"They drop it, somebody fetches it. That's called training.","eight-oh-one":"Something starts downstairs one minute after bedtime.","goodnight":"Somebody has to put Bedtime to bed.","big-bedtime":"Three whole stories in one book, for whoever says “one more.”","first-big-bedtime":"Three whole stories in one book, for whoever says “book” at the end.","heard-half":"A name comes through any wall. The rest is printed in the dark.","one-question":"A question so good that the grown-up can't sleep.","goodnight-goes":"Their goodnight goes around the world and comes back as something else.","just-a-minute":"Everyone who lies down falls asleep, except your child.","goes-first":"The whole town is up. Your child turns off their light first.","disappear":"Two hands, two eyes, and Mom is gone. Then the lights go out.","wave":"They always wave. Just a little too late.","other-sock":"Everyone falls asleep looking for it. The baby knows where it is.",
  "loudest-no":"Their No gets away, and they have to bring it home.","best-loser":"There's room under the table for Grandpa, too.","night-shift":"Somebody has to stay awake all night. It doesn't have to be your child.","fridge-gallery":"A year of their drawings in one hardcover. You get your refrigerator back."};
const agesOf=g=>g.fit&&g.fit.ages&&g.fit.ages[1]<=18?g.fit.ages:null;
function shelfCard(g,ages,tag,badge){const a=ages&&agesOf(g);
  return `<a class="s-card" href="${root}gifts/${g.id}.html"><div class="art">${badge||photoTag(g)}${pic(g)}</div>${a||tag||g.gift?`<span class="for">${tag||g.gift||`Ages ${a[0]} to ${a[1]}`}</span>`:""}<h3>${esc(g.name)}</h3><p>${esc(HOME_LINES[g.id]||g.pick||g.tagline)}</p><span class="price">${money(g.price)}${was(g)}</span></a>`;}
/* The birthday shelf asks for the age: big buttons for 0 to 10, where our books are, and under them a dial for everybody older (Jian, Dec 25 and 28). It ends at OLDEST. The books are in AGE_BOOKS above. Lines: [from this age on, a warm line, books of ours that fit]. */
const AGE_LINES=[[0,"Just got here, and already runs the house."],[1,"One whole year. Knows about forty places to put a spoon."],[2,"Does it alone. Has two shoes on, and one of them is yours."],[3,"Has one more question."],
  [4,"Is a tiger until dinner."],[5,"Knows a joke. It isn't finished yet."],[6,"Has lost a tooth, or is working on it."],[7,"Knows the rules, and will explain them."],[8,"Has a collection. Please don't touch the collection."],[9,"Practicing for ten."],[10,"Two numbers. That's a big deal."],
  [11,"Knows everything. Ask before it wears off."],[13,"“Fine” is a whole conversation."],[16,"Can almost drive. Still needs a ride."],[18,"Officially grown up. Please act surprised.",["from-all-of-us"]],[21,"Old enough to know better. No plans to.",["from-all-of-us"]],[30,"Thirty-something. The something is the good part.",["in-my-words","from-all-of-us"]],
  [40,"Has a favorite pan, and an opinion about yours.",["in-my-words","from-all-of-us"]],[50,"Half a century. The second half has better snacks.",["from-all-of-us","call-back"]],[60,"Has stories. They're better the second time.",["grandpas-stories","from-all-of-us"]],[70,"Knows it will rain before the phone does.",["grandpas-stories","from-all-of-us"]],
  [80,"Knows where everything came from. You, too.",["grandpas-stories","from-all-of-us"]],[90,"Has blown out more than four thousand candles.",["grandpas-stories","from-all-of-us"]],[100,"Three numbers. We're going to need a longer cake.",["grandpas-stories","from-all-of-us"]],[110,"Hardly anybody gets here. Please tell us what you eat.",["grandpas-stories","from-all-of-us"]],[120,"We know of one person who got further. One.",["grandpas-stories","from-all-of-us"]]];
/* the dial goes from 0 to OLDEST. The ages we have a book for get the first third of it, so each is easy to hit. */
const dialDeg=n=>n<=10?n*6-90:(n-10)/(OLDEST-10)*120-30,dialAge=d=>d<=-30?Math.round((d+90)/6):Math.round(10+(d+30)/120*(OLDEST-10)),ageJoke=n=>AGE_LINES.filter(x=>x[0]<=n).pop(),booksAt=n=>(n===undefined?[]:n<=10?AGE_BOOKS[n]:ageJoke(n)[2]||[]).map(id=>G.find(g=>g.id===id)).filter(Boolean);
let openAge=null;
/* a book made for one birthday that stands in for its neighbors until theirs is ready (fit.near in gifts.js) */
const standIn=(g,n)=>n<=10&&g.fit.near&&n!==g.fit.ages[0]?`Made for 6. Works for ${n}, for now`.replace("6",g.fit.ages[0]):"";
const soonCard=n=>{const kid=n<=10,own=booksAt(n).filter(g=>!standIn(g,n)).length;if(!n||kid&&own)return "";
  return `<div class="s-soon"><h3>${kid?`The book for ${n} is coming`:`No book for ${n} yet`}</h3><p>${kid?"Every birthday from 1 to 10 has its own story. Tell us which age you want next.":own?"Want one that's only about this birthday? Tell us.":"Tell us you want one, and what they're like."}</p><button type="button" class="h-link" data-ask-age>Request a book</button></div>`;};
/* the book made for this birthday, large, and said in words */
const turnCard=(g,n)=>`<a class="s-card s-turn" href="${root}gifts/${g.id}.html"><div class="art">${turnTag(g)}<img src="${root}assets/img/${g.id}-sm.webp" srcset="${root}assets/img/${g.id}-sm.webp 640w, ${root}assets/img/${g.id}.webp 1022w" sizes="(max-width:980px) 94vw, 620px" alt="${esc(g.photo||"")}" decoding="async"></div><h4>${esc(g.name)}</h4><p>${esc(g.pick||g.tagline)}</p><span class="s-go"><b class="btn">See the book</b><span class="price">${money(g.price)}${was(g)}</span></span></a>`;
const turnHead=n=>n===0?"Books for a new baby":booksAt(n).some(g=>turning(g)===n)?`The birthday book for turning ${n}`:booksAt(n).length?`Books that fit somebody turning ${n}`:"";
/* no book for this: say so and take the request right there (Jian, Dec 26). It says "sent" only after the shop took it. about() = {subject, got} of the message. Used for a birthday and for a sport. */
const noBook=n=>n!==null&&n>0&&!(n<=10&&booksAt(n).some(g=>!standIn(g,n)));
function bookAsk(el,about){const box=el.querySelector(".age-ask"),line=box.querySelector(".aa-line"),open=box.querySelector(".aa-open"),f=box.querySelector("form"),done=box.querySelector(".aa-done"),top=f.querySelector(".aa-top"),sayEl=f.querySelector(".msg-say"),btn=f.querySelector("[type=submit]");let ready=null,check={token:()=>null,again(){}};
  const say=(t,bad)=>{sayEl.textContent=t;sayEl.classList.toggle("bad",!!bad);};
  const M=()=>ready=ready||new Promise((ok,no)=>{const v=(/[?&](v=\w+)/.exec((document.querySelector('script[src*="assets/site.js"]')||{}).src||"")||[])[1],s=document.createElement("script");s.src=`${root}assets/contact.js${v?"?"+v:""}`;s.onload=()=>ok(window.HHMessage);s.onerror=()=>{ready=null;s.remove();no(new Error("The connection dropped, so nothing was sent. Please try again."));};document.head.append(s);})
    .then(m=>{top.textContent=m.TOP;top.hidden=!m.TOP;m.mailForm(f);m.guard(f.querySelector(".aa-check")).then(c=>{check=c;});return m;});
  const show=()=>{open.hidden=true;open.setAttribute("aria-expanded","true");done.hidden=true;f.hidden=false;f.querySelector("input,textarea").focus();M().catch(()=>{});};
  open.addEventListener("click",show);f.querySelector(".aa-close").addEventListener("click",()=>{f.hidden=true;open.hidden=false;open.setAttribute("aria-expanded","false");open.focus();});
  el.addEventListener("click",e=>{if(e.target.closest("[data-ask-age]")){show();box.scrollIntoView({block:"center"});}});
  f.addEventListener("submit",async e=>{e.preventDefault();if(btn.disabled)return;btn.disabled=true;const v=n=>f.elements[n].value.trim(),email=v("email");
    try{const t=about(f);if(t.miss)throw Object.assign(new Error(t.miss[1]),{field:t.miss[0]});const m=await M(),how=await m.send({email,subject:t.subject,message:v("message"),website:f.elements.website.value},null,check.token(),say);
      if(how==="mail")say(m.after(how));else{say("");f.reset();f.hidden=true;done.hidden=false;done.querySelector("b").textContent=t.got;done.querySelector("span").textContent=m.after(how,email);done.focus();}}
    catch(x){say(x.message,true);if(x.field)f.elements[x.field].focus();else check.again();}
    btn.disabled=false;});
  return {box,line,again(){if(!done.hidden){done.hidden=true;open.hidden=false;open.setAttribute("aria-expanded","false");}}};}
function ageAsk(el){let age=null;const a=bookAsk(el,()=>({subject:`A birthday book for age ${age}`,got:`We got your request for a book for ${age}.`}));
  return n=>{age=n;a.box.hidden=!noBook(n);if(a.box.hidden)return;a.line.textContent=`We don't have a birthday book for ${n} yet.${n<=10?" It's on our list.":""}`;a.box.querySelector(".aa-age").textContent=`A birthday book for age ${n}`;a.again();};}
/* the coach shelf: a team that plays something else (Jian, Dec 26) */
const sportAsk=el=>bookAsk(el,f=>{const w=f.elements.sport.value.trim();return {miss:w?null:["sport","Please tell us which sport."],subject:`A coach book for ${w}`,got:`We got your request for a coach book for ${w}.`};});
const requestBox=o=>`<div class="age-ask"${o.line?"":" hidden"}><p class="aa-line">${o.line||""}</p><button type="button" class="btn aa-open" aria-expanded="false">${o.button}</button>
  <form class="aa-form" novalidate hidden><b class="aa-age">${o.title||""}</b><p class="notice aa-top" role="note" hidden></p>
  ${o.first||""}<label class="fld"><span>Your message</span><textarea name="message" rows="4" maxlength="4000" placeholder="${o.hint}" required></textarea></label>
  <label class="fld"><span>Your email, so we can answer</span><input type="email" name="email" autocomplete="email" inputmode="email" maxlength="200" required></label>
  <div class="msg-web" aria-hidden="true"><label>Leave this empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div><div class="aa-check"></div>
  <div class="aa-acts"><button type="submit" class="btn">Send request</button><button type="button" class="linkish aa-close">Close</button></div>
  <p class="msg-say" role="status" aria-live="polite"></p><p class="aa-small msg-keep">We use this only to answer you, and delete it after 90 days.</p></form>
  <p class="aa-done" tabindex="-1" hidden><b></b> <span></span></p></div>`;
const agePicker=()=>`<div class="age-pick"><div class="chips s-ages ten" role="group" aria-label="How old are they turning?">${Array.from({length:11},(_,n)=>`<button type="button" data-turning="${n}"${n?"":' aria-label="0, for a new baby"'} aria-pressed="false">${n}</button>`).join("")}</div>
  <div class="age-dial"><button type="button" class="ad-step" data-step="-1" aria-label="One year younger">&minus;</button><div class="ad-face"><svg viewBox="0 0 200 125" aria-hidden="true"><path class="ad-arc" d="M18 100A82 82 0 0 1 182 100"/><g class="ad-ticks">${[0,1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,110,120].map(n=>`<path d="M100 ${n%10||!n?24:22}V${n%50&&n!==10?28:32}" transform="rotate(${dialDeg(n).toFixed(1)} 100 100)"/>`).join("")}</g><g class="ad-ends"><text x="18" y="123">0</text><text x="49" y="13">10</text><text x="182" y="123">${OLDEST}</text></g><g class="ad-hand"><path d="M100 46V30"/><circle cx="100" cy="18" r="11"/></g></svg><output class="ad-n" for="age-range">?</output>
   <input type="range" id="age-range" min="0" max="${OLDEST}" value="0" aria-label="Their age, 0 to ${OLDEST}"></div><button type="button" class="ad-step" data-step="1" aria-label="One year older">+</button></div>
  ${requestBox({button:"Request a book",hint:"Who is it for, and what are they like?"})}</div>`;
/* one place decides what an age shows; the dial can be dragged on its face, slid below it, or moved with the arrow keys */
function agePick(el,row,mix){const bs=[...el.querySelectorAll("[data-turning]")],pick=el.querySelector(".age-pick"),dial=el.querySelector(".age-dial"),range=el.querySelector("#age-range"),face=el.querySelector(".ad-face"),out=el.querySelector(".ad-n"),head=el.querySelector(".turn-h"),line=el.querySelector(".ad-line"),ask=ageAsk(el);let now=null;
  /* buttons, dial and number always say the same age, and the book under them is the one for it. 0 is a new baby. */
  const show=(n,glide)=>{if(n===now&&n!==null)return;now=n;ask(n);bs.forEach(b=>b.setAttribute("aria-pressed",n!==null&&+b.dataset.turning===n));
    dial.classList.toggle("on",n!==null);dial.classList.toggle("glide",!!glide);out.textContent=n===null?"?":n;range.value=n||0;dial.style.setProperty("--turn",`${dialDeg(n||0)}deg`);
    const h=n===null?"":turnHead(n);head.textContent=h;head.hidden=!h;line.innerHTML=n===null?"":`${h?"":`<b>${n}.</b> `}${esc(ageJoke(n)[1])}`;if(n===0)line.innerHTML+=` <a href="#baby">See every book for a new baby</a>`;line.hidden=n===null;
    const one=!!n&&booksAt(n).some(g=>turning(g)===n);row.classList.toggle("one",one);
    row.innerHTML=n===null?mix():booksAt(n).slice(0,n?2:3).map(g=>!n?shelfCard(g,false,"",turnTag(g)):turning(g)===n?turnCard(g,n):shelfCard(g,false,standIn(g,n))).join("")+soonCard(n);row.scrollLeft=0;};
  /* a phone: move just far enough to see the book, never so far that the buttons leave the screen */
  const reveal=()=>{const art=row.querySelector(".s-turn .art");if(!art)return;const bar=document.querySelector(".site-head"),d=Math.min(art.getBoundingClientRect().bottom+14-innerHeight,pick.getBoundingClientRect().top-(bar?bar.getBoundingClientRect().bottom:0)-10);
    if(d>4)scrollBy({top:d,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});};
  bs.forEach(b=>b.addEventListener("click",()=>{show(b.getAttribute("aria-pressed")==="true"?null:+b.dataset.turning,true);reveal();}));
  dial.addEventListener("click",e=>{const b=e.target.closest("[data-step]");if(b)show(now===null?1:Math.max(0,Math.min(OLDEST,now+ +b.dataset.step)),true);});
  range.addEventListener("input",()=>show(+range.value));
  const at=e=>{const r=face.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=r.width*.5-(e.clientY-r.top),d=Math.atan2(x,Math.max(y,0))*180/Math.PI;show(dialAge(Math.max(-90,Math.min(90,d))));};
  face.addEventListener("mousedown",e=>e.preventDefault());face.addEventListener("pointerdown",e=>{face.setPointerCapture(e.pointerId);at(e);range.focus({preventScroll:true});});face.addEventListener("pointermove",e=>{if(face.hasPointerCapture(e.pointerId))at(e);});face.addEventListener("pointerup",reveal);
  show(null);
  /* #age-0 (once #baby-shower) to #age-120 (the Birthdays menu links here) */
  openAge=n=>{now=null;show(n);el.scrollIntoView();requestAnimationFrame(reveal);};}
const ageHash=()=>{const m=location.hash==="#baby-shower"?[0,0]:/^#age-(\d{1,3})$/.exec(location.hash);if(m&&+m[1]<=OLDEST&&openAge)openAge(+m[1]);};
function shelves(){
  const nav=document.getElementById("kinds-nav"),A=document.getElementById("shelves-a"),B=document.getElementById("shelves-b");if(!nav||!A||!B)return;
  const all=SHELVES.map(s=>({s,l:onShelf(s)})).filter(x=>x.l.length);
  nav.innerHTML=GROUPS.map(c=>{const l=collections(c);return `<div class="h-kind"><a class="h-kind-top" href="${l.length<2||c.parts||c.ages?homeUrl("#"+c.in[0]):`?for=${c.id}#gifts`}"><img src="${root}assets/img/${c.pic}-sm.webp" alt="" width="640" height="480"><b>${esc(c.name)}</b></a>${l.length<2?`<p>${esc(SHELVES.find(x=>x.id===c.in[0]).line)}</p>`:`<ul${c.ages?' class="ages"':""}>${l.map(x=>`<li><a href="${x.href}"${x.label?` aria-label="${x.label}"`:""}>${esc(x.name)}</a></li>`).join("")}</ul>`}</div>`;}).join("");
  const row=({s,l})=>{const top=l.slice(0,s.show||3);
    return `<section class="h-shelf h-wide${s.ages?" big":""}" id="${s.id}" aria-labelledby="${s.id}-h"><div class="s-head"><h2 id="${s.id}-h">${esc(s.name)}</h2><p>${esc(s.line)}</p>
     ${s.ages?`<div class="chips s-ages" role="group" aria-label="Age">${s.ages.map(([a,b],i)=>`<button type="button" data-band="${i}" aria-pressed="false">${a} to ${b}</button>`).join("")}</div>`:""}
     ${s.turning?agePicker():""}${s.sport?requestBox({line:"Playing something else? Tell us which sport, and we’ll see what we can do.",button:"Request a sport",title:"A coach book for another sport",hint:"How many kids are on the team, and when is the season over?",first:`<label class="fld"><span>Which sport?</span><input type="text" name="sport" maxlength="40" autocomplete="off" placeholder="Water polo" required></label>`}):""}
     ${s.turning?"":`<div class="s-links">${l.length>top.length?`<a class="h-link" href="${root}choose.html#${s.id}">See all ${l.length}</a>`:""}${(s.after||[]).map(([u,n])=>`<a class="h-link" href="${root}${u}.html">${n}</a>`).join("")}</div>`}</div>
     ${s.turning?`<div class="turn-out"><div aria-live="polite"><h3 class="turn-h" hidden></h3><p class="ad-line" hidden></p></div>`:""}${top.length?`<div class="s-row n${Math.min(top.length,3)}">${top.map(g=>shelfCard(g,!!s.ages)).join("")}${(s.extra||[]).map(x=>`<a class="s-card" href="${root}${x.href}"><div class="art">${img(x.pic,"","",true)}</div><h3>${esc(x.name)}</h3><p>${esc(x.line)}</p><span class="price">${x.price} <small>${esc(x.small)}</small></span></a>`).join("")}</div>`:""}${s.turning?`<div class="s-links"><a class="h-link" href="${root}birthday-books.html">Every age, side by side</a><a class="h-link" href="?for=${s.id}#gifts">See all ${l.length}</a></div></div>`:""}</section>`;};
  A.innerHTML=all.slice(0,4).map(row).join("");B.innerHTML=all.slice(4).map(row).join("");
  /* the age buttons on the bedtime shelf: tap an age to see only the books that fit it, tap again for the mix */
  all.filter(x=>x.s.ages).forEach(({s,l})=>{const el=document.getElementById(s.id),r=el.querySelector(".s-row"),bs=[...el.querySelectorAll("[data-band]")];
    bs.forEach(b=>b.addEventListener("click",()=>{const on=b.getAttribute("aria-pressed")!=="true",[lo,hi]=s.ages[+b.dataset.band];bs.forEach(x=>x.setAttribute("aria-pressed",x===b&&on));
      r.innerHTML=(on?l.filter(g=>agesOf(g)&&agesOf(g)[0]<=hi&&agesOf(g)[1]>=lo):l.slice(0,s.show)).map(g=>shelfCard(g,true)).join("");r.scrollLeft=0;}));});
  all.filter(x=>x.s.sport).forEach(({s})=>sportAsk(document.getElementById(s.id)));
  all.filter(x=>x.s.turning).forEach(({s,l})=>{const el=document.getElementById(s.id);agePick(el,el.querySelector(".s-row"),()=>l.slice(0,s.show||3).map(x=>shelfCard(x)).join(""));});
  /* the shelves are written by script, so a link to one from another page has to scroll again */
  const h=location.hash.slice(1);if(SHELVES.some(s=>s.id===h))requestAnimationFrame(()=>document.getElementById(h)&&document.getElementById(h).scrollIntoView());
  requestAnimationFrame(ageHash);addEventListener("hashchange",ageHash);
  /* the same age tapped twice: the address doesn't change, but the shelf still has to come into view */
  document.addEventListener("click",e=>{const x=e.target.closest('a[href*="#age-"],a[href$="#baby-shower"]');if(x&&x.hash===location.hash&&x.pathname===location.pathname){e.preventDefault();ageHash();}});
}
/* "Put your photo in the story" on the home page: real pages of a book that takes photos. Tapping a frame opens the same photo box as on the book's own page,
   and the photos, name and choices carry over to the order page. */
function tryIt(){
  const el=document.getElementById("try-book"),g=el&&G.find(x=>x.id===el.dataset.book);if(!g||!g.spots||!window.HHPhotos)return;
  const box=document.getElementById("try-fields"),go=document.getElementById("try-go"),base=`${root}assets/books/${g.id}/`,given={};
  el.classList.toggle("big-words",!!g.sample.big);el.classList.toggle("day-book",!!g.sample.day);(g.bed||g.tale||g.set==="jobs"||g.sibSize||g.drawn||g.sample.paper)&&el.classList.add("bk-"+g.id);el.classList.toggle("bleed-book",!!g.sample.bleed);el.classList.toggle("tile-book",g.sample.look==="tile");el.classList.toggle("wall-book",g.sample.look==="wall");el.classList.toggle("tissue-book",g.sample.look==="tissue");el.classList.toggle("pen-book",g.sample.look==="pen");el.classList.toggle("paper-book",g.sample.look==="paper");
  given.Kid=NM.of(g);
  box.innerHTML=g.fields.filter(f=>(el.dataset.fields||"Kid").split(",").includes(f.k)).map((f,i)=>fieldHtml(f,given[f.k],"try"+i)).join("");
  const show=()=>{const o=V(g,given),S=previewSpreads(g,o),pair=[S.find(s=>s.some(p=>p.ph)),S.find(s=>s.some(p=>p.ded))].filter(Boolean);
    /* far down the page: its pictures wait until somebody comes near, so the covers at the top arrive first */
    el.innerHTML=pair.map(s=>`<div class="spread">${s.map(p=>storyPage(g,o,p,base)).join("")}</div>`).join("").replace(/<img (?!loading)/g,'<img loading="lazy" ');
    storyFit(el);if(document.fonts)document.fonts.ready.then(()=>storyFit(el));
    go.href=startUrl(g,given);const n=String(given.Kid||"").trim();go.textContent=n?`See ${n}'s whole book`:"See the whole book";};
  box.addEventListener("input",e=>{const k=e.target.dataset.k;if(k){given[k]=e.target.value;show();if(k==="Kid")NM.set(given[k]);}});
  /* the name box at the top of the page fills this book, too, and the other way round */
  document.addEventListener("hh-name",()=>{const i=box.querySelector('[data-k="Kid"]'),v=NM.of(g);if(i&&i!==document.activeElement&&v!==i.value){i.value=given.Kid=v;show();}});
  document.addEventListener("hh-photo",show);HHPhotos.book=g.id;show();HHPhotos.use(g.id,photoSpots(g));
}

/* ---------- Spanish home (es.html): every book, written in Spanish, at the same price ---------- */
function esHome(){
  if(document.body.dataset.page!=="es-home"||!ES)return;
  const grid=document.getElementById("grid");
  /* a book shows here once it has Spanish text */
  grid.innerHTML=G.filter(g0=>HHEs.gifts[g0.id]).map(g0=>{const g=esGift(g0);return `<a class="card" href="${esStartUrl(g0)}" data-tags="${g0.tags.join(" ")}"><div class="art">${pic(g0)}</div><div class="body"><span class="for">${esc(g.forLine)}</span><h3>${esc(g.name)}</h3><p>${esc(g.tagline)}</p><span class="price">${money(g0.price)}${was(g0)||" <small>$5 menos en el 2.º libro</small>"}${bedOk(g0)?` <small class="bed-tag">Edición para dormir gratis</small>`:""}</span><span class="card-cta">Personalizar</span></div></a>`;}).join("");
  const q=document.getElementById("quote-art");if(q)q.innerHTML=img("fridge-gallery","Un refri lleno de dibujos de niños, con un libro de pasta dura abierto con los mismos dibujos en la mesa");
  const chips=document.querySelectorAll("#libros .chips button");
  chips.forEach(c=>c.addEventListener("click",()=>{chips.forEach(x=>x.setAttribute("aria-pressed",x===c));const t=c.dataset.tag;
    grid.querySelectorAll(".card").forEach(k=>k.hidden=!(t==="all"||k.dataset.tags.split(" ").includes(t)));}));
}

/* ---------- gift page ---------- */
/* Short choices (a few options, or a small number range like an age) are buttons to tap, not a box to type in.
   A hidden input carries the value, so every page's existing input handlers keep working. */
const tapVals=f=>f.type==="select"&&(f.sw||f.opts.length<=4)?f.opts:f.type==="number"&&f.max-f.min<=15?Array.from({length:f.max-f.min+1},(_,i)=>String(f.min+i)):null;
/* names past the number of children stay in the form but out of sight */
const sibFields=()=>document.querySelectorAll(".fields").forEach(b=>{const h=b.querySelector('[data-k="SibCount"]');if(h)b.querySelectorAll("[data-min]").forEach(x=>x.hidden=+x.dataset.min>+(h.value||3));
  const t=b.querySelector('[data-k="Are"]'),tg=t&&!h&&G.find(x=>x.trio&&x.fields.some(f=>f.k==="Are"&&f.opts.includes(t.value)));if(tg)b.querySelectorAll("[data-min]").forEach(x=>x.hidden=+x.dataset.min>mixOf(tg,t.value).length);
  /* sisters get girls' names as examples, brothers boys' */
  const a=b.querySelector('[data-k="Are"]'),g=a&&G.find(x=>x.mix&&x.fields.some(f=>f.k==="Are"&&f.opts.includes(a.value)));if(g){const l=[1,2,3,4,5].map(i=>b.querySelector(`[data-k="Sib${i}"]`)).filter(Boolean);mixNames(mixOf(g,a.value),l.map(x=>x.value.trim())).forEach((n,i)=>{if(!l[i].value.trim())l[i].placeholder=n;});}});
document.addEventListener("input",e=>{if(e.target.dataset&&/^(SibCount|Are|Sib\d)$/.test(e.target.dataset.k))sibFields();});
function fieldHtml(f,val,id){if(f.fixed)return "";const h=fieldHtml0(f,val,id);return f.sibling&&f.min?h.replace('class="fld"',`class="fld" data-min="${f.min}"${f.min>3?" hidden":""}`):h;}
/* must:true on a choice: it says something about real people, so nobody gets our example by accident. warn:[value,text] shows a line under the field when that value is picked. */
/* on a text field: tap = ready answers, note = a line under it, stop = words that bring the note back before going on, echo = their word in the first letter */
/* count = a list of names says how many it holds, so nobody is forgotten */
const namesOf=v=>String(v||"").split(/[,;\n]+/).map(x=>x.split(":")[0].trim()).filter(Boolean),countSay=v=>{const n=namesOf(v).length;return n>30?`${n} names. There's room for 30.`:n?`${n} ${n===1?"name":"names"}. Is that everybody?`:"";};
document.addEventListener("input",e=>{const c=e.target.dataset&&e.target.dataset.k&&e.target.closest(".fld")&&e.target.closest(".fld").querySelector(".fld-count");if(c)c.textContent=countSay(e.target.value);});
const fldStop=(f,v)=>!!(f.stop&&new RegExp(`\\b(${f.stop})\\b`,"i").test(v||"")),fldExtra=(f,v)=>(f.tap?`<span class="ws-alts fld-tap">${f.tap.map(t=>`<button type="button" data-fill="${esc(t)}">${esc(t)}</button>`).join("")}</span>`:"")+(f.note?`<small class="fld-note${fldStop(f,v)?" on":""}" data-stop="${esc(f.stop||"")}">${esc(f.note)}</small>`:"")+(f.count?`<small class="fld-note fld-count" aria-live="polite">${esc(countSay(v))}</small>`:"")+(f.echo?`<small class="fld-echo" data-echo="${esc(f.echo)}">${esc(f.echo.replace(/\{\w+\}/,wishText(v||f.def)))}</small>`:""),
  wishText=t=>{const w=String(t).trim().replace(/[.!\s]+$/,"")||"A horse";return /^(an?|the|to|my|some|more|no|two|three|one)\s/i.test(w)?w.charAt(0).toLowerCase()+w.slice(1):w;};
document.addEventListener("input",e=>{const d=e.target.dataset&&e.target.dataset.k&&e.target.closest(".fld");if(!d)return;const n=d.querySelector(".fld-note"),c=d.querySelector(".fld-echo");if(n&&n.dataset.stop){n.classList.toggle("on",fldStop({stop:n.dataset.stop},e.target.value));delete n.dataset.seen;}if(c)c.textContent=c.dataset.echo.replace(/\{\w+\}/,()=>wishText(e.target.value||e.target.placeholder));});
document.addEventListener("click",e=>{const f=e.target.closest("[data-fill]");if(f){e.preventDefault();const i=f.closest(".fld").querySelector("input");i.value=f.dataset.fill;i.dispatchEvent(new Event("input",{bubbles:true}));i.dispatchEvent(new Event("change",{bubbles:true}));return;}
  /* the first press on Next stops at the note, the second goes on */
  const n=e.target.closest('[data-st="next"]')&&document.querySelector("#st-names .fld-note.on");if(n&&!n.dataset.seen){n.dataset.seen="1";e.preventDefault();e.stopPropagation();n.scrollIntoView({block:"center"});}},true);
const fldWarn=(f,v)=>f.warn?`<small class="fld-warn" data-when="${esc(f.warn[0])}"${v===f.warn[0]?"":" hidden"}>${esc(f.warn[1])}</small>`:"",mustLeft=(g,given)=>g.fields.filter((f,i)=>{const v=String(given[f.k]||"").trim();return f.must&&(!v||f.many&&manyOf(v).length<f.many||g.fields.some((x,j)=>j<i&&x.must&&x.opts&&f.opts&&x.opts.length===f.opts.length&&x.opts.every((o,k)=>o===f.opts[k])&&given[x.k]===v));});
document.addEventListener("input",e=>{const w=e.target.dataset&&e.target.dataset.k&&e.target.closest(".fld")&&e.target.closest(".fld").querySelector(".fld-warn");if(w)w.hidden=e.target.value!==w.dataset.when;});
/* a sentence that reaches its limit stops there without a sound, so say it, or half a word goes to the printer */
document.addEventListener("input",e=>{const t=e.target,d=t.maxLength>20&&t.dataset&&(t.dataset.k||t.dataset.wk)&&t.closest(".fld");if(!d)return;let n=d.querySelector(".fld-full");const full=t.value.length>=t.maxLength;
  if(full&&!n){n=document.createElement("span");n.className="fld-full";n.setAttribute("role","status");t.after(n);}if(n)n.textContent=full?(ES?"Hasta aquí cabe. Mira que termine donde tú quieres.":"That’s all that fits. Check that it ends where you want it to."):"";});
/* many:7 = pick seven from a list (or type some of your own). One answer, joined with "; ". */
const manyOf=v=>String(v||"").split(";").map(x=>x.trim().replace(/[.!\s]+$/,"")).filter((x,i,l)=>x&&l.indexOf(x)===i);
const manyBtns=(f,l)=>[...f.opts,...l.filter(x=>!f.opts.includes(x))].map(o=>`<button type="button" data-many-v="${esc(o)}" aria-pressed="${l.includes(o)}">${esc(o)}</button>`).join(""),manySay=(f,n)=>n>=f.many?`That's ${f.many}. To change one, tap it again.`:n?`${n} of ${f.many}. ${f.many-n} more.`:`Pick ${f.many}, in the order they should come.`;
const manyFields=[];/* two books may both have a field "Did", each with its own list */
function manyHtml(f,v,id){const l=manyOf(v);if(!manyFields.includes(f))manyFields.push(f);return `<div class="fld fld-many" data-many="${f.k}" data-list="${manyFields.indexOf(f)}"><span id="${id}-l">${esc(f.label)}</span><input type="hidden" data-k="${f.k}" id="${id}" value="${esc(v)}"><div class="tapset" role="group" aria-labelledby="${id}-l">${manyBtns(f,l)}</div><div class="many-own"><input type="text" maxlength="${f.ownMax||28}" aria-label="${esc(f.own)}" placeholder="${esc(f.ownEg)}" autocomplete="off"><button type="button" class="btn ghost" data-many-add>Add</button></div><small class="fld-note many-say" aria-live="polite">${manySay(f,l.length)}</small>${f.note?`<small class="fld-note">${esc(f.note)}</small>`:""}</div>`;}
document.addEventListener("click",e=>{const b=e.target.closest("[data-many-v],[data-many-add]");if(!b)return;e.preventDefault();e.stopPropagation();const box=b.closest("[data-many]"),h=box.querySelector("input[type=hidden]"),f=manyFields[box.dataset.list],own=box.querySelector(".many-own input");let l=manyOf(h.value);
  const x=b.hasAttribute("data-many-add")?own.value.replace(/;/g,",").trim():b.dataset.manyV;if(!x)return own.focus();
  if(l.includes(x)&&!b.hasAttribute("data-many-add"))l=l.filter(y=>y!==x);else if(l.length<f.many&&!l.includes(x))l.push(x);else{box.querySelector(".many-say").classList.add("on");return;}
  if(b.hasAttribute("data-many-add"))own.value="";h.value=l.join("; ");const s=box.querySelector(".tapset");s.innerHTML=manyBtns(f,l);const say=box.querySelector(".many-say");say.textContent=manySay(f,l.length);say.classList.remove("on");if(b.dataset.manyV){const n=[...s.children].find(k=>k.dataset.manyV===x);if(n)n.focus();}
  h.dispatchEvent(new Event("input",{bubbles:true}));h.dispatchEvent(new Event("change",{bubbles:true}));},true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.closest&&e.target.closest(".many-own")&&e.target.matches("input")){e.preventDefault();e.target.parentElement.querySelector("button").click();}});
/* say:[book, word] on a choice whose buttons are words from the book itself, like its title: each button shows that word made from what is typed and picked in the same form right now, exactly as it will be printed */
const sayOpts=()=>document.querySelectorAll("[data-say]").forEach(b=>{const [id,w]=b.dataset.say.split(" "),g=G.find(x=>x.id===id),box=b.closest("form")||b.closest(".fields"),given={};if(!box)return;box.querySelectorAll("[data-k]").forEach(i=>{given[i.dataset.k]=i.value;});given[b.parentNode.querySelector("[data-k]").dataset.k]=b.dataset.v;const t=plain(V(g,given)[w]);if(b.textContent!==t)b.textContent=t;});
document.addEventListener("input",e=>{if(e.target.dataset&&e.target.dataset.k)sayOpts();});
function fieldHtml0(f,val,id){
  if(f.say)queueMicrotask(sayOpts);
  if(f.many)return manyHtml(f,val!==undefined?val:"",id);
  const v=val!==undefined?val:"";
  const tv=tapVals(f);
  if(tv){const cur=String(v!==""||f.must?v:f.def);return `<div class="fld"><span id="${id}-l">${esc(f.label)}</span><div class="tapset${f.type==="number"?" num":""}" role="radiogroup" aria-labelledby="${id}-l"><input type="hidden" data-k="${f.k}" id="${id}" value="${esc(v)}">${tv.map(o=>`<button type="button" role="radio" aria-checked="${o===cur}" data-v="${esc(o)}"${f.say?` data-say="${f.say.join(" ")}"`:""}${f.sw?` class="sw"`:""}>${f.sw?`<i style="background:${f.sw[o]}"></i>`:""}${esc(f.type==="select"&&ES?HHEs.opt(o):o)}</button>`).join("")}</div>${f.note?`<small class="fld-note">${esc(f.note)}</small>`:""}${fldWarn(f,v)}</div>`;}
  if(f.type==="select")return `<label class="fld"><span>${esc(f.label)}</span><select data-k="${f.k}" id="${id}">${f.must?`<option value=""${v?"":" selected"}>${L("Choose one","Elige una")}</option>`:""}${f.opts.map(o=>`<option value="${esc(o)}"${o===(v||(f.must?"":f.def))?" selected":""}>${esc(ES?HHEs.opt(o):o)}</option>`).join("")}</select>${fldWarn(f,v)}</label>`;
  if(f.type==="number")return `<label class="fld"><span>${esc(f.label)}</span><input data-k="${f.k}" id="${id}" type="number" inputmode="numeric" min="${f.min}" max="${f.max}" placeholder="${f.def}" value="${esc(v)}"></label>`;
  return `<label class="fld"><span>${esc(f.label)}</span><input data-k="${f.k}" id="${id}" type="text" maxlength="${f.max||40}" autocomplete="off" placeholder="${esc(f.def)}" value="${esc(v)}">${f.k===NMK?`<button type="button" class="nm-x"${v.trim()?"":" hidden"}>${L("Clear the name","Borrar el nombre")}</button>`:""}${fldExtra(f,v)}</label>`;
}
/* Heirloom edition: navy linen hardcover, gold foil on the spine, printed dust jacket, 8.5 x 11 in. Lulu: $22.15 vs $17.85 standard (Nov 23). */
const HEIR=54.99;
const heirOk=g=>(g.was||g.price)===47.99&&(!SHOP||SHOP.heirloom);
/* Shipping is $6.90 an order (Jian, Dec 26). Free from $69: any two books ($47.99 + $42.99 = $90.98) and every $69.99 book ship free. One $47.99 or $54.99 book pays $6.90. */
const SHIP=6.90,FREE_AT=69;
/* an extra copy to a second address: one more box, the same rate, also when the order ships free (Jian, Dec 26) */
const SHIP2=SHIP;
/* in a sale, free shipping still goes by the regular price */
const freeAt=SALE?FREE_AT*(1-SALE.pct/100):FREE_AT,shipFee=sub=>sub>=freeAt?0:SHIP;
/* under the big price on a book's page: only the free shipping offer (Jian, Dec 25). The shipping cost itself shows at checkout and on help.html. */
const shipLine=sub=>shipFee(sub)?`Free shipping on orders of ${money(FREE_AT)} or more.`:"Shipping is free.";
function shipBarHtml(sub,g){const left=+(freeAt-sub).toFixed(2),pct=Math.min(100,sub/freeAt*100);
  return `<div class="shipbar${left<=0?" done":""}" role="status"><div class="sb-track" aria-hidden="true"><i style="width:${pct.toFixed(1)}%"></i></div><p>${left<=0?`<b>Free shipping.</b> Your order is ${money(sub)}.`:`<b>You're ${money(left)} away from free shipping.</b> ${g&&addOn(g)>=left?`Add a second book for ${money(addOn(g))} and the whole order ships free.`:""}`}</p></div>`;}
/* Add 8 more pages: Lulu charges about $1.72 more for 40 pages than 32 (premium color hardcover, 8.5 x 8.5), so most of the $9 is kept. */
const MORE=9;
const MORE_WHAT={"fridge-gallery":"Room for about 8 more pieces of art.","from-all-of-us":"Room for about 16 more notes.","grandpas-stories":"Room for one more story, or more family photos.","family-epic":"Room for more of the adventure, or more of your photos."};
function moreHtml(g,on){return `<label class="gcopy more-top${on?" on":""}"><input type="checkbox" id="more-on"${on?" checked":""}><span class="more-ic" aria-hidden="true">+8</span><span><b>Add 8 more pages</b><small>${MORE_WHAT[g.id]||"Room for about 8 more drawings or photos."} In this book and any copy of it.</small></span><em>+${money(MORE)}</em></label>`;}
/* Matching wall print: 11 x 14 in matte print of the cover. Printful (read Nov 26): $9.83 a print, US shipping from $4.99, always ships on its own. At $15 it about breaks even; it is there to lift the order toward free shipping. */
const WALL=15;
function wallPic(g){const bk=window.HHBooks&&HHBooks[g.id],cv=bk&&bk.spreads.flat().find(x=>x&&x.t==="cover"&&x.art);return cv?`<img src="${root}assets/books/${g.id}/${fill(cv.art,V(g,{}))}.webp" alt="" loading="lazy">`:pic(g);}
function wallHtml(g,on){return `<label class="gcopy wall-top${on?" on":""}"><input type="checkbox" id="wall-on"${on?" checked":""}><span class="wp-frame" aria-hidden="true">${wallPic(g)}</span><span><b>Add a matching wall print</b><small>The cover, 11 × 14 in on thick matte paper, for their wall. Ships rolled in a tube, on its own. Frame not included.</small></span><em>+${money(WALL)}</em></label>`;}
/* Bilingual edition: every page in English with Spanish or Chinese beside it, in this book and any copy. Same page count and Lulu price when the text fits; the long-text books may need 8 more pages (about $1.72). */
const BI=10;
/* Cover puzzle (Jian, Dec 6): 252-piece jigsaw of the book's cover in a gift tin, made by Printful in the US. Printful's exact 252-piece cost not confirmed yet. */
/* Photo clean-up for kids' art: the paper becomes white, the darkest marks black, so phone photos look like prints. Photos under 1200 px on the short side are flagged. */
/* The same clean-up runs in the buyer's preview and in the print tool (tools/print/art-book.html), so the book prints the way it looked. */
function cleanCanvas(cx,w,h){
  const id=cx.getImageData(0,0,w,h),d=id.data,lo=[],hi=[],step=Math.max(4,4*Math.floor(w*h/400000));
  for(let c=0;c<3;c++){const hs=new Uint32Array(256);for(let i=c;i<d.length;i+=step)hs[d[i]]++;const tot=hs.reduce((a,b)=>a+b,0);let acc=0,l=0,u=255;
    for(let v=0;v<256;v++){acc+=hs[v];if(acc<=tot*.005)l=v;}
    /* the paper is the most common bright shade: make it white, whatever color the crayons are */
    for(let v=100;v<256;v++)if(hs[v]>hs[u])u=v;lo[c]=l;hi[c]=Math.max(l+40,Math.min(255,u+3));}
  for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)d[i+c]=Math.max(0,Math.min(255,(d[i+c]-lo[c])*255/(hi[c]-lo[c])));
  cx.putImageData(id,0,0);}
/* Photo clean-up for My First Art Book and the calendar (assets/artfix.js): find the sheet, straighten it, take out a hand
   reaching in, even the light, white paper, true colors. Parents can drag the corners when it isn't sure. Flags a photo
   whose sheet is under 1100 px on its short side (soft at full page). Falls back to the color fix alone without artfix.js. */
const jpg=(cv,q)=>new Promise(r=>cv.toBlob(r,"image/jpeg",q));
/* Museum placards (assets/captions.js): a title, "Maya, age 5 · Crayon on paper" and a short curator's note in the tone the parent picked.
   a.cap holds the parent's taps and any words they typed; typed words win. */
function capOf(a,i){if(!a.cap){const l=a.look||{};a.cap={subj:"any",seed:i+1,medium:l.medium||"mixed"};}return a.cap;}
function placardOf(a,i,ctx){const c=capOf(a,i),l=a.look||{};
  const p=window.HHCaps?HHCaps.placard({subj:c.subj,tone:ctx.tone,seed:c.seed,c1:l.c1||"blue",c2:l.c2||"yellow",medium:c.medium},{Kid:ctx.Kid,age:ctx.age,n:i+1,es:ES}):{title:L(`Piece ${i+1}`,`Dibujo ${i+1}`),line:"",note:""};
  return {title:c.title!=null&&c.title.trim()?c.title.trim():p.title,line:p.line,note:c.note!=null&&c.note.trim()?c.note.trim():c.set||ctx.tone==="none"?"":p.note,said:(c.said||"").trim()};}
const placardHtml=(P,small)=>`<figcaption class="plac${small?" sm":""}"><b>${esc(P.title)}</b>${P.line?`<small>${esc(P.line)}</small>`:""}${P.said?`<i>“${esc(P.said)}”</i>`:""}${P.note&&!small?`<span>${esc(P.note)}</span>`:""}</figcaption>`;
async function cleanArt(file,quad){
  const AF=window.HHArtFix;
  if(!AF){const bm=await createImageBitmap(file),W=bm.width,H=bm.height,sc=Math.min(1,1400/Math.max(W,H)),w=Math.round(W*sc),h=Math.round(H*sc);
    const cv=document.createElement("canvas");cv.width=w;cv.height=h;const cx=cv.getContext("2d");cx.drawImage(bm,0,0,w,h);if(bm.close)bm.close();
    cleanCanvas(cx,w,h);return {url:URL.createObjectURL(await jpg(cv,.88)),ar:w/h,small:Math.min(W,H)<1200,file};}
  const {cv,W,H}=await AF.loadFile(file,2000),img=AF.fromCanvas(cv),r=AF.fix(img,{maxSide:1600,quad});
  const url=URL.createObjectURL(await jpg(AF.toCanvas(r),.9)),look=window.HHCaps?HHCaps.read(r):{c1:"blue",c2:"yellow",medium:"mixed"};
  const k=W/cv.width,side=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),q=r.quad,short=Math.min(side(q[0],q[1])+side(q[2],q[3]),side(q[1],q[2])+side(q[3],q[0]))/2*k;
  let before=null;if(!quad){const s=Math.min(1,900/Math.max(cv.width,cv.height)),b=document.createElement("canvas");b.width=Math.round(cv.width*s);b.height=Math.round(cv.height*s);b.getContext("2d").drawImage(cv,0,0,b.width,b.height);before=URL.createObjectURL(await jpg(b,.82));}
  return {url,ar:r.w/r.h,before,file,quad:q,cw:cv.width,ch:cv.height,conf:quad?1:r.conf,mine:!!quad,hand:r.hand,small:short<1100,corners:q.map(p=>[Math.round(p[0]*k),Math.round(p[1]*k)]),look};}
/* The corner editor: the photo with the four corners to drag, beside the cleaned page. */
function artEditor(a,n,onDone,ctx){
  if(!a.before||!window.HHArtFix){onDone&&onDone(null);return;}
  const d=document.createElement("dialog");d.className="afx-dlg";
  let q=a.quad.map(p=>p.slice());const cw=a.cw,ch=a.ch;
  d.innerHTML=`<div class="dlg"><h3>${L(`Piece ${n}`,`Dibujo ${n}`)}</h3>
    <p class="notice">${L("Drag the four dots onto the corners of the paper. The clean page updates when you let go.","Arrastra los cuatro puntos a las esquinas del papel. La página limpia se actualiza al soltar.")}</p>
    <div class="afx-pair"><figure><figcaption>${L("Your photo","Tu foto")}</figcaption><div class="afx-stage"><img src="${a.before}" alt="" draggable="false"><svg viewBox="0 0 ${cw} ${ch}" preserveAspectRatio="none" aria-hidden="true"><polygon class="afx-poly"/></svg>${[0,1,2,3].map(i=>`<button type="button" class="afx-h" data-h="${i}" aria-label="${L(["Top left","Top right","Bottom right","Bottom left"][i]+" corner",["Esquina superior izquierda","Esquina superior derecha","Esquina inferior derecha","Esquina inferior izquierda"][i])}"></button>`).join("")}</div></figure>
    <figure><figcaption>${L("In the book","En el libro")}</figcaption><div class="afx-after"><img src="${a.url}" alt="${esc(L(`Piece ${n}, cleaned up`,`Dibujo ${n}, limpio`))}"></div></figure></div>
    ${ctx&&window.HHCaps?`<div class="afx-cap"><h4>${L("The placard","La placa")}</h4>
      <div class="afx-plac" aria-live="polite"></div>
      <p class="afx-q">${L("What is it?","¿Qué es?")}</p><div class="tapset afx-subj">${HHCaps.ORDER.map(k=>`<button type="button" data-subj="${k}">${esc(HHCaps.SUBJ[k][ES?"es":"en"])}</button>`).join("")}</div>
      <p class="afx-q">${L("Made with","Hecho con")}</p><div class="tapset afx-med">${Object.keys(HHCaps.MED).map(k=>`<button type="button" data-med="${k}">${esc(HHCaps.MED[k][ES?1:0])}</button>`).join("")}</div>
      <div class="afx-row"><button type="button" class="btn ghost" data-afx="shuffle">${L("Another one","Otra")}</button></div>
      <details class="afx-own"><summary>${L("Write your own (optional)","Escribe la tuya (opcional)")}</summary>
        <label class="fld"><span>${L("Title","Título")}</span><input type="text" maxlength="60" data-capf="title"></label>
        <label class="fld"><span>${L("Note","Nota")}</span><textarea rows="2" maxlength="160" data-capf="note"></textarea></label>
        <label class="fld"><span>${ES?`Lo que dijo ${esc(ctx.Kid)}`:`What ${esc(ctx.Kid)} said about it`}</span><input type="text" maxlength="120" data-capf="said" placeholder="${L("She is rainbow because she ate a rainbow.","Es arcoíris porque se comió un arcoíris.")}"></label></details></div>`:""}
    <div class="st-nav"><button type="button" class="btn ghost" data-afx="auto">${L("Back to automatic","Volver a automático")}</button><button type="button" class="btn" data-afx="done">${L("Done","Listo")}</button></div></div>`;
  document.body.appendChild(d);d.showModal();
  const st=d.querySelector(".afx-stage"),poly=d.querySelector(".afx-poly"),hs=[...d.querySelectorAll(".afx-h")],after=d.querySelector(".afx-after img");
  let cur=a,busy=false,again=false;
  const cap=capOf(a,n-1),plac=d.querySelector(".afx-plac");
  const showCap=()=>{if(!plac)return;const P=placardOf(cur,n-1,ctx);plac.innerHTML=`<b>${esc(P.title)}</b><small>${esc(P.line)}</small>${P.said?`<i>\u201c${esc(P.said)}\u201d</i>`:""}${P.note?`<span>${esc(P.note)}</span>`:""}`;
    d.querySelectorAll("[data-subj]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.subj===cap.subj?"true":"false"));d.querySelectorAll("[data-med]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.med===cap.medium?"true":"false"));};
  d.querySelectorAll("[data-capf]").forEach(f=>{f.value=cap[f.dataset.capf]||"";f.addEventListener("input",()=>{cap[f.dataset.capf]=f.value;showCap();});});
  const place=()=>{poly.setAttribute("points",q.map(p=>p.join(",")).join(" "));hs.forEach((h,i)=>{h.style.left=(Math.max(0,Math.min(cw,q[i][0]))/cw*100)+"%";h.style.top=(Math.max(0,Math.min(ch,q[i][1]))/ch*100)+"%";});};
  const redo=async()=>{if(busy){again=true;return;}busy=true;after.style.opacity=.55;
    try{const r=await cleanArt(a.file,q.map(p=>p.slice()));r.before=a.before;r.cap=cap;r.look=a.look;if(cur!==a)URL.revokeObjectURL(cur.url);cur=r;after.src=r.url;}catch(_){}
    busy=false;after.style.opacity=1;if(again){again=false;redo();}};
  let drag=-1;
  const pt=e=>{const b=st.getBoundingClientRect();return [Math.max(0,Math.min(cw,(e.clientX-b.left)/b.width*cw)),Math.max(0,Math.min(ch,(e.clientY-b.top)/b.height*ch))];};
  st.addEventListener("pointerdown",e=>{const h=e.target.closest(".afx-h");if(!h)return;drag=+h.dataset.h;h.setPointerCapture(e.pointerId);e.preventDefault();});
  st.addEventListener("pointermove",e=>{if(drag<0)return;q[drag]=pt(e);place();});
  const up=()=>{if(drag<0)return;drag=-1;redo();};st.addEventListener("pointerup",up);st.addEventListener("pointercancel",up);
  /* keyboard: arrows move the focused corner */
  st.addEventListener("keydown",e=>{const h=e.target.closest(".afx-h");if(!h)return;const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k)return;e.preventDefault();const i=+h.dataset.h,s=Math.max(cw,ch)/(e.shiftKey?40:200);q[i]=[Math.max(0,Math.min(cw,q[i][0]+k[0]*s)),Math.max(0,Math.min(ch,q[i][1]+k[1]*s))];place();clearTimeout(st._t);st._t=setTimeout(redo,350);});
  d.addEventListener("click",async e=>{
    const sb=e.target.closest("[data-subj]");if(sb){cap.subj=sb.dataset.subj;cap.title=cap.title&&cap.title.trim()?cap.title:"";showCap();return;}
    const mb=e.target.closest("[data-med]");if(mb){cap.medium=mb.dataset.med;showCap();return;}
    const b=e.target.closest("[data-afx]");if(!b)return;
    if(b.dataset.afx==="shuffle"){cap.seed=(cap.seed||1)+1;cap.title="";cap.note="";cap.set=cap.pick=cap.open=null;d.querySelectorAll("[data-capf]").forEach(f=>{if(f.dataset.capf!=="said")f.value="";});showCap();return;}
    if(b.dataset.afx==="auto"){const r=await cleanArt(a.file);if(cur!==a)URL.revokeObjectURL(cur.url);URL.revokeObjectURL(r.before);r.before=a.before;r.cap=cap;r.look=a.look;cur=r;q=r.quad.map(p=>p.slice());after.src=r.url;place();return;}
    d.close();});
  d.addEventListener("close",()=>{d.remove();onDone&&onDone(cur===a?null:cur);});
  place();showCap();}
const PUZZLE=35;
/* Art calendar (Jian, Dec 19): 12 months of their art, 11 x 8.5 in, wire-bound. Lulu makes it (lulu.com/create/calendars, read Dec 19: 11 x 8.5 in wire-O, up to 18 months, 3 to 5 business days to make).
   Lulu's exact cost isn't readable from here. Published print-on-demand costs run about $9 to $12 plus about $6 US shipping (Gelato from $9.07 plus $6.05, Clever Business, Jan 2026; Printful about $12, PrintKK). */
const CAL=29,CAL_SOLO=39;
const puzzleThumb=g=>`<span class="pz-thumb" aria-hidden="true">${wallPic(g)}<svg viewBox="0 0 60 60" preserveAspectRatio="none"><path d="M20 0v60M40 0v60M0 20h60M0 40h60" stroke="#fff" stroke-width="1.2" stroke-opacity=".85" fill="none"/><circle cx="20" cy="10" r="3" fill="none" stroke="#fff" stroke-opacity=".85"/><circle cx="40" cy="30" r="3" fill="none" stroke="#fff" stroke-opacity=".85"/><circle cx="10" cy="40" r="3" fill="none" stroke="#fff" stroke-opacity=".85"/><circle cx="50" cy="20" r="3" fill="none" stroke="#fff" stroke-opacity=".85"/></svg></span>`;
/* Big print (Jian, Dec 6): free; larger type and fewer words a page. On by default when the book goes to a grandparent or a couple together 30+ years. */
const bigDefault=(g,o)=>g.id==="grandpas-stories"||(g.id==="in-my-words"&&/^Grand/.test(o.RelIs||o.Rel||""))||(g.id==="two-sides"&&+o.Years>=30);
const LANGS=[["es","Español","Spanish"],["zh-Hans","简体中文","Chinese (simplified)"],["zh-Hant","繁體中文","Chinese (traditional)"]];
const BI_SAMPLE={en:"He sits on the floor by my bed until I'm asleep. He thinks I don't know he's there, but I know.",
  es:"Se sienta en el suelo junto a mi cama hasta que me duermo. Cree que no sé que está ahí, pero yo lo sé.",
  "zh-Hans":"他坐在我床边的地上，一直等到我睡着。他以为我不知道他在那儿，可是我知道。",
  "zh-Hant":"他坐在我床邊的地上，一直等到我睡著。他以為我不知道他在那兒，可是我知道。"};
const langName=c=>(LANGS.find(l=>l[0]===c)||LANGS[0])[2];
function biHtml(g,on,lang){return `<div class="gcopy bi-top${on?" on":""}"><label class="sib-top"><input type="checkbox" id="bi-on"${on?" checked":""}><span class="more-ic bi-ic" aria-hidden="true">Aa<br>文</span><span><b>Make it bilingual</b><small>Every page in English with Spanish or Chinese beside it, in this book and any copy. Made for grandparents who read another language first.</small></span><em>+${money(BI)}</em></label>
  ${on?`<div class="bi-more"><div class="seg" role="group" aria-label="Second language">${LANGS.map(l=>`<button type="button" data-lang="${l[0]}" aria-pressed="${l[0]===lang}" lang="${l[0]}">${l[1]}</button>`).join("")}</div>
   <figure class="bi-page"><p>${esc(BI_SAMPLE.en)}</p><p lang="${lang}">${esc(BI_SAMPLE[lang])}</p><figcaption>A sample page with real words from a made-up book. Your family's words are translated by a person who speaks ${esc(langName(lang))}, and you see every page before we print.</figcaption></figure></div>`:""}</div>`;}
/* Email me my preview: saves the preview link by email now, and one reminder 2 days later if they haven't ordered (Shopify Email: 10,000 free emails a month, automations included). */
function saveHtml(g){return `<form class="panel stack save-prev" id="savep" novalidate><h3>Not ready to order?</h3><p class="notice">We'll email you this preview with your names in it, ${J(g,"so you don't lose it among your other forty tabs","so you can come back to it")}. One reminder in 2 days, then nothing more. Unsubscribe anytime.</p>
  <div class="save-row"><label class="fld"><span>Your email</span><input type="email" id="save-email" autocomplete="email" placeholder="you@example.com"></label><button type="submit" class="btn">Email me my preview</button></div>
  <p class="notice" id="save-msg" aria-live="polite"></p><div id="save-mails"></div></form>`;}
function saveMails(g,o,email,url){const nm=esc(g.name),when=new Date(Date.now()+2*864e5).toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"});
  const mail=(tag,subj,body)=>`<div class="mail"><span class="mail-tag">${tag}</span><b class="mail-subj">${subj}</b><div class="mail-body">${body}</div></div>`;
  return `<p class="notice"><b>A sample of the two emails ${esc(email)} would get.</b> Nothing was sent.</p><div class="mails">
   ${mail("Right now","Your preview is saved: "+nm,`<p>Here's the book you started, with your names already in it. Every page is just as you left it.</p><p><a class="btn" href="${url}">Open my preview</a></p>`)}
   ${mail(when+", only if you haven't ordered","Still thinking about "+nm+"?",`<p>Your preview is still here, names and all. It hasn't gone anywhere, and neither have we. Every extra book is $5 off.</p><p><a class="btn" href="${url}">Pick up where I left off</a></p><p class="mail-small">This is the only reminder we'll send.</p>`)}
  </div>`;}
/* Give $10, get $10: a friend gets $10 off their first book, and the person who shared gets $10 off their next one. */
const REF=10;
const refCode=from=>((from||"").normalize("NFD").replace(/[^A-Za-z]/g,"").toUpperCase().slice(0,10)||"FRIEND")+REF;
function refHtml(code){return `<div class="ref-code"><span>Your code</span><b>${esc(code)}</b><small>chimneybooks.com/r/${esc(code.toLowerCase())}</small></div>`;}
function editionHtml(g,ed){
  const row=(v,title,sub,add,pic)=>`<label class="pair-opt${ed===v?" on":""}"><input type="radio" name="ed" value="${v}"${ed===v?" checked":""}>${pic||""}<span><b>${title}</b><small>${sub}</small></span><em>${add}</em></label>`;
  return `<legend>Choose the edition</legend>
   ${row("classic","Classic hardcover","8¼ × 8¼ in with a printed cover.",money(g.price))}
   ${row("heirloom","Heirloom edition","Navy linen cover with the title and their name in gold foil on the spine, and a dust jacket with their name on the front. Larger 8.5 × 11 in pages.",money(HEIR),`<span class="linen" aria-hidden="true"><i></i></span>`)}`;
}
/* Family Pack: any three books, the first at full price and the other two $5 off each. Three $47.99 books = $133.97, ships free. */
const PACK_N=3;
const packTotal=gs=>{const p=gs.map(g=>g.price).sort((a,b)=>b-a);return p.reduce((s,x,i)=>s+(i===0?x:x-C.EXTRA_OFF),0);};
function packBanner(g){
  const ids=String(new URLSearchParams(location.search).get("pack")||"").split(",").filter(Boolean),gs=ids.map(i=>G.find(x=>x.id===i)).filter(Boolean);
  const n=gs.findIndex(x=>x.id===g.id);if(gs.length!==PACK_N||n<0)return"";
  const q=location.search.replace(/^\?/,"").split("&").filter(s=>/^pack=/.test(s)).join("&");
  const nx=gs.filter(x=>x.id!==g.id);
  return `<p class="hp-banner fp-banner"><b>Family Pack, book ${n+1} of ${PACK_N}:</b> all three come to ${money(packTotal(gs))} and ship free. The other two: ${nx.map(x=>`<a href="${root}gifts/${x.id}.html?${q}">${esc(x.name)}</a>`).join(" and ")}.</p>`;
}
/* Drop a hint: the person who wants the book sends it to the person who'll pay. It goes from their own phone or email; nothing is sent or kept by us. */
const hintOk=g=>!g.team&&g.id!=="in-loving-memory"&&g.id!=="from-all-of-us";
const HINT_OCC=["the holidays","my birthday","Mother's Day","Father's Day","our anniversary","Valentine's Day","no reason at all"];
const hintDef=g=>({"in-my-words":"Mother's Day","two-sides":"our anniversary"})[g.id]||"the holidays";
function hintHtml(g){return `<form class="panel stack hint" id="hint" onsubmit="return false"><h3>Drop a hint</h3><p class="notice">${J(g,"Want this one for yourself? Some people need help guessing. Your preview goes with the note, with your names already in it.","Want this one for yourself? Send it to the person who'll buy it. Your preview goes with the note, with your names already in it.")}</p>
  <div class="fields"><label class="fld"><span>Send to</span><input type="text" id="hint-to" maxlength="40" autocomplete="off" placeholder="Their name"></label><label class="fld"><span>It's for</span><select id="hint-occ">${HINT_OCC.map(o=>`<option${o===hintDef(g)?" selected":""}>${esc(o)}</option>`).join("")}</select></label></div>
  <label class="fld"><span>Your note</span><textarea id="hint-msg" rows="5" maxlength="300"></textarea></label>
  <p class="notice">The link to your preview goes at the end.</p>
  <div class="hint-btns"><a class="btn" id="hint-sms" href="#">Text it</a><a class="btn ghost" id="hint-mail" href="#">Email it</a><button type="button" class="btn ghost" id="hint-copy">Copy it</button></div>
  <p class="notice" id="hint-st" aria-live="polite">It sends from your own phone or email. We don't see it or keep it.</p></form>`;}
function hint(g,given){const f=document.getElementById("hint");if(!f)return;let edited=false;
  const msgEl=f.querySelector("#hint-msg"),toEl=f.querySelector("#hint-to"),occEl=f.querySelector("#hint-occ");
  const link=()=>{const u=giftUrl(g,given,null);return new URL(u+(u.includes("?")?"&":"?")+"hint=1",location.href).href;};
  const draft=()=>{const to=toEl.value.trim();return `${to?"Hi "+to+", here":"Here"}'s a hint for ${occEl.value}: I'd love this. It's a book made just for us, and the names are already in it.${J(g," This is me being subtle.","")}`;};
  const text=()=>msgEl.value.trim()+"\n"+link();
  const sync=()=>{if(!edited)msgEl.value=draft();f.querySelector("#hint-sms").href="sms:?&body="+encodeURIComponent(text());
    f.querySelector("#hint-mail").href="mailto:?subject="+encodeURIComponent("A hint about "+g.name)+"&body="+encodeURIComponent(text());};
  f.addEventListener("input",e=>{if(e.target===msgEl)edited=true;sync();});f.addEventListener("change",sync);
  f.querySelector("#hint-copy").addEventListener("click",()=>{const st=f.querySelector("#hint-st"),ok=()=>{st.textContent="Copied. Paste it into any message.";};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text()).then(ok,()=>{st.textContent="Couldn't copy here. Press and hold the note to copy it.";});else st.textContent="Couldn't copy here. Press and hold the note to copy it.";});
  sync();return sync;}
/* The voice of the shop (Jian, Dec 25: "lighthearted, humorous"): J(g, light, plain) picks the light line, and the plain one on books about somebody who died. */
const sad=g=>g.set==="memory"||g.id==="step-over"||g.id==="our-pet",J=(g,light,plain)=>sad(g)?plain:light;
/* Chip in: one person places the order, and this works out everybody's share and writes the message that asks for it.
   Nothing here takes money. The organizer collects it their usual way, and the page says so. A link where each person pays
   their own share needs the store's checkout: until that exists, don't show a link, a total "so far" or a pay button. */
const GROUP=g=>!!(g.team||g.crowd);
const SPL={n:null,pay:"",by:"",ask:false,ctx:null};
const splitU=g=>{const T=g.team&&HHTeam.say(g);return T?{who:"family",many:"families",all:T.all,kids:T.one==="child"?"child":T.one==="student"?"student":"kid"}:{who:"person",many:"people",all:"group"};};
/* what one share comes to: the gift itself, with its shipping, or that plus a copy for every family */
function splitSum(g,o,x){x=x||SPL.ctx&&SPL.ctx.g===g&&SPL.ctx.now()||{base:g.price,copies:0};
  const cap=g.team?HHTeam.MAXC:100,n=SPL.n||(g.team?HHTeam.size(o):g.crowd?20:4),up=v=>Math.ceil(+(v*100/n).toFixed(4))/100;
  const one=+(x.base+shipFee(x.base)).toFixed(2),r={n:Math.min(cap,n),one,each:up(one),ship:shipFee(x.base),copies:x.copies||0};
  if(g.bulk){r.copy=HHTeam.each(g,Math.max(1,r.copies));r.all=+(x.base+HHTeam.extra(g,r.n)).toFixed(2);r.eachAll=up(r.all);r.mode=!r.copies?"one":r.copies===r.n?"all":"some";r.low=g.bulk[g.bulk.length-1][1];}else r.mode="one";
  return r;}
const splitFor=(g,o)=>g.team?o.Coach:g.crowd?o.Honoree:REVEAL_TO[g.id]&&REVEAL_TO[g.id](o)||"them";
/* the money part of the message; the same words go under the "ask the families" message when they tick the box there */
function splitWords(g,o,r){const U=splitU(g),T=splitFor(g,o),how=[SPL.by.trim()?`by ${SPL.by.trim()}`:"",SPL.pay.trim()].filter(Boolean),send=`Send your share to me${how[0]&&SPL.by.trim()?` ${how[0]}`:""}${SPL.pay.trim()?`: ${SPL.pay.trim()}`:""}.`;
  const cost=r.mode==="all"?`It comes to ${money(r.eachAll)} a ${U.who} if all ${r.n} of us chip in. That covers ${T}'s book and a copy for every ${U.who} to keep.`:`The book is ${money(r.one)}${r.ship?" with shipping":""}, so it's ${money(r.each)} ${g.team?`a ${U.who}`:"each"} if all ${r.n} of us chip in.`;
  const own=g.bulk&&r.mode!=="all"?` Want a copy for your own ${U.who} too? Add ${money(r.copy)} and tell me.`:"";
  return `${cost}${own} ${send}${g.team?`\nChipping in is optional. Every ${U.kids} is in the book either way.`:g.crowd?`\nChipping in is optional. Your page is in the book either way.`:""}`;}
function splitMsg(g,o,r){const T=splitFor(g,o);
  return `${g.team?`Hi ${o.Team} families! We're making ${T} a real book to say thank you, from all of us.`:g.crowd?`Hi all! We're making a real book for ${T} from everybody at ${o.Org}.`:`Hi! I'm making a book, ${g.name}, for ${T}. Want to give it together?`} ${splitWords(g,o,r)}${GROUP(g)?`\nPlease keep it a surprise!`:""}`;}
function splitOut(g,o){const r=splitSum(g,o),U=splitU(g),T=esc(splitFor(g,o)),a=g.team?`a ${U.who}`:"each";
  const opt=(m,t,small,v)=>`<label class="pair-opt${r.mode===m?" on":""}"><input type="radio" name="split-mode" value="${m}"${r.mode===m?" checked":""}><span><b>${t}</b><small>${small}</small></span><em>${money(v)}<small> a ${U.who}</small></em></label>`;
  return `<p class="split-big"><b>${money(r.mode==="all"?r.eachAll:r.each)}</b> ${a} when ${r.n} chip in</p>
   ${g.bulk?`<div class="split-modes" role="radiogroup" aria-label="What the money covers">${opt("one",`${T}’s book`,`${money(r.one)}${r.ship?" with shipping":""}, split ${r.n} ways`,r.each)}${opt("all",`${T}’s book and a copy for every ${U.who}`,`${money(r.all)} for ${r.n+1} books, split ${r.n} ways`,r.eachAll)}</div>${r.mode==="some"?`<p class="notice">Your order has ${r.copies} family ${r.copies===1?"copy":"copies"} right now. ${r.copies===1?"The family that wants it adds":"The families who want one add"} ${money(r.copy)} each.</p>`:""}`:`<p class="notice">${money(r.one)}${r.ship?" with shipping":""}, split ${r.n} ways.</p>`}`;}
const splitSend=(g,o)=>{const w=splitMsg(g,o,splitSum(g,o));return `<p class="ask-msg">${esc(w).split("\n").join("<br>")}</p>${sendBtns("",w,["Send it","Copy the message"])}`;};
/* now() gives what the order comes to at this moment; set(n) puts that many family copies in it */
function splitHtml(g,o,now,set){SPL.ctx={g,o,now,set};const U=splitU(g),n=splitSum(g,o()).n;
  return `<section class="panel stack split" id="chip"><h3>${GROUP(g)?`Ask the ${U.all} to chip in`:"Split it with others"}</h3>
   <div data-share="out">${splitOut(g,o())}</div>
   <div class="split-n"><span id="split-l">${g.team?"Families":"People"} chipping in</span><div class="tm-step"><button type="button" class="btn ghost" data-split-n="-1" aria-label="One fewer">−</button><label><input type="number" inputmode="numeric" min="2" max="${g.team?HHTeam.MAXC:100}" value="${n}" id="split-n" aria-labelledby="split-l"></label><button type="button" class="btn ghost" data-split-n="1" aria-label="One more">+</button></div></div>
   <div class="fields"><label class="fld"><span>How to pay you</span><input type="text" data-split-k="pay" maxlength="60" autocomplete="off" placeholder="Venmo, Zelle, cash at pickup" value="${esc(SPL.pay)}"></label><label class="fld"><span>By when (optional)</span><input type="text" data-split-k="by" maxlength="30" autocomplete="off" placeholder="Friday" value="${esc(SPL.by)}"></label></div>
   <p><b>Your message for the ${GROUP(g)?U.all+" chat":"group chat"}</b></p>
   <div data-share="msg">${splitSend(g,o())}</div>
   <p class="notice">You collect the money your usual way, then place one order. We don't collect it for you.</p></section>`;}
function splitSync(){const c=SPL.ctx;if(!c)return;const o=c.o(),r=splitSum(c.g,o);
  document.querySelectorAll('[data-share="out"]').forEach(x=>{const h=splitOut(c.g,o);if(x._h!==h){const at=document.activeElement,m=at&&x.contains(at)&&at.value;x._h=h;x.innerHTML=h;if(m){const i=x.querySelector(`[value="${m}"]`);if(i)i.focus({preventScroll:true});}}});
  document.querySelectorAll('[data-share="msg"]').forEach(x=>{const h=splitSend(c.g,o);if(x._h!==h){x._h=h;x.innerHTML=h;}});
  document.querySelectorAll('[data-share="line"]').forEach(x=>{x.innerHTML=splitLine(c.g,o);});
  const i=document.getElementById("split-n");if(i&&i!==document.activeElement)i.value=r.n;}
/* on the catalog cards: 12 families, or 20 people for the group book */
const splitCard=g=>{const n=g.team?12:20;return `about ${money(Math.ceil((g.price+shipFee(g.price))/n*100)/100)} ${g.team?"a family":"each"} for ${n}`;};
const splitLine=(g,o)=>{const r=splitSum(g,o,{base:g.price,copies:0}),U=splitU(g);return `<b>About ${money(r.each)} ${g.team?`a ${U.who}`:"each"}</b> when ${r.n} chip in`;};
document.addEventListener("change",e=>{const c=SPL.ctx;if(e.target.name==="split-mode"&&c){const r=splitSum(c.g,c.o());c.set(e.target.value==="all"?r.n:0);splitSync();}
  if(e.target.id==="split-n"&&c){splitN(parseInt(e.target.value,10)||2);e.target.value=SPL.n;}
  if(e.target.id==="split-ask"){SPL.ask=e.target.checked;document.dispatchEvent(new Event("hh-photo"));const b=document.getElementById("split-ask");if(b)b.focus({preventScroll:true});}});
/* with a copy for every family picked, the copies follow the number of families */
function splitN(v){const c=SPL.ctx,all=splitSum(c.g,c.o()).mode==="all";SPL.n=Math.max(2,Math.min(c.g.team?HHTeam.MAXC:100,v));if(all)c.set(SPL.n);splitSync();}
document.addEventListener("click",e=>{const b=e.target.closest("[data-split-n]");if(b&&SPL.ctx){splitN(splitSum(SPL.ctx.g,SPL.ctx.o()).n+ +b.dataset.splitN);document.getElementById("split-n").value=SPL.n;}});
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.splitK;if(k)SPL[k]=e.target.value;if(SPL.ctx)setTimeout(splitSync,0);});
/* family copies of a team's book, carried in the link as fam= */
const famClamp=v=>Math.max(0,Math.min(HHTeam.MAXC,parseInt(v,10)||0)),famN=q=>famClamp(q.get("fam"));
function pairHtml(g,o,pick,sibName,p1,ship,note,heir,n){
  if(g.bulk)return HHTeam.copies(g,o,n,money,"fam-n",p1);
  n=g.multi&&pick==="0"?Math.max(1,n||1):1;const h2=addOn(g)*n;
  const row=(v,title,sub,add)=>`<label class="pair-opt${pick===v?" on":""}"><input type="radio" name="two" value="${v}"${pick===v?" checked":""}><span><b>${title}</b>${sub?`<small>${sub}</small>`:""}</span><em>${add}</em></label>`;
  const two=pick!=="none";
  const gc=g.gcopy?`<label class="gcopy${pick==="0"?" on":""}"><input type="checkbox" id="gcopy"${pick==="0"?" checked":""}>${g.photo?img(g.id,"",null,true):""}<span><b>${g.multi?"Copies for other families":"Copy for "+esc(o.CopyShort||"Grandma & Grandpa")}</b><small>${g.multi?"The same book for each brother's and sister's house. Every copy is $5 off.":J(g,"The same book, so nobody has to borrow yours. One tap, $5 off.","The same book, so they get their own. One tap, $5 off.")}</small></span><em>+${money(h2)}</em></label>`:"";
  const who=esc(o.CopyShort||"Grandma & Grandpa");
  const gcx=g.gcopy&&pick==="0"?`<div class="gship">${g.multi?`<label class="fld sib-name"><span>How many extra copies?</span><select id="gcopy-n">${[1,2,3,4,5,6].map(i=>`<option value="${i}"${i===n?" selected":""}>${i} ${i===1?"copy":"copies"}, ${money(addOn(g)*i)}</option>`).join("")}</select></label>`:""}<label class="sib-top"><input type="checkbox" id="gship"${ship?" checked":""}><span><b>Ship ${n>1?"each one":"it"} straight to them</b><small>${n>1?"Each copy goes in its own box to its own address":"Their copy goes in its own box to their address"}, with its own tracking. We ask for the address when you order.</small></span><em>+${money(SHIP2*n)}</em></label>${ship?`<label class="fld sib-name"><span>Gift note for ${who}</span><textarea id="gnote" maxlength="200" rows="3" placeholder="We made this for you. Love, Maya">${esc(note||"")}</textarea></label><p class="notice" id="gnote-n">Printed on a card inside their box. ${200-(note||"").length} characters left.</p>`:""}</div>`:"";
  const sv=g.sibIdx!=null?String(g.sibIdx):"sib";
  const sb=g.sib?`<div class="gcopy sibcopy${pick===sv?" on":""}"><label class="sib-top"><input type="checkbox" id="sibcopy"${pick===sv?" checked":""}><span><b>${fill(g.sib[0],o)}</b><small>${fill(g.sib[1],o)} One tap, $5 off.</small></span><em>+${money(addOn(g))}</em></label>${pick===sv?`<label class="fld sib-name"><span>Brother, sister or cousin's name</span><input type="text" id="sib-name" maxlength="40" autocomplete="off" placeholder="Their name" value="${esc(sibName||"")}"></label><p class="notice">You'll add their photo${g.id==="fridge-gallery"?" and art":""} when you start the order.</p>`:""}</div>`:"";
  return `<legend>${OFFER}</legend>
   ${gc}${gcx}${sb}
   ${row("none","Just one book","",money(p1))}
   ${g.pair.map((p,i)=>(g.gcopy&&i===0)||(g.sib&&g.sibIdx===i)?"":row(String(i),fill(p[0],o),fill(p[1],o),"+"+money(addOn(g)))).join("")}
   <p class="pair-total">${two?`<b>${money(p1+h2)} for ${n===1?"two":WORDS[n+1]} books.</b> You save ${money(C.EXTRA_OFF*n)}, and shipping is free.${pick==="0"&&ship?` With ${n>1?"each copy":"their copy"} shipped to them, <b>your order is ${money(p1+h2+SHIP2*n)}</b>.`:""}`:`Add a second book for ${money(addOn(g))} and pay ${money(p1+addOn(g))} for both.`}</p>${heir&&two?`<p class="notice">The second book is the classic edition, $5 off.</p>`:""}
   <p class="notice">Or pair it with <a href="${root}index.html#gifts">any other gift</a>. Every extra book is $5 off.</p>`;
}
/* ---------- "Hear my voice" add-on: a code printed inside the cover that plays a recorded message ---------- */
const VOICE=9;
const voiceOk=g=>shopHas("voice");
/* 8 more pages are for books made of the family's own pages; a finished story has no place for them. A second language needs the story written in it (assets/es.js). */
const moreOk=g=>!g.team&&!isReady(g)&&shopHas("more"),biOk=g=>!g.team&&!isReady(g)&&shopHas("bi");
function qrSvg(seed){ /* a stand-in code for the mockup: the real one is made per order */
  let x=seed||7;const rnd=()=>(x=(x*16807)%2147483647)/2147483647;const n=25,c=[];
  const finder=(r,q)=>r<8&&q<8||r<8&&q>=n-8||r>=n-8&&q<8;
  for(let r=0;r<n;r++)for(let q=0;q<n;q++){if(finder(r,q))continue;if(rnd()<.48)c.push(`<rect x="${q}" y="${r}" width="1" height="1"/>`);}
  const box=(X,Y)=>`<rect x="${X}" y="${Y}" width="7" height="7"/><rect x="${X+1}" y="${Y+1}" width="5" height="5" fill="#fff"/><rect x="${X+2}" y="${Y+2}" width="3" height="3"/>`;
  return `<svg viewBox="-2 -2 ${n+4} ${n+4}" role="img" aria-label="Sample voice code"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><g fill="#1c2340">${box(0,0)}${box(n-7,0)}${box(0,n-7)}${c.join("")}</g></svg>`;
}
function voice(g,getBase){
  const el=document.getElementById("voice");let on=false,who="child",url="",rec=null,chunks=[];
  const WHO=[["child","The child, in their own voice"],["grandparent","A grandparent"],["you","You"]];
  const base=getBase;
  const totalHtml=()=>on?`<b>Your order: ${money(base()+VOICE)}</b>, with the voice message. ${shipFee(base()+VOICE)?`Plus ${money(SHIP)} shipping.`:"Shipping is free."}`:"";
  function render(){
    el.innerHTML=`<label class="gcopy voice-top${on?" on":""}"><input type="checkbox" id="voice-on"${on?" checked":""}><span class="voice-ic" aria-hidden="true">${qrSvg(3)}</span><span><b>Hear my voice</b><small>A code printed inside the cover. Scan it with any phone to hear a recorded message. No app.</small></span><em>+${money(VOICE)}</em></label>
    ${on?`<div class="voice-body">
      <label class="fld"><span>Whose voice?</span><select id="voice-who">${WHO.map(w=>`<option value="${w[0]}"${w[0]===who?" selected":""}>${w[1]}</option>`).join("")}</select></label>
      <div class="voice-try"><figure class="voice-qr">${qrSvg(11)}<figcaption>Sample code. Yours is made for your book.</figcaption></figure>
       <div class="stack" style="gap:8px"><b>Try it now</b><p class="notice">Record up to 60 seconds to hear how it works. It stays on this device. Nothing is uploaded.</p>
        <div class="upl"><button type="button" class="btn ghost" id="voice-rec">${rec?"Stop":"Record a sample"}</button><label class="btn ghost">Or pick a sound file<input type="file" id="voice-file" accept="audio/*"></label></div>
        ${url?`<audio controls src="${url}"></audio>`:""}<p class="notice" id="voice-note" aria-live="polite"></p></div></div>
      <p class="notice">After you order, we send a link to record from any phone. We keep the message online for at least 10 years and email you the file too.</p></div>`:""}
    <p class="pair-total" id="voice-total">${totalHtml()}</p>`;
  }
  function stop(){if(rec&&rec.state!=="inactive")rec.stop();}
  el.addEventListener("change",e=>{
    if(e.target.id==="voice-on"){on=e.target.checked;if(!on)stop();render();}
    if(e.target.id==="voice-who")who=e.target.value;
    if(e.target.id==="voice-file"&&e.target.files[0]){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(e.target.files[0]);render();}
  });
  el.addEventListener("click",async e=>{
    if(e.target.id!=="voice-rec")return;
    if(rec){stop();return;}
    const note=()=>document.getElementById("voice-note");
    if(!navigator.mediaDevices||!window.MediaRecorder){note().textContent="This browser can't record here. Pick a sound file instead.";return;}
    try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});chunks=[];rec=new MediaRecorder(stream);
      rec.ondataavailable=ev=>chunks.push(ev.data);
      rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType||"audio/webm"}));rec=null;render();};
      rec.start();setTimeout(stop,60000);render();note().textContent="Recording. Press Stop when you're done.";
    }catch(err){rec=null;render();note().textContent="The microphone isn't available here. Pick a sound file instead.";}
  });
  render();
  return {total(){const t=document.getElementById("voice-total");if(t)t.innerHTML=totalHtml();},on:()=>on};
}

/* ---------- Valentine's page ---------- */
function valentines(){
  if(document.body.dataset.page!=="valentines")return;
  /* [book, who it's for, one plain line] */
  const gs=[["in-my-words","From the kids","15 minutes at the kitchen table: your kids' real answers and drawings about Mom or Dad."],
    ["two-sides","For the two of you","You each answer the same 12 questions on your own. The book puts your answers side by side."],
    ["you-were-right","When you're wrong","A list of everything you got wrong, from the jacket to the french fries. It's funny, and then it's sweet."],
    ["you-asleep","For late at night","The light is off, and one of you has a question about a potato. A funny book told entirely in the dark."],
    ["our-bed","For people who share a blanket","In theory, anyway. In this book you can see who really has it."]].map(([id,who,line])=>({g:G.find(x=>x.id===id),who,line})).filter(x=>x.g).slice(0,4),kids=gs[0].g.id==="in-my-words",N=COUNTS[gs.length];
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero vday-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">Valentine's Day, Sunday, February 14</span>
   <h1>A Valentine they'll keep for twenty years.</h1>
   <p class="lede">Not a card that's gone by March. A hardcover with your names in it${kids?": your kids' real words about Mom or Dad, or a book for just the two of you":", for just the two of you"}.</p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#vday-gifts">Pick a Valentine</a><a class="btn ghost" href="choose.html#couples">See books for couples</a></div></div>
   <figure class="p-photo" style="margin:0">${hasBook("two-sides")?img("two-sides","A couple on the sofa with tea, looking through a book with a photo of the two of them on a date"):img(gs[0].g.id,gs[0].g.photo)}</figure></section>
  <section class="stack-lg" id="vday-gifts"><div class="stack"><h2>${N} Valentines</h2><p class="notice">${kids?"One from the kids, and three for the two of you, once the kids are asleep.":"All of them for the two of you, once the kids are asleep."}</p></div>
   <div class="cards vday-grid">${gs.map(({g,who,line})=>`<a class="card" href="${giftUrl(g,null,null)}"><div class="art">${img(g.id,g.photo,"",true)}</div><div class="body"><span class="for">${who}</span><h3>${esc(g.name)}</h3><p>${esc(line)}</p><span class="price">${money(g.price)}${was(g)||" <small>$5 off a second book</small>"}</span></div></a>`).join("")}</div>
   <div class="cta-band"><div class="stack"><h2>Any two: ${money(pairTotal(gs[0].g))}</h2><p>${kids?"The kids' book for Mom or Dad, and one for the two of you.":"One for each side of the bed."} The second book is $5 off, and the pair ships free.</p></div><a class="btn" href="${giftUrl(gs[0].g,null,null)}">${kids?"Start with the kids' book":`Start with ${esc(gs[0].g.name)}`}</a></div></section>
  ${shopHas("voice")?`<section class="stack-lg"><h2>Add their voice for $9</h2><div class="vday-voice"><figure class="voice-qr">${qrSvg(11)}</figure><p>A code printed inside the cover. Scan it with any phone and hear your child say "Happy Valentine's Day, Mom", or the two of you reading your answers out loud. Add it on the gift's page.</p></div></section>`:""}
  <section class="stack"><h2>Start early</h2><p>Every book needs a few days for ${kids?"your answers, a few for us to make it, then printing":"printing"} and the mail. Flowers are faster, but you know how flowers end.</p></section></div>`;
}
/* ---------- Listen: every book with a recorded voice (VOICES in motion.js), in one place. Tap a cover and it starts reading. ---------- */
function listen(){
  if(document.body.dataset.page!=="listen")return;
  hhLater(()=>{
    const V=window.HHMotion&&HHMotion.VOICES||{},all=G.filter(g=>V[g.id]&&isReady(g));if(!all.length)return;
    const grown=g=>g.fit&&g.fit.ages&&g.fit.ages[0]>=16||["our-words","shh","socks","clang"].includes(g.id),shelf=g=>homeShelf(g),pickOf=ids=>ids.map(id=>all.find(g=>g.id===id)).filter(Boolean);
    /* three groups; a newly recorded book lands in one of them by itself */
    const fam=all.filter(g=>grown(g)||!agesOf(g)||shelf(g)==="memory"),bed=all.filter(g=>!grown(g)&&(shelf(g)==="bedtime"||g.id==="old-house")),kid=all.filter(g=>!fam.includes(g)&&!bed.includes(g)),from=g=>(g.fit&&g.fit.ages||[0])[0];
    [bed,kid].forEach(l=>l.sort((a,b)=>from(a)-from(b)));
    const tile=g=>{const a=agesOf(g);return `<button type="button" class="ls-tile" data-b="${g.id}" aria-pressed="false"><span class="ls-pic">${img(g.id,"","",true)}<i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg></i></span><b>${esc(g.name)}</b><small>${a?a[0]===a[1]?`Age ${a[0]}`:`Ages ${a[0]} to ${a[1]}`:esc(g.forLine)}</small></button>`;};
    const row=(h,l)=>l.length?`<section class="stack-lg"><h2>${h}</h2><div class="ls-grid">${l.map(tile).join("")}</div></section>`:"";
    document.getElementById("app").innerHTML=`<div class="wrap ls"><section class="stack ls-top"><h1>Tap a book. It reads itself to you.</h1><p class="lede">${all.length} of our stories, read out loud, with music and turning pages.</p></section>
     <section class="ls-player" id="ls-player" aria-label="The book that is reading"><div class="book" id="book" tabindex="0" aria-label="Sample book"></div><div class="ls-side"><h2 id="ls-name"></h2><p id="ls-line"></p><a class="btn" id="ls-go" href="#">Make it their book</a><button type="button" class="btn ghost" id="ls-next">Next story</button></div></section>
     ${row("Bedtime stories",bed)}${row("Funny stories for kids",kid)}${row("For grown-ups and the whole family",fam)}</div>`;
    const order=[...bed,...kid,...fam],box=document.getElementById("ls-player");let now=null;
    const open=(g,play)=>{
      /* the old book stops before it leaves the page */
      const was=box.querySelector('.hb-read[aria-pressed="true"]');if(was)was.click();
      now=g;const old=document.getElementById("book"),el=old.cloneNode(false);el.className="book";old.replaceWith(el);book(el,Object.assign({},g,{mine:"This is our sample, with made-up names. Your book has yours."}),{});
      document.getElementById("ls-name").textContent=g.name;document.getElementById("ls-line").textContent=g.pick||g.tagline;document.getElementById("ls-go").href=giftUrl(g,null,null);
      document.querySelectorAll(".ls-tile").forEach(t=>t.setAttribute("aria-pressed",t.dataset.b===g.id));
      const q=new URLSearchParams(location.search);if(play){q.set("book",g.id);history.replaceState(null,"","?"+q);box.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"});const b=el.querySelector(".hb-read");if(b)b.click();}};
    document.querySelectorAll(".ls-tile").forEach(t=>t.addEventListener("click",()=>open(G.find(g=>g.id===t.dataset.b),true)));
    document.getElementById("ls-next").addEventListener("click",()=>open(order[(order.indexOf(now)+1)%order.length],true));
    /* listen.html?book=clang opens with that book, for a link in a post; a browser only lets it speak after a tap */
    open(all.find(g=>g.id===new URLSearchParams(location.search).get("book"))||pickOf(["goat-reason"])[0]||all[0],false);
  });
}
/* ---------- Going to a birthday party: books a guest can order without asking the other parents anything ---------- */
function party(){
  if(document.body.dataset.page!=="party")return;
  /* only books that come out right with a first name and choices to tap; most others ask for a street, a friend or a far-away relative */
  const gs=[["nervous-food","Ages 2 to 6","Broccoli is coming to dinner, and Broccoli is terrified of your friend's child.","A name and two taps"],
    ["night-shift","Ages 3 to 7","The fridge, the stairs and the Dark stay up all night, so a child doesn't have to.","A name and two taps"],
    ["needs-something","Ages 3 to 8","The birthday kid is the chef, the soup is nearly ready, and twenty tables are waiting.","A name, two taps, and who cooks best at their house"],
    ["illustrator","Ages 4 to 7","The illustrator ran away, so the birthday kid draws every monster in the book.","Only a name"]].map(([id,age,line,ask])=>({g:G.find(x=>x.id===id),age,line,ask})).filter(x=>x.g);
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">Going to a birthday party?</span>
   <h1>You know their name. That's enough.</h1>
   <p class="lede">These books star the birthday kid, and you can make one without asking their parents a thing. No photos needed.</p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#party-books">Pick a book</a></div></div>
   <figure class="p-photo" style="margin:0">${img("illustrator",(gs.find(x=>x.g.id==="illustrator")||gs[0]).g.photo)}</figure></section>
  <section class="stack-lg" id="party-books"><div class="stack"><h2>What you need to know is under each book</h2></div>
   <div class="cards vday-grid">${gs.map(({g,age,line,ask})=>`<a class="card" href="${giftUrl(g,null,null)}"><div class="art">${img(g.id,g.photo,"",true)}</div><div class="body"><span class="for">${age}</span><h3>${esc(g.name)}</h3><p>${esc(line)}</p><p class="pg-ask">${esc(ask)}</p><span class="price">${money(g.price)}${was(g)||" <small>$5 off a second book</small>"}</span></div></a>`).join("")}</div></section>
  <section class="stack-lg"><div class="party-two"><div class="stack"><h2>Go in on it together</h2><p>Two or three families can share one gift. Every book's page splits the price and writes the message for the group chat. Look for "Split it with others".</p></div>
   <div class="stack"><h2>If the party comes first</h2><p>Every order comes with a free card to print at home. It says a book made just for them is on its way.</p><p><a class="h-link" href="${revealUrl(gs[0].g,{})}">See the card</a></p></div>
   <div class="stack"><h2>Know them well?</h2><p>A niece, a godchild, a best friend's kid: there are more books, for bedtime, for big feelings and for brothers and sisters.</p><p><a class="h-link" href="choose.html">See what there is</a></p></div></div></section></div>`;
}
/* ---------- "On its way" reveal card: free with every order, so nobody is empty-handed while the book prints ---------- */
const REVEAL_TO=likes({"burnt-one":o=>o.Par,"you-were-there":o=>o.Par,"first-everything":o=>o.Kid,"who-took-six":o=>o.Kid,"but-why":o=>o.Kid,"crowd":o=>o.Kid,"ten-years":o=>o.Kid,"true-kid":o=>o.Kid,"museum":o=>o.Kid,"knock-knock":o=>o.Kid,"do-it":o=>o.Kid,"coming-this-way":o=>o.Kid,"kid-parade":o=>o.Kid,"youre-welcome":o=>o.Kid,"one-of-each":o=>o.Par,"half-of":o=>o.Par,"own-room":o=>o.Par,"two-against":o=>o.Par,"two-and-two":o=>o.Par,"only-one":o=>o.Par,"illustrator":o=>o.Kid,"your-room":o=>o.Kid,"older-than":o=>o.Name,"has-feet":o=>o.Kid,"older-now":o=>o.Elder,"peanut":o=>o.Kid,"not-a-rex":o=>o.Kid,"has-a-dragon":o=>o.Kid,"clover-happy":o=>o.Kid,"what-cat":o=>o.Kid,"picked-us":o=>o.Kid,"bottom-drawer":o=>o.Teacher,"not-monday":o=>o.Honoree,"our-bed":o=>o.B,"thank-you-coach":o=>o.Coach,"coach-rules":o=>o.Coach,"everybodys-here":o=>o.Coach,"tell-you-something":o=>o.Coach,"again":o=>o.Coach,"coach-at-home":o=>o.Coach,"how-we-got-coach":o=>o.Coach,"voted-to-keep":o=>o.VoteFor,"used-to-be-quiet":o=>o.Kids,"oldest-quits":o=>o.Kids,"cant-find-shoe":o=>o.Kids,"each-other":o=>o.Kids,"slowpoke":o=>o.Kids,"all-did-it":o=>o.Kids,"very-old":o=>o.Kids,"in-my-words":o=>o.Rel,"goodnight":o=>o.Kid,"other-sock":o=>o.Kid,"goodnight-goes":o=>o.Kid,"goes-first":o=>o.Kid,"goat-reason":o=>o.Kid,"big-bedtime":o=>o.Kid,"first-big-bedtime":o=>o.Kid,"everybodys-nose":o=>o.Kid,"wave":o=>o.Kid,"good-dad":o=>o.A,"disappear":o=>o.Kid,"carry":o=>o.Kid,"eight-oh-one":o=>o.Kid,"goodnight-warm":o=>o.Kid,"pretending":o=>o.Both,"keys-asleep":o=>o.Kid,"heard-half":o=>o.Kid,"one-question":o=>o.Kid,"just-a-minute":o=>o.Kid,"old-house":o=>o.Kid,"boring-day":o=>o.Kid,"loudest-no":o=>o.Kid,"night-shift":o=>o.Kid,"nervous-food":o=>o.Kid,"one-second-ouch":o=>o.Kid,"best-loser":o=>o.Kid,"not-a-hat":o=>o.Kid,"red-knew":o=>o.Kid,"in-the-hair":o=>o.Kid,"fairest":o=>o.Kid,"uh-oh":o=>o.Kid,"put-him-back":o=>o.Kid,"mitten-fits":o=>o.Kid,"sit-down":o=>o.Kid,"still-up":o=>o.Kid,"doctor-now":o=>o.Kid,"not-yet-hose":o=>o.Kid,"lost-grown-ups":o=>o.Kid,"needs-something":o=>o.Kid,"terribly":o=>o.Kid,"crumbs-home":o=>o.Kids,"three-houses":o=>o.Kids,"never-bremen":o=>o.Kids,"fridge-gallery":()=>"Grandma","two-sides":o=>o.B,"grandpas-stories":o=>o.Elder,"the-year-you-were":o=>o.Kid,"big-sibling":o=>o.Kid,"far-youve-come":o=>o.Kid,"in-loving-memory":o=>"the "+o.Family+" family","welcome-baby":o=>o.Baby,"our-pet":o=>/^Forever/.test(o.Ed||"")?o.Pet+"'s family":o.Pet,"from-all-of-us":o=>o.Honoree,"family-epic":o=>"the "+o.Family,"mom-in-trouble":o=>o.Par,"not-lost-new-york":o=>"the "+o.Family,"same-age":o=>o.Grown,"except":o=>o.Elder,"you-were-right":o=>o.B,"found-a-hand":o=>o.Baby,"step-over":o=>o.Pet+"'s family","two-mints":o=>o.Kid,"your-wish":o=>o.Kid,"two-stars":o=>o.Kid,"some-left":o=>o.Kid,"not-that-much":o=>o.Loved,"hold-you":o=>o.Baby,"spell-it":o=>o.Kid,"im-fine":o=>o.B,"stay-there":o=>o.Elder,"we-forgot":o=>o.Kid,"our-words":o=>o.Fam,"call-back":o=>o.Caller,"you-asleep":o=>o.B,"clang":o=>o.Baby,"a-pear":o=>o.Kid,"socks":o=>o.You,"shh":o=>o.Name,"starts-with-u":o=>o.Kid,"applause":o=>o.Grad,"nothing-to-see":o=>o.To,"stork":o=>o.Baby,"bear-smaller":o=>o.Baby});
const revealUrl=(g,given)=>{const q=giftUrl(g,given,null).split("?")[1];return `${root}reveal.html?gift=${g.id}${q?"&"+q:""}`;};
function revealCard(g,to,from,msg,arrive,gift10){
  return `<div class="rv-card" id="rv-card">
   <div class="rv-panel rv-front"><div class="rv-pic">${g.photo?img(g.id,g.photo):fillSvg(art(g.card))}</div><div class="rv-words"><p class="rv-kick">Something is on its way</p><h2 class="rv-to">For ${esc(to||"you")}</h2></div></div>
   <div class="rv-panel rv-inside"><p class="rv-msg">${esc(msg||"We made you something, and it's on its way.")}</p>
    <p>It's a book called <b>${esc(g.name)}</b>, printed just for you.</p>
    <div class="rv-peek">${qrSvg(5)}<span>Can't wait? Scan to flip through every page now.</span></div>
    <p class="rv-from">${from?"Love, "+esc(from):""}</p>${gift10?`<p class="rv-ten">Want to make one for someone you love? $${REF} off your first book with code <b>${esc(refCode(from))}</b>.</p>`:""}<p class="rv-mark">Chimney Books</p></div></div>`;
}
function reveal(){
  if(document.body.dataset.page!=="reveal")return;
  const qs=new URLSearchParams(location.search);
  let g=G.find(x=>x.id===qs.get("gift"))||G[0];const given={};g.fields.forEach(f=>{if(qs.has(f.k))given[f.k]=qs.get(f.k);});
  let to=REVEAL_TO[g.id](vars(g,given)),from="",msg="",ten=true;
  const app=document.getElementById("app");
  app.innerHTML=`<div class="wrap">
  <section class="hero rv-hero"><div class="stack"><span class="eyebrow">Free with every order</span><h1>Your book is on its way. Here's what to hand over on the day.</h1>
   <p class="lede">Printing and shipping take a little while. So every order comes with a printable card to give on the day, and the full preview pages to show them. Nobody waits empty-handed.</p></div></section>
  <section class="rv-grid"><form class="panel" id="rv-form" onsubmit="return false"><h3>Make your card</h3>
    <label class="fld"><span>The gift</span><select id="rv-gift">${G.map(x=>`<option value="${x.id}"${x===g?" selected":""}>${esc(x.name)}</option>`).join("")}</select></label>
    <label class="fld"><span>Who it's for</span><input type="text" id="rv-to" maxlength="40" autocomplete="off" value="${esc(to)}"></label>
    <label class="fld"><span>From</span><input type="text" id="rv-from" maxlength="40" autocomplete="off" placeholder="Your names"></label>
    <label class="fld"><span>A line from you</span><input type="text" id="rv-msg" maxlength="90" autocomplete="off" placeholder="We made you something, and it's on its way."></label>
    <label class="chk"><input type="checkbox" id="rv-ten" checked> <span>Add a $${REF} code they can use for a book of their own. When they use it, you get $${REF} off your next one.</span></label>
    <p class="notice">Nothing you type here is saved. After a real order, the card comes by email, already filled in, and its code opens your book's preview pages. The code here is a sample.</p>
    <div class="upl"><button type="button" class="btn" id="rv-print">Print the card</button><a class="btn ghost" id="rv-look" href="#">Open the preview pages</a></div>
    <p class="notice">Prints on one sheet. Fold it in half with the picture on the outside.</p></form>
   <div class="rv-stage" id="rv-stage"></div></section>
  <section class="stack-lg rv-day"><h2>On the day</h2><ol class="how">
   <li><b>Hand over the card</b><span>The picture is on the front, your note on the back.</span></li>
   <li><b>Show them the pages</b><span>Open the preview on your phone or a TV. It's the real book, every page, with their names.</span></li>
   <li><b>The book arrives</b><span>We email you the tracking number the day it ships.</span></li></ol></section></div>`;
  const show=()=>{document.getElementById("rv-stage").innerHTML=revealCard(g,to,from,msg,null,ten);document.getElementById("rv-look").href=giftUrl(g,given,null)+"#look";};show();
  document.getElementById("rv-form").addEventListener("input",e=>{const id=e.target.id;
    if(id==="rv-to")to=e.target.value;if(id==="rv-from")from=e.target.value;if(id==="rv-msg")msg=e.target.value;if(id==="rv-ten")ten=e.target.checked;show();});
  document.getElementById("rv-ten").addEventListener("change",e=>{ten=e.target.checked;show();});
  document.getElementById("rv-gift").addEventListener("change",e=>{g=G.find(x=>x.id===e.target.value);for(const k in given)delete given[k];to=REVEAL_TO[g.id](vars(g,given));document.getElementById("rv-to").value=to;show();});
  document.getElementById("rv-print").addEventListener("click",()=>window.print());
}

/* ---------- The Year You Were: a collectible series whose spines build one picture on the shelf ---------- */
const SER_N=19,SER_W=30,SER_H=200;
function seriesScene(u){return `<defs><linearGradient id="sky${u}" x1="0" x2="1"><stop offset="0" stop-color="#ffcfb8"/><stop offset=".45" stop-color="#bfe3ff"/><stop offset="1" stop-color="#cbbcff"/></linearGradient></defs>
 <rect width="570" height="200" fill="url(#sky${u})"/><circle cx="300" cy="62" r="26" fill="#ffd447"/>
 <g fill="#fff" opacity=".92"><ellipse cx="90" cy="40" rx="26" ry="9"/><ellipse cx="108" cy="34" rx="16" ry="9"/><ellipse cx="430" cy="46" rx="30" ry="9"/><ellipse cx="450" cy="39" rx="17" ry="9"/></g>
 <path d="M250 30q4-4 8 0q4-4 8 0M512 24q3-3 6 0q3-3 6 0" fill="none" stroke="#1c2340" stroke-width="1.2"/>
 <path d="M420 132L482 70L520 108L546 86L570 112V200H420Z" fill="#8a95c9"/><path d="M482 70L494 82L488 85L482 79L474 87Z" fill="#fff"/>
 <path d="M0 130Q80 100 160 125T330 118T570 128V200H0Z" fill="#7cc58a"/><path d="M0 160Q100 135 200 155T400 150T570 158V200H0Z" fill="#4fae64"/>
 <path d="M20 200Q60 170 140 168T300 150T470 128" fill="none" stroke="#f6e3b0" stroke-width="7" stroke-linecap="round"/>
 <g transform="translate(22 122)"><rect y="12" width="26" height="20" fill="#fffdf7"/><path d="M-3 13L13 0L29 13Z" fill="#e5432d"/><rect x="10" y="20" width="7" height="12" fill="#f2a900"/></g>
 <g transform="translate(372 106)"><rect x="6" y="18" width="5" height="22" fill="#8a5a3c"/><circle cx="8.5" cy="14" r="14" fill="#2f8f4e"/></g>
 <g transform="translate(196 70)"><ellipse cx="10" cy="10" rx="10" ry="12" fill="#e5432d"/><path d="M10 22V40" stroke="#1c2340" stroke-width=".8"/></g>`;}
const SER_COL=["#f2a900","#e5432d","#2f6fd6","#2fa84f","#e8589e","#0f7c86"];
function seriesHtml(o){
  const age=+o.Age,kid=esc(o.Kid);let spines="";
  for(let i=0;i<SER_N;i++){const x=i*SER_W,own=i<=age;
    spines+=(own?"":`<rect x="${x}" y="0" width="${SER_W}" height="${SER_H}" fill="#f6f2ea" opacity=".8"/>`)+
     `<path d="M${x} 0V${SER_H}" stroke="rgba(28,35,64,.35)" stroke-width="1"/><rect x="${x+5}" y="6" width="20" height="15" rx="3" fill="#fffdf7" opacity="${own?.95:.6}"/><text x="${x+15}" y="17.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1c2340" opacity="${own?1:.5}">${i}</text>`+
     (own?`<text transform="translate(${x+19} 192) rotate(-90)" font-size="9.5" fill="#1c2340" font-weight="600">${kid}</text>`:"");}
  const cur=`<rect x="${age*SER_W+1}" y="1" width="${SER_W-2}" height="${SER_H-2}" fill="none" stroke="#1c2340" stroke-width="2.5"/>`;
  const shelf=`<svg viewBox="0 0 570 212" role="img" aria-label="A shelf of 19 matching books, ages 0 to 18. Together their spines make one picture of a path from a little house to the mountains. ${age+1} are filled in.">${seriesScene("s")}${spines}${cur}<rect y="200" width="570" height="12" rx="2" fill="#8a5a3c"/></svg>`;
  const ages=[age-1,age,age+1].filter(a=>a>=0&&a<=18),lab=a=>a===age?"This birthday":a<age?"Last year":"Next year";
  const covers=ages.map(a=>`<figure class="sc-cov${a===age?" cur":""}" style="--c:${SER_COL[a%SER_COL.length]}"><div class="sc-body"><svg class="sc-spine" viewBox="${a*SER_W} 0 ${SER_W} ${SER_H}" preserveAspectRatio="none" aria-hidden="true">${seriesScene("c"+a)}</svg><span class="sc-n">${a}</span><b>The Year You Were ${a===0?"Born":cap(WORDS[a])}</b><small>${kid}</small></div><figcaption>${lab(a)}</figcaption></figure>`).join("");
  return `<div class="stack"><h2>Collect every year</h2><p class="lede">Every book in the series is the same size, with a matching cover and a numbered spine. Each spine is one slice of a single picture, so ${kid}'s shelf fills in one birthday at a time. By eighteen the picture is whole.</p></div>
   <figure class="shelf">${shelf}<figcaption>${kid}'s shelf at ${o.Age}: ${age+1} of 19 books. The faded spines are the years still to come.</figcaption></figure>
   <div class="stack"><h3>Same cover, new color each year</h3><div class="sc-covers">${covers}</div></div>
   <p class="notice">No subscription. We email you a month before each birthday with that year's questions, and you decide. Start at any age, and make the earlier years from your photos and what you remember.</p>`;
}
/* ---------- Handwritten first page: the giver writes a note on paper, photographs it, and it's printed on page 1 ---------- */
function dedHtml(){return `<div class="panel stack ded" id="ded"><h3>Add a handwritten first page</h3><p class="notice">Write a few lines on any paper and take a photo. We print it on the first page in your own handwriting. Free with every book.</p>
  <div class="ded-page" id="ded-page"></div>
  <div class="upl"><label class="btn ghost">Add a photo of your note<input type="file" id="ded-file" accept="image/jpeg,image/png,image/webp,image/heic"></label><button type="button" class="btn ghost" id="ded-reset" hidden>Show the sample</button></div>
  <p class="notice" id="ded-note" aria-live="polite">Your photo stays on this device. Nothing is uploaded.</p></div>`;}
/* The photo spots of a book, one card each: add, move, change or take out. The same spots are buttons on the pages themselves. */
document.addEventListener("click",e=>{const b=e.target.closest("[data-ph],[data-phx],[data-ws]");if(!b||!window.HHPhotos)return;const g=G.find(x=>x.spots&&x.id===HHPhotos.book);if(!g)return;e.preventDefault();
  if(b.dataset.ws){const s=wordSpot(g,b.dataset.ws),n=b.dataset.name||s.name,m=b.dataset.note||"";HHPhotos.write(Object.assign({},s,{name:n,nameEs:n,note:m,noteEs:m,ready:s.of?null:altsOf(g,s)}),b.dataset.now);return;}
  const s=photoSpot(g,b.dataset.ph||b.dataset.k);if(!s)return;const old=/^age\d$/.test(b.dataset.on||"")&&photoSpot(g,b.dataset.on);if(old)return HHPhotos.change(old);if((/^front(-[a-z])?$/.test(b.dataset.ph)||b.dataset.phx==="face")&&b.dataset.on&&headOn(b.dataset.on))HHPhotos.head(s,b.dataset.on);else if(b.dataset.ph)HHPhotos.tap(s);else if(b.dataset.phx==="new")HHPhotos.change(s);else HHPhotos.remove(s.k);});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.dataset&&e.target.dataset.ws){e.preventDefault();e.target.click();}});
function photoCard(g,s,o){const say=(a,b)=>esc(plain(fill(L(a,b),o||{}))),base=`${root}assets/books/${g.id}/`,p=HHPhotos.get(s.k);return `<div class="ph-card-pic" style="aspect-ratio:${s.src&&!p?1:s.box||1}">${s.src&&!p?`<button type="button" class="ph-own" data-ph="${s.k}" aria-label="${esc(L("Add your photo","Agregar tu foto"))}: ${esc(spotName(s,o))}"><img src="${base}${fill(s.src,V(g,LAST_GIVEN))}.webp" alt="" loading="lazy"><span class="ph-chip">+ ${phChip(s)}</span></button>`:photoFrame(g,s.k,base,"",V(g,LAST_GIVEN))}</div><div><b${s.must&&!p?' class="need"':""}>${esc(spotName(s,o))}</b><small>${p&&p.same?"The photo from the cover. You can put in another one.":say(s.note||"",s.noteEs||"")}</small>${p&&p.level?`<small class="ph-say" data-level="${p.level}">${esc(p.text)}</small>`:""}</div>
   <div class="ph-acts">${p?`<button type="button" class="btn ghost" data-ph="${s.k}">${L("Move or zoom","Mover o acercar")}</button><button type="button" class="btn ghost" data-phx="new" data-k="${s.k}">${L("Change","Cambiar")}</button>${p.same?"":`<button type="button" class="btn ghost" data-phx="out" data-k="${s.k}">${L("Take out","Quitar")}</button>`}`:`<button type="button" class="btn ghost" data-ph="${s.k}">${L("Add a photo","Agregar una foto")}</button>`}</div>`;}
/* ---------- a private link for one person's side of an answers book (Two Sides of Us) ----------
   Nothing is stored anywhere. The link we send holds only the names; the one that comes back carries the answers after the #, which browsers never send to a server.
   A code is a digit (1 = deflated, 0 = plain), a 4-letter check so a cut-off link is noticed, then the answers in the order of the book, as base64url. */
const sideSpots=(g,s)=>(g.spots||[]).filter(x=>x.grp===s&&x.max);
const pipe=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
const b64=u=>{let s="";u.forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");},unb64=t=>Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const sum4=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return (h>>>0).toString(36).padStart(7,"0").slice(-4);};
async function packSide(side,list){let u=new TextEncoder().encode(JSON.stringify([side,...list])),z="0";if(window.CompressionStream)try{u=await pipe(u,new CompressionStream("deflate-raw"));z="1";}catch(e){}const t=b64(u);return z+sum4(t)+t;}
/* takes a code, a link or a whole message with the link in it; gives {side,words} or throws */
async function openSide(g,text){const m=/#side=([\w-]+)/.exec(text)||/^\s*([01][\w-]{8,})\s*$/.exec(text);if(!m)throw new Error("none");
  const c=m[1],t=c.slice(5);if(sum4(t)!==c.slice(1,5))throw new Error("cut");let u=unb64(t);if(c[0]==="1")u=await pipe(u,new DecompressionStream("deflate-raw"));
  const [side,...a]=JSON.parse(new TextDecoder().decode(u)),words={};if(side!=="a"&&side!=="b")throw new Error("none");
  sideSpots(g,side).forEach((s,i)=>{const v=String(a[i]||"").replace(/\s+/g," ").trim().slice(0,s.max);if(v)words[s.k]=v;});if(!Object.keys(words).length)throw new Error("none");return {side,words};}
/* what the links carry: the names, and anything the order page was opened with that belongs to the order */
function sideUrl(g,given,more,hash){const now=new URLSearchParams(location.search),keep={};["ed","from","bded","wd","big","lang"].forEach(k=>{if(now.has(k))keep[k]=now.get(k);});
  return new URL(startUrl(g,given,Object.assign(keep,more)),location.href).href+(hash||"");}
const sendBtns=(url,text,l)=>`<div class="side-acts" data-url="${esc(url)}" data-text="${esc(text)}">${navigator.share?`<button type="button" class="btn" data-send="share">${l?l[0]:L("Send the link","Enviar el enlace")}</button>`:""}<button type="button" class="btn${navigator.share?" ghost":""}" data-send="copy">${l?l[1]:L("Copy the link","Copiar el enlace")}</button></div><p class="notice side-msg" aria-live="polite"></p>`;
document.addEventListener("click",async e=>{const b=e.target.closest("[data-send]");if(!b)return;const w=b.parentNode,url=w.dataset.url,text=w.dataset.text,say=w.nextElementSibling;
  try{if(b.dataset.send==="share"){await navigator.share(url?{text,url}:{text});return;}await navigator.clipboard.writeText(url?`${text}\n${url}`:text);say.textContent=L("Copied. Paste it into a message.","Copiado. Pégalo en un mensaje.");}
  catch(x){if(x&&x.name==="AbortError")return;say.innerHTML=`${url?L("Copy this link:","Copia este enlace:"):L("Copy this:","Copia esto:")} <input type="text" readonly value="${esc(url||text)}" onfocus="this.select()">`;}});
const sideErr=e=>e&&e.message==="cut"?L("That link is missing its end, so some answers would be lost. Ask for it again, or paste the whole message here.","A ese enlace le falta el final y se perderían respuestas. Pide que te lo manden otra vez, o pega aquí el mensaje completo."):L("We couldn't find any answers in that. Paste the whole message.","No encontramos respuestas ahí. Pega el mensaje completo.");
/* in the order: send the link, take in what comes back, and keep it sealed */
function sideBox(g,given,side){const o=V(g,given),A=esc(side==="a"?o.A:o.B),l=sideSpots(g,side),n=l.filter(s=>HHPhotos.sealed(s.k)).length;
  if(n)return `<p><b>${L(`${A}'s answers are in, and sealed.`,`Las respuestas de ${A} ya llegaron, y están selladas.`)}</b> ${L(`${n} of ${l.length} questions answered. They go in the book, and you read them when it opens.`,`Contestó ${n} de ${l.length} preguntas. Van en el libro, y las lees cuando se abra.`)}</p><details class="ws-q"><summary>${L("Open them now","Abrirlas ahora")}</summary><p class="notice">${L("Then it isn't a surprise any more, and we can't seal them again.","Entonces ya no será sorpresa, y no podemos volver a sellarlas.")}</p><button type="button" class="btn ghost" data-unseal="${side}">${L("Yes, show me","Sí, muéstramelas")}</button></details>`;
  const ok=["A","B"].every(k=>String(given[k]||"").trim());
  return `<p><b>${L(`Let ${A} answer in private`,`Que ${A} conteste en privado`)}</b> ${L(`Send ${A} a link with these questions. The answers come back to you sealed, so neither of you reads the other's until the book opens.`,`Mándale a ${A} un enlace con estas preguntas. Las respuestas te llegan selladas, así ninguno lee las del otro hasta que se abra el libro.`)}</p>${ok?sendBtns(sideUrl(g,given,{side}),L("A few questions about the two of you, for a book. Answer them on your own, then send me back the link it gives you.","Unas preguntas sobre ustedes dos, para un libro. Contéstalas a solas y luego mándame el enlace que te da.")):`<p class="notice">${L("Type both names first, and the link shows up here.","Escribe primero los dos nombres, y aquí aparece el enlace.")}</p>`}
   <details class="ws-q"><summary>${L("Did the answers come back? Paste them here","¿Ya te llegaron? Pégalas aquí")}</summary><input type="text" data-inside autocomplete="off" aria-label="${L("The message or link you got","El mensaje o enlace que te llegó")}"><p class="notice side-in" aria-live="polite"></p></details>`;}
/* the partner's own page: only their questions, none of our examples */
function sidePage(g,given,side){const o=()=>V(g,given),me=esc(side==="a"?o().A:o().B),you=esc(side==="a"?o().B:o().A),l=sideSpots(g,side),app=document.getElementById("app");
  document.title=`${L("Your side of the story","Tu versión de la historia")} | Chimney Books`;HHPhotos.use(`${g.id}-${side}`,[]);
  app.innerHTML=`<div class="wrap st"><section class="st-body"><div class="panel stack st-card side-page"><span class="eyebrow">${esc(g.name)}</span><h1>${L(`${me}, what's your side?`,`${me}, ¿cuál es tu versión?`)}</h1>
   <p>${L(`These questions are for a book about ${you} and you. ${you} answers the same ones separately. Your answers go back sealed, and the book puts them side by side.`,`Estas preguntas son para un libro sobre ${you} y tú. ${you} contesta las mismas por su lado. Tus respuestas regresan selladas, y el libro las pone lado a lado.`)}</p>
   <p class="notice">${L("Write the way you talk. Skip any you like. What you type stays on this device until you send it.","Escribe como hablas. Sáltate las que quieras. Lo que escribes se queda en este dispositivo hasta que lo mandes.")}</p>
   <ol class="ph-cards">${l.map(s=>`<li class="ws-card"><label class="fld"><span><b>${esc(plain(fill(L(s.name,s.nameEs),o())))}</b></span><textarea data-wk="${s.k}" rows="3" maxlength="${s.max}" placeholder="${L("Your answer","Tu respuesta")}"></textarea></label></li>`).join("")}</ol>
   <div id="side-send" class="side-box"></div></div></section></div>`;
  const ts=[...app.querySelectorAll("textarea")],box=document.getElementById("side-send");let turn=0;
  const draw=async()=>{const me2=++turn,a=l.map(s=>HHPhotos.words(s.k).trim()),n=a.filter(Boolean).length;ts.forEach(t=>{if(document.activeElement!==t)t.value=HHPhotos.words(t.dataset.wk);});
    if(!n){box.innerHTML=`<p class="notice">${L("Answer at least one, and the link to send back shows up here.","Contesta al menos una, y aquí aparece el enlace para mandar.")}</p>`;return;}
    const code=await packSide(side,a);if(me2!==turn)return;
    box.innerHTML=`<p><b>${L(`${n} of ${l.length} answered`,`${n} de ${l.length} contestadas`)}</b> ${L(`When you're done, send this link to ${you}. Your answers travel inside it, and it keeps them closed.`,`Cuando termines, manda este enlace a ${you}. Tus respuestas viajan adentro, y las mantiene cerradas.`)}</p>${sendBtns(sideUrl(g,given,{},"#side="+code),L("My side is done. Open this link to put it in the book. No peeking.","Mi versión está lista. Abre este enlace para ponerla en el libro. Sin espiar."))}`;};
  app.addEventListener("input",e=>{if(e.target.dataset.wk)HHPhotos.setWords(wordSpot(g,e.target.dataset.wk),e.target.value);});document.addEventListener("hh-photo",draw);draw();}
/* In Loving Memory: nothing collects memories for the family, so we give them the message to send, and they paste in what comes back */
function askBox(o,g){const w=(g&&g.crowd?`We're making a real book for ${o.Honoree} from everybody at ${o.Org}, and it needs you in it. Would you write a few lines, something you remember or a thank-you, and send it back to me with your name? If you have a photo, send that too. Please keep it a surprise.`:L(`We're making a book about ${o.Loved}, and it needs you in it. Would you write down one thing you remember, and send it back to me with your name? One line is plenty. If you have a photo, send that too.`,`Estamos haciendo un libro sobre ${o.Loved}, y nos faltas tú. ¿Me escribes algo que recuerdes y me lo mandas con tu nombre? Con una línea basta. Si tienes una foto, mándala también.`))+(g&&g.crowd&&SPL.ask?"\n\n"+splitWords(g,o,splitSum(g,o)):"");
  return `<p><b>${g&&g.crowd?"Ask the group":L("Ask the family","Pídeselos a la familia")}</b> ${L("Send this to the group chat, then paste in what comes back.","Manda esto al chat de la familia y luego pega aquí lo que te contesten.")}</p><p class="ask-msg">${esc(w).split("\n").join("<br>")}</p>${g&&g.crowd&&!ES?askMoney(o,g):""}${sendBtns("",w,[L("Send it","Enviarlo"),L("Copy the message","Copiar el mensaje")])}`;}
/* Thank You, Coach: the same message-and-paste way, from the team parent to the other families */
const askMoney=(o,g)=>`<label class="split-tick"><input type="checkbox" id="split-ask"${SPL.ask?" checked":""}><span>Ask them to chip in too, in the same message</span></label>`;
const teamAsk=(o,g)=>{const w=HHTeam.ask(o,g)+(SPL.ask?"\n\n"+splitWords(g,o,splitSum(g,o)):"");const off=HHTeam.offer(g),on=off.includes("team.html#");return off+`<details class="tl-self"${on?"":" open"}><summary><b>Or collect it yourself</b></summary><p>Send this to the ${HHTeam.say(g).all} chat, then put in what comes back.</p><p class="ask-msg">${esc(w).split("\n").join("<br>")}</p>${askMoney(o,g)}${sendBtns("",w,["Send it","Copy the message"])}</details>`;};
const memQ=(o,g)=>g&&g.crowd?["What {Honoree} always got right","What we'd never have finished without {Honoree}","The day everybody still talks about","What {Honoree} would say about all this"]:L(["What {Loved} did for a living","How {Loved} fell in love","The trip everybody still talks about","What {Loved} cooked, and what {he} burned","Where {Loved} was happiest","What {Loved} would say about all this"],["En qué trabajaba {Loved}","Cómo se enamoró {Loved}","El viaje del que todos siguen hablando","Lo que cocinaba {Loved}, y lo que se le quemaba","Dónde era más feliz {Loved}","Qué diría {Loved} de todo esto"]);
/* ---------- "Change these pages" (Jian, Dec 30: "Need a go back option to change photos and names etc on any page") ----------
   everything the family can change on the pages that are open now, in one window, and the way back to the earlier steps. root = the open pages, back = [[name of the step, what to do]] */
const CHG=t=>t?L("Change the photos and words on these pages","Cambiar las fotos y las palabras de estas páginas"):`<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19 4 20Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>${L("Change","Cambiar")}`;
window.HHChg=CHG;
/* the child's cut-out head on these pages: which page's photo it is */
const headAt=(g,root)=>{const h=!g.cast&&(g.spots||[]).some(s=>s.k==="front")&&root.querySelector(".kd-hd[data-on],.hd-op[data-on]");return h?h.dataset.on:null;};
const canChange=(g,root)=>!!g.spots&&(headAt(g,root)!==null||[...root.querySelectorAll("[data-ph],[data-ws],[data-who]")].some(e=>{const k=e.dataset.who||e.dataset.ph||e.dataset.ws;return photoSpot(g,k)||wordSpot(g,k);}));
/* the same button for the sample on a book's own page (HHBook.mount) */
const pageChg=(g,given)=>document.body.dataset.page!=="start"&&g.spots&&window.HHPhotos?{edit:r=>pageEdit(g,given(),r,[]),canEdit:r=>canChange(g,r)}:{};
function pageEdit(g,given,root,back){const hat=headAt(g,root);const keys=[],add=k=>{if(k&&!keys.includes(k))keys.push(k);},team=!!g.team,o=V(g,given),pair=k=>{const m=team&&/^([fa])([1-9]\d*)$/.exec(k);return m?(m[1]==="a"?"an":"n")+m[2]:"";};
  if(hat!==null)add("front");root.querySelectorAll("[data-ph],[data-ws],[data-who]").forEach(e=>{const k=e.dataset.who||e.dataset.ph||e.dataset.ws;add(k);/* a line that is empty isn't on the page, but it can be written here */if(team&&/^t[1-9]\d*$/.test(k)&&wordSpot(g,"y"+k.slice(1)))add("y"+k.slice(1));});
  const word=(s,name)=>`<label class="fld"><span><b>${esc(name||spotName(s,o))}</b></span>${s.max>60?`<textarea data-wk="${s.k}" rows="${s.multi?6:2}" maxlength="${s.max}"></textarea>`:`<input type="text" data-wk="${s.k}"${team&&/^j\d/.test(s.k)?' data-digits inputmode="numeric"':""} maxlength="${s.max}" autocomplete="off">`}</label>`;
  const done=new Set(),li=k=>{if(done.has(k))return "";done.add(k);const p=photoSpot(g,k),w=wordSpot(g,k);if(p){const n=pair(k)&&wordSpot(g,pair(k)),m=n&&k[0]==="f"?keys.filter(x=>!photoSpot(g,x)&&/^[a-z]+(\d+)$/.test(x)&&x!==n.k&&wordSpot(g,x)&&wordSpot(g,x).n===p.n):n&&wordSpot(g,"at"+k.slice(1))?["at"+k.slice(1)]:[],sk=team&&HHTeam.skinRow&&/^[fa]\d+$/.test(k)&&(g.spots||[]).some(s=>s.k===(k[0]==="a"?"sa":"s")+k.slice(1))?HHTeam.skinRow(g,o,(k[0]==="a"?"sa":"s")+k.slice(1)):k==="front"&&hat!==null&&wordSpot(g,"skin")?skinRow():g.cast&&/^front(?!-u)/.test(k)?skinRow(k.slice(5)):p.skin?skinRow(p.skin,esc(o.Par)):"";/* a player's own words stand with their photo */if(n)done.add(n.k);m.forEach(x=>done.add(x));return `<li><div class="pe-pic" data-pecard="${k}"></div>${sk}${n?word(n,k[0]==="a"?"What the team calls them":"First name"):""}${m.map(x=>word(wordSpot(g,x))+(team&&/^t[1-9]/.test(x)?HHTeam.titleHelp(g,+x.slice(1),o):team&&/^q[1-9]/.test(x)?HHTeam.sayHelp(g,+x.slice(1),o):"")).join("")}${document.body.dataset.page==="start"&&n&&k[0]==="f"&&k!=="f0"&&m.length&&HHPhotos.words("an1")!==undefined&&HHTeam.flaw&&g.spots.some(s=>s.k==="a1")?HHTeam.coBtn(p.n):""}</li>`;}return w?`<li>${word(w)}</li>`:"";};
  /* photos with their names first, so that a player's name isn't asked for twice */
  const list=[...keys.filter(k=>photoSpot(g,k)),...keys.filter(k=>!photoSpot(g,k))].map(li).join(""),d=document.createElement("dialog"),T=L("Change these pages","Cambiar estas páginas");d.className="ph-dlg pe-dlg";d.setAttribute("aria-label",T);
  d.innerHTML=`<form method="dialog" class="ph-in"><header><b>${T}</b><button type="button" class="ph-x" data-a="close" aria-label="${L("Close","Cerrar")}">×</button></header>
   ${list?`<ul class="pe-list">${list}</ul>`:`<p class="notice">${L("The pictures, names and choices on these pages are one step back.","Los dibujos, los nombres y las opciones de estas páginas están un paso atrás.")}</p>`}
   ${back.length?`<div class="pe-back"><p>${L("Something else? Go back. Nothing you added gets lost.","¿Algo más? Regresa. No se pierde nada de lo que agregaste.")}</p><div>${back.map((b,i)=>`<button type="button" class="btn ghost" data-back="${i}">${esc(b[0])}</button>`).join("")}</div></div>`:""}
   <footer><button type="button" class="btn" data-a="close">${L("Done","Listo")}</button></footer></form>`;
  document.body.append(d);const ws=[...d.querySelectorAll("[data-wk]")],draw=()=>{if(!d.isConnected){document.removeEventListener("hh-photo",draw);return;}
    d.querySelectorAll("[data-pecard]").forEach(c=>{const s=photoSpot(g,c.dataset.pecard),hd=s.k==="front"&&hat!==null,p=hd?headOn(hat||undefined):HHPhotos.get(s.k),name=hd?L("The headshot","La foto de la cara"):pair(s.k)&&HHPhotos.words(pair(s.k)).trim()||spotName(s,o),h=`<button type="button" class="pe-im" data-ph="${s.k}"${hd&&p?` data-on="${hat}"`:""} aria-label="${esc(`${p?L("Move or change the photo","Mover o cambiar la foto"):L("Add a photo","Agregar una foto")}: ${name}`)}" style="aspect-ratio:${s.ratio}">${p?`<img src="${esc(p.url)}" alt="">`:"<b>+</b>"}</button><div><b>${esc(name)}</b>${p&&p.level?`<small class="ph-say" data-level="${p.level}">${esc(p.level===1&&s.aim==="head"?L("A little soft in print","Un poco borrosa al imprimir"):p.text)}</small>`:""}<button type="button" class="btn ghost" data-phx="${hd&&p?"face":"new"}"${hd&&p?` data-on="${hat}"`:""} data-k="${s.k}">${p?hd?L("Change the headshot","Cambiar la foto de la cara"):L("Use another photo","Usar otra foto"):L("Add a photo","Agregar una foto")}</button></div>`;if(c._h!==h){c._h=h;c.innerHTML=h;}});
    ws.forEach(w=>{if(document.activeElement!==w)w.value=HHPhotos.words(w.dataset.wk);const s=wordSpot(g,w.dataset.wk);w.placeholder=s.def?plain(fill(L(s.def,s.defEs||s.def),o)).slice(0,120):"";});};
  if(window.HHPhotos){draw();document.addEventListener("hh-photo",draw);}d.tabIndex=-1;d.showModal();d.focus({preventScroll:true});const shut=()=>{if(d.open)d.close();d.remove();};
  d.addEventListener("input",e=>{const w=e.target.dataset.wk;if(w)HHPhotos.setWords(wordSpot(g,w),e.target.value);});d.addEventListener("submit",e=>e.preventDefault());d.addEventListener("close",()=>d.remove());
  d.addEventListener("click",e=>{if(e.target===d)return shut();const a=e.target.closest("[data-a]"),b=e.target.closest("[data-back]");if(a)shut();else if(b){shut();back[+b.dataset.back][1]();}});}
/* one photo of everybody, for a book where each person has their own head (Jian, Jan 1, 2027): "give parents the options to upload one photo of all the kids and pick their names from there". It reads the book's own head spots, so a book with more kids needs nothing here. The window is the coach book's (assets/team-photo.js) */
const headSpots=g=>g.cast?photoSpots(g).filter(s=>s.aim==="head"&&/^front(-[a-tv-z])?$/.test(s.k)):[];
function oneForAll(el,g,o){const l=headSpots(g);if(l.length<2||!window.HHPhotos)return;const box=document.createElement("div");box.className="tm-one all-one";
  box.innerHTML=`<p><b>${Object.keys(g.cast||{}).length===2?L("Got one photo with both of them in it?","¿Tienes una foto con los dos?"):g.trio?L("Got one photo with all the kids in it?","¿Tienes una foto con todos los niños?"):L("Got one photo with everybody in it?","¿Tienes una foto con todos?")}</b> ${Object.keys(g.cast||{}).length===2?L("We cut out both heads. You tap who’s who.","Recortamos las dos cabezas. Tú tocas quién es quién."):L("We cut out every head. You tap who’s who. Grown-ups in it can go in, too.","Recortamos cada cabeza. Tú tocas quién es quién. Si sale un adulto del libro, también sirve.")}</p><p class="notice">${L("Works best with the original photo, not one from a chat: everybody looking at the camera, a little space between the heads, no hands on faces. Or add one photo each, below.","Funciona mejor con la foto original, no una de un chat: todos mirando a la cámara, un poco de espacio entre las cabezas y sin manos en la cara. O agrega abajo una foto de cada quien.")}</p><button type="button" class="btn" data-one-photo>${Object.keys(g.cast||{}).length===2?L("Use one photo of both","Usar una foto de los dos"):L("Use one photo of everybody","Usar una foto de todos")}</button><p class="notice" aria-live="polite"></p>`;
  el.prepend(box);const b=box.querySelector("button"),say=box.lastElementChild,name=s=>spotOn(s,o())?plain(fill(s.who||String(L(s.name,s.nameEs||s.name)).replace(/[’']s face$/,"").replace(/^La cara de /,""),o())):"";
  b.addEventListener("click",async()=>{b.disabled=true;say.textContent="";try{if(!window.HHTeamPhoto)await new Promise((ok,no)=>{const e=document.createElement("script"),me=[...document.scripts].find(x=>/assets\/site\.js/.test(x.src));e.src=me.src.replace("site.js","team-photo.js");e.onload=ok;e.onerror=no;document.head.append(e);});}catch(x){say.textContent=L("That didn’t load. Please try again.","No cargó. Inténtalo otra vez.");b.disabled=false;return;}b.disabled=false;
    HHTeamPhoto.open({kids:true,id:g.id,slots:n=>l[n-1],names:()=>l.map(name),done(n,out){const close=out.filter(x=>x[3]).map(x=>x[0]);b.textContent=L("Open the photo again","Abrir la foto otra vez");
      say.textContent=[n?L(`${n===1?"1 head is":n+" heads are"} in the book.`,n===1?"Ya hay 1 cabeza en el libro.":`Ya hay ${n} cabezas en el libro.`):"",close.length?L(`${close.join(close.length>2?", ":" and ")}: the heads are very close together. Look at them in the book. If one isn’t cut cleanly, add a photo of their own below.`,`${close.join(close.length>2?", ":" y ")}: las cabezas están muy juntas. Míralas en el libro. Si una no quedó bien recortada, agrega abajo una foto aparte.`):"",...out.filter(x=>!x[3]).map(([who,why,no])=>`${who}: ${why}${no?" "+L("Add a photo of their own below.","Agrega abajo una foto aparte."):""}`.replace(/\s+/g," "))].filter(Boolean).join(" ");}});});}
function photoPanel(el,g,given){HHPhotos.book=g.id;LAST_GIVEN=given;
  /* every spot in story order: photos as cards, words as boxes to type in, with ours showing until they write their own */
  const li=s=>s.ratio?`<li data-card="${s.k}"></li>`:`<li class="ws-card"${s.by?` data-mem="${s.n}"`:""}><label class="fld"><span><b>${esc(L(s.name,s.nameEs))}</b><small>${esc(L(s.note,s.noteEs)||"")}</small></span><textarea id="ws-${s.k}" data-wk="${s.k}" rows="${s.multi?7:s.by?3:2}" maxlength="${s.max}"></textarea></label>${s.by?`<input type="text" data-wk="${s.by}" maxlength="40" autocomplete="off" aria-label="${L("Who wrote it","Quién lo escribió")}">`:""}${s.alts&&!s.of?`<div class="ws-alts" data-alts="${s.k}"></div>`:""}${s.qk?`<details class="ws-q"><summary>${s.tale?L("Ask something else","Preguntar otra cosa"):L("Change the question","Cambiar la pregunta")}</summary><input type="text" data-wk="${s.qk}" maxlength="${s.tale?60:80}" autocomplete="off" aria-label="${L("Your question","Tu pregunta")}"><div class="ws-more"></div></details>`:""}</li>`;
  /* a book of answers has too many spots for one list, so they open in groups */
  const MB=!!g.mem,TM=!!g.team,kid=g.spots.some(s=>s.grp==="draw"),GR={draw:L("{Kid}'s drawings","Los dibujos de {Kid}"),team:TM?HHTeam.say(g).roster:"",season:TM?HHTeam.say(g).part:"",cover:MB?L("The cover and the first page","La portada y la primera página"):L("The cover","La portada"),mem:g.crowd?"Everybody's notes":L("Everybody's memories","Los recuerdos de todos"),wish:L("What your people want to say","Lo que tu gente quiere decir"),facts:L("What only your family knows","Lo que solo tu familia sabe"),words:L("The words in the story","Las palabras del cuento"),life:g.crowd?"About {Honoree}":L("What {Loved} was like","Cómo era {Loved}"),last:TM?HHTeam.say(g).last:L("The last pages","Las últimas páginas"),pics:L("Your photos","Tus fotos"),a:kid?L("{Kid}'s answers","Las respuestas de {Kid}"):L("{A}'s answers","Las respuestas de {A}"),b:L("{B}'s answers","Las respuestas de {B}")},TL=g.spots.some(s=>s.tale),
    GN={facts:g.asks||L("Ask {Kid}, and type it exactly the way they say it. These pages show our example until you do.","Pregúntale a {Kid} y escríbelo tal como lo diga. Mientras tanto, estas páginas muestran nuestro ejemplo."),words:g.linesNote||L("The story works as it is. Change any page that isn't how it happened at your house.","El cuento funciona tal como está. Cambia la página que no sea como pasó en tu casa."),wish:L("Ask them for one line each, then type it in the way they said it.","Pídeles una frase a cada quien y escríbela tal como la dijeron."),team:TM?HHTeam.kind(g).note:"",draw:L("Lay the paper flat near a window and take a photo from straight above.","Pon el papel plano cerca de una ventana y toma la foto desde arriba."),a:kid?L("Type it exactly the way {Kid} said it, mistakes and all. Until you write one, the page shows our example.","Escríbelo tal como {Kid} lo dijo, con todo y errores. Hasta que escribas una, la página muestra nuestro ejemplo."):L("Until you write one, the page shows our example.","Hasta que escribas una, la página muestra nuestro ejemplo."),b:L("Want to be surprised? Leave these and send {B} the private link.","¿Quieres que sea sorpresa? Déjalas así y mándale a {B} el enlace privado.")},grp=[...new Set(g.spots.map(s=>s.grp).filter(Boolean))];
  el.innerHTML=(TL?`<p class="notice tale-tip">${L("Call, or sit down together, and read the question out loud. Then tap the microphone on your phone's keyboard and let {Elder} talk. Two or three minutes is a full chapter. Fix the names afterward.","Llama, o siéntense juntos, y lee la pregunta en voz alta. Luego toca el micrófono del teclado de tu teléfono y deja que {Elder} hable. Con dos o tres minutos se llena un capítulo. Después corrige los nombres.").replace("{Elder}",esc(V(g,given).Elder||""))}</p>`:"")+(grp.length?grp.map((k,i)=>`<details class="ws-grp" data-grp="${k}"${i===(grp[0]==="team"?0:1)?" open":""}><summary><b></b><small></small></summary>${GN[k]?`<p class="notice"></p>`:""}${(k==="a"||k==="b")&&!kid?`<div class="side-box" data-side="${k}"></div>`:""}${k==="team"?HHTeam.many(g,V(g,given)):""}${k==="mem"||k==="team"?`<div class="side-box" data-ask></div>`:""}${k==="team"?HHTeam.roster(g,V(g,given)):`<ul class="ph-cards">${g.spots.filter(s=>s.grp===k&&!s.hide).map(li).join("")}</ul>`}</details>`).join("")+`<p class="notice">${TL?L("A chapter you leave empty prints its question and lines, so you can write it in together by hand. ","Un capítulo que dejes vacío se imprime con su pregunta y renglones, para llenarlo juntos a mano. "):TM?"Pages you leave empty are left out of the printed book, and a page to sign fills any gap. ":MB?L("What you leave empty prints as a place to glue in a photo or lines to write on, so people can fill it in together. ","Lo que dejes vacío se imprime con un lugar para pegar una foto o renglones para escribir, para que lo llenen juntos. "):""}${L("Your photos and words stay on this device. Nothing is uploaded. Our examples are only there to show you the page. They are never printed.","Tus fotos y tus palabras se quedan en este dispositivo. No se sube nada. Nuestros ejemplos solo están para mostrarte la página. Nunca se imprimen.")}</p>`.replace(...(g.plot?[L("Our examples are only there to show you the page. They are never printed.","Nuestros ejemplos solo están para mostrarte la página. Nunca se imprimen."),L("The story is ours until you change it. Our example photos are never printed: a page you leave empty has a place to glue one in.","El cuento es nuestro hasta que lo cambies. Nuestras fotos de ejemplo nunca se imprimen: la página que dejes vacía tiene un lugar para pegar una.")]:["",""]))
   :`<ul class="ph-cards">${g.spots.filter(s=>!s.hide).map(li).join("")}</ul><p class="notice">${L((g.mustPics?"Your photos and words stay on this device. Nothing is uploaded. Words you leave empty stay ours.":"")||"Your photos and words stay on this device. Nothing is uploaded. A photo spot you leave empty is left out of the book, and words you leave empty stay ours.","Tus fotos y tus palabras se quedan en este dispositivo. No se sube nada. Si dejas vacío el lugar de una foto, no sale en el libro. Si no escribes nada, se quedan nuestras palabras.")}</p>`);
  el.insertAdjacentHTML("afterbegin",`<p class="notice drop-hint">${L("On a computer you can also drop a photo right onto its spot, here or in the book.","En la computadora también puedes soltar una foto en su lugar, aquí o en el libro.")}</p>`);if(g.cast)oneForAll(el,g,()=>V(g,given));
  const ul=el,ws=[...el.querySelectorAll("[data-wk]")],names=()=>{const o=V(g,given);el.querySelectorAll("[data-card],.ws-card").forEach(c=>{const s=c.dataset.card?photoSpot(g,c.dataset.card):wordSpot(g,c.querySelector("[data-wk]").dataset.wk);if(s.on||s.nn)c.hidden=!spotOn(s,o);});el.querySelectorAll(".ws-card b").forEach(b=>{const s=wordSpot(g,b.closest("li").querySelector("textarea").dataset.wk);b.textContent=spotName(s,o);b.parentNode.querySelector("small").textContent=s.tale&&HHPhotos.words(s.qk).trim()?L("Write it the way {Elder} says it.","Escríbelo como lo dice {Elder}.").replace("{Elder}",o.Elder):plain(fill(L(s.note,s.noteEs)||"",o));});},draw=()=>{ul.querySelectorAll("[data-card]").forEach(c=>{const k=c.dataset.card,h=photoCard(g,photoSpot(g,k),V(g,given))+(g.cast&&/^front(?!-u)/.test(k)&&HHPhotos.get(k)?skinRow(k.slice(5)):photoSpot(g,k).skin?skinRow(photoSpot(g,k).skin,esc(V(g,given).Par)):"");if(c._h!==h){c._h=h;c.innerHTML=h;}});ws.forEach(w=>{if(document.activeElement!==w)w.value=HHPhotos.words(w.dataset.wk);});
    el.querySelectorAll(".ws-grp").forEach(d=>{const k=d.dataset.grp,o=V(g,given),l=g.spots.filter(s=>s.grp===k&&!s.hide&&spotOn(s,o)&&(k==="pics"?s.ratio:true)),n=l.filter(s=>s.ratio?HHPhotos.get(s.k):HHPhotos.words(s.k)||HHPhotos.sealed(s.k)).length,sb=d.querySelector("[data-side]");if(sb){const h=sideBox(g,given,k);if(sb._h!==h){sb._h=h;sb.innerHTML=h;}d.querySelector(".ph-cards").hidden=l.some(s=>HHPhotos.sealed(s.k));}
      d.querySelector("summary b").textContent=GR[k]?plain(fill(GR[k],o)):`${l[0].ch}. ${spotName(l[0],o)}`;const ab=d.querySelector("[data-ask]");if(ab){const h=TM?teamAsk(o,g):askBox(o,g);if(ab._h!==h){ab._h=h;ab.innerHTML=h;}const last=l.reduce((m,s)=>HHPhotos.words(s.k)||HHPhotos.words(s.by)?s.n:m,0);d.querySelectorAll("[data-mem]").forEach(c=>c.hidden=+c.dataset.mem>Math.max(3,last+1));}
      d.querySelector("summary small").textContent=k==="team"?`${l.filter(s=>s.k[0]==="t"&&s.n<=+o.Size&&HHPhotos.words(s.k)).length} of ${o.Size} ${HHTeam.kind(g).need?`have a ${HHTeam.kind(g).need}`:"have their own line"}`:k==="mem"?L(`${n} so far`,`${n} hasta ahora`):L(`${n} of ${l.length}`,`${n} de ${l.length}`);const m=d.querySelector(":scope>.notice");if(m)m.textContent=plain(fill(GN[k],o));
      });names();};
  const hint=()=>ws.forEach(w=>{const s=wordSpot(g,w.dataset.wk);w.placeholder=TM&&s.n?(s.def?`Like: ${plain(fill(s.def,V(g,given)))}`:""):s.tale?L("Start anywhere.","Empieza por donde quieras."):s.qk&&HHPhotos.words(s.qk)?MB?"":L("What did they say?","¿Qué dijo?"):plain(fill(L(s.def||"",s.defEs||s.def||""),V(g,given)));});const alts=()=>el.querySelectorAll("[data-alts]").forEach(d=>{const s=wordSpot(g,d.dataset.alts),now=HHPhotos.words(s.k).trim(),h=`<small>${s.pick?L("Tap the one that's true, or write your own.","Toca la que sea verdad, o escribe la tuya."):L("Or tap one of ours.","O toca una de las nuestras.")}</small>`+altsOf(g,s).map(t=>`<button type="button" aria-pressed="${t===now}" data-alt>${esc(t)}</button>`).join("");if(d._h!==h){d._h=h;d.innerHTML=h;}});draw();hint();alts();
  el.addEventListener("click",e=>{const b=e.target.closest("[data-alt]");if(b){const s=wordSpot(g,b.parentNode.dataset.alts);HHPhotos.setWords(s,b.textContent);ws.forEach(w=>{if(w.dataset.wk===s.k)w.value=b.textContent;});}});
  const players=TM?HHTeam.wire(el,g,()=>V(g,given),n=>{given.Size=String(n);document.querySelectorAll('select[data-k="Size"]').forEach(s=>{s.value=String(n);s.dispatchEvent(new Event("input",{bubbles:true}));});hint();draw();}):()=>{};
  document.addEventListener("input",e=>{if(e.target.dataset&&e.target.dataset.k&&el.isConnected){hint();draw();players();}});
  el.addEventListener("click",e=>{const b=e.target.closest("[data-unseal]");if(b)HHPhotos.unseal(sideSpots(g,b.dataset.unseal).map(s=>s.k));});
  el.addEventListener("input",async e=>{const t=e.target;if(!t.hasAttribute("data-inside")||!t.value.trim())return;const m=t.parentNode.querySelector(".side-in");try{const r=await openSide(g,t.value);HHPhotos.seal(r.words);}catch(x){m.textContent=sideErr(x);}});
  /* other questions to ask, made when the box is opened so they use the names typed so far */
  el.addEventListener("toggle",e=>{const d=e.target;const box=d.open&&d.matches&&d.matches(".ws-q")&&d.querySelector(".ws-more:not([data-ideas])");if(!box)return;const o=V(g,given);box.innerHTML=(TL?taleQ(o):MB?memQ(o,g):TM?moreQ(o).slice(1):moreQ(o)).map(q=>`<button type="button" class="btn ghost" data-q>${fill(q,TM?Object.assign({},o,{Rel:o.Coach}):o)}</button>`).join("");},true);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-q]");if(!b)return;const i=b.closest(".ws-q").querySelector("input");i.value=b.textContent;HHPhotos.setWords(wordSpot(g,i.dataset.wk),i.value);b.closest(".ws-q").open=false;b.closest(".ws-card").querySelector("textarea").focus();});
  el.addEventListener("input",e=>{if(e.target.dataset.wk)HHPhotos.setWords(wordSpot(g,e.target.dataset.wk),e.target.value);});
  const on=()=>{if(!ul.isConnected){document.removeEventListener("hh-photo",on);return;}draw();hint();alts();};document.addEventListener("hh-photo",on);
  return {names:()=>{hint();alts();}};}
let dedUrl=null;
function dedSample(g,given){const el=document.getElementById("ded-page");if(!el||dedUrl)return;const to=REVEAL_TO[g.id](vars(g,given));
  el.innerHTML=`<div class="ded-hand"><p>Dear ${esc(to)},</p><p>We made this so you'd always have it. Every word in here is real, and so is every bit of love.</p><p class="ded-sign">Always,<br>all of us</p></div><span class="ded-tag">Sample</span>`;}
function ded(g,given,bk){
  const el=document.getElementById("ded-page"),file=document.getElementById("ded-file"),rs=document.getElementById("ded-reset"),note=document.getElementById("ded-note");
  dedSample(g,given);
  file.onchange=e=>{const f=e.target.files[0];if(!f||!/^image\//.test(f.type))return;if(dedUrl)URL.revokeObjectURL(dedUrl);dedUrl=URL.createObjectURL(f);
    el.innerHTML=`<img class="ded-img" src="${dedUrl}" alt="Your handwritten note on the first page">`;rs.hidden=false;
    if(bk)bk.dedication(f);
    note.textContent=`This is how it prints on page 1${bk?", and it's on page 1 of the book below too":""}. In a real book we lift the writing off the paper and keep every stroke. We never retype it.`;e.target.value="";};
  rs.onclick=()=>{if(dedUrl)URL.revokeObjectURL(dedUrl);dedUrl=null;dedSample(g,given);rs.hidden=true;if(bk)bk.dedication(null);note.textContent="Your photo stays on this device. Nothing is uploaded.";};
}
/* gift page v2: what every book comes with, right under the price */
const PB_ICONS=[[`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,"Every page free to preview before you pay"],[`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`,"Your names and details on every page"],[`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/></svg>`,"Hardcover, made to order"],[`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,"One free round of changes"]];
/* phones (Jian, Dec 21): the flip-through sample sits right under the book's name, so it's the first thing people see.
   Books with their own sample move it up; the two "full" books get a sample of their first pages up there too. */
function phoneSample(g,given,full){
  const mq=matchMedia("(max-width:860px)"),h1=document.querySelector(".p-hero h1");if(!h1)return;
  /* phones: the button that starts the book comes right under the book, before the description and the price (Jian, Dec 27) */
  const cta=document.getElementById("start-btn"),row=cta.parentNode,early=row.querySelector(".p-early"),pair=early?[early,cta]:[cta],under=()=>{const bk=document.querySelector(".p-sample-top");if(mq.matches&&bk){if(bk.nextElementSibling!==pair[0])bk.after(...pair);}else if(cta.parentNode!==row)row.prepend(...pair);};
  let el=full?null:document.getElementById("book"),home=el&&el.parentNode,next=el&&el.nextSibling;
  if(full){const BK=window.HHBooks&&HHBooks[g.id];if(!BK||!window.HHBook)return;
    const make=()=>{if(!mq.matches||el)return;el=document.createElement("div");el.className="book p-sample-top";el.setAttribute("aria-label","Sample book");
      h1.after(el);el.hb=HHBook.mount(el,{book:Object.assign({},BK,{whole:wholeOf(g,BK),spreads:BK.spreads.slice(0,BK.sampleSpreads||8)}),base:`${root}assets/books/${g.id}/`,vars:()=>vars(g,given),own:ownPages(g),...pageChg(g,()=>given)});};
    make();under();mq.addEventListener("change",()=>{make();under();});return;}
  if(!el)return;
  const place=()=>{if(el.classList.contains("hb-fs"))return;if(mq.matches){if(el.previousElementSibling!==h1){h1.after(el);el.classList.add("p-sample-top");}}
    else if(el.parentNode!==home){home.insertBefore(el,next&&next.parentNode===home?next:null);el.classList.remove("p-sample-top");}under();};
  place();mq.addEventListener("change",place);el.addEventListener("hb-fs-close",place);
}
/* the shadow person holding this book at its real size (assets/size.js), fetched when the shopper gets near it */
function sizeUp(g,given){const el=document.getElementById("size");let z=null,heir=false,t=0;
  const go=()=>withSize().then(()=>{if(!z){z=HHSize.mount(el,g,given);if(heir)z.edition(true);}});
  const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();go();}},{rootMargin:"600px"});io.observe(el);
  document.addEventListener("hh-photo",()=>{if(z)z.update(given);});
  return {update(){clearTimeout(t);t=setTimeout(()=>{if(z)z.update(given);},150);},edition(on){heir=on;if(z)z.edition(on);}};}
/* "See it on your table" (Jian, Dec 27): the phone's own viewer puts the closed book on a real table, at its printed size. The 3D books are made by tools/ar/make-ar.mjs; a book is offered once its two files are there and its id is in TABLE.
   The button shows only where it can work: an iPhone or iPad whose browser says it can (inside another app only the browsers known to pass it on), or Android, where Google's viewer opens and shows the book in 3D if that phone can't place things in a room. */
const TABLE=["keys-asleep","goat-reason","goodnight","night-shift","best-loser","illustrator"];
const tableKind=(()=>{const n=navigator,u=n.userAgent,ios=/iPad|iPhone|iPod/.test(u)||(n.platform==="MacIntel"&&n.maxTouchPoints>1),l=document.createElement("a").relList;
  if(ios)return (window.webkit&&webkit.messageHandlers?/CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(u):l&&l.supports&&l.supports("ar"))?"ios":"";
  return /Android/.test(u)&&!/Firefox|OculusBrowser|; wv\)/.test(u)?"android":"";})();
const onTable=g=>!!tableKind&&TABLE.includes(g.id);
document.addEventListener("click",e=>{if(!e.target.closest("[data-table]"))return;const id=document.body.dataset.gift,g=G.find(x=>x.id===id);if(!g)return;
  const file=x=>new URL(`${root}assets/ar/${id}.${x}?v=01020905`,location.href).href,a=document.createElement("a");
  if(tableKind==="ios"){/* the picture inside the link is what makes Safari open the viewer at once; the size stays the book's own */a.rel="ar";a.href=file("usdz")+"#allowsContentScaling=0";a.append(document.createElement("img"));}
  else a.href=`intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(file("glb"))}&mode=ar_preferred&resizable=false&title=${encodeURIComponent(g.name)}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(location.href.split("#")[0]+"#size")};end;`;
  a.style.display="none";document.body.append(a);a.click();setTimeout(()=>a.remove(),2000);});
/* the read-aloud code: a sample that has recordings gets a real code to scan, and a button on a phone, which can't scan its own screen */
function hearTry(g){
  const go=()=>{const el=document.getElementById("hear-try"),v=window.HHMotion&&HHMotion.VOICES&&HHMotion.VOICES[g.id];if(!el||!v)return;
    const u=`${new URL(root+"l/",location.href)}?s=${g.id}&n=${v.n}${v.quiet&&v.quiet.length?`&q=${v.quiet.join(".")}`:""}`;
    el.hidden=false;el.innerHTML=`<a class="btn ghost" href="${esc(u)}">Hear the sample</a>`;
    if(!matchMedia("(min-width:861px)").matches)return;
    const s=document.createElement("script");s.src=`${root}assets/qr.js?v=01021245`;s.onload=()=>{const q=qrcode(0,"M");q.addData(u);q.make();const n=q.getModuleCount();let d="";for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c} ${r}h1v1h-1z`;
      document.getElementById("hear").insertAdjacentHTML("afterbegin",`<figure><svg viewBox="-4 -4 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="Code that plays the sample"><rect x="-4" y="-4" width="${n+8}" height="${n+8}" fill="#fff"/><path d="${d}" fill="#111"/></svg><figcaption>Scan to hear the sample</figcaption></figure>`);};document.head.appendChild(s);};
  if(document.readyState==="complete")go();else addEventListener("load",go);
}
function gift(){
  const id=document.body.dataset.gift;if(!id)return;const g=G.find(x=>x.id===id);if(!g){location.replace(root+"index.html"+(/coach/.test(id)?"#coach":""));return;}
  /* the English title stands in the page, written by tools/meta/make-meta.mjs */if(ES)document.title=`${g.name} | Chimney Books`;
  const qs=new URLSearchParams(location.search),given={};g.fields.forEach(f=>{if(qs.has(f.k))given[f.k]=qs.get(f.k);});NM.fill(g,given,qs);
  const need=null;
  /* the three closest books: same kind of moment first, then the same people, then the nearest ages; different ones on every page */
  const kin=x=>{const a=g.fit&&g.fit.ages||[0,99],b=x.fit&&x.fit.ages||[0,99],w=s=>String(s||"").toLowerCase().split(/[^a-z]+/).filter(t=>t.length>3&&!/^(ages|with|from|their|whole|family|kids|book)$/.test(t)),fa=w(g.forLine);
    return (g.set&&x.set===g.set?6:0)+(isReady(x)===isReady(g)?3:0)+Math.min(2,w(x.forLine).filter(t=>fa.includes(t)).length)*2+x.tags.filter(t=>g.tags.includes(t)).length-(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]))/4;};
  const at=G.indexOf(g),others=G.filter(x=>x!==g).map(x=>[kin(x),(G.indexOf(x)-at+G.length)%G.length,x]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,3).map(x=>x[2]);
  /* the labels in gifts.js are ours; these are the customer's words for them */
  const FACT={"Who buys it":"Made for","The moment":"Good for","You see it first":"Before you pay"};
  const full=!!(g.book&&window.HHBook&&window.HHBooks&&HHBooks[g.id]);
  const main=document.getElementById("app");
  main.innerHTML=`<div class="wrap">
  <section class="p-hero"><div class="stack-lg">${qs.get("helper")==="1"?`<p class="hp-banner"><b>Secret helper:</b> every preview and email goes to you, never to ${esc(vars(g,given).Rel||"them")}.</p>`:""}${packBanner(g)}${qs.get("hint")==="1"?`<p class="hp-banner"><b>Someone dropped you a hint.</b> This is the book they'd love, with the names already in.</p>`:""}<div class="stack">${turning(g)?`<span class="turn-line">The birthday book for turning ${turning(g)}</span>`:g.gift?`<span class="turn-line">A ${dayOf(g)} gift</span><p class="gift-line">${esc(g.gift)}. Good for a birthday, too, or any other day.</p>`:`<span class="eyebrow">${esc(g.forLine)}</span>`}<h1>${esc(g.mix?plain(fill(g.sample.title,V(g,given))):g.name)}</h1><p class="lede">${esc(g.tagline)}</p></div>
   <div><div class="price-big" id="price-big">${money(g.price)}</div><p class="notice" id="price-note">${esc(g.priceNote)}</p><p class="price-ship" id="price-ship">${shipLine(g.price)}</p>${g.was?`<p class="notice"><b>${SALE.name}, ${SALE.pct}% off through ${SALE.until}.</b> The regular price is ${money(g.was)}.</p>`:SHOP&&SHOP.first_off?`<p class="notice">$${SHOP.first_off/100} off your first order when you join our email list. You can join at checkout.</p>`:""}</div>
   ${GROUP(g)?`<a class="split-line" href="#chip"><span data-share="line">${splitLine(g,vars(g,given))}</span><em>Ask them to chip in</em></a>`:""}
   <ul class="p-benefits"><li class="one"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z"/></svg><span>${g.bulk?`<b>Made for your ${g.set==="coach"?"team":"class"}</b> and nobody else`:"<b>One of a kind.</b> We don't print it until your names are in it"}</span></li>${PB_ICONS.map(([ic,t])=>`<li>${ic}<span>${t}</span></li>`).join("")}</ul>
   <div class="p-cta-row">${g.unborn?`<p class="p-early"><b>No photo needed yet.</b> You give a card at the shower. After the birth, the parents add the baby's name and photo, and we print the book.</p>`:""}<a class="btn lg block" id="start-btn" href="${startUrl(g,given,g.unborn?{ask:"1"}:null)}">${g.unborn?"Give it at the shower":"Personalize this book"}</a>
    <div class="p-sub-ctas">${!ES&&window.HHGather&&HHGather[g.id]?`${g.unborn?`<a href="${root}start.html?gift=${g.id}">The baby is here already? Start with one photo</a>`:`<a href="${root}start.html?gift=${g.id}">One photo is enough. Start with it</a><a href="${root}start.html?gift=${g.id}&amp;ask=1">For somebody else's child? The parents can add the photo</a>`}`:""}${full?`<a href="#look">${HHBooks[g.id].sampleSpreads?"Look inside":"See every page"}</a>`:""}<a href="#size">See how big it is</a>${onTable(g)?`<button type="button" data-table>See it on your table</button>`:""}<a href="${root}choose.html">Not sure? Help me choose</a><a href="#savep">Email me my preview</a>${hintOk(g)?`<a href="#hint">Drop a hint</a>`:""}</div></div>${GROUP(g)?`<div id="split-at"></div>`:""}${setHtml(g,given)}
   <details class="xtra p-fold" id="p-extras"><summary><b>Extras, and $5 off a second book</b><small>${heirOk(g)?"Linen edition, a":"A"} copy for the grandparents${shopHas("wall")?", a wall print":""} and more. You can also add these at checkout.</small></summary><div class="stack-lg xtra-in">
   ${heirOk(g)?`<fieldset class="pair" id="edition"></fieldset>`:""}<div id="more"></div><div id="bi"></div><div id="wall"></div>
   <fieldset class="pair" id="pair"></fieldset>${voiceOk(g)?`<div class="voice" id="voice"></div>`:""}<div id="shipbar"></div>
   </div></details>
   <dl class="facts">${g.facts.map(f=>`<div><dt>${esc(FACT[f[0]]||f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join("")}</dl>
   <section class="sz" id="size"><h2>${J(g,"How big it is, next to a grown-up","How big it is")}</h2><div class="sz-fig"></div></section>${onTable(g)?`
   <div class="tb"><button type="button" class="btn ghost" data-table>See it on your table</button><p class="notice">Point your phone at a table and our sample lies there in its real size. ${J(g,"You may have to move a cup first.","")}</p></div>`:""}
   <a class="btn lg block" href="${startUrl(g,given,g.unborn?{ask:"1"}:null)}" data-start2>${g.unborn?"Give it at the shower":"Personalize this book"}</a>
   <p class="notice rv-line">Every order comes with a free printable "on its way" card and the full preview pages to show on the day. <a id="rv-link" href="${revealUrl(g,given)}">See the card</a></p></div>
   <div class="stack-lg">${g.photo?`<figure class="p-photo">${turning(g)?turnTag(g):g.gift?giftTag(g):""}${img(g.id,g.photo)}</figure>`:""}${full?"":`<div class="book" id="book" tabindex="0" aria-label="Sample book"></div>`}
    ${full?"":`<form class="panel" id="mine" onsubmit="return false"><h3>Make the sample yours</h3><p class="notice">Type real names to see how your book would read. ${NM.star(g)?"The name stays on this device, only until you close the browser.":"Nothing is saved."}${J(g," It gets better with names you know.","")}</p>
     ${g.mix?`<div id="fam-sw" class="fam-sw">${g.trio?"<p><b>Who are the kids?</b></p>":""}<div class="fam-row"></div><div class="fam-out"></div></div>`:""}<div class="fields">${(quickOn(g)?g.quick.ask.map(k=>g.fields.find(f=>f.k===k)):g.fields).map((f,i)=>fieldHtml(f,given[f.k],"f"+i)).join("")}</div>${quickOn(g)&&g.spots?`<p class="notice">${g.mustPics?"Your photos and words go in later, once you've seen your book. The story needs at least one photo.":"Your own photos and words can go in later, once you've seen your book. All optional."}</p>`:""}</form>`}${quickOn(g)&&g.spots?"":g.spots&&window.HHPhotos?`<div class="panel stack" id="photos"><h3>${g.own?g.tales?"Put your own stories and photos in it":g.team?`Put your own ${HHTeam.say(g).all} in it`:g.crowd?"Put everybody's notes and photos in it":g.mem?"Put your family's memories and photos in it":g.plot?"Put your own photos and words in it":"Put your own answers and photos in it":"Put your own photos and words in it"}</h3><p class="notice">${g.own?"Answer as many as you like now. You can also tap any of them right on the pages.":"In the order they come up in the story. You can also tap any of them right on the page."}</p><div id="ph-panel"></div></div>${g.own&&!g.team?dedHtml():""}`:dedHtml()}<details class="xtra p-fold" id="p-later"><summary><b>${J(g,"Need to think about it?","Not buying it today?")}</b><small>Email yourself the preview${hintOk(g)?", drop somebody a hint":""}${GROUP(g)?"":", or split it with others"}.</small></summary><div class="stack-lg xtra-in">${saveHtml(g)}${hintOk(g)?hintHtml(g):""}${GROUP(g)?"":`<div id="split-at"></div>`}</div></details></div></section>${quiet(g)?"":`<details class="xtra p-fold p-free"><summary><b>Free pages you can add</b><small>A name poem, pattern pages, a page with your own photo and more. Pick them when you see your book.</small></summary><div class="xtra-in">`}${npOk(g)?`<p class="md-line"><b>Free opening page:</b> ${isReady(g)?"a page on":"every book starts with"} what ${NAME_KEYS[g.id].length>1?"their names mean":"the name means"} and where ${NAME_KEYS[g.id].length>1?"they come":"it comes"} from, shown in your preview to check.</p>`:""}${bedOk(g)?`<p class="md-line"><b>Free Bedtime edition:</b> the same story in calm rhyme with night colors, ending with goodnight to your family and pet by name. Pick it when you see your book.</p>`:""}${o18Ok(g)?`<p class="md-line"><b>Free sealed letter, Open when you're 18:</b> your letter printed at the back in a sealed envelope, for them to open when they're grown.</p>`:""}${g.id==="from-all-of-us"?`<p class="md-line"><b>For a retirement or farewell:</b> send one message that asks each colleague for a memory and a share of the cost. <a href="${root}farewell.html">See the farewell book</a>.</p>`:""}${quiet(g)?"":`<p class="md-line"><b>Free first page, a name poem:</b> ${g.id==="two-sides"?"your partner's":"their"} name spelled down the page, with a line from you for each letter, like "L is for loud laughs." Write it when you see your book.</p>${g.id==="two-sides"?`<p class="md-line"><b>First anniversary?</b> Paper is the traditional gift. Put your wedding date on the cover. <a href="${root}paper-anniversary.html">See the paper anniversary book</a>.</p>`:""}<p class="md-line"><b>Free pattern pages:</b> the first and last pages printed with their favorite things, like dinosaurs or soccer balls, with their name on the first. Pick them when you see your book.</p><p class="md-line"><b>Free last page, the real hero:</b> your own photo beside the hero we drew, the page people show everyone.</p>`}${g.id==="in-my-words"||quiet(g)?"":`<p class="md-line"><b>Free Lunar New Year cover:</b> red and gold for the Year of the Goat, with a lucky wishes page inside. <a href="${root}lunar-new-year.html#lny-all">See every book in red and gold</a>.</p>`}${g.id==="in-my-words"?`<p class="md-line"><b>Mother's Day edition:</b> All About Mom, with questions all about her and a spring cover. <a href="${root}mothers-day.html">See it</a>, or <a href="${root}secret-helper.html">make it in secret</a> so every email goes to you.</p><p class="md-line"><b>Lunar New Year edition:</b> red and gold for the Year of the Goat, with a red-envelope wish page, in English and Chinese if you like. <a href="${root}lunar-new-year.html">See it</a>.</p><p class="md-line"><b>Father's Day edition:</b> All About Dad, with questions all about him and a summer cover. <a href="${root}fathers-day.html">See it</a>.</p>`:""}${g.id==="fridge-gallery"?`<p class="md-line"><b>A calendar of their art:</b> twelve pieces, one a month, ${money(CAL)} with this book or ${money(CAL_SOLO)} on its own. <a href="${root}calendar.html">See it</a>.</p>`:""}${g.id==="fridge-gallery"||g.id==="the-year-you-were"?`<p class="md-line"><b>Not ready for a book yet?</b> Save the drawings as they come home in the free <a href="${root}art-box.html">Art Box</a>. We send one email in December with everything they made.</p>`:""}${g.id==="from-all-of-us"?`<p class="md-line"><b>Teacher Appreciation Week, May 3 to 7:</b> a class book where every family adds a drawing and one line, and can add its own copy for ${money(addOn(g))}. <a href="${root}teacher.html">See the class book</a>.</p><p class="md-line"><b>For one graduate:</b> Look How Far You've Come, one photo from every school year and a letter from you. <a href="${root}gifts/far-youve-come.html">See it</a>.</p>`:""}
  ${quiet(g)?"":"</div></details>"}
  ${g.series?`<section class="stack-lg series" id="series"></section>`:""}
  ${full?fullBookHtml(g,given):""}
  ${g.look&&!full?`<section class="stack-lg look" id="look"><div class="stack"><h2>Look inside</h2><p class="notice">Real page spreads from a sample book. Printed as an 8¼ × 8¼ in hardcover. The family and drawings here are made up.</p></div>
   <figure class="look-stage"><img id="look-img" src="${root}assets/look/${g.id}-1.webp" alt="" width="1600" height="800" decoding="async">
    <button type="button" class="look-nav prev" id="look-prev" aria-label="Previous pages">&#8249;</button><button type="button" class="look-nav next" id="look-next" aria-label="Next pages">&#8250;</button></figure>
   <div class="look-bar"><span id="look-count" aria-live="polite"></span><div class="look-thumbs" role="group" aria-label="Choose pages">${Array.from({length:g.look},(_,i)=>`<button type="button" data-i="${i}" aria-label="Pages ${i*2+1} and ${i*2+2}"><img src="${root}assets/look/${g.id}-${i+1}-sm.webp" alt="" loading="lazy"></button>`).join("")}</div></div></section>`:""}
  <section class="stack" style="padding-top:20px"><h2>Why we made it</h2><p class="why">${esc(plain(fill(g.why,V(g,given))))}</p></section>
  <section class="stack-lg" id="how"><h2>How it's made</h2><ol class="how">${g.how.map(h=>`<li><b>${esc(h[0])}</b><span>${esc(h[1])}${h[1]==="A hardcover, made to order."&&g.tags.includes("kids")?J(g," Then somebody asks you to read it again.",""):""}</span></li>`).join("")}</ol><p class="notice">What we'll need from you: ${esc(g.time.needs)}.${J(g," That's the whole homework.","")}</p></section>
  <section class="stack"><h2>What's inside</h2><ul>${g.inside.map(x=>`<li>${esc(plain(fill(x,vars(g,given))))}</li>`).join("")}</ul></section>
  ${ES?"":`<section class="hear-it" id="hear"><div class="stack"><h2>It can read itself</h2><p>There's a code at the front of the book. Scan it with any phone and the book reads itself aloud, start to finish, with your own names in it. You hear paper when it's time to turn the page. No app, and only someone holding the book has the code.${J(g," For the nights when you've read it four times already.","")}</p><p id="hear-try" hidden></p></div></section>`}
  <section class="stack"><h2>Questions</h2><div class="faq">${g.faq.map(f=>`<details><summary>${esc(plain(fill(f[0],V(g,given))))}</summary><p>${esc(plain(fill(f[1],V(g,given))))}${f[2]?` <a href="${root}${f[2][1]}">${esc(f[2][0])}</a>`:""}</p></details>`).join("")}</div></section>
  <section class="stack-lg"><h2>${J(g,"While you're here","You might also like")}</h2><div class="cards">${others.map(card).join("")}</div>${turning(g)&&!ES?`<p><a class="h-link" href="${root}birthday-books.html">See the birthday books for every age, 1 to 10</a></p>`:""}</section></div>`;
  hearTry(g);
  /* a link to something inside a folded box opens the box first */
  const unfold=h=>{const t=/^#[\w-]+$/.test(h||"")&&document.querySelector(h),d=t&&t.closest("details.p-fold");if(d&&!d.open)d.open=true;return t;};
  main.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(a)unfold(a.getAttribute("href"));},true);{const t=unfold(location.hash);if(t)setTimeout(()=>t.scrollIntoView(),60);}
  const bk=full?fullBook(g,given):book(document.getElementById("book"),g,given);
  phoneSample(g,given,full);if(full&&g.team&&window.HHTeam&&window.HHPhotos&&!ES)teamTry(g,given);const size=sizeUp(g,given);
  /* phones: once the first button has scrolled away, the price and the button stay at the bottom of the screen */
  {const cta=document.getElementById("start-btn"),foot=document.querySelector(".site-foot"),bar=document.createElement("div");bar.className="p-bar";bar.innerHTML=`<span><b>${esc(g.name)}</b><small></small></span><a class="btn" data-start2 href="${startUrl(g,given,g.unborn?{ask:"1"}:null)}">${g.unborn?"Give it":"Personalize"}</a>`;main.append(bar);
   const see=new Map(),io=new IntersectionObserver(es=>{es.forEach(e=>see.set(e.target,e.isIntersecting||e.target===cta&&e.boundingClientRect.top>0));const on=![...see.values()].some(Boolean);bar.classList.toggle("on",on);bar.inert=!on;const p=document.getElementById("price-big");if(p)bar.querySelector("small").textContent=p.textContent;});
   [cta,foot,...main.querySelectorAll("a[data-start2].block")].filter(Boolean).forEach(x=>io.observe(x));bar.inert=true;}
  if(g.look&&!full)lookInside(g);
  const pairEl=document.getElementById("pair");const tw=parseInt(qs.get("two"),10);let pick=tw>=1&&tw<=g.pair.length?String(tw-1):"none";
  let sibName="",ed="classic",ship=false,note="",more=false,wall=false,bi=false,lang="es",copies=g.bulk?famN(qs):1;
  const cn=()=>g.multi&&pick==="0"?copies:1,ext=()=>g.bulk?HHTeam.extra(g,copies):pick==="none"?0:addOn(g)*cn();
  const wp=()=>(wall?WALL:0)+(bi?BI:0);
  const p1=()=>(ed==="heirloom"?HEIR:g.price)+(more?MORE:0);
  const vc=voiceOk(g)?voice(g,()=>p1()+ext()+(pick==="0"&&ship?SHIP2*cn():0)+wp()):null;
  const shipEl=document.getElementById("shipbar");let chipSync=null;
  /* the Start button carries what's been picked on this page into the preview and checkout */
  const sUrl=()=>startUrl(g,given,{ask:g.unborn?"1":"",ed:ed==="heirloom"?"heirloom":"",ship:pick==="0"&&g.gcopy&&ship?"1":"",two:pick==="none"||pick==="sib"?"":pick==="0"&&g.gcopy?"copy":HERO[g.id]&&HERO[g.id][2]===+pick?"hero":"p"+pick,voice:vc&&vc.on()?"1":"",bi:bi?lang:"",more:more?"1":"",wall:wall?"1":"",fam:g.bulk&&copies?String(copies):""});
  const showShip=()=>{const sub=p1()+ext()+(vc&&vc.on()?VOICE:0)+wp();shipEl.innerHTML=shipBarHtml(sub,pick==="none"?g:null);if(chipSync)chipSync(sub);const sb=document.getElementById("start-btn");if(sb)sb.href=sUrl();document.querySelectorAll("[data-start2]").forEach(a=>a.href=sUrl());};
  const showPair=()=>{pairEl.innerHTML=pairHtml(g,vars(g,given),pick,sibName,p1(),ship,note,ed==="heirloom",copies);const gs=bi&&pairEl.querySelector("label.gcopy small");if(gs)gs.textContent=`The same book in English and ${langName(lang)}, so they read it in their own language. One tap, $5 off.`;if(vc)vc.total();showShip();};showPair();
  main.addEventListener("change",e=>{if(e.target.id==="voice-on")showShip();});
  let phP=null;if(g.spots&&window.HHPhotos){if(quickOn(g)){phP=true;HHPhotos.book=g.id;LAST_GIVEN=given;}else phP=photoPanel(document.getElementById("ph-panel"),g,given);HHPhotos.use(g.id,photoSpots(g));}if((!phP||g.own&&!g.team)&&document.getElementById("ded-file"))ded(g,given,full?bk:null);
  const edEl=document.getElementById("edition");
  if(edEl){const showEd=()=>{edEl.innerHTML=editionHtml(g,ed);document.getElementById("price-big").textContent=money(p1());document.getElementById("price-note").textContent=ed==="heirloom"?"Navy linen hardcover, 8.5 × 11 in":g.priceNote;document.getElementById("price-ship").textContent=shipLine(p1());};showEd();
    edEl.addEventListener("change",e=>{if(e.target.name==="ed"){ed=e.target.value;showEd();showPair();size.edition(ed==="heirloom");}});}
  const moreEl=document.getElementById("more");const showMore=()=>{moreEl.innerHTML=moreOk(g)?moreHtml(g,more):"";document.getElementById("price-big").textContent=money(p1());document.getElementById("price-ship").textContent=shipLine(p1());};showMore();
  moreEl.addEventListener("change",e=>{if(e.target.id==="more-on"){more=e.target.checked;showMore();showPair();}});
  const biEl=document.getElementById("bi");const showBi=()=>{biEl.innerHTML=biOk(g)?biHtml(g,bi,lang):"";};showBi();
  biEl.addEventListener("change",e=>{if(e.target.id==="bi-on"){bi=e.target.checked;showBi();showPair();}});
  biEl.addEventListener("click",e=>{const b=e.target.closest("[data-lang]");if(b){lang=b.dataset.lang;showBi();showPair();}});
  const wallEl=document.getElementById("wall");const showWall=()=>{if(shopHas("wall"))wallEl.innerHTML=wallHtml(g,wall);};showWall();
  wallEl.addEventListener("change",e=>{if(e.target.id==="wall-on"){wall=e.target.checked;showWall();showPair();}});
  const sv=document.getElementById("savep");sv.addEventListener("submit",e=>{e.preventDefault();const em=document.getElementById("save-email").value.trim(),msg=document.getElementById("save-msg");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){msg.textContent="Please type an email address like you@example.com.";document.getElementById("save-mails").innerHTML="";return;}
    msg.textContent="";document.getElementById("save-mails").innerHTML=saveMails(g,vars(g,given),em,giftUrl(g,given,need));});
  if(g.bulk)HHTeam.steps(pairEl,()=>copies,n=>{copies=famClamp(n);showPair();});
  else pairEl.addEventListener("change",e=>{if(e.target.name==="two"){pick=e.target.value;showPair();}if(e.target.id==="gcopy"){pick=e.target.checked?"0":"none";showPair();}if(e.target.id==="gcopy-n"){copies=+e.target.value;showPair();}
    if(e.target.id==="gship"){ship=e.target.checked;showPair();if(ship)document.getElementById("gnote").focus();}
    if(e.target.id==="sibcopy"){pick=e.target.checked?(g.sibIdx!=null?String(g.sibIdx):"sib"):"none";showPair();if(e.target.checked)document.getElementById("sib-name").focus();}});
  pairEl.addEventListener("input",e=>{if(e.target.id==="sib-name")sibName=e.target.value;
    if(e.target.id==="gnote"){note=e.target.value;document.getElementById("gnote-n").textContent=`Printed on a card inside their box. ${200-note.length} characters left.`;}});
  const hintSync=hint(g,given);const spAt=document.getElementById("split-at");if(spAt){let sub0=g.price;
    chipSync=sub=>{sub0=+(sub-(g.bulk?ext():0)).toFixed(2);splitSync();};
    showShip();spAt.innerHTML=splitHtml(g,()=>vars(g,given),()=>({base:sub0,copies:g.bulk?copies:0}),n=>{copies=famClamp(n);showPair();});document.dispatchEvent(new Event("hh-photo"));}showShip();
  const serEl=document.getElementById("series");const showSeries=()=>{if(serEl)serEl.innerHTML=seriesHtml(vars(g,given));};showSeries();
  if(g.mix)setTimeout(()=>famSwitch(g,given),0);
  document.getElementById("app").addEventListener("input",e=>{if(!e.target.closest("#mine,#mine-book"))return;
    const k=e.target.dataset.k;if(k){given[k]=e.target.value;bk.update(given);{/* the sample at the top of a phone */const t=document.querySelector(".p-sample-top");if(t&&t.hb)t.hb.update();}size.update();showPair();showSeries();document.getElementById("rv-link").href=revealUrl(g,given);document.getElementById("start-btn").href=sUrl();document.querySelectorAll("[data-start2]").forEach(a=>a.href=sUrl());dedSample(g,given);if(hintSync)hintSync();}
  });
}

/* "See your own team in it": under the sample and its button on phones, under the shop photo on computers. There the big sample is farther down, so the page goes to it with the box on top */
function teamTry(g,given){const mq=matchMedia("(max-width:860px)"),box=document.createElement("div"),hb=()=>{const t=mq.matches&&document.querySelector(".p-sample-top");return t||document.getElementById("hbook");};let seen=false;
  const place=()=>{const s=mq.matches?document.getElementById("start-btn"):seen?null:document.querySelector(".p-photo");if(s){if(s.nextElementSibling!==box)s.after(box);}else if(hb().previousElementSibling!==box)hb().before(box);};
  place();const turn=what=>{seen=true;place();const el=hb();if(el.hb)what==="cover"?el.hb.go(0):el.hb.seek(p=>p&&(p.t==="player"||p.t==="pair"));(mq.matches?el:box).scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});};
  if(!HHTeam.tryIt(box,g,()=>V(g,given),turn)){box.remove();return;}mq.addEventListener("change",place);}

/* ---------- the whole finished book (assets/book.js) ---------- */
const UPLOAD={coverWhat:"one drawing",coverBtn:"Add a drawing",coverDone:"Your drawing is on the cover. In a real book we clean it up but never redraw it.",doneAlt:"The same photo with crayon doodles drawn on it",doneSub:"Doodles drawn to fit your picture.",pageSub:"Right next to your child's own words."};
function fullBookHtml(g,given){
  const base=`${root}assets/books/${g.id}/`,u=Object.assign({},UPLOAD,g.upload);
  return `<section class="stack-lg look" id="look"><div class="stack"><h2>${HHBooks[g.id].sampleSpreads?"Look inside":"Look inside the whole book"}</h2><p class="notice">${HHBooks[g.id].sampleSpreads?"The first pages of a finished example":"Every page of a finished example"}, printed as an 8¼ × 8¼ in hardcover. ${esc(g.bookNote||"The family, the answers and the drawings are made up.")}</p></div>
   <div id="hbook"></div>
   <div class="hb-tools">
    ${(HHBooks[g.id].styles||HHBook.STYLES).length<2?"":`<div class="panel stack"><h3>Pick a style</h3><div class="seg" role="group" aria-label="Book style">${(HHBooks[g.id].styles||HHBook.STYLES).map((x,i)=>`<button type="button" data-style="${x[0]}" aria-pressed="${i===0}">${x[1]}</button>`).join("")}</div><p class="notice">Same words and pictures, two looks. You choose when you order.</p></div>`}
    <form class="panel stack" id="mine-book" onsubmit="return false"><h3>Try it with your names</h3><div class="fields">${g.fields.map((f,i)=>fieldHtml(f,given[f.k],"b"+i)).join("")}</div></form>
    ${g.spots&&window.HHPhotos?`<div class="panel stack"><h3>Try it with your own ${g.team?HHTeam.say(g).all:g.tales?"stories":g.crowd?"notes":g.mem?"memories":g.plot?"photos and words":"answers"}</h3><p class="notice">Tap any photo, or any underlined words, right on the pages. Everything stays on this device. Nothing is uploaded.</p></div>`:`<div class="panel stack"><h3>Try it with your photos</h3><p class="notice">Add up to 4 photos and ${esc(u.coverWhat)} to see them in the book. They stay on this device. Nothing is uploaded.</p>
     <div class="upl"><label class="btn ghost">Add photos<input type="file" id="up-photos" accept="image/jpeg,image/png,image/webp,image/gif" multiple></label><label class="btn ghost">${esc(u.coverBtn)}<input type="file" id="up-draw" accept="image/jpeg,image/png,image/webp,image/gif"></label><button type="button" class="btn ghost" id="up-reset" hidden>Start over</button></div>
     <p class="notice" id="up-note" aria-live="polite"></p></div>`}
   </div>
   ${g.fillDemo?`<div class="stack"><h3>How your photo becomes a page</h3><ol class="fill-demo">
    <li><img src="${base}${g.fillDemo.raw}.webp" alt="A plain family photo" loading="lazy"><b>1. You send a photo</b>Any phone photo works.</li>
    <li><img src="${base}${g.fillDemo.done}.webp" alt="${esc(u.doneAlt)}" loading="lazy"><b>2. We draw on it</b>${esc(u.doneSub)}</li>
    <li><div class="mini hb-book hb-${(HHBooks[g.id].styles||HHBook.STYLES)[0][0]}" id="fill-mini"></div><b>3. It's a page in the book</b>${esc(u.pageSub)}</li></ol></div>`:""}
  </section>`;
}
function fullBook(g,given){
  const bk=HHBook.mount(document.getElementById("hbook"),{book:HHBooks[g.id].sampleSpreads?Object.assign({},HHBooks[g.id],{whole:wholeOf(g,HHBooks[g.id]),spreads:HHBooks[g.id].spreads.slice(0,HHBooks[g.id].sampleSpreads)}):HHBooks[g.id],base:`${root}assets/books/${g.id}/`,vars:()=>vars(g,given),note:()=>artNote(g,vars(g,given)),own:ownPages(g),...pageChg(g,()=>given)});
  document.getElementById("hbook").hb=bk;const mini=document.getElementById("fill-mini");
  const renderMini=()=>{if(!mini)return;const pg=HHBooks[g.id].spreads.flat().find(p=>p.t==="photo"&&p.slot===0);
    if(pg)mini.innerHTML=HHBook.pageHtml(pg,vars(g,given),{book:HHBooks[g.id],base:`${root}assets/books/${g.id}/`},"r");};renderMini();
  const seg=[...document.querySelectorAll("[data-style]")];
  seg.forEach(b=>b.onclick=()=>{seg.forEach(x=>x.setAttribute("aria-pressed",x===b));bk.style(b.dataset.style);});
  const note=document.getElementById("up-note"),reset=document.getElementById("up-reset");
  const pages=()=>HHBooks[g.id].spreads.map((s,k)=>s.map((p,j)=>p.t==="photo"?{slot:p.slot,page:k*2-1+j}:null)).flat().filter(Boolean).sort((a,b)=>a.slot-b.slot);
  if(note)document.getElementById("up-photos").onchange=e=>{const f=[...e.target.files].filter(x=>/^image\//.test(x.type));if(!f.length)return;const n=bk.photos(f);
    const pg=pages().slice(0,n).map(x=>x.page);note.textContent=`Your ${n===1?"photo is":n+" photos are"} on page${n===1?"":"s"} ${pg.join(", ").replace(/, (\d+)$/," and $1")}, with sample doodles on top. In a real book, the doodles are drawn to fit each photo.`;reset.hidden=false;e.target.value="";};
  if(note)document.getElementById("up-draw").onchange=e=>{const f=e.target.files[0];if(!f||!/^image\//.test(f.type))return;bk.drawing(f);note.textContent=Object.assign({},UPLOAD,g.upload).coverDone;reset.hidden=false;e.target.value="";};
  if(note)reset.onclick=()=>{bk.reset();note.textContent="";reset.hidden=true;};
  return {update(){bk.update();renderMini();},dedication:f=>bk.dedication(f)};
}

/* ---------- look inside ---------- */
function lookInside(g){
  const im=document.getElementById("look-img"),cnt=document.getElementById("look-count"),th=[...document.querySelectorAll(".look-thumbs button")];
  let i=0;const go=n=>{i=(n+g.look)%g.look;im.src=`${root}assets/look/${g.id}-${i+1}.webp`;im.alt=`${g.name} sample, picture ${i+1} of ${g.look}`;cnt.textContent=`Picture ${i+1} of ${g.look}`;th.forEach((b,k)=>b.setAttribute("aria-current",k===i?"true":"false"));};
  document.getElementById("look-prev").onclick=()=>go(i-1);document.getElementById("look-next").onclick=()=>go(i+1);
  th.forEach(b=>b.onclick=()=>go(+b.dataset.i));
  const st=im.parentElement;st.tabIndex=0;st.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")go(i-1);if(e.key==="ArrowRight")go(i+1);});
  let x0=null;st.addEventListener("touchstart",e=>x0=e.touches[0].clientX,{passive:true});st.addEventListener("touchend",e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)go(i+(dx<0?1:-1));x0=null;});
  for(let k=2;k<=g.look;k++){const p=new Image();p.src=`${root}assets/look/${g.id}-${k}.webp`;}
  go(0);
}

/* ---------- the Start button: choose.html ----------
   Jian, Jan 1, 2027: the questions are gone ("unstable and confusing"). "Keep the start button ... give people the option to choose the occasions ... a very smooth pathway".
   First the occasion, then the books for it. Only a birthday (the age), a coach (the sport) and bedtime (the age) need one more tap, and the books are on that same page.
   Every step has its own address, so the Back button of a phone works: choose.html#birthday, #age-6, #coach, #bedtime/3-4, #parents/mom/two ... id = a shelf in SHELVES; an empty shelf stays out by itself.
   Line: [shelf, name, a few words under it, the heading of its page, its line there (else the shelf's own)]. */
const PICK_DAYS=[
 ["birthday","A birthday","One story for each age, 1 to 10","How old are they turning?","A funny story about the year they just had, with their name and face in it. One photo is enough."],
 ["baby","A new baby","For the one who just got here","Books for a new baby"],
 ["parents","Mother's Day or Father's Day","For Mom or Dad","Books for Mom or Dad"],
 ["couples","An anniversary or Valentine's Day","For the two of you","Books for two people","For a husband, a wife or a partner."],
 ["coach","The end of a season","For the coach, from the team","What does the team play?","A page for each kid on the team, from the whole team."],
 ["thanks","The end of a school year","For a teacher or a graduate","Books for teachers and graduates"]],
PICK_ANY=[
 ["bedtime","Bedtime","","How old is yours?","Finished stories for kids up to 10 who say they're not tired."],
 ["hard-things","Big feelings & firsts","","What's hard right now?"],
 ["siblings","Siblings","","Which one sounds like yours?","Two to five kids in one book, any mix of boys and girls. Everybody's name is in it."],
 ["grandparents","Grandparents","","Books for grandparents","For Grandma or Grandpa, or to read with the grandkids."],
 ["pets","A pet","","Books about a pet"],
 ["art","Art gallery","","A book of their own drawings"],
 ["jobs","Dream jobs","","What do they want to be?"],
 ["fairy-tales","Fairy tales","","Which fairy tale?"],
 ["family","The whole family","","Books for the whole family"],
 ["memory","Remembering somebody","","Remembering somebody"]];
const kidsWord=(b,g)=>{const bs=["no boys","one boy","two boys","three boys","four boys","five boys"][b],gs=["no girls","one girl","two girls","three girls","four girls","five girls"][g];return cap(b&&g?(g>b?`${gs} and ${bs}`:`${bs} and ${gs}`):b?bs:gs);};
const famKey=m=>[...m].sort().join("");
/* Buttons above the books that leave only the ones that fit (Jian, Jan 1, 2027: "give people a filter so they don't have to look through all the book titles and description"). It is a filter, never a quiz: every book shows until a button is tapped, one tap is enough, and a second tap takes it back.
   shelf: [[what the row is called, [[address word, button, its books]]]]. Bedtime gets its ages and the coaches their sports by themselves. Nothing fits all the buttons tapped? The page says so and offers to take a request (Jian: "always give the option to request").
   A button with a fourth entry shows only after the button it names: the boys and girls after the number of kids. Which book fits which kids comes from `mix` in gifts.js; voted-to-keep takes any two to five.
   A new book on one of these shelves needs a place in every row, except in a row marked true ("some" books only); tools/site-check (--only pick) says so if it has none. */
const PICK_BY={
 parents:[["It's for",[["mom","Mom",g=>g.fit.to.includes("mom")],["dad","Dad",g=>g.fit.to.includes("dad")]]],
  ["It's from",[["one","One child",g=>["same-age","stay-there","you-were-there"].includes(g.id)||mixHas(g,1)],...[["two","Two kids",2],["three","Three kids",3],["four","Four kids",4],["five","Five kids",5]].map(([k,n,c])=>[k,n,g=>mixHas(g,c)]),["grown","A grown child",["call-back"]]]],
  ["They are",[["two",2],["three",3],["four",4],["five",5]].flatMap(([of,c])=>[...Array(c+1).keys()].map(x=>[c-x,x]).sort((a,b)=>Math.min(...a)-Math.min(...b)||b[0]-a[0]).map(([b,g])=>{const k="b".repeat(b)+"g".repeat(g);return [k,kidsWord(b,g),x=>kidsFit(x,k),of];})),true]],
 baby:[["It's for",[["news","Telling the family",["nothing-to-see"]],["hello","Welcoming the baby",["first-everything","stork","clang","welcome-baby","big-sibling","bear-smaller"]],["bedtime","Bedtime",["other-sock","wave","first-big-bedtime"]],["birthday","The first birthday",["found-a-hand"]]]]],
 thanks:[["It's for",[["class","A school teacher",["everybodys-here","tell-you-something"]],["lessons","A dance, music or theater teacher",["again"]],["graduate","A graduate",["applause","far-youve-come"]],["work","Somebody leaving a job",["from-all-of-us"]]]]],
 bedtime:[["It's about",[["not-tired","Not being tired",["goodnight","goes-first","one-question","just-a-minute","eight-oh-one","heard-half"]],["far","Somebody far away",["goodnight-goes","goes-first"]],["sleepover","A sleepover at Grandma's",["old-house","big-bedtime"]],["three","Three stories in one",["big-bedtime","first-big-bedtime"]]],true]],
 "hard-things":[["It's about",[["dark","The dark or monsters",["night-shift","illustrator"]],["losing","Losing a game",["best-loser"]],["feelings","Big, loud feelings",["loudest-no"]],["school","Saying goodbye at school",["boring-day"]],["potty","The potty",["not-a-hat"]],["eating","Picky eating",["nervous-food"]],["shot","Getting a shot",["one-second-ouch"]]]]],
 siblings:[["It's for",[["all","All of them",["very-old","all-did-it","used-to-be-quiet","cant-find-shoe","each-other"]],["oldest","The oldest",["oldest-quits"]],["youngest","The youngest",["slowpoke"]],["cousins","Cousins",["cant-find-shoe"]],["parent","Mom or Dad, from the kids",["voted-to-keep"]]]]],
 couples:[["It's about",[["right","Who was right",["you-were-right","two-sides"]],["bed","Sharing a bed",["our-bed","you-asleep"]],["words","The words you made up",["our-words"]]]]],
 grandparents:[["It's about",[["far","Living far away",["has-feet"]],["sleepover","A sleepover at their house",["old-house"]],["rules","Breaking their own rules",["except"]],["aloud","Reading out loud",["a-pear"]],["stories","Their own stories",["grandpas-stories","in-my-words"]]]]],
 jobs:[["The job",[["doctor","Doctor",["doctor-now"]],["chef","Chef",["needs-something"]],["firefighter","Firefighter",["not-yet-hose"]],["police","Police officer",["lost-grown-ups"]]]]],
 family:[["It's about",[["words","The words you use",["our-words"]],["car","A long car ride",["starts-with-u"]],["trip","A trip",["family-epic"]]]]],
 pets:[["Their pet",[["dog","Dog",["not-a-rex","socks","our-pet"]],["cat","Cat",["what-cat","our-pet"]],["rabbit","Rabbit",["clover-happy"]],["guinea-pig","Guinea pig",["peanut"]],["dragon","Bearded dragon",["has-a-dragon"]],["missed","A pet who died",["step-over"]]]]]};
const kidsFit=(g,k)=>g.mix?g.mix.some(m=>famKey(m)===k):g.id==="voted-to-keep"&&k.length>1,mixHas=(g,n)=>g.mix?g.mix.some(m=>m.length===n):g.id==="voted-to-keep"&&n>1;
/* what was tapped goes along to the book: Mom or Dad, and who the kids are */
function famGiven(g,words){const dad=words.includes("dad"),who=dad?"Dad":words.includes("mom")?"Mom":"",k=words.find(w=>/^b*g*$/.test(w)),f=g.fields.find(x=>x.k==="Are"),i=k&&g.mix?g.mix.findIndex(m=>famKey(m)===k):-1,n={one:1,two:2,three:3,four:4,five:5},c=words.map(w=>n[w]).find(Boolean);
  return Object.assign(who?{Par:who,ParIs:dad?"A dad":"A mom",VoteFor:who,Grown:who,GrownIs:dad?"A dad":"A mom",Caller:who}:{},who&&g.id==="stay-there"?{Elder:who,ElderIs:dad?"A man":"A woman",Help:dad?"Mom":"Dad",HelpIs:dad?"A woman":"A man"}:{},f&&i>=0?{Are:f.opts[i]}:{},c>1?{SibCount:String(c)}:{});}
/* a story for one mix of kids says so on its first step, and where the others find theirs (Jian, Jan 1, 2027: "why can't i choose 3 boys or 3 girls here?") */
const MIX_NOTE={"own-room":["This story is about two who share a room and one who doesn't, so it needs two brothers and a sister, or two sisters and a brother.",[["three/bbb","Three boys"],["three/ggg","Three girls"],["","Another family"]]],
 "half-of":["This story is for two brothers or two sisters.",[["two/bg","One boy and one girl"],["three","Three kids"],["","Another family"]]],"one-of-each":["This story is for one girl and one boy.",[["two/bb","Two boys"],["two/gg","Two girls"],["three","Three kids"],["","Another family"]]]};
const mixNote=(g,given)=>{const m=!ES&&MIX_NOTE[g.id],who=/dad|man/i.test(given.ParIs||"")?"/dad":"";return m?`<p class="notice mix-note">${m[0]} Not yours? See the books for: ${m[1].map(([h,n])=>`<a href="${root}choose.html#parents${who}${h?"/"+h:""}">${n}</a>`).join(", ")}.</p>`:"";};
function pickBook(){
  const box=document.getElementById("pick");if(!box)return;
  const shelf=id=>SHELVES.find(s=>s.id===id),books=id=>onShelf(shelf(id)),has=p=>books(p[0]).length,all=[...PICK_DAYS,...PICK_ANY];
  const first=(window.HHSeason||{}).first||[],rank=p=>{const i=first.indexOf(p[0]);return i<0?9:i;},days=PICK_DAYS.filter(has).sort((a,b)=>rank(a)-rank(b)),any=PICK_ANY.filter(has);
  const face=id=>{const s=shelf(id),l=books(id);return (l.find(g=>g.id===s.pic)||l[0]).id;};
  const tile=([id,name,small])=>`<a class="pk-tile" href="#${id}"><img src="${root}assets/img/${face(id)}-sm.webp" alt="" width="640" height="480"><b>${esc(name)}</b><small>${esc(small)}</small></a>`;
  const line=([id,name])=>`<a class="pk-line" href="#${id}"><img src="${root}assets/img/${face(id)}-sm.webp" alt="" width="640" height="480" loading="lazy"><b>${esc(name)}</b></a>`;
  const cardOf=(g,sh,words)=>{const a=agesOf(g),age=a?`Ages ${a[0]} to ${a[1]}`:"",say=HOME_LINES[g.id]||g.pick||g.tagline,tag=sh==="coach"?"":sh==="bedtime"?age:g.gift||(/^For /.test(say)?age:g.forLine);
    return `<a class="s-card" href="${giftUrl(g,sh==="parents"&&words?famGiven(g,words):null,null)}"><div class="art">${pic(g)}</div>${tag?`<span class="for">${esc(tag)}</span>`:""}<h3>${esc(sh==="coach"?sportOf(g):g.name)}</h3><p>${esc(say)}</p><span class="price">${money(g.price)}${was(g)}</span></a>`;};
  const grid=(l,sh,words)=>l.map(g=>cardOf(g,sh,words)).join("")+(shelf(sh).extra||[]).map(x=>`<a class="s-card" href="${root}${x.href}"><div class="art">${img(x.pic,"","",true)}</div><h3>${esc(x.name)}</h3><p>${esc(x.line)}</p><span class="price">${x.price} <small>${esc(x.small)}</small></span></a>`).join("");
  const top=(h,p)=>`<div class="pk-top"><a class="pk-back" href="#">All occasions</a><h1 tabindex="-1">${esc(h)}</h1>${p?`<p class="lede">${esc(p)}</p>`:""}</div>`;
  const sportOf=g=>g.name.replace(/^Thank You, | Coach$/g,"");
  /* the rows of one collection, without buttons for books that are hidden now: {name, some, opts:[{k, name, of, ids}]} */
  const rowsOf=(id,s,l)=>[...(s.ages?[["Age",s.ages.map(([a,b])=>[`${a}-${b}`,`${a} to ${b}`,g=>agesOf(g)&&agesOf(g)[0]<=b&&agesOf(g)[1]>=a])]]:[]),...(s.sport?[["Sport",l.map(g=>[g.id.replace(/^coach-/,""),sportOf(g),[g.id]])]]:[]),...(PICK_BY[id]||[])]
    .map(([name,opts,some])=>({name,some,opts:opts.map(([k,n,w,of])=>({k,name:n,of,ids:l.filter(g=>typeof w==="function"?w(g):w.includes(g.id)).map(g=>g.id)})).filter(o=>o.ids.length||o.of)})).filter(r=>r.opts.length>1);
  const filterBox=rows=>rows.length?`<div class="pk-filter">${rows.map((r,i)=>`<div class="pk-row"><span id="pk-r${i}">${esc(r.name)}</span><div class="chips${r.name==="Age"?" pk-ages":""}" role="group" aria-labelledby="pk-r${i}"${r.some?" data-some":""}>${r.opts.map(o=>`<button type="button" data-f="${i}" data-k="${o.k}" aria-pressed="false">${esc(o.name)}</button>`).join("")}</div></div>`).join("")}<p class="pk-count"><span role="status"></span> <button type="button" class="linkish" data-all hidden>Show all</button></p></div>`:"";
  /* picked = the chosen button of each row */
  function filterWork(id,rows,l,words){
    const bs=[...box.querySelectorAll("[data-f]")],books=box.querySelector(".pk-grid"),count=box.querySelector(".pk-count span"),clear=box.querySelector("[data-all]"),picked=rows.map(r=>{const o=r.opts.find(o=>words.includes(o.k));return o?o.k:"";});
    const opt=b=>rows[+b.dataset.f].opts.find(o=>o.k===b.dataset.k),fit=p=>l.filter(g=>rows.every((r,i)=>!p[i]||r.opts.find(o=>o.k===p[i]).ids.includes(g.id)));
    const show=()=>{rows.forEach((r,i)=>{const o=r.opts.find(o=>o.k===picked[i]);if(o&&o.of&&!picked.includes(o.of))picked[i]="";});
      const f=fit(picked),on=picked.some(Boolean);books.innerHTML=f.length?grid(f,id,picked):`<div class="pk-none"><h2>No book for that yet</h2><p>Nothing we have fits everything you tapped. Take one back, or tell us what you need below.</p></div>`;
      bs.forEach(b=>{const i=+b.dataset.f,k=b.dataset.k,me=picked[i]===k;b.setAttribute("aria-pressed",me);b.hidden=!!opt(b).of&&!picked.includes(opt(b).of);});
      box.querySelectorAll(".pk-row").forEach(r=>r.hidden=!r.querySelector("button:not([hidden])"));
      count.textContent=on?`${f.length||"None"} of ${l.length} books`:`${l.length} books`;clear.hidden=!on;};
    const go=()=>{show();put("#"+[id,...picked.filter(Boolean)].join("/"));};
    bs.forEach(b=>b.addEventListener("click",()=>{const i=+b.dataset.f;picked[i]=picked[i]===b.dataset.k?"":b.dataset.k;go();}));
    clear.addEventListener("click",()=>{picked.fill("");go();bs[0].focus({preventScroll:true});});show();}
  /* every collection takes a request for a book we don't have (Jian, Jan 1, 2027). The subject says where they were and what they had tapped. It never promises that we make it. */
  const wish=`<div class="pk-ask pk-wish">${requestBox({line:"Don't see the right one? Tell us what you were hoping for.",button:"Request a book",title:"A book you'd like us to make",hint:"Who is it for, and what should it be about?"})}</div>`;
  const wishWork=name=>bookAsk(box.querySelector(".pk-wish"),()=>{const t=[...box.querySelectorAll('.pk-filter [aria-pressed="true"]')].map(b=>b.textContent);return {subject:`A book request: ${name}${t.length?` (${t.join(", ")})`:""}`.slice(0,120),got:"We got your request."};});
  const end=`<p class="pk-end">Not what you're looking for? <a href="#">Pick another occasion</a>, <a href="${root}index.html#gifts">see every book</a> or <a href="${root}contact.html">ask us</a>.</p>`;
  const put=h=>history.replaceState(history.state,"",h);
  /* links from before, and from other pages: choose.html?occ=... */
  const OCC={birthday:"birthday",baby:"baby",graduation:"thanks",schoolyear:"thanks",teacher:"thanks",anniversary:"couples",valentines:"couples",mothers:"parents",fathers:"parents",grandparent:"grandparents",pet:"pets",memorial:"memory",holidays:"holidays"},occ=OCC[new URLSearchParams(location.search).get("occ")];
  if(occ&&!location.hash)put(location.pathname+"#"+occ);
  let fromStart=false;
  function draw(move){
    const m=/^#(?:age-(\d{1,3})|([a-z-]+?)(?:[-/](\d+-\d+))?((?:\/[\w-]+)*))$/.exec(location.hash)||[],age=m[1]!==undefined&&+m[1]<=OLDEST?+m[1]:null,id=age!==null?"birthday":m[2],p=all.find(x=>x[0]===id&&has(x));
    openAge=null;
    if(id==="holidays")box.innerHTML=top("Who's on your list?","Take them one person at a time.")+`<div class="pk-lines">${[["for-kids","Kids"],["parents","Mom & Dad"],["couples","Your partner"],["grandparents","Grandparents"],["siblings","Brothers and sisters"],["baby","A new baby"],["family","The whole family"],["pets","A child with a pet"]].map(([k,n])=>k==="for-kids"?line(["bedtime","Kids"]):books(k).length?line([k,n]):"").join("")}</div>${wish}${end}`;
    else if(!p)box.innerHTML=`<div class="pk-top"><h1 tabindex="-1">What's the book for?</h1><p class="lede">Pick one. The books for it come next.</p></div><nav class="pk-tiles" aria-label="Occasions">${days.map(tile).join("")}</nav>
      <h2 class="pk-h">No special day? Also good.</h2><nav class="pk-lines" aria-label="Without an occasion">${any.map(line).join("")}</nav>${wish}<p class="pk-end"><a href="${root}index.html#gifts">See every book</a></p>`;
    else{const l=books(id),s=shelf(id),head=top(p[3],p[4]||s.line);
      if(id==="birthday"){box.innerHTML=`${head}<div class="pk-turn"><div>${agePicker()}</div><div class="turn-out"><div aria-live="polite"><h2 class="turn-h" hidden></h2><p class="ad-line" hidden></p></div><div class="s-row"></div></div></div>${wish}${end}`;
        const el=box.querySelector(".pk-turn"),on=()=>{const d=el.querySelector(".age-dial");put(d.classList.contains("on")?`#age-${el.querySelector("#age-range").value}`:"#birthday");};
        /* before an age is tapped, the whole collection, youngest first */
        agePick(el,el.querySelector(".s-row"),()=>l.filter(turning).sort((a,b)=>turning(a)-turning(b)).map(g=>shelfCard(g)).join(""));["click","input","pointerup"].forEach(e=>el.addEventListener(e,x=>{if(!x.target.closest("a"))on();}));if(age!==null)openAge(age);}
      else{const rows=rowsOf(id,s,l);box.innerHTML=`${head}${filterBox(rows)}<div class="pk-grid">${rows.length?"":grid(l,id)}</div>${s.sport?`<div class="pk-ask">${requestBox({line:"Playing something else? Tell us which sport, and we’ll see what we can do.",button:"Request a sport",title:"A coach book for another sport",hint:"How many kids are on the team, and when is the season over?",first:`<label class="fld"><span>Which sport?</span><input type="text" name="sport" maxlength="40" autocomplete="off" placeholder="Water polo" required></label>`})}</div>`:wish}${end}`;if(rows.length)filterWork(id,rows,l,[m[3],...(m[4]||"").split("/")].filter(Boolean));if(s.sport)sportAsk(box);}}
    if(box.querySelector(".pk-wish"))wishWork(p?p[1]:id==="holidays"?"The holidays":"Start page");
    if(move){scrollTo(0,0);box.querySelector("h1").focus({preventScroll:true});}
    const was0=fromStart;fromStart=!p&&id!=="holidays";
    /* "All occasions" goes back one step when that is where they came from, so the Back button never runs in circles */
    box.querySelectorAll('a[href="#"]').forEach(a=>a.addEventListener("click",e=>{e.preventDefault();if(was0&&move)history.back();else{put(location.pathname);draw(true);}}));}
  addEventListener("hashchange",()=>draw(true));draw(false);
}
/* ---------- Sample order confirmation, with "Give $10, get $10" ---------- */
function thanks(){
  if(document.body.dataset.page!=="thanks")return;
  if(window.HHDraft)HHDraft.clear(new URLSearchParams(location.search).get("gift"));/* ordered: nothing waits any more */
  const qs=new URLSearchParams(location.search);
  const g=G.find(x=>x.id===qs.get("gift"))||G[0];const given={};g.fields.forEach(f=>{if(qs.has(f.k))given[f.k]=qs.get(f.k);});
  const to=REVEAL_TO[g.id](vars(g,given));
  const hero=HERO[g.id],nx=nextFor(g,given);
  let from="",heir=heirOk(g)&&qs.get("ed")==="heirloom",copy=!!g.gcopy&&qs.get("two")==="copy",nh=hero&&qs.get("two")==="hero"?(qs.get("hero2")||""):null;const px=/^p\d$/.test(qs.get("two")||"")&&g.pair[+(qs.get("two")||"").slice(1)]?addOn(g):0;const kidName=vars(g,given).Kid||"your child";
  const total=()=>(heir?HEIR:g.price)+(copy?addOn(g):0)+(nh!==null?addOn(g):0)+px;
  const msg=code=>`I just made a book for ${to} with Chimney Books and I can't wait to give it. Here's $${REF} off if you want to make one: chimneybooks.com/r/${code.toLowerCase()}`;
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="pp" id="pp" aria-labelledby="pp-h"><div class="pp-head"><span class="eyebrow">Right after payment, before the receipt</span><h2 id="pp-h">Your order is paid. One more thing?</h2><p class="notice">One tap adds it to the same order, on the same card. Nothing to type again.</p></div><div class="pp-offers" id="pp-offers"></div><p class="notice">A sample of the step that shows right after checkout. Nothing is charged.</p></section>
  <section class="hero rv-hero"><div class="stack"><span class="eyebrow">Sample order confirmation</span><h1>Thank you. We've started on your book.${J(g," You can sit down now.","")}</h1>
   <p class="lede">Next, we email you the link for the questions. You'll see every page before we print, and you can change anything once for free.</p></div></section>
  <section class="ty-grid">
   <div class="panel stack"><h3>Your order</h3><dl class="facts ty-facts"><div><dt>Gift</dt><dd>${esc(g.name)}</dd></div><div><dt>For</dt><dd>${esc(to)}</dd></div><div><dt>Next</dt><dd>Your questions link, by email</dd></div><div><dt>Total</dt><dd id="ty-total"></dd></div></dl>
    <p class="notice">While it's being made: <a href="${revealUrl(g,given)}">print your free "on its way" card</a> to give on the day.</p><p class="notice">When they open it: <a href="${root}reaction.html">film the moment, post it as an ad, and get $${RX} back</a>.</p></div>
   <div class="panel stack ref" id="ref"><span class="eyebrow">Give $${REF}, get $${REF}</span><h2>Know someone with a birthday coming up?</h2>
    <p>Share your code. They get $${REF} off their first book. When they order, you get $${REF} off your next one, like the copy for Grandma.</p>
    <label class="fld"><span>Your first name, for your code</span><input type="text" id="ref-name" maxlength="20" autocomplete="off" placeholder="Jamie"></label>
    <div id="ref-code"></div>
    <label class="fld"><span>A message you can send</span><textarea id="ref-msg" rows="5" readonly></textarea></label>
    <div class="upl"><button type="button" class="btn" id="ref-copy">Copy the message</button><button type="button" class="btn ghost" id="ref-share" hidden>Share</button></div>
    <p class="notice" id="ref-note" aria-live="polite">A sample. On the real site the code is made for your order. Nothing here is saved or sent.</p></div></section>
  <section class="panel stack bday" id="bday"${g.team||g.id==="our-pet"||g.id==="in-loving-memory"||g.id==="welcome-baby"?" hidden":""}><span class="eyebrow">One quick question</span><h2>When's ${esc(kidName)}'s birthday?</h2>
   <p>We'll email you once a year, 3 weeks before it, with the next book in the series. That's all we send. Unsubscribe anytime.</p>
   <div class="save-row"><label class="fld"><span>Birthday</span><input type="date" id="bday-date" max="${iso(today())}"></label><button type="button" class="btn" id="bday-save">Remind me</button></div>
   <p class="notice" id="bday-msg" aria-live="polite">Optional. A sample. On the real site this is saved with your order. Nothing here is saved or sent.</p><div id="bday-mail"></div></section>
  ${nx||hero?`<section class="stack-lg nx" id="next"><h2>What's next</h2><div class="nx-grid">${nx?`<a class="panel nx-card" href="${nx.href}"><span class="eyebrow">The next chapter</span><b>${esc(nx.title)}</b><span>${esc(nx.line)}</span><span class="nx-go">Start it</span></a>`:""}${hero?`<a class="panel nx-card" href="${startUrl(g,Object.assign({},given,{[hero[0]]:""},hero[0]==="Kid"?{Age:""}:{}))}"><span class="eyebrow">Same story, new hero</span><b>Make it again for ${HERO_WHO[hero[0]]}</b><span>Your book stays set up. Change one name and we make it again, any time.${J(g," Fair is fair.","")}</span><span class="nx-go">Make another</span></a>`:""}</div></section>`:""}
  <section class="stack-lg"><h2>How the $${REF} works</h2><ol class="how">
   <li><b>Share your code</b><span>Text it, post it, or let the "on its way" card carry it. The card can print it on the inside.</span></li>
   <li><b>They save $${REF}</b><span>On their first book, any gift. It works together with $5 off extra books.</span></li>
   <li><b>You save $${REF}</b><span>The day their order goes in, $${REF} off your next book lands in your email. No limit.</span></li></ol></section>
</div>`;
  const show=()=>{const c=refCode(from);document.getElementById("ref-code").innerHTML=refHtml(c);document.getElementById("ref-msg").value=msg(c);};show();
  const offer=(id,on,title,sub,add,pic)=>`<div class="pp-offer${on?" on":""}">${pic}<div><b>${title}</b><small>${sub}</small></div>${on?`<span class="pp-done">Added</span>`:`<button type="button" class="btn" data-pp="${id}">Add it, ${add}</button>`}</div>`;
  const showPP=()=>{const t=total(),f=shipFee(t),aw=copy&&qs.get("ship")==="1"?SHIP2:0;
    document.getElementById("pp-offers").innerHTML=(heirOk(g)?offer("heir",heir,"Make it an Heirloom","Navy linen cover, their name in gold foil on the spine, larger 8.5 × 11 in pages.","+"+money(HEIR-g.price),`<span class="linen" aria-hidden="true"><i></i></span>`):"")+
      (hero?`<div class="pp-offer pp-hero${nh!==null?" on":""}"><span class="pp-ic" aria-hidden="true">+1</span><div><b>Same story, new hero</b><small>${heroLine(hero).replace(/\.$/,", $5 off.")} ${hero[1]}</small>${nh!==null?"":`<input type="text" id="pp-hero" maxlength="40" autocomplete="off" placeholder="Their name" aria-label="New hero's name">`}</div>${nh!==null?`<span class="pp-done">Added${nh.trim()?" for "+esc(nh.trim()):""}</span>`:`<button type="button" class="btn" data-pp="hero">Add it, +${money(addOn(g))}</button>`}</div>`:"")+
      offer("copy",copy,`A second copy for ${esc(vars(g,given).CopyShort||"Grandma & Grandpa")}`,"The same book, $5 off. Two books ship free.","+"+money(addOn(g)),g.photo?img(g.id,"",null,true):"");
    document.getElementById("ty-total").textContent=money(t+f+aw)+(f+aw?` with ${money(f+aw)} shipping`:", free shipping");};showPP();
  document.getElementById("pp-offers").addEventListener("click",e=>{const b=e.target.closest("[data-pp]");if(!b)return;if(b.dataset.pp==="heir")heir=true;else if(b.dataset.pp==="hero"){const i=document.getElementById("pp-hero");nh=i?i.value:"";}else copy=true;showPP();});
  document.getElementById("ref-name").addEventListener("input",e=>{from=e.target.value;show();});
  const note=document.getElementById("ref-note");
  document.getElementById("ref-copy").onclick=()=>{const t=document.getElementById("ref-msg").value;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>note.textContent="Copied. Paste it into a text or a post.",()=>{document.getElementById("ref-msg").select();note.textContent="Select the message and copy it.";});};
  document.getElementById("bday-save").onclick=()=>{const v=document.getElementById("bday-date").value,out=document.getElementById("bday-mail"),msg=document.getElementById("bday-msg");
    const d=parse(v);if(!d){msg.textContent="Pick the date first.";out.innerHTML="";return;}
    const t=today();let next=new Date(t.getFullYear(),d.getMonth(),d.getDate(),12);if(next<t)next=new Date(t.getFullYear()+1,d.getMonth(),d.getDate(),12);
    const turns=next.getFullYear()-d.getFullYear();
    const next1=turns>10?null:booksAt(turns).find(x=>x.fields.some(f=>f.k==="Kid"));
    if(!next1){msg.textContent=turns>10?`Our birthday books go up to 10, and ${kidName} is past that. Nothing to remind you about.`:`The book for turning ${turns} isn't ready yet, so there's nothing to remind you about.`;out.innerHTML="";return;}
    let send=new Date(next);send.setDate(send.getDate()-21);const soon=send<t;if(soon)send=t;
    const title=plain(fill(next1.short||next1.name,{Kid:kidName})).replace(/\bSam\b/,kidName==="your child"?"Sam":kidName);
    msg.textContent=soon?`That's less than 3 weeks away, so this year's email would go out today.`:`Saved for the sample. The email goes out ${fmt(send)}, 3 weeks before ${kidName} turns ${turns}.`;
    out.innerHTML=`<div class="mail"><span class="mail-tag">${fmt(send)}</span><b class="mail-subj">${kidName} turns ${turns} on ${fmt(next)}. Make ${esc(title)}?</b><div class="mail-body"><p>${esc(next1.pick||next1.tagline)}.</p><p><a class="btn" href="${giftUrl(next1,{Kid:kidName==="your child"?"":kidName,Age:String(turns)},null)}">Make ${esc(title)}</a></p><p class="mail-small">One email a year, unsubscribe anytime.</p></div></div>`;};
  const sh=document.getElementById("ref-share");if(navigator.share){sh.hidden=false;sh.onclick=()=>navigator.share({text:document.getElementById("ref-msg").value}).catch(()=>{});}
}

/* ---------- Who are the kids? One tap to the story for this mix of kids. Most common US families first (Jian, Dec 25): number of children from the Census Bureau (households with related children under 18, 2019), boys and girls from 512 boys in 1,000 births ---------- */
const draftQ=/[?&]draft=1/.test(location.search);
/* looking at a hidden book: the way to its order steps keeps ?draft=1, or start.html would not know the book and open another one */
if(draftQ)document.addEventListener("click",e=>{const l=e.target.closest&&e.target.closest("a[href]");if(!l||l.origin!==location.origin||!/\/(start|gifts\/[\w-]+)\.html$/.test(l.pathname)||/[?&]draft=1/.test(l.search))return;l.search+=(l.search?"&":"?")+"draft=1";},true);
function famBook(k,who){const by=id=>G.find(g=>g.id===id),dad=who==="Dad";
  if(k.length===1){const g=by("stay-there");return g?{g,given:{Elder:who,Kid:k==="g"?"Nora":"Theo",Sex:k==="g"?"Girl":"Boy",ElderIs:dad?"A man":"A woman",Help:dad?"Mom":"Dad",HelpIs:dad?"A woman":"A man"}}:{g:by("in-my-words"),given:{Rel:who}};}
  const g=G.find(x=>x.mix&&(!x.trio||x.fam)&&x.mix.some(m=>famKey(m)===k));if(!g)return {g:by("voted-to-keep"),given:{VoteFor:who,SibCount:String(k.length)}};
  const f=g.fields.find(x=>x.k==="Are");return {g,given:Object.assign({Par:who,ParIs:dad?"A dad":"A mom"},f?{Are:f.opts[g.mix.findIndex(m=>famKey(m)===k)]}:{})};}
function famHtml(who,k,l){const {g,given}=famBook(k,who),o=V(g,given),u=giftUrl(g,given,null),story=g.sample&&g.sample.title;
  return `${g.draft?`<div class="fam-cover"><b>${esc(plain(fill(story||g.name,o)))}</b></div>`:`<img class="fam-pic" src="${root}assets/img/${g.id}-sm.webp" alt="" width="640" height="480">`}<div class="stack"><p class="notice">For ${l.toLowerCase()}</p><h3>${esc(plain(fill(story||g.name,o)))}</h3><p>${esc(plain(fill(g.tagline,o)))}</p><p class="notice">${g.id==="voted-to-keep"?"Works for any mix of boys and girls. ":""}${money(g.price)}, hardcover. You type their real names next.</p><div><a class="btn" href="${u}${draftQ?(u.includes("?")?"&":"?")+"draft=1":""}">See the book</a></div></div>`;}
const famStep=(b,g,max=5)=>[["b","Boys",b],["g","Girls",g]].map(([k,l,n])=>`<div class="fam-n" role="group" aria-label="${l}"><span>${l}</span><button type="button" data-fam="${k}" data-d="-1" aria-label="One ${k==="b"?"boy":"girl"} fewer"${n<1||b+g<2?" disabled":""}>\u2212</button><b aria-live="polite">${n}</b><button type="button" data-fam="${k}" data-d="1" aria-label="One ${k==="b"?"boy":"girl"} more"${b+g>=max?" disabled":""}>+</button></div>`).join("");
/* the counter: draw(b,g) shows what fits this family */
function famCount(box,b,g,draw,max){const row=box.querySelector(".fam-row"),out=box.querySelector(".fam-out"),show=()=>{row.innerHTML=famStep(b,g,max);out.innerHTML=draw("b".repeat(b)+"g".repeat(g),kidsWord(b,g));};show();
  row.addEventListener("click",e=>{const t=e.target.closest("[data-fam]");if(!t||t.disabled)return;const d=+t.dataset.d,k=t.dataset.fam;if(k==="b")b+=d;else g+=d;show();const same=row.querySelector(`[data-fam="${k}"][data-d="${d}"]`);(same.disabled?row.querySelector("button:not([disabled])"):same).focus();});}
function famPick(who){const box=document.getElementById("fam");if(!box)return;
  box.innerHTML=`<div class="stack"><h2>How many boys? How many girls?</h2><p class="notice">Tell us who the kids are, and we'll show you the book for your family, with ${who} in it.</p></div><div class="fam-row"></div><div class="fam-out"></div>`;
  famCount(box,1,1,(k,l)=>famHtml(who,k,l));}
/* on the page of a family book: another number of kids leads to that family's book */
/* the same counter for a Family Epic trip: as many children as the book is drawn for, and then who is the oldest */
function trioSwitch(g,given,box,form){const F=g.fields.find(f=>f.k==="Are"),a=form.querySelector('[data-k="Are"]'),m=mixOf(g,given.Are||F.def),n=c=>m.filter(x=>x===c).length;
  const most=Math.max(...g.mix.map(x=>x.length)),full=k=>k.length<most?"":`<p class="notice">This ${g.fam?"story is for":"book is drawn for up to"} ${WORDS[most].toLowerCase()} kids. Have more? <a href="${root}contact.html">Write to us</a>.</p>`;
  const set=v=>{if(a.value!==v){a.value=v;a.dispatchEvent(new Event("input",{bubbles:true}));}};
  famCount(box,n("b"),n("g"),(k,w)=>{const l=F.opts.filter((_,i)=>famKey(g.mix[i])===k);/* fam:true = a story for one number of kids: another number leads to that family's book */if(!l.length)return famHtml(/dad|man/i.test(given.ParIs||"")?"Dad":"Mom",k,w);if(!l.includes(a.value))set(l[0]);
    return (l.length<2?"":`<div class="fam-ord" role="group" aria-label="Who is the oldest?"><span>Oldest first</span>${l.map(x=>`<button type="button" data-are="${esc(x)}" aria-pressed="${x===a.value}">${esc(x)}</button>`).join("")}</div>`)+full(k);},most);
  box.addEventListener("click",e=>{const t=e.target.closest("[data-are]");if(!t)return;set(t.dataset.are);box.querySelectorAll("[data-are]").forEach(x=>x.setAttribute("aria-pressed",x===t));});sibFields();}
function famSwitch(g,given){const box=document.getElementById("fam-sw");if(!box)return;if(g.trio)return trioSwitch(g,given,box,document.getElementById("mine"));const mine=()=>famKey(mixOf(g,given.Are)),m=mine(),n=c=>m.split(c).length-1;
  famCount(box,n("b"),n("g"),(k,l)=>{const i=g.mix.findIndex(x=>famKey(x)===k),a=document.querySelector('#mine [data-k="Are"]');
    if(i>=0){if(a&&k!==mine()){a.value=g.fields.find(f=>f.k==="Are").opts[i];a.dispatchEvent(new Event("input",{bubbles:true}));}return `<p class="notice">${l}: this is your book.</p>`;}const o=V(g,given),dad=o.pp==="dad",f=famBook(k,dad?"Dad":"Mom");if(!f.g)return "";
    if(f.given.Par)f.given.Par=o.Par;const u=giftUrl(f.g,f.given,null);return `<p class="notice">${l}: your book is <b>${esc(plain(fill(f.g.sample&&f.g.sample.title||f.g.name,V(f.g,f.given))))}</b>.</p><a class="btn" href="${u}${draftQ?(u.includes("?")?"&":"?")+"draft=1":""}">Go to it</a>`;});}
/* ---------- All About Mom: the Mother's Day edition of In My Words ---------- */
const MOM_Q=[["What is {Rel} really good at?","“Finding my shoes. And braids. And knowing I'm sad before I say it.”"],["What does {Rel} say the most?","“Did you brush your teeth?” And “I love you more.”"],
 ["If {Rel} were an animal, what would she be?","“A mama bear. But a soft one.”"],["What is {Rel}'s favorite food?","“Coffee. Is coffee a food? Then pancakes.”"],
 ["How old is {Rel}?","“Twenty-five. Or forty. One of those.”"],["What makes {Rel} laugh?","“When Dad sings in the car. Not the good kind of singing.”"],
 ["What would you give {Rel} if you could give her anything?","“A whole day where nobody needs anything.”"],["How much do you love {Rel}?","“More than all the tulips in the world. And the dirt.”"]];
const MOM_MORE=["What is {Rel}'s job?","What does {Rel} do when you're asleep?","Where is {Rel}'s favorite place?","What is {Rel} scared of?","What's the best thing {Rel} ever made?","What do you and {Rel} do on rainy days?","What would {Rel} be in a superhero movie?","What do you want to tell {Rel} right now?"];
/* the cover as it starts out: their title, and an empty window for the child's drawing */
const bareCover=o=>`<div class="hb-book hb-crayon md-book"><div class="hb-spread one">${HHBook.pageHtml({t:"cover",pk:"cover",by:"Words and drawings by {Kid}, age {Age}"},o,{book:{kidArt:true,title:"All About {Rel}"},base:"",own:{real:true,url:()=>"",has:()=>"",photo:(k,h)=>h}},"r")}</div></div>`;
/* ---------- All About Dad: the Father's Day edition of In My Words ---------- */
const DAD_Q=[["What is {Rel} really good at?","“Fixing stuff. Finding the remote. Piggyback rides, but only three.”"],["What does {Rel} say the most?","“Five more minutes.” And “Who wants pancakes?”"],
 ["If {Rel} were an animal, what would he be?","“A bear. The sleepy kind, on the couch.”"],["What is {Rel}'s favorite food?","“Hot sauce. On everything. Even eggs.”"],
 ["How old is {Rel}?","“Like a hundred. No, thirty-nine.”"],["What makes {Rel} laugh?","“His own jokes. Every single time.”"],
 ["What would you give {Rel} if you could give him anything?","“A nap that nobody wakes him up from.”"],["How much do you love {Rel}?","“To the moon and back, and then around the moon one more time.”"]];
const DAD_MORE=["What is {Rel}'s job?","What does {Rel} do on Saturdays?","What is {Rel}'s favorite song?","What is {Rel} scared of?","What's the best thing {Rel} ever fixed?","What do you and {Rel} do outside?","What would {Rel} be in a superhero movie?","What do you want to tell {Rel} right now?"];
/* other questions a family can swap in ("Change the question") */
const taleQ=()=>ES?["El peor lío en que se metió {Elder}","Lo más valiente que ha hecho {Elder}","Cómo era la escuela para {Elder}","Algo que {Elder} nunca le contó a nadie","Un amigo en quien {Elder} todavía piensa","Una receta, y quién se la enseñó a {Elder}","Lo que {Elder} quería ser de grande","El día en que nació {Grandkid}"]:["The most trouble {Elder} ever got into","The bravest thing {Elder} ever did","What school was like for {Elder}","Something {Elder} never told anyone","A friend {Elder} still thinks about","A recipe, and who taught it to {Elder}","What {Elder} wanted to be","The day {Grandkid} was born"];
const moreQ=o=>ES?["¿En qué trabaja {Rel}?","¿Qué hace {Rel} mientras duermes?","¿Cuál es la comida favorita de {Rel}?","¿A qué le tiene miedo {Rel}?","¿Qué es lo mejor que ha hecho {Rel}?","¿Qué hacen juntos cuando llueve?","Si {Rel} tuviera superpoderes, ¿cuáles serían?","¿Qué le regalarías a {Rel} si pudieras darle cualquier cosa?"]:(o.he==="she"?MOM_MORE:DAD_MORE).slice(0,7).concat(["What is {Rel}'s favorite food?",`What would you give {Rel} if you could give ${o.he==="she"?"her":"him"} anything?`]);
const PARENT_PAGES={
 mothers:{who:"Mom",rels:["Mom","Grandma"],kid:"Ava",Q:()=>MOM_Q,MORE:()=>MOM_MORE,eyebrow:"Mother's Day, Sunday, May 9",h1:"All About Mom",
  lede:"The Mother's Day edition of In My Words. Your kids answer twelve questions about her. Every answer goes in the book exactly as they said it, even how old they think she is, next to their own drawings and your photos. Ask our questions or your own.",
  two:"one for Mom, one for Grandma",her:"her",helper:true},
 fathers:{who:"Dad",rels:["Dad","Grandpa"],kid:"Leo",Q:()=>DAD_Q,MORE:()=>DAD_MORE,eyebrow:"Father's Day, Sunday, June 20",h1:"All About Dad",
  lede:"The Father's Day edition of In My Words. Your kids answer twelve questions about him. Every answer goes in the book exactly as they said it, even how old they think he is, next to their own drawings and your photos. Ask our questions or your own.",
  two:"one for Dad, one for Grandpa",her:"him",helper:false}};
function mothers(){
  const P=PARENT_PAGES[document.body.dataset.page];if(!P)return;
  const g=G.find(x=>x.id==="in-my-words");
  /* In My Words is hidden: the page shows our finished stories for Mom or Dad */
  /* a book that is only for one of them stays off the other one's page */
  if(!g){const l=onShelf(SHELVES.find(s=>s.id==="parents")).filter(x=>!x.fit||!x.fit.occ.some(d=>d==="mothers"||d==="fathers")||x.fit.occ.includes(document.body.dataset.page));
    document.getElementById("app").innerHTML=`<div class="wrap"><section class="stack" style="padding-top:36px"><span class="eyebrow">${P.eyebrow}</span><h1>Books for ${P.who}</h1>
     <p class="lede">Funny stories with ${P.who} in them, and the kids, by name. We wrote them. You only have to say who lives at your house.</p></section>
    <section class="stack-lg" id="fam"></section>
    <section class="stack-lg"><div class="stack"><h2>All our books for ${P.who}</h2><p class="notice">Any two are ${money(pairTotal(l[0]))} and ship free: ${P.two}.</p></div><div class="cards">${l.map(card).join("")}</div></section></div>`;
    famPick(P.who);return;}
  const given={Rel:P.who,Kid:P.kid,Age:"6",Ttl:"All About"};const Q=P.Q();
  const bookObj={title:"All About {Rel}",spreads:[[],[{t:"qa",q:Q[0][0],a:Q[0][1]},{t:"qa",q:Q[1][0],a:Q[1][1]}],[{t:"qa",big:true,q:Q[2][0],a:Q[2][1]},{t:"qa",big:true,q:Q[3][0],a:Q[3][1]}],
    [{t:"qa",big:true,q:Q[4][0],a:Q[4][1]},{t:"qa",q:Q[5][0],a:Q[5][1]}],[{t:"qa",q:Q[6][0],a:Q[6][1]},{t:"qa",big:true,q:Q[7][0],a:Q[7][1]}]]};
  const ctx={book:bookObj,base:"",photos:[]};
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero md-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">${P.eyebrow}</span><h1>${P.h1}</h1>
   <p class="lede">${P.lede}</p></div>
   <div><div class="price-big">${money(g.price)}</div><p class="notice">Two books are ${money(pairTotal(g))} and ship free: ${P.two}.</p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" id="md-start" href="#">Start ${P.h1}</a><a class="btn ghost" href="#md-q">See the questions</a></div>
   ${P.helper?`<p class="notice">Doing it with the kids for her? <a href="${root}secret-helper.html">Be the secret helper</a>: every email goes to you, never to Mom.</p>`:""}</div>
   <figure class="md-fig" id="md-fig"></figure></section>
  <section class="stack-lg" id="fam"></section>
  <section class="stack-lg"><form class="panel md-try" id="md-try" onsubmit="return false"><h3>Try it with your names</h3><div class="fields">
    <label class="fld"><span>The book is about</span><select data-k="Rel">${P.rels.map(r=>`<option>${r}</option>`).join("")}</select></label>
    <label class="fld"><span>Child's name</span><input type="text" data-k="Kid" maxlength="40" autocomplete="off" value="${P.kid}"></label>
    <label class="fld"><span>Child's age</span><input type="number" data-k="Age" min="2" max="14" value="6"></label></div></form></section>
  <section class="stack-lg" id="md-q"><div class="stack"><h2>Questions all about ${P.her}, answered with confidence</h2><p class="notice">Real pages from a sample. ${P.kid} and the answers are made up.</p></div>
   <div class="md-spreads" id="md-spreads"></div>
   <div class="stack"><h3>More of the questions</h3><ul class="md-more" id="md-more"></ul></div></section>
  <section class="stack"><h2>Start early</h2><p>The kids need a few days to answer, because one of them will be busy being a cat. Then we make it, print it and mail it. The sooner you start, the less you'll worry.</p>
   <p class="notice">Every order comes with a free printable <a href="${root}reveal.html?gift=in-my-words&amp;Rel=${P.who}">"on its way" card</a> to give on the day.</p></section></div>`;
  const show=()=>{const o=vars(g,given);document.getElementById("md-fig").innerHTML=bareCover(o);
    document.getElementById("md-spreads").innerHTML=[1,2,3,4].map(i=>`<div class="hb-book hb-crayon md-book">${HHBook.spreadHtml(bookObj,i,o,ctx)}</div>`).join("");
    document.getElementById("md-more").innerHTML=P.MORE().map(q=>`<li>${fill(q,o)}</li>`).join("");
    document.getElementById("md-start").href=giftUrl(g,given,null);};show();famPick(P.who);
  document.getElementById("md-try").addEventListener("input",e=>{const k=e.target.dataset.k;if(k){given[k]=e.target.value;show();}});
}

/* ---------- Lunar New Year edition of In My Words: red-and-gold cover, Year of the Goat, a red-envelope wish page, paired with the bilingual add-on ---------- */
/* No delivery or arrive-by date anywhere on this page (Jian, Nov 27). */
const LNY_Q=[["What does {Call} cook for New Year?","“Dumplings. {He} lets me fold them, but mine look like little hats.”"],["What's inside {Call}'s red envelope?","“Money, and a gold sticker. I keep all the envelopes in a shoebox.”"],
 ["What does {Call} say every time you visit?","“You got so tall! Even when it was only one week.”"],["What animal are you, and what is {Call}?","“I'm a rat. {He}'s a goat, like this year. {He} says that's lucky.”"],
 ["What's {Call}'s favorite part of New Year?","“When everybody's in the kitchen and it's way too loud.”"],["What did {Call} teach you to say?","“Xīn nián kuài lè. It means happy new year. I say it really fast.”"],
 ["What does {Call} wish for you?","“That I grow up healthy, and study, and call more.”"],["What do you want to tell {Call}?","“I love you. I'm saving every envelope.”"]];
const LNY_MORE=["What do you and {Call} do on New Year's Eve?","What does {Call}'s house smell like?","What's the best thing {Call} ever cooked?","What color is lucky, and why?","What would you buy with your red envelope money?","What's one thing only {Call} knows how to do?","What do you wish for in the Year of the Goat?","What does {Call} do when the fireworks start?"];
const LNY_BI={"zh-Hans":{q:"{Call}过年做什么菜？",a:"“饺子。{zh}让我包，可是我包的像小帽子。”"},"zh-Hant":{q:"{Call}過年做什麼菜？",a:"“餃子。{zh}讓我包，可是我包的像小帽子。”"}};
function lnyCover(o){return `<svg class="md-cover" viewBox="0 0 400 400" role="img" aria-label="A red and gold book cover titled New Year with ${esc(o.Call)}, by ${esc(o.Kid)}, age ${esc(o.Age)}, Year of the Goat, with two lanterns">
 <rect width="400" height="400" fill="#b3141c"/><rect x="14" y="14" width="372" height="372" fill="none" stroke="#e2b23c" stroke-width="3"/><rect x="22" y="22" width="356" height="356" fill="none" stroke="#e2b23c" stroke-width="1.2"/>
 ${[[62,1],[338,-1]].map(([x])=>`<g transform="translate(${x} 22)"><path d="M0 0V26" stroke="#e2b23c" stroke-width="2"/><rect x="-9" y="24" width="18" height="6" rx="2" fill="#e2b23c"/><ellipse cx="0" cy="52" rx="26" ry="23" fill="#e3262f" stroke="#e2b23c" stroke-width="2"/><path d="M-12 32Q-20 52 -12 72M0 29V75M12 32Q20 52 12 72" fill="none" stroke="#e2b23c" stroke-width="1.4"/><rect x="-9" y="73" width="18" height="6" rx="2" fill="#e2b23c"/><path d="M-4 79V100M0 79V104M4 79V100" stroke="#e2b23c" stroke-width="1.5"/></g>`).join("")}
 <g transform="translate(200 98)"><circle r="44" fill="#e2b23c"/><circle r="38" fill="none" stroke="#b3141c" stroke-width="2"/><text y="16" text-anchor="middle" font-size="46" font-weight="700" fill="#b3141c" font-family="'Noto Serif SC','Songti SC','PingFang SC',serif">福</text></g>
 <text x="200" y="196" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="700" font-size="36" fill="#f6d77a">New Year with</text>
 <text x="200" y="252" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="700" font-size="${o.Call.length>9?44:56}" fill="#fff6e0">${esc(o.Call)}</text>
 <text x="200" y="294" text-anchor="middle" font-family="Caveat,cursive" font-size="28" fill="#fff6e0">by ${esc(o.Kid)}, age ${esc(o.Age)}</text>
 <path d="M120 326H280" stroke="#e2b23c" stroke-width="1.2"/><text x="200" y="352" text-anchor="middle" font-family="Inter,sans-serif" font-weight="600" font-size="14" letter-spacing="3" fill="#e2b23c">YEAR OF THE GOAT · 2027</text></svg>`;}
function lnyEnvelope(o){return `<figure class="lny-env" aria-label="The red-envelope wish page"><div class="lny-card"><span class="lny-to">${esc(o.Kid)}'s wish for ${esc(o.Call)}</span><p class="hand">“I wish you live to 100 and teach me to fold dumplings that don't look like hats.”</p></div>
  <div class="lny-pocket"><span class="lny-seal" aria-hidden="true">福</span></div><figcaption>The last page: each child writes or draws one wish, and we print it tucked into a red envelope.</figcaption></figure>`;}
function lunar(){
  if(document.body.dataset.page!=="lunar")return;
  const g=G.find(x=>x.id==="in-my-words"),red=()=>`<div class="lny-grid">${G.filter(x=>x.id!=="in-my-words"&&lnyOk(x)).map(x=>`<a class="lny-tile" href="${startUrl(x,{},{cv:"lny"})}">${lnyAnyCover(x.short||x.name,"")}<b>${esc(x.name)}</b><small>${money(x.price)} · ${esc(x.forLine)}</small></a>`).join("")}</div>`;
  /* In My Words, which has its own New Year edition, is hidden: the page shows the red and gold cover on all the others */
  if(!g){document.getElementById("app").innerHTML=`<div class="wrap"><section class="stack" style="padding-top:36px"><span class="eyebrow">Lunar New Year, Saturday, Feb 6, 2027</span><h1>Our books in red and gold</h1>
     <p class="lede">Any of these can have the Year of the Goat cover, free, with a lucky wishes page inside. Same book, same price. Tap a cover to start.</p></section>
    <section class="stack-lg" id="lny-all">${red()}</section></div>`;return;}
  const given={Rel:"Grandma",Kid:"Mia",Age:"6",Call:"Nai Nai"};let lang="zh-Hans";
  const o=()=>{const v=vars(g,given);v.Call=String(given.Call||"").trim().slice(0,24)||v.Rel;v.zh=/^(mom|grandma)$/i.test(v.RelIs||v.Rel)?"她":"他";return v;};
  const Q=LNY_Q;
  const bookObj={title:"New Year with {Call}",spreads:[[],[{t:"qa",q:Q[0][0],a:Q[0][1]},{t:"qa",q:Q[1][0],a:Q[1][1]}],[{t:"qa",big:true,q:Q[2][0],a:Q[2][1]},{t:"qa",big:true,q:Q[3][0],a:Q[3][1]}],
    [{t:"qa",big:true,q:Q[4][0],a:Q[4][1]},{t:"qa",q:Q[5][0],a:Q[5][1]}],[{t:"qa",q:Q[6][0],a:Q[6][1]},{t:"qa",big:true,q:Q[7][0],a:Q[7][1]}]]};
  const ctx={book:bookObj,base:"",photos:[]};
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero md-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">Lunar New Year, Saturday, Feb 6, 2027</span><h1>The Year of the Goat edition</h1>
   <p class="lede">In My Words, in red and gold. The grandkids answer questions about Nai Nai, Ye Ye, Lao Lao or whoever they visit for New Year, and every answer goes in the book exactly as they said it, next to their own drawings. The last page is a red envelope holding each child's wish.</p></div>
   <div class="seg lny-lang" role="group" aria-label="Language">${[["","English",g.price],["zh-Hans","English + 简体中文",g.price+BI],["zh-Hant","English + 繁體中文",g.price+BI]].map(([k,l,p])=>`<button type="button" data-l="${k}" aria-pressed="${k===lang}"${k?` lang="${k}"`:""}>${l} · ${money(p)}</button>`).join("")}</div>
   <p class="notice">Two books are ${money(pairTotal(g)+(lang?BI:0))} and ship free: one for each side of the family. In two languages, every page has English with Chinese beside it, translated by a person, in both copies.</p>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" id="lny-start" href="#">Start the New Year edition</a><a class="btn ghost" href="#md-q">See the questions</a></div></div>
   <figure class="md-fig" id="md-fig"></figure></section>
  <section class="stack-lg"><form class="panel md-try" id="md-try" onsubmit="return false"><h3>Try it with your names</h3><div class="fields">
    <label class="fld"><span>The book is about</span><select data-k="Rel">${["Grandma","Grandpa","Mom","Dad"].map(r=>`<option>${r}</option>`).join("")}</select></label>
    <label class="fld"><span>What the kids call them</span><input type="text" data-k="Call" maxlength="24" autocomplete="off" value="Nai Nai"></label>
    <label class="fld"><span>Child's name</span><input type="text" data-k="Kid" maxlength="40" autocomplete="off" value="Mia"></label>
    <label class="fld"><span>Child's age</span><input type="number" data-k="Age" min="2" max="14" value="6"></label></div></form></section>
  <section class="stack-lg" id="lny-all"><div class="stack"><h2>Red and gold for our other books</h2><p class="notice">Each of these can have the Lunar New Year cover, free, with a lucky wishes page inside. Same book, same price, and every extra book is still $5 off. Tap a cover to start.</p></div>
   ${red()}</section>
  <section class="stack-lg" id="md-q"><div class="stack"><h2>New Year questions</h2><p class="notice">Real pages from a sample. Mia and the answers are made up.</p></div>
   <div class="md-spreads" id="md-spreads"></div>
   <div class="lny-two"><div id="lny-env"></div><div class="stack" id="lny-bi"></div></div>
   <div class="stack"><h3>More of the questions</h3><ul class="md-more" id="md-more"></ul></div></section>
  <section class="stack"><h2>Start early</h2><p>The kids need a few days to answer, because one of them will be busy being a cat. Then we make it, print it and mail it. The sooner you start, the less you'll worry.</p>
   <p class="notice">Every order comes with a free printable <a href="${root}reveal.html?gift=in-my-words&amp;Rel=Grandma">"on its way" card</a> to give at the New Year visit.</p></section></div>`;
  const show=()=>{const v=o();document.getElementById("md-fig").innerHTML=lnyCover(v);
    document.getElementById("md-spreads").innerHTML=[1,2,3,4].map(i=>`<div class="hb-book hb-crayon md-book lny-book">${HHBook.spreadHtml(bookObj,i,v,ctx)}</div>`).join("");
    document.getElementById("lny-env").innerHTML=lnyEnvelope(v);
    const b=LNY_BI[lang];document.getElementById("lny-bi").innerHTML=b?`<h3>In two languages</h3><figure class="bi-page lny-bip"><p><b>${fill(Q[0][0],v)}</b><br>${fill(Q[0][1],v)}</p><p lang="${lang}"><b>${fill(b.q,v)}</b><br>${fill(b.a,v)}</p><figcaption>A sample page. Your family's words are translated by a person who reads Chinese, and you see every page before we print. +${money(BI)}, in every copy.</figcaption></figure>`
      :`<h3>In two languages</h3><p>Pick English + 简体中文 or English + 繁體中文 above, and every page gets Chinese beside the English, so ${esc(v.Call)} reads it in ${v.zh==="她"?"her":"his"} own language. +${money(BI)}, in every copy.</p>`;
    document.getElementById("md-more").innerHTML=LNY_MORE.map(q=>`<li>${fill(q,v)}</li>`).join("");
    document.getElementById("lny-start").href=startUrl(g,given,{edn:"lunar",bi:lang});};show();
  const app=document.getElementById("app");
  app.querySelector(".lny-lang").addEventListener("click",e=>{const b=e.target.closest("[data-l]");if(!b)return;lang=b.dataset.l;app.querySelectorAll(".lny-lang [data-l]").forEach(x=>x.setAttribute("aria-pressed",x===b));
    app.querySelector(".lny-lang + .notice").innerHTML=`Two books are ${money(pairTotal(g)+(lang?BI:0))} and ship free: one for each side of the family. In two languages, every page has English with Chinese beside it, translated by a person, in both copies.`;show();});
  document.getElementById("md-try").addEventListener("input",e=>{const k=e.target.dataset.k;if(k){given[k]=e.target.value;show();}});
}

/* ---------- Mother's Day secret helper: Dad, Grandma or an aunt makes the book with the kids; every email goes to the helper, never to Mom ---------- */
/* No delivery or arrive-by date anywhere on this page (Jian, Nov 27). */
function helper(){
  if(document.body.dataset.page!=="helper")return;
  const g=G.find(x=>x.id==="in-my-words");
  const given={Rel:"Mom",Kid:"Ava",Age:"6"};let helperName="",pics=[],plain=false;
  const mail=(tag,subj,body)=>`<div class="mail"><span class="mail-tag">${tag}</span><b class="mail-subj">${subj}</b><div class="mail-body">${body}</div></div>`;
  const url=extra=>{const u=giftUrl(g,given,null);return u+(u.includes("?")?"&":"?")+"helper=1"+(extra||"");};
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero md-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">Mother's Day, Sunday, May 9</span><h1>Make Mom's book in secret</h1>
   <p class="lede">For Dad, Grandma or an aunt doing it with the kids. You send their answers and drawings, and every preview, email and reminder goes to you. Mom sees nothing until she opens the book. The only risk is the kids.</p></div>
   <div><div class="price-big">${money(g.price)}</div><p class="notice">Two books are ${money(pairTotal(g))} and ship free: one for Mom, one for Grandma.</p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#hp-form">Start in secret</a><a class="btn ghost" href="#hp-safe">How it stays a secret</a></div></div>
   <figure class="md-fig hp-fig"><div id="hp-cover"></div><span class="hp-shh">Shh! A surprise</span></figure></section>
  <section class="stack-lg"><form class="panel hp-form" id="hp-form" novalidate><h3>Set it up</h3><p class="notice">Every email goes to the address you type here.</p>
   <div class="fields">
    <label class="fld"><span>Your first name</span><input type="text" id="hp-name" maxlength="40" autocomplete="given-name" placeholder="Dad"></label>
    <label class="fld"><span>Your email</span><input type="email" id="hp-email" autocomplete="email" placeholder="you@example.com"></label>
    <label class="fld"><span>Mom's email (optional)</span><input type="email" id="hp-mom" autocomplete="off" placeholder="so we never write to it"></label></div>
   <div class="fields">
    <label class="fld"><span>The book is about</span><select data-k="Rel"><option>Mom</option><option>Grandma</option></select></label>
    <label class="fld"><span>Child's name</span><input type="text" data-k="Kid" maxlength="40" autocomplete="off" placeholder="Ava"></label>
    <label class="fld"><span>Child's age</span><input type="number" data-k="Age" min="2" max="14" placeholder="6"></label></div>
   <label class="fld"><span>The kids' drawings, 6 to 10 is perfect</span><input type="file" id="hp-files" accept="image/*" multiple></label>
   <div class="hp-thumbs" id="hp-thumbs" aria-live="polite"></div><p class="notice" id="hp-count">On this test site your pictures stay on your device. Nothing is uploaded.</p>
   <label class="gcopy"><input type="checkbox" id="hp-plain"><span><b>Mom sometimes sees my email or phone</b><small>Subject lines just say "Your Chimney Books order", with no names or pictures in the preview text.</small></span></label>
   <div><button type="submit" class="btn">Send the preview to me</button></div>
   <p class="notice" id="hp-msg" aria-live="polite"></p><div id="hp-mails"></div></form></section>
  <section class="stack" id="hp-safe"><h2>How the surprise stays a surprise</h2><ul class="hp-list">
   <li><b>Every email goes to you.</b> The preview, the one reminder, the receipt and the shipping notice. None of it goes to Mom.</li>
   <li><b>Her email is blocked.</b> If you give us Mom's address, we never write to it, and we stop you if it's typed as yours.</li>
   <li><b>Plain subject lines</b> if you share an inbox or she sees your phone.</li>
   <li><b>Ship it anywhere.</b> Your office, Grandma's house or a neighbor's. You pick the address at checkout.</li>
   <li><b>Kids record wherever it's easy.</b> At Grandma's, in the car, a few minutes at a time, on any phone.</li></ul></section>
  <section class="panel hp-two"><div class="stack"><h2>Two for ${money(pairTotal(g))}: one for Mom, one for Grandma</h2>
   <p id="hp-two-line"></p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" id="hp-both" href="#">Start both in secret</a><a class="btn ghost" id="hp-one" href="#">Just Mom's book</a><a class="btn ghost" href="${root}mothers-day.html">See All About Mom</a></div></section></div>`;
  const show=()=>{const o=vars(g,given);document.getElementById("hp-cover").innerHTML=bareCover(o);
    document.getElementById("hp-two-line").textContent=`${o.Kid} answers questions about ${o.Rel}, then a second set about ${o.Other}. The second book is $5 off, both ship free, and every email still goes to you.`;
    document.getElementById("hp-both").href=url("&two=2");document.getElementById("hp-one").href=url("");};show();
  const form=document.getElementById("hp-form");
  form.addEventListener("input",e=>{const k=e.target.dataset.k;if(k){given[k]=e.target.value;show();}if(e.target.id==="hp-name")helperName=e.target.value.trim();});
  form.addEventListener("change",e=>{if(e.target.id==="hp-plain")plain=e.target.checked;
    if(e.target.id==="hp-files"){pics.forEach(u=>URL.revokeObjectURL(u));const fs=[...e.target.files].filter(f=>/^image\//.test(f.type)).slice(0,12);pics=fs.map(f=>URL.createObjectURL(f));
      document.getElementById("hp-thumbs").innerHTML=pics.map((u,i)=>`<img src="${u}" alt="Drawing ${i+1}">`).join("");
      document.getElementById("hp-count").textContent=pics.length?`${pics.length} drawing${pics.length>1?"s":""} added.${e.target.files.length>12?" We kept the first 12.":""} They stay on your device on this test site.`:"On this test site your pictures stay on your device. Nothing is uploaded.";}});
  form.addEventListener("submit",e=>{e.preventDefault();const o=vars(g,given),msg=document.getElementById("hp-msg"),out=document.getElementById("hp-mails");
    const em=document.getElementById("hp-email").value.trim(),mom=document.getElementById("hp-mom").value.trim();out.innerHTML="";
    const ok=s=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
    if(!ok(em)){msg.textContent="Please type your own email, like you@example.com.";return;}
    if(mom&&!ok(mom)){msg.textContent=`That doesn't look like an email for ${o.Rel}. Leave it blank if you like.`;return;}
    if(mom&&mom.toLowerCase()===em.toLowerCase()){msg.textContent=`That's ${o.Rel}'s address. Use your own, so the surprise stays safe.`;return;}
    msg.textContent="";const n=pics.length,hi=helperName?`Hi ${esc(helperName)},`:"Hi,",to=esc(em),k=esc(o.Kid),r=esc(o.Rel);
    const S=(p,f)=>plain?p:f;
    out.innerHTML=`<p class="notice"><b>A sample of the emails ${to} would get.</b> Nothing was sent.</p><div class="mails">
     ${mail("Right now, to "+to,S("Your Chimney Books order","Shh: "+k+"'s book about "+r+" is ready to check"),`<p>${hi} ${plain?`your pages are ready to check${n?`, with the ${n} picture${n>1?"s":""} you sent`:""}`:`every page is ready, with ${k}'s answers word for word${n?` and the ${n} drawing${n>1?"s":""} you sent`:""}`}. Check them and ask for one free round of changes.</p><p><a class="btn" href="${url("")}">Check the pages</a></p><p class="mail-small">Only you have this link.</p>`)}
     ${mail("2 days later, only if you haven't checked it, to "+to,S("Your Chimney Books order",k+"'s pages are waiting for you"),`<p>A quick nudge, sent only to you. Nothing goes to print until you say it's right.</p><p class="mail-small">This is the only reminder.</p>`)}
     ${mail("When it ships, to "+to,S("Your Chimney Books order has shipped","The surprise for "+r+" is on its way to you"),`<p>It's going to the address you picked at checkout, so you can hide it until the day. Want something to hand over early? Print the free <a href="${revealUrl(g,given)}">"on its way" card</a>.</p>`)}
     </div><p class="hp-mom"><b>Emails to ${mom?esc(mom):r}: none.</b> Not the preview, not the reminder, not the shipping notice.</p>`;});
}

/* ---------- Teacher class book: From All of Us, for a class ---------- */
function teacherCover(o){
  const n=String(o.T||"Ms. Rivera"),fs=Math.max(22,Math.min(46,Math.floor(560/Math.max(8,n.length))));
  const kids=[["#e5484d","#f1c27d"],["#2f6fdb","#8d5524"],["#f5c518","#e0ac69"],["#3fa34d","#c68642"],["#8a4fd1","#f1c27d"]].map(([c,s],i)=>{const x=72+i*64,up=i%2===0;
    return `<g><path d="M${x-12} 318 L${x-26} ${up?286:330}" stroke="${s}" stroke-width="8" stroke-linecap="round"/><path d="M${x+12} 318 L${x+26} ${up?286:330}" stroke="${s}" stroke-width="8" stroke-linecap="round"/><rect x="${x-18}" y="306" width="36" height="46" rx="14" fill="${c}"/><circle cx="${x}" cy="288" r="17" fill="${s}"/><path d="M${x-6} 286h2M${x+5} 286h2" stroke="#2b2540" stroke-width="3" stroke-linecap="round"/><path d="M${x-6} 294q6 5 12 0" stroke="#2b2540" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;}).join("");
  return `<svg class="md-cover" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sample cover: Thank you, ${esc(n)}, from all of ${esc(o.Class||"Room 12")}">
 <rect width="400" height="400" fill="#fdf6e3"/><rect x="26" y="34" width="348" height="186" rx="10" fill="#2f5d50" stroke="#8a5a33" stroke-width="10"/>
 <text x="200" y="104" text-anchor="middle" font-family="Caveat,cursive" font-size="40" fill="#fffdf7">Thank you,</text>
 <text x="200" y="162" text-anchor="middle" font-family="Caveat,cursive" font-size="${fs}" fill="#ffd447">${esc(n)}</text>
 <path d="M60 190h60M290 190h50" stroke="#fffdf7" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
 <rect x="26" y="220" width="348" height="10" fill="#8a5a33"/><circle cx="330" cy="208" r="15" fill="#e5484d"/><path d="M330 194q2 -8 8 -10" stroke="#3fa34d" stroke-width="4" fill="none" stroke-linecap="round"/>
 ${kids}
 <text x="200" y="386" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="700" font-size="22" fill="#1c2340">From all of ${esc(o.Class||"Room 12")}</text></svg>`;
}
/* the paper version of a family's page: a frame in the book's own 4:3 shape, a line for the teacher, and a blank for the room parent */
function teacherSheet(o,secret){
  const T=esc(o.T),C=esc(o.Class);
  return `<div class="tc-sheet" role="img" aria-label="Drawing sheet for ${T}'s class book"><div class="tcs-in">
   ${secret?`<p class="tcs-shh">Shh! This is a surprise. Please keep it at home, away from ${T}.</p>`:""}
   <div class="tcs-top"><h3>A page for ${T}'s book</h3><p>${C} is making a hardcover book, with one page from every child. Draw anything you like: a day you loved, something you learned, or ${T}. Stay inside the frame. Crayon or marker shows up best.</p></div>
   <div class="tcs-frame"></div>
   <div class="tcs-row"><b>My first name</b><i></i></div>
   <div class="tcs-row"><b>One thing I want to tell ${T}</b><i></i></div><div class="tcs-row"><i></i></div>
   <div class="tcs-how"><p><b>Grown-ups:</b> take a photo of the drawing in good light, then send it to our room parent.${secret?"":" Or send this sheet back to school."}</p><div class="tcs-row"><b>Room parent</b><i></i></div></div>
   <p class="tcs-mark">Chimney Books</p></div></div>`;
}
function teacher(){
  if(document.body.dataset.page!=="teacher")return;
  const g=G.find(x=>x.id==="from-all-of-us");const own=C.BUNDLE.families?g.price-C.BUNDLE.steps[0][1]:29.99; /* a family's own copy, like the other team books in gifts.js. A class has at least five families */
  const st={T:"Ms. Rivera",Class:"Room 12",Size:24};const urls=[];
  const pages=[{kid:"Leo",line:"You taught me that mistakes are how your brain grows.",art:"kidShip",copy:true},
    {kid:"Priya",line:"Thank you for reading the dragon book two times.",art:"kidCat",copy:false},
    {kid:"Sam",line:"You let me feed the class fish on my birthday.",art:"kidSun",copy:true}];
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero md-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">Teacher Appreciation Week, May 3 to 7</span><h1>One book from the whole class</h1>
   <p class="lede">The room parent sends one message. Every family sends back their child's drawing and one line for the teacher. We turn it into a hardcover the teacher keeps for good, not another mug.</p></div>
   <div><div class="price-big">${money(g.price)}</div><p class="notice" id="tc-price-line"></p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#tc-setup">Start the class book</a><a class="btn ghost" href="#tc-family">Try a page</a></div></div>
   <figure class="md-fig"><div id="tc-cover"></div></figure></section>
  <section class="stack-lg"><div class="stack"><h2>How it works</h2></div><ol class="how">
   <li><b>The room parent starts it</b><span>The teacher's name, the class, and one message for the class group chat. We write it for you.</span></li>
   <li><b>Each family sends a page</b><span>A drawing, one line, and their share of the cost, sent to the room parent. Somebody will send theirs at 11 at night. That's fine.</span></li>
   <li><b>Families can add their own copy</b><span>The same book for ${money(own)}. That family adds it to their share. Copies ride in the class box for free, or ship home for ${money(SHIP)}.</span></li>
   <li><b>You check every page first</b><span>The room parent sees the whole book, with one free round of changes, before we print.</span></li></ol></section>
  <section class="panel stack" id="tc-setup"><h3>For the room parent</h3>
   <div class="fields">
    <label class="fld"><span>Teacher's name</span><input type="text" data-k="T" maxlength="40" autocomplete="off" placeholder="Ms. Rivera"></label>
    <label class="fld"><span>Class</span><input type="text" data-k="Class" maxlength="40" autocomplete="off" placeholder="Room 12"></label>
    <label class="fld"><span>Families in the class</span><input type="number" data-k="Size" min="5" max="40" placeholder="24"></label></div>
   <p id="tc-split"></p>
   <label class="fld"><span>A message for the class group chat</span><textarea id="tc-msg" rows="8" readonly></textarea></label>
   <div class="upl"><button type="button" class="btn" id="tc-copybtn">Copy the message</button></div>
   <p class="notice" id="tc-note" aria-live="polite">You collect the money your usual way, then place one order. We don't collect it for you.</p></section>
  <section class="tc-paper" id="tc-paper"><div class="stack"><h2>A drawing sheet for every backpack</h2>
    <p class="lede">Print one for each child. They draw, someone writes their line, and the family sends the room parent a photo, or sends the sheet back to school.</p>
    <label class="gcopy"><input type="checkbox" id="tc-secret"><span><b>Keep it a surprise</b><small id="tc-secret-sub"></small></span></label>
    <div><button type="button" class="btn" id="tc-print">Print the sheet</button></div>
    <p class="notice">One letter-size page, and it prints fine in black and white.</p></div>
   <div id="tc-sheet"></div></section>
  <section class="stack-lg" id="tc-family"><div class="stack"><h2>Try a page</h2><p class="lede" id="tc-fam-lede"></p></div>
   <form class="panel stack" id="tc-form" novalidate>
    <div class="fields"><label class="fld"><span>Child's first name</span><input type="text" id="tc-kid" maxlength="30" autocomplete="off" placeholder="Maya"></label></div>
    <label class="fld"><span id="tc-line-label"></span><textarea id="tc-line" rows="2" maxlength="140" placeholder="You always know when I need a turn."></textarea></label>
    <label class="fld"><span>Their drawing (optional)</span><input type="file" id="tc-file" accept="image/*"></label>
    <label class="gcopy"><input type="checkbox" id="tc-own"><span><b>Add a copy for our family</b><small id="tc-own-sub"></small></span><em>+${money(own)}</em></label>
    <div><button type="submit" class="btn">Add our page</button></div>
    <p class="notice" id="tc-fmsg" aria-live="polite">On this test site your drawing stays on your device. Nothing is uploaded.</p></form>
   <p class="tc-tally" id="tc-tally" aria-live="polite"></p>
   <div class="tc-grid" id="tc-pages"></div></section>
  <section class="panel hp-two"><div class="stack"><h2>Ready to start ${"{T}"}'s book?</h2><p id="tc-cta-line"></p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" id="tc-start" href="#">Start the class book</a><a class="btn ghost" href="${root}gifts/from-all-of-us.html">See From All of Us</a></div></section></div>`;
  const all=g.price+shipFee(g.price),per=()=>money(Math.ceil(+(all/st.Size*100).toFixed(4))/100);
  const page=p=>`<figure class="tc-page"><div class="tc-art">${p.url?`<img src="${p.url}" alt="${esc(p.kid)}'s drawing">`:fillSvg(art(p.art))}</div><figcaption><p class="said">“${esc(p.line)}”</p><p class="who">${esc(p.kid)}${p.copy?`<span class="tc-copy">+ own copy</span>`:""}</p></figcaption></figure>`;
  const tally=()=>{const c=pages.filter(p=>p.copy).length;
    document.getElementById("tc-pages").innerHTML=pages.map(page).join("");
    document.getElementById("tc-tally").innerHTML=`<b>${pages.length} of ${st.Size} families</b> have added a page. ${c} ${c===1?"family has":"families have"} added their own copy, ${money(own)} each, added to their share.`;};
  const show=()=>{const o={T:st.T,Class:st.Class};
    document.getElementById("tc-cover").innerHTML=teacherCover(o);
    document.getElementById("tc-price-line").textContent=`For the class book. With shipping it's about ${per()} a family when ${st.Size} families split it. Each family can add its own copy for ${money(own)}.`;
    document.getElementById("tc-split").innerHTML=`<b>${money(g.price)} for the class book</b>, ${money(all)} with shipping. That's about ${per()} a family across ${st.Size} families. Add one family copy and it all ships free.`;
    document.getElementById("tc-msg").value=`Hi ${st.Class} families! For Teacher Appreciation Week we're making ${st.T} a book from the whole class. Send me a photo of one drawing by your child, and one line in their words. The book is ${money(all)} with shipping, so it's ${per()} a family if all ${st.Size} of us chip in. Want a copy for your own family too? Add ${money(own)} and tell me. Chipping in is optional, and every child is in the book either way. Please keep it a surprise!`;
    document.getElementById("tc-fam-lede").textContent=`Add a page and see how it looks in ${st.T}'s book.`;
    document.getElementById("tc-line-label").textContent=`One line for ${st.T}, in your child's words (140 characters)`;
    document.getElementById("tc-own-sub").textContent=`The same book about ${st.T}, so your child keeps the class's thank-you too.`;
    document.querySelector(".hp-two h2").textContent=`Ready to start ${st.T}'s book?`;
    document.getElementById("tc-cta-line").textContent=`${money(g.price)} for the class book with every family's page, signed. Each family's own copy is ${money(own)}.`;
    document.getElementById("tc-sheet").innerHTML=teacherSheet(o,secret.checked);
    document.getElementById("tc-secret-sub").textContent=`Asks families to keep the sheet at home, away from ${st.T}.`;
    document.getElementById("tc-start").href=giftUrl(g,{Honoree:st.T,Org:st.Class},null);tally();};
  const secret=document.getElementById("tc-secret");secret.onchange=()=>show();
  document.getElementById("tc-print").onclick=()=>{const out=document.createElement("div"),css=document.createElement("style");
    out.id="tc-print-out";out.innerHTML=teacherSheet({T:st.T,Class:st.Class},secret.checked);css.textContent="@media print{@page{size:letter portrait;margin:.4in}}";
    document.body.append(out,css);document.documentElement.classList.add("tc-printing");
    addEventListener("afterprint",()=>{document.documentElement.classList.remove("tc-printing");out.remove();css.remove();},{once:true});print();};
  show();
  document.getElementById("tc-setup").addEventListener("input",e=>{const k=e.target.dataset.k;if(!k)return;const v=e.target.value.trim();
    if(k==="Size"){const n=parseInt(v,10);st.Size=n>=5&&n<=40?n:24;}else st[k]=v||{T:"Ms. Rivera",Class:"Room 12"}[k];show();});
  const note=document.getElementById("tc-note");
  document.getElementById("tc-copybtn").onclick=()=>{const t=document.getElementById("tc-msg").value;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>note.textContent="Copied. Paste it into the class group chat.",()=>{document.getElementById("tc-msg").select();note.textContent="Select the message and copy it.";});};
  document.getElementById("tc-form").addEventListener("submit",e=>{e.preventDefault();const m=document.getElementById("tc-fmsg");
    const kid=document.getElementById("tc-kid").value.trim(),line=document.getElementById("tc-line").value.trim(),f=document.getElementById("tc-file").files[0],cp=document.getElementById("tc-own").checked;
    if(!kid){m.textContent="Add your child's first name.";return;}
    if(!line){m.textContent=`Add one line for ${st.T}.`;return;}
    if(pages.length>=st.Size){m.textContent=`Every family in ${st.Class} has a page already. Raise the class size above to add more.`;return;}
    let url="";if(f&&/^image\//.test(f.type)){url=URL.createObjectURL(f);urls.push(url);}
    pages.push({kid:kid.slice(0,30),line:line.slice(0,140),art:["kidHeart","kidHouse","kidFamily","kidDino"][pages.length%4],copy:cp,url});
    e.target.reset();m.textContent=`${kid}'s page is in.${cp?` Your copy adds ${money(own)} to your share.`:""} It stays on your device on this test site.`;tally();});
}

/* ---------- Art Box: free, save drawings all year, one December email ---------- */
function artbox(){
  if(document.body.dataset.page!=="artbox")return;
  const fg=G.find(x=>x.id==="fridge-gallery"),yy=G.find(x=>x.id==="the-year-you-were");
  const MAX=60,urls=[];
  const kids=[{name:"Ava",age:5,items:[["kidSun","The sun in sunglasses","Sep"],["kidCat","Our cat, but purple","Sep"],["kidHouse","Grandma's house","Oct"],["kidShip","Spaceship to the moon","Oct"],["kidDino","A dinosaur eating lunch","Nov"],["kidFamily","All of us at the beach","Nov"]]}];
  let cur=0;
  const thumb=it=>it.url?`<img src="${it.url}" alt="${esc(it.cap||"A drawing")}">`:fillSvg(art(it.art));
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero md-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">Free, all year</span><h1>The Art Box</h1>
   <p class="lede">A free place to keep your kids' drawings as they come home. Snap a photo, and you'll see your refrigerator door again. Once a year, in December, we send one email with everything they made, ready to become a book.</p></div>
   <div><div class="price-big">Free</div><p class="notice">No card, no subscription. You only pay if you turn the year into a book.</p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#ab-add">Save a drawing</a><a class="btn ghost" href="#ab-dec">See the December email</a></div></div>
   <figure class="md-fig ab-fig" aria-hidden="true">${["kidSun","kidShip","kidCat","kidDino","kidHouse","kidHeart"].map((k,i)=>`<span style="--r:${[-6,4,-2,7,-5,3][i]}deg">${fillSvg(art(k))}</span>`).join("")}</figure></section>
  <section class="stack-lg"><div class="stack"><h2>How it works</h2></div><ol class="how">
   <li><b>Snap it when it comes home</b><span>One photo from your phone, any time. Add a few words if you like. What happens to the paper after that is your business.</span></li>
   <li><b>It's saved by child and month</b><span>Private to your family. Grandparents can look if you share the link.</span></li>
   <li><b>One email in December</b><span>Everything each child made this year, with the best ones on top. That's the only email the Art Box sends.</span></li>
   <li><b>Make the book if you want</b><span>My First Art Book of the year, or their Year You Were book. Or do nothing, and keep saving.</span></li></ol></section>
  <section class="panel stack" id="ab-add"><h3>Your Art Box</h3>
   <div class="ab-tabs" id="ab-tabs" role="tablist"></div>
   <form class="stack" id="ab-form" novalidate><div class="fields">
    <label class="fld"><span>Child's first name</span><input type="text" id="ab-kid" maxlength="30" autocomplete="off" placeholder="Ava"></label>
    <label class="fld"><span>Their age now</span><input type="number" id="ab-age" min="1" max="17" placeholder="5"></label>
    <label class="fld"><span>A few words (optional)</span><input type="text" id="ab-cap" maxlength="60" autocomplete="off" placeholder="Spaceship to the moon"></label></div>
    <label class="fld"><span>Drawings, as many as you like</span><input type="file" id="ab-files" accept="image/*" multiple></label>
    <div><button type="submit" class="btn">Save to the Art Box</button></div>
    <p class="notice" id="ab-msg" aria-live="polite">On this test site your drawings stay on your device and are gone when you close the page. Nothing is uploaded.</p></form>
   <div class="ab-count" id="ab-count" aria-live="polite"></div>
   <div class="ab-grid" id="ab-grid"></div></section>
  <section class="stack-lg" id="ab-dec"><div class="stack"><h2>The December email</h2><p class="lede">One email a year, the first week of December, with what each child saved. Here's a sample.</p></div>
   <form class="panel stack" id="ab-mailform" novalidate><div class="save-row"><label class="fld"><span>Your email</span><input type="email" id="ab-email" autocomplete="email" placeholder="you@example.com"></label><button type="submit" class="btn">Show my December email</button></div>
    <p class="notice" id="ab-mmsg" aria-live="polite">A sample. Nothing is saved or sent.</p><div id="ab-mail"></div></form></section></div>`;
  const tabs=()=>{document.getElementById("ab-tabs").innerHTML=kids.map((k,i)=>`<button type="button" role="tab" aria-selected="${i===cur}" data-i="${i}">${esc(k.name)} <small>${k.items.length}</small></button>`).join("");};
  const grid=()=>{const k=kids[cur],n=k.items.length,pct=Math.min(100,Math.round(n/MAX*100));
    document.getElementById("ab-grid").innerHTML=k.items.slice().reverse().map(([a,c,m,u])=>`<figure class="ab-item">${thumb({art:a,cap:c,url:u})}<figcaption>${esc(c||"A drawing")}<small>${esc(m)}</small></figcaption></figure>`).join("");
    document.getElementById("ab-count").innerHTML=`<p><b>${esc(k.name)} has ${n} drawing${n===1?"":"s"} saved.</b> ${n>=MAX?`That's a full art book. Keep saving: next year starts a new one.`:`My First Art Book holds up to ${MAX}.`}</p><div class="ab-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${MAX}" aria-valuenow="${Math.min(n,MAX)}" aria-label="Drawings toward My First Art Book"><i style="width:${pct}%"></i></div>`;
    tabs();};
  grid();
  document.getElementById("ab-tabs").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b){cur=+b.dataset.i;grid();}});
  const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  document.getElementById("ab-form").addEventListener("submit",e=>{e.preventDefault();const m=document.getElementById("ab-msg");
    const name=document.getElementById("ab-kid").value.trim()||kids[cur].name,ag=parseInt(document.getElementById("ab-age").value,10),cap=document.getElementById("ab-cap").value.trim();
    const fs=[...document.getElementById("ab-files").files].filter(f=>/^image\//.test(f.type)).slice(0,40);
    if(!fs.length){m.textContent="Pick at least one photo of a drawing.";return;}
    let i=kids.findIndex(k=>k.name.toLowerCase()===name.toLowerCase());
    if(i<0){kids.push({name:name.slice(0,30),age:ag>0&&ag<18?ag:5,items:[]});i=kids.length-1;}else if(ag>0&&ag<18)kids[i].age=ag;
    const mo=MON[new Date().getMonth()];
    fs.forEach(f=>{const u=URL.createObjectURL(f);urls.push(u);kids[i].items.push(["",cap,mo,u]);});
    cur=i;e.target.reset();grid();
    m.textContent=`Saved ${fs.length} drawing${fs.length===1?"":"s"} for ${kids[i].name}. They stay on your device on this test site.`;});
  document.getElementById("ab-mailform").addEventListener("submit",e=>{e.preventDefault();const em=document.getElementById("ab-email").value.trim(),mm=document.getElementById("ab-mmsg"),out=document.getElementById("ab-mail");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){mm.textContent="Type your email, like you@example.com.";out.innerHTML="";return;}
    mm.textContent="A sample of the one email you'd get. Nothing was sent.";
    const total=kids.reduce((s,k)=>s+k.items.length,0);
    const subj=kids.length===1?`${kids[0].name} made ${total} drawing${total===1?"":"s"} this year`:`Your kids made ${total} drawings this year`;
    out.innerHTML=`<div class="mail"><span class="mail-tag">First week of December, to ${esc(em)}</span><b class="mail-subj">${esc(subj)}</b><div class="mail-body">
     ${kids.map(k=>{const n=k.items.length,o={Kid:k.name,Age:String(k.age)};const yv=vars(yy,o);
      return `<div class="ab-mailkid"><p><b>${esc(k.name)}, ${n} drawing${n===1?"":"s"}</b></p><div class="ab-strip">${k.items.slice(-6).reverse().map(([a,c,,u])=>thumb({art:a,cap:c,url:u})).join("")}</div>
       <p><a class="btn" href="${giftUrl(fg,{Kid:k.name},null)}">Make ${esc(k.name)}'s First Art Book, ${money(fg.price)}</a> <a class="btn ghost" href="${giftUrl(yy,o,null)}">Or The Year You Were ${esc(yv.AgeWordCap)}, ${money(yy.price)}</a></p></div>`;}).join("")}
     <p class="mail-small">This is the only email the Art Box sends each year. Your drawings stay saved either way. Unsubscribe anytime.</p></div></div>`;});
}

/* ---------- Start a book: names, photos, see the book with your names, and only then the price ---------- */
/* [field that names the hero, what changes, index of the gift's own pair option this replaces] */
const HERO={"in-my-words":["Kid","Same questions, their own answers and drawings.",null],"fridge-gallery":["Kid","Their own art, same frames and layout.",1],"the-year-you-were":["Kid","Their own year, same look and keepsake pages.",1],"big-sibling":["Kid","Their own photos and big-kid jobs.",1],"far-youve-come":["Kid","Their own first days, same front door.",1],"our-pet":["Pet","Their own stories, same pages and look.",1],"grandpas-stories":["Grandkid","Their name on the dedication and every chapter.",null]};
const heroLine=h=>`The same book ${h[0]==="Grandkid"?"for":"starring"} ${HERO_WHO[h[0]]}.`;
const HERO_WHO={Kid:"a brother, sister or cousin",Pet:"your other pet",Grandkid:"another grandchild"};
/* the look picked for an art book (assets/artbook.js), carried by every link that starts one */
let LOOK=(()=>{const s=new URLSearchParams(location.search).get("style");return window.HHArtBook&&HHArtBook.has(s)?s:"";})();
const pickLook=s=>{LOOK=s;document.querySelectorAll('a[href*="start.html?gift=fridge-gallery"]').forEach(a=>{const u=new URL(a.href);u.searchParams.set("style",s);a.href=u.href;});};
const startUrl=(g,given,extra)=>{const q=new URLSearchParams({gift:g.id});if(g.artUp&&LOOK)q.set("style",LOOK);g.fields.forEach(f=>{const v=given&&given[f.k];if(v!==undefined&&v!==null&&String(v).trim()!=="")q.set(f.k,v);});if(extra)Object.entries(extra).forEach(([k,v])=>{if(v!==undefined&&v!==null&&v!=="")q.set(k,v);});return `${root}start.html?${q}`;};
const FLIP={Dad:"Mom",Mom:"Dad",Grandpa:"Grandma",Grandma:"Grandpa"};
const NEXT={
 "in-my-words":(o,gv)=>({g:"in-my-words",given:Object.assign({},gv,{Rel:FLIP[o.RelIs||o.Rel]||"Mom",Call:""}),title:`In My Words, about ${FLIP[o.RelIs||o.Rel]||"Mom"}`,line:"Same questions, about the other parent. Kids love answering twice, and the two books sit side by side."}),
 "the-year-you-were":o=>{const a=(parseInt(o.Age,10)||0)+1;return a>18?null:{g:"the-year-you-were",given:{Kid:o.Kid,Age:String(a)},title:`The Year You Were ${cap(WORDS[a])}`,line:"Next birthday's book. It goes on the shelf right next to this one, with the next piece of the picture on the spine."};},
 "fridge-gallery":o=>({url:`${root}art-box.html`,title:`Next year's gallery for ${o.Kid}`,line:"Save the drawings as they come home in the free Art Box, and next year's book is half made."}),
 "big-sibling":o=>({g:"welcome-baby",given:{Baby:o.Baby},title:`Welcome to the World, ${o.Baby}`,line:`The baby's own first book, with a page that ${o.Kid} fills in.`}),
 "welcome-baby":o=>({g:"the-year-you-were",given:{Kid:o.Baby,Age:"1"},title:"The Year You Were One",line:"Their first birthday book, and the start of a shelf that runs to 18."}),
 "far-youve-come":o=>({url:`${root}teacher.html`,title:`A class book for ${o.Kid}'s teacher`,line:"Every family in the class adds a drawing and one line. The thank-you teachers keep."}),
 "family-epic":(o,gv)=>({g:"family-epic",given:{Family:o.Family,Kid:o.Kid,Age:gv.Age},title:"A copy for the grandparents",line:"Same trip, same alligator. They get to read the captions out loud and pretend to believe them."}),
 "grandpas-stories":o=>{const r=FLIP[o.Role]||"Grandma",p=r==="Grandma"?"her":"his";return {g:"grandpas-stories",given:{Role:r,Grandkid:o.Grandkid},title:`The same book for ${r}`,line:`Six of ${p} stories, in ${p} own words, for ${o.Grandkid}.`};}
};
const nextFor=(g,given)=>{const f=NEXT[g.id];const x=f?f(vars(g,given),given):null;if(!x)return null;const ng=x.g&&G.find(y=>y.id===x.g);return ng?Object.assign(x,{href:startUrl(ng,x.given)}):x.url?Object.assign(x,{href:x.url}):null;};
/* ---------- Name page: a free opening spread on what the hero's name means (Jian, Dec 5) ----------
   Meanings below are the common, well-attested ones. Any name not listed is looked up by a person and shown in the proof. */
const NAMES={leo:["Latin","lion"],maya:["Greek and Sanskrit","in Greek, Maia means 'good mother'; in Sanskrit, maya means 'magic'"],marcus:["Latin","of Mars, the Roman god"],dana:["Hebrew","judge"],walt:["Old German","ruler of the army"],walter:["Old German","ruler of the army"],ava:["Latin and Hebrew","often traced to Eve, 'life'"],mia:["Italian and Spanish","mine"],theo:["Greek","gift of God"],theodore:["Greek","gift of God"],nia:["Swahili","purpose"],rose:["Latin","the rose"],rosa:["Latin","the rose"],luna:["Latin","the moon"],denise:["French, from Greek","named for Dionysus"],junie:["Latin","from June, the month named for Juno"],june:["Latin","the month named for Juno"],
 olivia:["Latin","olive tree"],oliver:["Latin","olive tree"],emma:["Old German","whole, universal"],charlotte:["French","free"],charles:["Old German","free man"],amelia:["Old German","work"],sophia:["Greek","wisdom"],sofia:["Greek","wisdom"],isabella:["Hebrew","God is my promise"],elizabeth:["Hebrew","God is my promise"],harper:["English","harp player"],liam:["Irish","strong-willed protector"],william:["Old German","strong-willed protector"],noah:["Hebrew","rest, comfort"],james:["Hebrew","from Jacob, 'one who follows'"],jacob:["Hebrew","one who follows"],jayden:["Hebrew","from Jadon, 'God has heard'"],levi:["Hebrew","joined together"],benjamin:["Hebrew","son of the right hand"],ben:["Hebrew","son of the right hand"],lucas:["Greek and Latin","light"],luke:["Greek and Latin","light"],lucy:["Latin","light"],lucia:["Latin","light"],henry:["Old German","ruler of the home"],alexander:["Greek","defender of the people"],alex:["Greek","defender of the people"],ethan:["Hebrew","strong, steady"],daniel:["Hebrew","God is my judge"],samuel:["Hebrew","God has heard"],sam:["Hebrew","God has heard"],matthew:["Hebrew","gift of God"],mateo:["Spanish, from Hebrew","gift of God"],owen:["Welsh","well born"],david:["Hebrew","beloved"],joseph:["Hebrew","he will add"],michael:["Hebrew","who is like God?"],elijah:["Hebrew","my God is the Lord"],grace:["Latin","grace"],chloe:["Greek","green shoot"],lily:["English","the lily"],zoe:["Greek","life"],hannah:["Hebrew","grace"],anna:["Hebrew","grace"],ana:["Hebrew","grace"],abigail:["Hebrew","my father's joy"],nora:["Latin","honor"],priya:["Sanskrit","beloved"],sarah:["Hebrew","princess"],emily:["Latin","eager"],ruby:["Latin","the red gem"],stella:["Latin","star"],aurora:["Latin","dawn"],ivy:["English","the ivy vine"],hazel:["English","the hazel tree"],violet:["Latin","the violet flower"],max:["Latin","the greatest"],felix:["Latin","lucky, happy"],jack:["Hebrew","God is gracious"],john:["Hebrew","God is gracious"],ryan:["Irish","little king"],kai:["Hawaiian","the sea"],camila:["Latin","helper at the altar"],clara:["Latin","bright, clear"],claire:["Latin","bright, clear"],mei:["Chinese","often written 美, 'beautiful'"],hana:["Japanese","flower"],yuki:["Japanese","snow"],aiden:["Irish","little fire"],isaac:["Hebrew","he will laugh"],gabriel:["Hebrew","God is my strength"],asher:["Hebrew","happy, blessed"],ezra:["Hebrew","help"],nathan:["Hebrew","he gave"],jonah:["Hebrew","dove"],adam:["Hebrew","of the earth"],eve:["Hebrew","life"],naomi:["Hebrew","pleasant"],victoria:["Latin","victory"],vincent:["Latin","winning"],jasper:["Persian","keeper of the treasure"],willow:["English","the willow tree"],iris:["Greek","rainbow"],phoebe:["Greek","bright, shining"],andrew:["Greek","strong, brave"],peter:["Greek","rock"],thomas:["Aramaic","twin"],nicholas:["Greek","victory of the people"],george:["Greek","farmer"],hugo:["Old German","mind, spirit"],margaret:["Greek","pearl"]};
const NAME_KEYS=likes({"you-were-there":["Kid","Par"],"first-everything":["Kid","Giver","Driver","Visitor"],"who-took-six":["Kid"],"but-why":["Kid"],"crowd":["Kid"],"ten-years":["Kid"],"true-kid":["Kid"],"museum":["Kid"],"knock-knock":["Kid"],"do-it":["Kid"],"coming-this-way":["Kid"],"kid-parade":["Kid"],"youre-welcome":["Kid"],"illustrator":["Kid"],"your-room":["Kid"],"older-than":["Name"],"has-feet":["Kid"],"older-now":["Elder"],"peanut":["Kid","Pet"],"not-a-rex":["Kid","Pet"],"has-a-dragon":["Kid","Pet"],"clover-happy":["Kid","Pet"],"what-cat":["Kid","Cat"],"picked-us":["Cat"],"bottom-drawer":["Teacher"],"not-monday":["Honoree"],"our-bed":["A","B"],"thank-you-coach":["Coach"],"coach-rules":["Coach"],"everybodys-here":["Coach"],"tell-you-something":["Coach"],"again":["Coach"],"coach-at-home":["Coach"],"how-we-got-coach":["Coach"],"in-my-words":["Kid"],"fridge-gallery":["Kid"],"two-sides":["A","B"],"grandpas-stories":["Elder"],"the-year-you-were":["Kid"],"big-sibling":["Kid","Baby"],"far-youve-come":["Kid"],"in-loving-memory":["Loved"],"welcome-baby":["Baby"],"from-all-of-us":["Honoree"],"family-epic":["Kid"],"not-lost-new-york":["Sib1"],"goodnight":["Kid"],"other-sock":["Kid"],"goodnight-goes":["Kid"],"goes-first":["Kid"],"goat-reason":["Kid"],"big-bedtime":["Kid"],"first-big-bedtime":["Kid"],"everybodys-nose":["Kid"],"wave":["Kid"],"good-dad":["Kid"],"disappear":["Kid"],"carry":["Kid"],"eight-oh-one":["Kid"],"goodnight-warm":["Kid"],"pretending":["Kid","Kid2"],"keys-asleep":["Kid"],"heard-half":["Kid"],"one-question":["Kid"],"just-a-minute":["Kid"],"old-house":["Kid"],"boring-day":["Kid"],"loudest-no":["Kid"],"night-shift":["Kid"],"nervous-food":["Kid"],"one-second-ouch":["Kid"],"best-loser":["Kid"],"not-a-hat":["Kid"],"red-knew":["Kid"],"in-the-hair":["Kid"],"fairest":["Kid"],"uh-oh":["Kid"],"put-him-back":["Kid"],"mitten-fits":["Kid"],"sit-down":["Kid"],"still-up":["Kid"],"doctor-now":["Kid"],"not-yet-hose":["Kid"],"lost-grown-ups":["Kid"],"needs-something":["Kid"],"terribly":["Kid"],"crumbs-home":["Sib1","Sib2"],"three-houses":["Sib1","Sib2","Sib3"],"never-bremen":["Sib1","Sib2","Sib3","Sib4"],"same-age":["Kid"],"except":["Kid"],"you-were-right":["A","B"],"found-a-hand":["Baby"],"step-over":["Pet"],"two-mints":["Kid"],"your-wish":["Kid"],"two-stars":["Kid"],"some-left":["Kid"],"not-that-much":["Loved"],"hold-you":["Baby"],"spell-it":["Kid"],"im-fine":["A","B"],"stay-there":["Elder"],"we-forgot":["Kid"],"our-words":["Fam"],"call-back":["Caller"],"you-asleep":["A","B"],"clang":["Baby"],"a-pear":["Kid"],"socks":["Dog"],"shh":["Name"],"starts-with-u":["Kid"],"applause":["Grad"],"nothing-to-see":["To"],"stork":["Baby"],"bear-smaller":["Baby"]});
/* a memorial book leaves out the playful free pages: patterns, the name poem, what the name means, the real hero, the red and gold cover */
const quiet=g=>!!g.mem&&!g.crowd||!!g.team;
/* no lucky red cover on a book about somebody who died, nor on the team and class books, which have their own cover */
const lnyOk=g=>!quiet(g)&&g.set!=="memory"&&g.id!=="step-over";
const npOk=g=>!quiet(g)&&!!NAME_KEYS[g.id];
const firstName=s=>{const w=String(s||"").trim().replace(/^(grandma|grandpa|nana|nanna|papa|pop|granny|ms\.?|mr\.?|mrs\.?|dr\.?|coach|aunt|uncle|auntie|abuela|abuelo|abue|abuelita|abuelito|tía|tia|tío|tio|sra\.?|sr\.?|srta\.?|don|doña|dona|maestra|maestro|profe)\s+/i,"").split(/\s+/)[0]||"";return w.replace(/[^\p{L}'-]/gu,"");};
function nameSide(nm){if(ES){const m=HHEs.names[nm.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase()];
    return m?`<p class="np-name">${esc(nm)}</p><p class="np-from">Del ${esc(m[0])}</p><p class="np-mean">“${esc(m[1])}”</p>`:
     `<p class="np-name">${esc(nm||"Su nombre")}</p><p class="np-from">De dónde viene</p><p class="np-mean np-todo">Lo investigamos y lo escribimos para que lo revises antes de imprimir.</p>`;}
  const m=NAMES[nm.toLowerCase()];
  return m?`<p class="np-name">${esc(nm)}</p><p class="np-from">From ${esc(m[0])}</p><p class="np-mean">“${esc(m[1])}”</p>`:
   `<p class="np-name">${esc(nm||"Their name")}</p><p class="np-from">Where it comes from</p><p class="np-mean np-todo">We look this one up and write it for you to check before printing. Written in Chinese or another script? Tell us how.</p>`;}
function namePageHtml(g,o,why){const ks=NAME_KEYS[g.id]||[],ns=ks.map(k=>firstName(o[k])).filter(Boolean);
  const two=ns.length>1;
  return `<div class="np-spread" aria-label="${L("The opening spread: what the name means","Las primeras páginas: lo que significa el nombre")}"><div class="np-page">${nameSide(ns[0]||"")}</div><div class="np-page">${two?nameSide(ns[1]):why?`<p class="np-why-h">${L("Why this name","Por qué este nombre")}</p><p class="np-why hand">“${esc(why)}”</p>`:`<p class="np-why-h">${L("Why this name","Por qué este nombre")}</p><p class="np-why np-todo">${L("Add a line below about why you picked it, or leave this page with just the meaning.","Escribe abajo por qué lo escogieron, o deja esta página solo con el significado.")}</p>`}</div></div>`;}

/* ---------- Gifts for your clients: 10+ books at $34.99, the business's name on the dedication page (Jian, Dec 5) ---------- */
const BIZ_EACH=34.99,BIZ_MIN=10;
const BIZ_TYPES=[["realtor","Realtor","two-sides","Welcome home. Thank you for letting us be part of your story."],["dentist","Dentist","in-my-words","Thank you for trusting us with your family's smiles."],["pediatrician","Pediatrician","the-year-you-were","Thank you for letting us watch them grow."],["vet","Veterinarian","our-pet","Thank you for trusting us with your best friend."],["other","Another business","in-my-words","Thank you for being part of our story."]];
const BIZ_BOOKS=["in-my-words","two-sides","the-year-you-were","our-pet","welcome-baby"];
function bizDedHtml(biz,line,logo){return `<div class="biz-ded" aria-label="The dedication page"><span class="biz-ded-k">${L("This book is a gift from","Este libro es un regalo de")}</span>${logo?`<img class="biz-logo" src="${logo}" alt="${esc(biz)} logo">`:""}<b class="biz-ded-n">${esc(biz)}</b><p class="biz-ded-l">${esc(line)}</p></div>`;}
function clients(){
  if(document.body.dataset.page!=="clients")return;
  const st={biz:"Bright Smiles Dental",type:"dentist",book:"in-my-words",n:25,line:BIZ_TYPES[1][3],lineEdited:false,logo:""};
  const bk=()=>G.find(x=>x.id===st.book)||G[0];
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero md-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">For realtors, dentists, pediatricians and vets</span><h1>Gifts for your clients they'll keep on the shelf</h1>
   <p class="lede">Order 10 or more books and give each client family a code. Each family makes their own book about their family, in their own words, and your name is on the dedication page. It won't end up in the drawer with the pens.</p></div>
   <div><div class="price-big">$${BIZ_EACH} a book</div><p class="notice">For 10 or more, instead of ${money(G.find(x=>x.id==="in-my-words").price)}. Each book ships free to the family's door. Reorder any time at the same price. No subscription.</p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#biz-order">Set up your order</a><a class="btn ghost" id="biz-family" href="#">See what a family sees</a></div></div>
   <figure class="md-fig"><div id="biz-ded-top"></div></figure></section>
  <section class="stack-lg"><div class="stack"><h2>How it works</h2></div><ol class="how">
   <li><b>You order 10 or more</b><span>Pay once. Pick the book and write the line for your dedication page.</span></li>
   <li><b>You hand out codes</b><span>One code per family, on a printed card for the closing table or front desk, or in an email. A code nobody uses can go to another client.</span></li>
   <li><b>Each family makes their book</b><span>Their names, their answers, their photos. They see every page before we print and get one free round of changes.</span></li>
   <li><b>It arrives with your name in it</b><span>Your line sits on the first page, so every time they open it, they see who gave it.</span></li></ol></section>
  <section class="panel stack" id="biz-order"><h2>Set up your order</h2>
   <div class="fields">
    <label class="fld"><span>Business name</span><input type="text" id="biz-name" maxlength="50" autocomplete="organization" placeholder="Bright Smiles Dental"></label>
    <label class="fld"><span>You are a</span><select id="biz-type">${BIZ_TYPES.map(t=>`<option value="${t[0]}"${t[0]===st.type?" selected":""}>${t[1]}</option>`).join("")}</select></label>
    <label class="fld"><span>Book your clients get</span><select id="biz-book">${BIZ_BOOKS.map(id=>{const g=G.find(x=>x.id===id);return g?`<option value="${id}"${id===st.book?" selected":""}>${esc(g.name)}: ${esc(g.forLine)}</option>`:"";}).join("")}</select></label>
    <label class="fld"><span>How many books</span><input type="number" id="biz-n" min="${BIZ_MIN}" max="500" value="${st.n}" inputmode="numeric"></label></div>
   <label class="fld"><span>Your line on the dedication page (140 characters)</span><textarea id="biz-line" rows="2" maxlength="140"></textarea></label>
   <label class="fld"><span>Your logo (optional)</span><input type="file" id="biz-logo" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>
   <p class="notice">On this test site your logo stays on your device. Nothing is uploaded.</p>
   <dl class="facts st-sum" id="biz-sum"></dl>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#" data-soon>Continue to payment</a></div>${buyNote()}</section>
  <section class="stack-lg"><div class="stack"><h2>What each family gets</h2><p class="lede">A card with a code, and a book about them with your name inside.</p></div>
   <div class="biz-two"><div class="biz-card" id="biz-card"></div><div id="biz-ded-2"></div></div>
   <label class="fld"><span>Or email each family this note</span><textarea id="biz-msg" rows="5" readonly></textarea></label>
   <div class="upl"><button type="button" class="btn ghost" id="biz-copy">Copy the note</button></div><p class="notice" id="biz-note" aria-live="polite">A sample. Real codes are made for your order.</p></section></div>`;
  const $=id=>document.getElementById(id);
  const famUrl=()=>startUrl(bk(),{},{from:st.biz,bded:st.line,code:"HH-7Q4K"});
  const show=()=>{const g=bk(),tot=BIZ_EACH*st.n,save=(g.price-BIZ_EACH)*st.n;
    ["biz-ded-top","biz-ded-2"].forEach(id=>$(id).innerHTML=bizDedHtml(st.biz,st.line,st.logo));
    if(document.activeElement!==$("biz-line"))$("biz-line").value=st.line;
    $("biz-sum").innerHTML=`<div><dt>${st.n} × ${esc(g.name)}</dt><dd>${money(BIZ_EACH)} each</dd></div><div><dt>Shipping to each family</dt><dd>Free</dd></div><div><dt>Printed cards with a code for each family</dt><dd>Free</dd></div><div class="st-total"><dt>Total</dt><dd>${money(tot)}</dd></div>`;
    $("biz-card").innerHTML=`<span class="biz-card-k">A gift for your family from</span><b>${esc(st.biz)}</b><p>${esc(g.name)}: a hardcover book about your family, in your own words. You'll see every page before it's printed.</p><span class="biz-code">HH-7Q4K</span><small>Start at chimneybooks.com/gift</small>`;
    $("biz-msg").value=`Hi! As a thank-you from ${st.biz}, we'd love to give your family a book: ${g.name}, a hardcover made from your own words${g.id==="our-pet"?" about your pet":""}. Use code HH-7Q4K at chimneybooks.com/gift. It takes about 15 minutes, you see every page before it prints, and it ships free.`;
    $("biz-family").href=famUrl();
    $("biz-sum").insertAdjacentHTML("beforeend",`<div style="grid-column:1/-1;display:block"><dt class="notice">You save ${money(save)} against ${money(g.price)} a book. Families can add extras, like a second copy, at their own cost.</dt></div>`);};
  show();
  const sec=$("biz-order");
  sec.addEventListener("input",e=>{const t=e.target;
    if(t.id==="biz-name")st.biz=t.value.trim()||"Bright Smiles Dental";
    else if(t.id==="biz-n"){const n=parseInt(t.value,10);st.n=n>=BIZ_MIN&&n<=500?n:Math.max(BIZ_MIN,Math.min(500,n||BIZ_MIN));}
    else if(t.id==="biz-line"){st.line=t.value.trim()||BIZ_TYPES.find(x=>x[0]===st.type)[3];st.lineEdited=!!t.value.trim();}
    show();});
  sec.addEventListener("change",e=>{const t=e.target;
    if(t.id==="biz-type"){const ty=BIZ_TYPES.find(x=>x[0]===t.value);st.type=ty[0];st.book=ty[2];$("biz-book").value=st.book;if(!st.lineEdited)st.line=ty[3];$("biz-line").value=st.line;}
    else if(t.id==="biz-book")st.book=t.value;
    else if(t.id==="biz-n"){t.value=st.n;}
    else if(t.id==="biz-logo"){const f=t.files[0];if(st.logo)URL.revokeObjectURL(st.logo);st.logo=f&&/^image\//.test(f.type)?URL.createObjectURL(f):"";}
    show();});
  const note=$("biz-note");
  $("biz-copy").onclick=()=>{const t=$("biz-msg").value;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>note.textContent="Copied.",()=>{$("biz-msg").select();note.textContent="Select the note and copy it.";});};
}

/* ---------- Spanish books: the same gift with Spanish names, field labels, choices and sample (assets/es.js) ---------- */
function esGift(g){const t=ES&&HHEs.gifts[g.id];if(!t)return g;
  return Object.assign({},g,{name:t.name,forLine:t.forLine,tagline:t.tagline,pair:t.pair,sample:t.sample.spreads.length?Object.assign({titled:g.sample.titled},t.sample):Object.assign({},g.sample,{title:t.sample.title,caption:t.sample.caption}),
    fields:g.fields.map(f=>{const x=t.f[f.k];return x?Object.assign({},f,{label:x[0]},x[1]?{def:x[1]}:{},x[2]?{optEs:x[2]}:{}):f;})});}
const esStartUrl=(g,given)=>startUrl(g,given||{},{lang:"es"});

/* ---------- Bedtime edition (Jian, Dec 7): free for kids' books. The same story in calm rhyme with night colors,
   ending with goodnight to the hero's real family and pet by name. ---------- */
const BED_OK=["the-year-you-were","big-sibling","welcome-baby","family-epic"];
const bedOk=g=>BED_OK.includes(g.id);
const BED_HERO={"the-year-you-were":"Kid","big-sibling":"Kid","welcome-baby":"Baby","family-epic":"Kid"};
const BED_EN={
 "the-year-you-were":[
  [{art:"cake{Age}"},{html:"<h4>The Year You Were {AgeWordCap}</h4><p class=\"small\">Bedtime edition</p><p class=\"rhyme\">Dear {Next}, you'll be starting quite soon, so I wrote<br>the things you should know in a goodnight note.<br>The noodles are plain and they have to stay so.<br>The dryer's a dragon. I thought you should know.</p>"}],
  [{html:"<p class=\"rhyme\">We're going to be a mermaid and vet,<br>on different days. I'm not finished yet<br>with whistling, or why, when we're out in the car,<br>the moon comes along with us, near and far.</p>"},{art:"kidCat"}],
  [{art:"beach"},{html:"<p class=\"rhyme\">The water was scary. I stood there. I knew.<br>Then one day I jumped, so that's one less for you.<br>Be nice to the grown-ups. They'll miss me, I fear.<br>Goodnight from {Me}. It was a good year.</p>"}]],
 "big-sibling":[
  [{art:"bigSib",arg:"{Sib}"},{html:"<h4>{Kid} Is Going to Be a Big {Sib}</h4><p class=\"small\">Bedtime edition</p><p class=\"rhyme\">There's somebody coming who's never seen soup,<br>or stairs, or the moon, or a dog, or a hoop,<br>who's never once walked through a door in the night,<br>so {Kid} has explained it, and sung it goodnight.</p>"}],
  [{art:"kidBaby"},{html:"<p class=\"rhyme\">Then {Baby} arrived, and the world was too tall,<br>too bright, and too loud, and unknown, wall to wall,<br>till somebody sang, and the crying was through,<br>for {Baby} knew one thing. And that thing was you.</p>"}],
  [{art:"kidHeart"},{html:"<p class=\"rhyme\">Tomorrow there's soup, and the stairs, and the sun,<br>and you'll have to show {Baby} each single one.<br>But that's for the morning. There's no need for more.<br>The last thing tonight is to close the {door} door.</p>"}]],
 "welcome-baby":[
  [{art:"kidBaby"},{html:"<h4>Welcome to the World, {Baby}</h4><p class=\"small\">Bedtime edition</p><p class=\"rhyme\">You weren't here for the very first star,<br>or the wheel, or the sandwich, or the very first car,<br>and the dinosaurs left before you came through.<br>Don't worry about it. We missed them, too.</p>"}],
  [{art:"kidHouse"},{html:"<p class=\"rhyme\">You missed us at three with a big bag of flour,<br>rocking it softly for nearly an hour.<br>It slept very well, and it never once cried.<br>We think you'll be harder. We're glad that we tried.</p>"}],
  [{art:"kidSun"},{html:"<p class=\"rhyme\">So that's what you missed, and it's all understood:<br>the old part is over. The next part is good.<br>The stars are still up, and the lamp's burning low.<br>You're right on time, {Baby}. We just thought you'd like to know.</p>"}]],
 "family-epic":[
  [{art:"lake"},{html:"<h4>The {Family} vs. the Gator of {Place}</h4><p class=\"small\">Bedtime edition, by Dad</p><p class=\"rhyme\">The lake was calm, the sky was clear,<br>and I would know, for I could steer.<br>I steered us straight, I steered us true.<br>(We went in circles. Quite a few.)</p>"}],
  [{art:"comic"},{html:"<p class=\"rhyme\">We met a bird. It shared our bread.<br>\"That was MY sandwich,\" {Kid} said.<br>We passed a log, both long and wide.<br>(It had two eyes. It had a side.)</p>"}],
  [{art:"kidDino"},{html:"<p class=\"rhyme\">There are no gators, I maintain.<br>I'd tell you so, and tell you again.<br>So close your eyes, the lake is deep.<br>(The log has closed its eyes to sleep.)</p>"}]]
};
const GN_EN={word:"Goodnight",pet:p=>`Goodnight, ${p}, curled up on the rug.`,last:h=>`And goodnight, ${h}.`,sleep:"Sleep tight. We'll read it again tomorrow.",def:"Mom, Dad, Grandma"};
const bedNames=s=>String(s||"").split(/[,\n]|\s+(?:and|y)\s+/i).map(x=>x.trim().slice(0,30)).filter(Boolean).slice(0,8);
function bedGift(g,o,names,pet){const G2=ES?HHEs.goodnight:GN_EN,ns=bedNames(names||G2.def),h=o[BED_HERO[g.id]]||"";
  const gn=[{html:`<p class="who">${G2.word}</p><p class="gn">${ns.map(n=>`${G2.word}, ${esc(n)}.`).join("<br>")}${pet&&pet.trim()?`<br>${esc(G2.pet(pet.trim().slice(0,30)))}`:""}</p>`},{html:`<p class="gn-last">${esc(G2.last(h))}</p><p class="small">${G2.sleep}</p>`}];
  return Object.assign({},g,{sample:{title:g.sample.title,caption:L("Bedtime edition. The rhymes follow the same story as the daytime book.","Edición para dormir. Las rimas cuentan la misma historia que el libro de día."),spreads:[...(ES?HHEs.bed:BED_EN)[g.id],[gn[0],gn[1]]]}});}

/* ---------- Lunar New Year cover (Jian, Dec 7): a free red-and-gold cover on every book, with a "lucky wishes" page inside.
   In My Words keeps its full Lunar New Year edition (edn=lunar); every other book gets the cover and the wishes page. ---------- */
const LNY_GOLD="#e2b23c";
const lnyLantern=x=>`<g transform="translate(${x} 22)"><path d="M0 0V26" stroke="${LNY_GOLD}" stroke-width="2"/><rect x="-9" y="24" width="18" height="6" rx="2" fill="${LNY_GOLD}"/><ellipse cx="0" cy="52" rx="26" ry="23" fill="#e3262f" stroke="${LNY_GOLD}" stroke-width="2"/><path d="M-12 32Q-20 52 -12 72M0 29V75M12 32Q20 52 12 72" fill="none" stroke="${LNY_GOLD}" stroke-width="1.4"/><rect x="-9" y="73" width="18" height="6" rx="2" fill="${LNY_GOLD}"/><path d="M-4 79V100M0 79V104M4 79V100" stroke="${LNY_GOLD}" stroke-width="1.5"/></g>`;
const wrapWords=(t,max,n)=>{const out=[];let l="";String(t).trim().split(/\s+/).forEach(x=>{if(l&&(l+" "+x).length>max){out.push(l);l=x;}else l=(l+" "+x).trim();});if(l)out.push(l);if(out.length>n){out.length=n;out[n-1]+="…";}return out;};
function lnyAnyCover(title,by){const ls=wrapWords(title,15,3),fs=ls.length>2?30:ls.length>1?36:42,y0=ls.length>2?186:200;
  return `<svg class="md-cover lny-any" viewBox="0 0 400 400" role="img" aria-label="${esc(L(`A red and gold book cover titled ${title}, Year of the Goat`,`Una portada roja y dorada que dice ${title}, Año de la Cabra`))}">
 <rect width="400" height="400" fill="#b3141c"/><rect x="14" y="14" width="372" height="372" fill="none" stroke="${LNY_GOLD}" stroke-width="3"/><rect x="22" y="22" width="356" height="356" fill="none" stroke="${LNY_GOLD}" stroke-width="1.2"/>${lnyLantern(62)}${lnyLantern(338)}
 <g transform="translate(200 92)"><circle r="40" fill="${LNY_GOLD}"/><circle r="34" fill="none" stroke="#b3141c" stroke-width="2"/><text y="15" text-anchor="middle" font-size="42" font-weight="700" fill="#b3141c" font-family="'Noto Serif SC','Songti SC','PingFang SC',serif">福</text></g>
 ${ls.map((l,i)=>`<text x="200" y="${y0+i*fs*1.12}" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="700" font-size="${fs}" fill="${i===ls.length-1?"#fff6e0":"#f6d77a"}">${esc(l)}</text>`).join("")}
 ${by?`<text x="200" y="${Math.min(312,y0+ls.length*fs*1.12+14)}" text-anchor="middle" font-family="Caveat,cursive" font-size="26" fill="#fff6e0">${esc(by)}</text>`:""}
 <path d="M120 330H280" stroke="${LNY_GOLD}" stroke-width="1.2"/><text x="200" y="356" text-anchor="middle" font-family="Inter,sans-serif" font-weight="600" font-size="14" letter-spacing="3" fill="${LNY_GOLD}">${L("YEAR OF THE GOAT · 2027","AÑO DE LA CABRA · 2027")}</text></svg>`;}
const LNY_WISH_DEF=()=>L("May this year bring you good health, big laughs and lucky surprises. We love you.","Que este año te traiga salud, muchas risas y sorpresas de buena suerte. Te queremos mucho.");
const lnyWishHtml=(who,wish)=>`<figure class="lny-env lny-wishpg" aria-label="${L("The lucky wishes page","La página de buenos deseos")}"><div class="lny-card"><span class="lny-to">${esc(L(`Lucky wishes for ${who}`,`Buenos deseos para ${who}`))}</span><p class="hand">${esc(wish||LNY_WISH_DEF())}</p></div><div class="lny-pocket"><span class="lny-seal" aria-hidden="true">福</span></div></figure>`;

/* ---------- "The real hero" (Jian, Dec 7): a free last page with the buyer's own photo beside the hero we drew ---------- */
const RH_KEYS=Object.assign({},NAME_KEYS,{"in-my-words":["Rel"],"big-sibling":["Kid"],"our-pet":["Pet"],"family-epic":["Family"],"mom-in-trouble":["Par"],"burnt-one":["Par"],"you-were-there":["Par"],"not-lost-new-york":["Family"]});
function rhWho(g,o){const ks=RH_KEYS[g.id]||[],v=ks.map(k=>String(o[k]||"").trim()).filter(Boolean);if(!v.length)return "";
  if((g.id==="family-epic"||g.trio))return L(`the ${v[0]}`,`los ${v[0]}`);return v.join(L(" and "," y "));}
const rhMany=g=>(RH_KEYS[g.id]||[]).length>1||g.id==="family-epic"||!!g.trio;
function rhPageHtml(g,o,url){const who=rhWho(g,o);
  return `<div class="rh-spread"><figure class="rh-side rh-drawn"><div class="rh-frame">${fillSvg(art(g.card,o.Sib||o.Kind))}</div><figcaption>${L("In the book","En el libro")}</figcaption></figure>
   <figure class="rh-side rh-real"><div class="rh-frame rh-photo${url?"":" empty"}">${url?`<img src="${esc(url)}" alt="${esc(L("Your photo","Tu foto"))}">`:`<span>${L("Your photo goes here","Aquí va tu foto")}</span>`}</div><figcaption>${L("In real life","En la vida real")}</figcaption></figure>
   <p class="rh-line">${esc(rhMany(g)?L(`The real heroes: ${who}`,`Los verdaderos protagonistas: ${who}`):L(`The real hero: ${who}`,`El verdadero protagonista: ${who}`))}</p></div>`;}

/* ---------- Farewell & retirement (Jian, Dec 8): the office orders one From All of Us book; each colleague adds a page of memories
   and gets asked for a share in the same message. Same book and price as From All of Us. ---------- */
function farewellCover(o){const n=String(o.H||"Denise"),fs=Math.max(24,Math.min(54,Math.floor(620/Math.max(7,n.length)))),k=19+String(o.Org||"Bright Path").length+String(o.Years||22).length,ls=Math.max(6,Math.min(15,Math.floor((325-1.5*k)/(k*.7)*10)/10)); /* the bottom line stays inside the gold frame, however long the company name */
  return `<svg class="md-cover" viewBox="0 0 400 400" role="img" aria-label="Sample cover: We'll miss you, ${esc(n)}, from all of ${esc(o.Org||"Bright Path")}">
 <rect width="400" height="400" fill="#1f3b4d"/><rect x="18" y="18" width="364" height="364" rx="6" fill="none" stroke="#e9c46a" stroke-width="2"/>
 <text x="200" y="92" text-anchor="middle" font-family="Caveat,cursive" font-size="40" fill="#fffdf7">We'll miss you,</text>
 <text x="200" y="${92+fs+6}" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="700" font-size="${fs}" fill="#e9c46a">${esc(n)}</text>
 <g transform="translate(200 262)"><rect x="-70" y="-20" width="140" height="62" rx="6" fill="#fffdf7"/><path d="M-70 -14l70 38l70 -38" fill="none" stroke="#c9b98f" stroke-width="2"/>
  ${[[-110,-28,"#e5484d"],[110,-24,"#f4b400"],[-96,40,"#2fa84f"],[100,44,"#8a4fd1"]].map(([x,y,c])=>`<rect x="${x-17}" y="${y-13}" width="34" height="26" rx="3" fill="${c}" transform="rotate(${x>0?8:-8} ${x} ${y})"/>`).join("")}
  <path d="M-12 -46c-12-14 6-24 12-10c6-14 24-4 12 10l-12 12z" fill="#e5484d"/></g>
 <text x="200" y="352" text-anchor="middle" font-family="Inter,sans-serif" font-weight="600" font-size="${ls}" letter-spacing="1.5" fill="#fffdf7">${esc(String(o.Years||22))} YEARS · FROM ALL OF ${esc(String(o.Org||"Bright Path").toUpperCase())}</text></svg>`;}
function farewell(){
  if(document.body.dataset.page!=="farewell")return;
  const g=G.find(x=>x.id==="from-all-of-us");
  const D={H:"Denise",Org:"Bright Path",Years:22,Size:20};const st=Object.assign({},D);const urls=[];
  const pages=[{who:"Marcus",line:"Twenty-two years and you still answered every 'quick question' like it was the first one. The 8th floor won't run the same.",art:"kidHeart"},
    {who:"Priya",line:"You trained me on my first day and told me nobody reads the manual. You were right. Enjoy every sunrise.",art:"kidSun"},
    {who:"Tom",line:"Best potluck chili in company history. We'll try, but we know it won't be the same.",art:"kidHouse"}];
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero md-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">Retirements, farewells and last days</span><h1>One book from the whole office</h1>
   <p class="lede">Instead of a card where half the team wrote "Good luck!", they get a real hardcover. You send one message. Each colleague writes back a few lines, with a photo if they like, and sends you their share. You check every page, then we print it.</p></div>
   <div><div class="price-big">${money(g.price)}</div><p class="notice" id="fw-price-line"></p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#fw-setup">Start the farewell book</a><a class="btn ghost" href="#fw-team">Try a page</a></div></div>
   <figure class="md-fig"><div id="fw-cover"></div></figure></section>
  <section class="stack-lg"><div class="stack"><h2>How it works</h2></div><ol class="how">
   <li><b>One person starts it</b><span>Who's leaving, the team, and one message for the team chat or email. We write it for you.</span></li>
   <li><b>Each colleague writes back</b><span>A memory, a thank-you or a story, plus a photo if they like. You paste in what comes back.</span></li>
   <li><b>Everyone chips in</b><span>The message tells each person their share. They pay you the usual way, like Venmo or cash, and you place one order.</span></li>
   <li><b>You check every page first</b><span>The whole book, with one free round of changes, before it's printed. Awkward notes never make it in.</span></li></ol></section>
  <section class="panel stack" id="fw-setup"><h3>For the person organizing it</h3>
   <div class="fields">
    <label class="fld"><span>Who's leaving</span><input type="text" data-k="H" maxlength="40" autocomplete="off" placeholder="Denise"></label>
    <label class="fld"><span>Team or company</span><input type="text" data-k="Org" maxlength="40" autocomplete="off" placeholder="Bright Path"></label>
    <label class="fld"><span>Years there</span><input type="number" data-k="Years" min="1" max="60" placeholder="22"></label>
    <label class="fld"><span>People on the team</span><input type="number" data-k="Size" min="3" max="100" placeholder="20"></label></div>
   <p id="fw-split"></p>
   <label class="fld"><span>A message for the team</span><textarea id="fw-msg" rows="7" readonly></textarea></label>
   <div class="upl"><button type="button" class="btn" id="fw-copybtn">Copy the message</button></div>
   <p class="notice" id="fw-note" aria-live="polite">You collect the money your usual way, then place one order. We don't collect it for you.</p></section>
  <section class="stack-lg" id="fw-team"><div class="stack"><h2>Try a page</h2><p class="lede" id="fw-lede"></p></div>
   <form class="panel stack" id="fw-form" novalidate>
    <div class="fields"><label class="fld"><span>Your name</span><input type="text" id="fw-who" maxlength="30" autocomplete="off" placeholder="Alex"></label></div>
    <label class="fld"><span id="fw-line-label"></span><textarea id="fw-line" rows="4" maxlength="400" placeholder="The day you stayed until 9 to help me finish the Henderson report, I knew I'd landed somewhere good."></textarea></label>
    <label class="fld"><span>A photo (optional)</span><input type="file" id="fw-file" accept="image/*"></label>
    <div><button type="submit" class="btn">Add the page</button></div>
    <p class="notice" id="fw-fmsg" aria-live="polite">The photo stays on your device. Nothing is uploaded.</p></form>
   <p class="tc-tally" id="fw-tally" aria-live="polite"></p>
   <div class="tc-grid fw-grid" id="fw-pages"></div></section>
  <section class="panel hp-two"><div class="stack"><h2 id="fw-cta-h"></h2><p id="fw-cta-line"></p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" id="fw-start" href="#">Start the farewell book</a><a class="btn ghost" href="${root}gifts/from-all-of-us.html">See From All of Us</a></div></section></div>`;
  const all=g.price+shipFee(g.price),per=()=>money(Math.ceil(+(all/st.Size*100).toFixed(4))/100);
  const page=p=>`<figure class="tc-page"><div class="tc-art">${p.url?`<img src="${p.url}" alt="${esc(p.who)}'s photo">`:fillSvg(art(p.art))}</div><figcaption><p class="said">“${esc(p.line)}”</p><p class="who">${esc(p.who)}</p></figcaption></figure>`;
  const tally=()=>{    document.getElementById("fw-pages").innerHTML=pages.map(page).join("");
    document.getElementById("fw-tally").innerHTML=`<b>${pages.length} of ${st.Size} people</b> are in this sample.`;};
  const show=()=>{const o={H:st.H,Org:st.Org,Years:st.Years};
    document.getElementById("fw-cover").innerHTML=farewellCover(o);
    document.getElementById("fw-price-line").textContent=`For the whole book. With shipping it's about ${per()} each when ${st.Size} people split it.`;
    document.getElementById("fw-split").innerHTML=`<b>${money(g.price)} for the book</b>, ${money(all)} with shipping. That's about ${per()} each across ${st.Size} people. The message below asks for it.`;
    document.getElementById("fw-msg").value=`Hi all! ${st.H} is leaving ${st.Org} after ${st.Years} years, and instead of a card we're making a real book. Write me back a few lines, a memory or a thank-you, and a photo if you like. The book is ${money(all)} with shipping, so it's ${per()} each if all ${st.Size} of us chip in. You can send your share to me. Chipping in is optional, and your page is in the book either way. Please keep it a surprise!`;
    document.getElementById("fw-lede").textContent=`Type a few lines and see how they look as a page in ${st.H}'s book.`;
    document.getElementById("fw-line-label").textContent=`Your page for ${st.H}: a memory, a story or a thank-you (400 characters)`;
    document.getElementById("fw-cta-h").textContent=`Ready to start ${st.H}'s book?`;
    document.getElementById("fw-cta-line").textContent=`${money(g.price)} for a 40-page hardcover with everyone's pages, signed. A copy for ${st.H}'s family is ${money(addOn(g))}.`;
    document.getElementById("fw-start").href=startUrl(g,{Honoree:st.H,Org:st.Org,Years:st.Years},null);tally();};
  show();
  document.getElementById("fw-setup").addEventListener("input",e=>{const k=e.target.dataset.k;if(!k)return;const v=e.target.value.trim();
    if(k==="Size"){const n=parseInt(v,10);st.Size=n>=3&&n<=100?n:D.Size;}else if(k==="Years"){const n=parseInt(v,10);st.Years=n>=1&&n<=60?n:D.Years;}else st[k]=v||D[k];show();});
  const note=document.getElementById("fw-note");
  document.getElementById("fw-copybtn").onclick=()=>{const t=document.getElementById("fw-msg").value;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>note.textContent="Copied. Paste it into the team chat or an email.",()=>{document.getElementById("fw-msg").select();note.textContent="Select the message and copy it.";});};
  document.getElementById("fw-form").addEventListener("submit",e=>{e.preventDefault();const m=document.getElementById("fw-fmsg");
    const who=document.getElementById("fw-who").value.trim(),line=document.getElementById("fw-line").value.trim(),f=document.getElementById("fw-file").files[0];
    if(!who){m.textContent="Add your name.";return;}
    if(!line){m.textContent=`Add a few words for ${st.H}.`;return;}
    if(pages.length>=st.Size){m.textContent=`Everyone on the team has a page already. Raise the team size above to add more.`;return;}
    let url="";if(f&&/^image\//.test(f.type)){url=URL.createObjectURL(f);urls.push(url);}
    pages.push({who:who.slice(0,30),line:line.slice(0,400),art:["kidFamily","kidDino","kidCat","kidShip"][pages.length%4],url});
    e.target.reset();m.textContent=`Your page is in. It stays on your device on this test site.`;tally();});
}

/* ---------- Open when you're 18 (Jian, Dec 8): a free sealed-envelope letter at the back of kids' books ---------- */
const O18_HERO={"the-year-you-were":"Kid","big-sibling":"Kid","welcome-baby":"Baby","family-epic":"Kid","fridge-gallery":"Kid"};
const o18Ok=g=>!!O18_HERO[g.id];
const O18_DEF=()=>L("By the time you read this, you'll be grown. We wanted you to know how much you were loved when this book was new, and how proud we are of who you became.","Cuando leas esto, ya vas a ser grande. Queríamos que supieras cuánto te queríamos cuando este libro era nuevo, y qué orgullosos estamos de la persona que eres.");
function o18Html(name,from,text){return `<div class="o18"><figure class="o18-env" aria-label="${esc(L(`A sealed envelope: open when you're 18, ${name}`,`Un sobre cerrado: ábrelo cuando cumplas 18, ${name}`))}"><div class="o18-flap"></div><span class="o18-seal" aria-hidden="true">18</span><p class="o18-to">${esc(L(`For ${name||"you"}`,`Para ${name||"ti"}`))}</p><p class="o18-open">${L("Open when you're 18","Ábrela cuando cumplas 18")}</p></figure>
  <div class="o18-letter"><p class="small">${L("Inside the envelope","Dentro del sobre")}</p><p class="hand">${esc(text||O18_DEF())}</p><p class="o18-from">${esc(L(`Love, ${from||"Mom and Dad"}`,`Con cariño, ${from||"mamá y papá"}`))}</p></div></div>`;}

/* ---------- Pattern pages (Jian, Dec 9): the first and last pages printed with the hero's favorite things ---------- */
const PAT_INK="#2d2a32";
const PAT_PAL={sky:{bg:"#e6f0fb",c:["#2f6fb5","#f2a93b","#3f9b6b"],en:"Sky",es:"Cielo"},sun:{bg:"#fff3d1",c:["#e07a1f","#2f8a5b","#c8434b"],en:"Sunshine",es:"Sol"},mint:{bg:"#e2f4ee",c:["#147a78","#e3a21a","#d3546a"],en:"Mint",es:"Menta"},berry:{bg:"#f8e5ee",c:["#8c2d5f","#3e6fb8","#e2a514"],en:"Berry",es:"Mora"}};
const PAT_FAV={
 dino:["Dinosaurs","Dinosaurios",(c)=>`<path d="M4 30c3-1 5-4 6-7 2-5 7-8 13-7 3 1 5 0 6-3l1-5c1-3 5-4 7-2s1 5-2 6l-2 1v6c0 6-4 10-10 11H10c-3 0-5-1-6 0z" fill="${c}"/><path d="M14 32v5M24 32v5" stroke-width="3"/><path d="M12 17l2-4 2 3 2-4 2 3 2-3" fill="none"/><circle cx="34" cy="6.5" r="1.3" fill="${PAT_INK}" stroke="none"/>`],
 soccer:["Soccer","Fútbol",()=>`<circle cx="20" cy="20" r="15" fill="#fff"/><path d="M20 13l6.5 4.7-2.5 7.6h-8l-2.5-7.6z" fill="${PAT_INK}"/><path d="M20 13V5M26.5 17.7l7.5-2.6M24 25.3l4.6 6.5M16 25.3l-4.6 6.5M13.5 17.7L6 15.1" fill="none"/>`],
 hoops:["Basketball","Básquetbol",()=>`<circle cx="20" cy="20" r="15" fill="#f08a24"/><path d="M5 20h30M20 5v30M9.5 9.5c5 4 5 17 0 21M30.5 9.5c-5 4-5 17 0 21" fill="none"/>`],
 space:["Space","El espacio",(c)=>`<path d="M20 3c7 6 8 16 5 25H15c-3-9-2-19 5-25z" fill="#fff"/><circle cx="20" cy="15" r="3.5" fill="${c}"/><path d="M15 21l-6 8 6-1zM25 21l6 8-6-1z" fill="${c}"/><path d="M16 29c1 5 3 8 4 8s3-3 4-8z" fill="#f6ad55"/>`],
 stars:["Stars","Estrellas",(c)=>`<path d="M20 3l4.9 11.2 12.1 1.2-9.1 8.1 2.6 11.9L20 29.2 9.5 35.4l2.6-11.9L3 15.4l12.1-1.2z" fill="${c}"/>`],
 hearts:["Hearts","Corazones",(c)=>`<path d="M20 35C8 26 3 19 3 12.5 3 7.8 6.8 4 11.5 4c3.6 0 6.3 2 8.5 5 2.2-3 4.9-5 8.5-5C33.2 4 37 7.8 37 12.5 37 19 32 26 20 35z" fill="${c}"/>`],
 flowers:["Flowers","Flores",(c)=>`<path d="M20 25v12M20 32c3-3 6-3 8-2" fill="none"/>${[[20,10],[27.6,15.5],[24.7,24.5],[15.3,24.5],[12.4,15.5]].map(p=>`<circle cx="${p[0]}" cy="${p[1]-1}" r="5.8" fill="${c}"/>`).join("")}<circle cx="20" cy="17" r="4.2" fill="#f6c945"/>`],
 paws:["Pets","Mascotas",(c)=>`<ellipse cx="20" cy="27" rx="8.5" ry="7" fill="${c}"/><circle cx="9.5" cy="17" r="3.8" fill="${c}"/><circle cx="16" cy="9.5" r="3.8" fill="${c}"/><circle cx="24" cy="9.5" r="3.8" fill="${c}"/><circle cx="30.5" cy="17" r="3.8" fill="${c}"/>`],
 music:["Music","Música",(c)=>`<path d="M15.5 31V9l18-4.5V27" fill="none" stroke-width="2.4"/><path d="M15.5 9l18-4.5v5.5l-18 4.5z" fill="${c}"/><ellipse cx="11" cy="31" rx="5" ry="3.8" transform="rotate(-20 11 31)" fill="${c}"/><ellipse cx="29" cy="27" rx="5" ry="3.8" transform="rotate(-20 29 27)" fill="${c}"/>`],
 cars:["Cars","Carros",(c)=>`<path d="M3 28v-6l5-1.5 5-7h13l6 7 5 1.5v6z" fill="${c}"/><path d="M15 15.5h4v5h-7.5zM22 15.5h3l4 5h-7z" fill="#fff"/><circle cx="11" cy="28.5" r="4.2" fill="${PAT_INK}"/><circle cx="29" cy="28.5" r="4.2" fill="${PAT_INK}"/>`],
 ocean:["The ocean","El mar",(c)=>`<path d="M4 21c6-9 18-11 26 0-8 11-20 9-26 0z" fill="${c}"/><path d="M29 21l8-7v14z" fill="${c}"/><circle cx="11" cy="19" r="1.6" fill="${PAT_INK}" stroke="none"/><circle cx="33" cy="7" r="2.2" fill="none"/><circle cx="37" cy="3" r="1.4" fill="none"/>`],
 books:["Books","Libros",(c)=>`<path d="M3 31c5-1 12 0 17 3 5-3 12-4 17-3v2.5c-5-1-12 0-17 3-5-3-12-4-17-3z" fill="${c}"/><path d="M20 10c-5-3-11-4-16-3v24c5-1 11 0 16 3 5-3 11-4 16-3V7c-5-1-11 0-16 3zM20 10v24" fill="#fff"/><path d="M8 13c3-.4 6 0 8 1M8 18c3-.4 6 0 8 1M24 14c2-1 5-1.4 8-1M24 19c2-1 5-1.4 8-1" fill="none" stroke="${c}"/>`],
 rainbows:["Rainbows","Arcoíris",(c,p)=>`<path d="M4 31a16 16 0 0 1 32 0" fill="none" stroke="${p.c[2]}" stroke-width="4.5"/><path d="M9.5 31a10.5 10.5 0 0 1 21 0" fill="none" stroke="${p.c[1]}" stroke-width="4.5"/><path d="M15 31a5 5 0 0 1 10 0" fill="none" stroke="${p.c[0]}" stroke-width="4.5"/>`],
 coffee:["Coffee","Café",(c)=>`<path d="M8 16h20v8c0 6-4 10-10 10S8 30 8 24z" fill="${c}"/><path d="M28 18.5h3a4 4 0 0 1 0 8h-3M14 4c-2 3 2 5 0 8M21 4c-2 3 2 5 0 8" fill="none"/>`]};
const PAT_DEF=likes({"burnt-one":["hearts","stars"],"you-were-there":["stars","rainbows"],"first-everything":["stars","rainbows"],"who-took-six":["stars","rainbows"],"but-why":["stars","rainbows"],"crowd":["stars","rainbows"],"ten-years":["stars","rainbows"],"true-kid":["stars","rainbows"],"museum":["stars","rainbows"],"knock-knock":["stars","rainbows"],"do-it":["stars","rainbows"],"coming-this-way":["stars","hearts"],"kid-parade":["stars","rainbows"],"youre-welcome":["stars","rainbows"],"one-of-each":["hearts","stars"],"half-of":["hearts","stars"],"own-room":["hearts","stars"],"two-against":["hearts","stars"],"two-and-two":["hearts","stars"],"only-one":["hearts","stars"],"illustrator":["stars","rainbows"],"your-room":["stars","coffee"],"older-than":["stars","books"],"has-feet":["rainbows","hearts"],"older-now":["hearts","coffee"],"peanut":["paws","stars"],"not-a-rex":["paws","stars"],"has-a-dragon":["paws","stars"],"clover-happy":["paws","stars"],"what-cat":["paws","stars"],"picked-us":["paws","stars"],"bottom-drawer":["books","stars"],"not-monday":["coffee","stars"],"our-bed":["stars","hearts"],"thank-you-coach":["stars","coffee"],"coach-rules":["stars","coffee"],"everybodys-here":["books","stars"],"tell-you-something":["books","rainbows"],"again":["stars","hearts"],"coach-at-home":["stars","coffee"],"how-we-got-coach":["stars","coffee"],"voted-to-keep":["stars","hearts"],"used-to-be-quiet":["rainbows","hearts"],"oldest-quits":["paws","stars"],"cant-find-shoe":["flowers","stars"],"each-other":["rainbows","stars"],"slowpoke":["rainbows","stars"],"all-did-it":["stars","hearts"],"very-old":["stars","flowers"],"in-my-words":["flowers","hearts"],"goodnight":["stars","dino"],"other-sock":["stars","hearts"],"goodnight-goes":["stars","hearts"],"goes-first":["stars","hearts"],"goat-reason":["stars","books"],"big-bedtime":["stars","books"],"first-big-bedtime":["stars","hearts"],"everybodys-nose":["stars","hearts"],"wave":["stars","hearts"],"good-dad":["stars","hearts"],"disappear":["stars","hearts"],"carry":["stars","hearts"],"eight-oh-one":["stars","hearts"],"goodnight-warm":["stars","hearts"],"pretending":["stars","hearts"],"keys-asleep":["stars","hearts"],"heard-half":["stars","rainbows"],"one-question":["stars","rainbows"],"just-a-minute":["dino","stars"],"old-house":["stars","flowers"],"boring-day":["dino","books"],"loudest-no":["paws","hearts"],"night-shift":["stars","space"],"nervous-food":["rainbows","hearts"],"one-second-ouch":["stars","hearts"],"best-loser":["stars","rainbows"],"not-a-hat":["dino","hearts"],"red-knew":["flowers","hearts"],"in-the-hair":["flowers","hearts"],"fairest":["stars","hearts"],"uh-oh":["stars","coffee"],"put-him-back":["flowers","stars"],"mitten-fits":["hearts","stars"],"sit-down":["coffee","hearts"],"still-up":["flowers","stars"],"doctor-now":["hearts","stars"],"not-yet-hose":["stars","rainbows"],"lost-grown-ups":["stars","rainbows"],"needs-something":["flowers","coffee"],"terribly":["stars","hearts"],"crumbs-home":["rainbows","stars"],"three-houses":["hearts","stars"],"never-bremen":["music","stars"],"fridge-gallery":["stars","rainbows"],"two-sides":["hearts","coffee"],"grandpas-stories":["books","coffee"],"the-year-you-were":["dino","stars"],"big-sibling":["stars","hearts"],"our-pet":["paws","hearts"],"far-youve-come":["stars","books"],"in-loving-memory":["flowers","stars"],"welcome-baby":["stars","hearts"],"from-all-of-us":["coffee","stars"],"family-epic":["space","stars"],"mom-in-trouble":["stars","hearts"],"not-lost-new-york":["stars","space"],"same-age":["stars","hearts"],"except":["paws","flowers"],"you-were-right":["coffee","hearts"],"found-a-hand":["stars","hearts"],"step-over":["paws","stars"],"two-mints":["stars","flowers"],"your-wish":["stars","hearts"],"two-stars":["stars","books"],"some-left":["stars","hearts"],"not-that-much":["coffee","hearts"],"hold-you":["hearts","stars"],"spell-it":["paws","stars"],"im-fine":["coffee","hearts"],"stay-there":["coffee","hearts"],"we-forgot":["stars","rainbows"],"our-words":["books","stars"],"call-back":["coffee","hearts"],"you-asleep":["stars","hearts"],"clang":["stars","rainbows"],"a-pear":["books","stars"],"socks":["paws","hearts"],"shh":["stars","hearts"],"starts-with-u":["stars","rainbows"],"applause":["stars","books"],"nothing-to-see":["hearts","stars"],"stork":["stars","hearts"],"bear-smaller":["hearts","stars"]});
const PAT_PAL_DEF=g=>({"in-loving-memory":"mint","two-sides":"berry","in-my-words":"berry","grandpas-stories":"sun","from-all-of-us":"sun"})[g.id]||"sky";
const PAT_KIDS=["fridge-gallery","the-year-you-were","big-sibling","welcome-baby","family-epic","our-pet"];
let patN=0;
const patIcon=(k,p)=>`<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="${PAT_INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${PAT_FAV[k][2](p.c[0],p)}</g></svg>`;
const patNames=keys=>{const n=keys.map(k=>L(PAT_FAV[k][0],PAT_FAV[k][1]).toLowerCase());return n.length<2?n.join(""):n.slice(0,-1).join(", ")+L(" and "," y ")+n[n.length-1];};
function patSvg(g,keys,pk,name){const p=PAT_PAL[pk]||PAT_PAL.sky,id="pat"+(++patN),ks=keys.length?keys:["stars"];
  const spots=[[8,8,-10,.9],[64,16,12,.72],[18,62,8,.72],[66,64,-6,.9]];
  const tile=spots.map((s,i)=>`<g transform="translate(${s[0]} ${s[1]}) rotate(${s[2]} 20 20) translate(20 20) scale(${s[3]}) translate(-20 -20)">${PAT_FAV[ks[i%ks.length]][2](p.c[(i+(i>>1))%3],p)}</g>`).join("");
  const top=g.id==="in-loving-memory"?L("In loving memory of","En memoria de"):g.id==="step-over"?L("In memory of","En memoria de"):PAT_KIDS.includes(g.id)?L("This book belongs to","Este libro es de"):L("Made for","Hecho para");
  const n=String(name||"").trim()||L("Their name here","Su nombre aquí"),fs=Math.max(18,Math.min(36,Math.floor(330/Math.max(7,n.length))));
  return `<svg class="pat-svg" viewBox="0 0 640 320" role="img" aria-label="${esc(L(`Pattern pages with ${patNames(ks)}, and a page that says ${top} ${n}`,`Páginas con ${patNames(ks)}, y una página que dice ${top} ${n}`))}"><defs><pattern id="${id}" width="110" height="110" patternUnits="userSpaceOnUse"><rect width="110" height="110" fill="${p.bg}"/><g stroke="${PAT_INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${tile}</g><circle cx="56" cy="4" r="2.2" fill="${p.c[1]}" opacity=".55"/><circle cx="4" cy="56" r="2.2" fill="${p.c[0]}" opacity=".45"/><circle cx="58" cy="104" r="2.2" fill="${p.c[2]}" opacity=".5"/></pattern><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
   <rect width="640" height="320" fill="url(#${id})"/><rect x="300" width="40" height="320" fill="url(#${id}g)"/>
   <rect x="375" y="96" width="220" height="128" rx="16" fill="#fff" stroke="${p.c[0]}" stroke-width="3"/><rect x="383" y="104" width="204" height="112" rx="11" fill="none" stroke="${p.c[0]}" stroke-width="1" stroke-dasharray="4 4" opacity=".6"/>
   <text x="485" y="138" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="600" fill="#5b5662" letter-spacing=".5">${esc(top)}</text>
   <text x="485" y="${178+Math.round(fs/4)}" text-anchor="middle" font-family="Caveat,cursive" font-size="${fs}" fill="${PAT_INK}">${esc(n)}</text></svg>`;}

/* ---------- Share their reaction (Jian, Dec 9): $10 back for a posted, ad-labeled video of the gift being opened ---------- */
const RX=10;
function reactionArt(){return `<svg class="rx-art" viewBox="0 0 360 420" role="img" aria-label="A phone filming a child opening a book, with a Paid partnership label"><rect width="360" height="420" rx="24" fill="#fdf1f4"/>
  <rect x="80" y="22" width="200" height="376" rx="28" fill="#1c2340"/><rect x="90" y="34" width="180" height="352" rx="20" fill="#fff6e0"/>
  <text x="102" y="58" font-family="Inter,sans-serif" font-size="11" font-weight="600" fill="#1c2340">Paid partnership</text><text x="102" y="74" font-family="Inter,sans-serif" font-size="10" fill="#5b5662">with Chimney Books</text>
  <circle cx="180" cy="150" r="46" fill="#f3c9a8"/><path d="M134 140c4-30 26-42 46-42s42 12 46 42c-10-12-26-18-46-18s-36 6-46 18z" fill="#6b3f22"/><circle cx="164" cy="146" r="5" fill="#1c2340"/><circle cx="196" cy="146" r="5" fill="#1c2340"/><ellipse cx="180" cy="172" rx="13" ry="10" fill="#a3262a"/><circle cx="150" cy="164" r="7" fill="#f29b9b" opacity=".6"/><circle cx="210" cy="164" r="7" fill="#f29b9b" opacity=".6"/>
  <path d="M110 266l70-34 70 34v66l-70 20-70-20z" fill="#127c7c"/><path d="M180 232v120" stroke="#0d5c5b" stroke-width="3"/><path d="M124 262l46-20M124 278l46-20M190 242l46 20M190 258l46 20" stroke="#bfe7e2" stroke-width="3" stroke-linecap="round"/>
  <path d="M122 128l-16-6M238 128l16-6M128 100l-12-12M232 100l12-12" stroke="#e5a50a" stroke-width="4" stroke-linecap="round"/>
  <rect x="102" y="356" width="80" height="18" rx="9" fill="#1c2340"/><text x="142" y="369" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="600" fill="#fff">#ad</text>
  <circle cx="246" cy="365" r="11" fill="#e5432d"/></svg>`;}
function reaction(){
  if(document.body.dataset.page!=="reaction")return;
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero md-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">After the gift is opened</span><h1>Film them opening it. Get $${RX} back.</h1>
   <p class="lede">The best part of the gift is the moment they see their own name on the cover. Post a video of it, mark it as an ad, and we send $${RX} back to the card you paid with. One video per order.</p></div>
   <div><div class="price-big">$${RX} back</div><p class="notice">The same $${RX} whatever they say and however they react. We only check that the post is up and marked as an ad.</p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#rx-form">Send us your video</a><a class="btn ghost" href="#rx-tips">How to film it</a></div></div>
   <figure class="md-fig">${reactionArt()}</figure></section>
  <section class="stack-lg"><div class="stack"><h2>How it works</h2></div><ol class="how">
   <li><b>Film the moment</b><span>Have your phone ready before they open it, and film their face, not just the book.</span></li>
   <li><b>Post it publicly</b><span>On Instagram, TikTok, Facebook or YouTube Shorts. Keep it up for at least 30 days.</span></li>
   <li><b>Mark it as an ad</b><span>Turn on the Paid partnership label, or start the caption with #ad. We pay you, so the law asks for it, and it keeps your post honest.</span></li>
   <li><b>Send us the link</b><span>We look at the post, then send $${RX} back to the card you paid with.</span></li></ol></section>
  <section class="stack-lg" id="rx-tips"><div class="stack"><h2>How to film it</h2><p class="lede">Real beats polished. The ones people watch twice are never staged.</p></div>
   <ul class="rx-tips">
    <li><b>Start filming first.</b> Press record before you hand it over. The surprise only happens once.</li>
    <li><b>Hold the phone upright.</b> That's how it shows on every app.</li>
    <li><b>Film their face.</b> Show the cover for a second, then stay on them.</li>
    <li><b>Don't coach them.</b> Let them read their name out loud, or say nothing at all.</li>
    <li><b>Near a window.</b> Daylight makes any phone look good.</li>
    <li><b>Keep it short.</b> Under a minute is plenty.</li></ul></section>
  <section class="panel stack"><h2>A caption you can copy</h2>
   <label class="fld"><span>Caption</span><textarea id="rx-cap" rows="5" readonly>#ad We gave our kid a book where they're the hero. This was the face when they saw their name on the cover. Made by Chimney Books. #ChimneyBooks</textarea></label>
   <div class="upl"><button type="button" class="btn ghost" id="rx-copy">Copy the caption</button></div><p class="notice" id="rx-cnote" aria-live="polite">Change it to your own words if you like. Keep the #ad at the start.</p></section>
  <form class="panel stack" id="rx-form" novalidate><h2>Send us your video</h2>
   <div class="fields"><label class="fld"><span>Order number</span><input type="text" id="rx-order" maxlength="20" autocomplete="off" placeholder="CB-7K2M9PXQ"></label>
    <label class="fld"><span>Where you posted</span><select id="rx-where"><option>Instagram</option><option>TikTok</option><option>Facebook</option><option>YouTube Shorts</option><option>Somewhere else</option></select></label></div>
   <label class="fld"><span>Link to your post</span><input type="url" id="rx-link" maxlength="300" autocomplete="off" placeholder="https://"></label>
   <label class="st-ok"><input type="checkbox" id="rx-ad"> <span>My post says it's an ad, with #ad or the Paid partnership label.</span></label>
   <label class="st-ok"><input type="checkbox" id="rx-kid"> <span>If a child is in the video, I'm their parent or guardian.</span></label>
   <label class="st-ok"><input type="checkbox" id="rx-run"> <span>Optional: Chimney Books can also show my video in its own ads. I can ask them to stop any time.</span></label>
   <div><button type="submit" class="btn">Send my video</button></div>
   <p class="notice" id="rx-msg" aria-live="polite">A sample. On this test site nothing is sent, saved or paid.</p></form>
  <section class="panel stack rx-fine"><h2>The fine print, in plain words</h2><ul>
   <li>$${RX} per order, for a video of a Chimney book being opened. It goes back to the card you paid with.</li>
   <li>The post has to be public, show the book, and say it's an ad.</li>
   <li>You get the $${RX} whatever you say about the book. We never ask for a good review.</li>
   <li>We only use your video in our own ads if you tick the box, and we stop whenever you ask.</li>
   <li>We never share a child's name, school or where you live.</li></ul></section>
  <section class="cta-band"><div class="stack"><h2>Haven't ordered yet?</h2><p>Every book shows you every page before you pay.</p></div><a class="btn" href="${root}choose.html">Start your book</a></section></div>`;
  const cn=document.getElementById("rx-cnote");
  document.getElementById("rx-copy").onclick=()=>{const t=document.getElementById("rx-cap").value;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>cn.textContent="Copied. Paste it when you post.",()=>{document.getElementById("rx-cap").select();cn.textContent="Select the caption and copy it.";});};
  document.getElementById("rx-form").addEventListener("submit",e=>{e.preventDefault();const m=document.getElementById("rx-msg");
    const ord=document.getElementById("rx-order").value.trim(),link=document.getElementById("rx-link").value.trim();
    if(!ord){m.textContent="Add your order number. It's in your order email.";return;}
    if(!/^https:\/\/\S+\.\S+/.test(link)){m.textContent="Paste the link to your post. It starts with https://";return;}
    if(!document.getElementById("rx-ad").checked){m.textContent="Mark the post as an ad first, then tick the box.";return;}
    if(!document.getElementById("rx-kid").checked){m.textContent="Tick the box about any child in the video.";return;}
    m.textContent=`Thanks. On the real site we'd look at your post, then send $${RX} back to the card you paid with. This is a test site, so nothing was sent and no money moves.`;});
}

/* ---------- Paper anniversary (Jian, Dec 10): a landing page for Two Sides of Us as the traditional paper gift for a 1st anniversary,
   with the couple's wedding date on the cover. The date also works from the start flow (param wd). ---------- */
const wdMax=()=>{const d=new Date();return `${d.getFullYear()+2}-12-31`;};
function wdOk(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return false;const [y,m,d]=s.split("-").map(Number),t=new Date(y,m-1,d);
  return t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d&&s>="1940-01-01"&&s<=wdMax();}
function wdText(s){if(!wdOk(s))return "";const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString(ES?"es-US":"en-US",{month:"long",day:"numeric",year:"numeric"});}
function wdYears(s){if(!wdOk(s))return 1;const [y,m,d]=s.split("-").map(Number),n=new Date();let yrs=n.getFullYear()-y;if(n.getMonth()+1<m||(n.getMonth()+1===m&&n.getDate()<d))yrs--;return Math.max(1,yrs);}
/* the book's own cover keeps its picture; its line under the title becomes the names and the date */
function wdBook(bk,s){if(!wdOk(s))return bk;return Object.assign({},bk,{spreads:bk.spreads.map((sp,i)=>i?sp:sp.map(p=>p.t==="cover"?Object.assign({},p,{by:`${String(p.by).split(",")[0]} · ${wdText(s)}`}):p))});}
let paN=0;
function paperCover(o){const id="pa"+(++paN),A=String(o.A||"Marcus"),B=String(o.B||"Dana"),nm=L(`${A} and ${B}`,`${A} y ${B}`),fs=Math.max(22,Math.min(38,Math.floor(560/Math.max(10,nm.length)))),dt=wdText(o.wd),tt=L("Two Sides of Us","Dos versiones de nosotros"),tf=Math.min(32,Math.floor(330/(0.56*tt.length)));
  const heart="M200 268C146 232 124 200 144 172C160 150 188 152 200 174C212 152 240 150 256 172C276 200 254 232 200 268Z";
  return `<svg class="md-cover pa-cover" viewBox="0 0 400 400" role="img" aria-label="${esc(L(`Sample cover: Two Sides of Us, ${nm}${dt?", "+dt:""}`,`Portada de ejemplo: Dos versiones de nosotros, ${nm}${dt?", "+dt:""}`))}">
 <defs><clipPath id="${id}r"><rect x="200" y="140" width="80" height="140"/></clipPath></defs>
 <rect width="400" height="400" fill="#f6efe1"/><path d="M0 0h400v400H0z" fill="none" stroke="#e4d8c0" stroke-width="10"/>
 <path d="M346 0h54v54z" fill="#e8dcc4"/><path d="M346 0v54h54" fill="#fbf7ee" stroke="#d9cbaf" stroke-width="1"/>
 <text x="200" y="74" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="700" font-size="${tf}" fill="#1c2340">${esc(tt)}</text>
 <text x="200" y="${112+Math.round(fs/4)}" text-anchor="middle" font-family="Caveat,cursive" font-size="${fs}" fill="#9b3a4a">${esc(nm)}</text>
 <path d="${heart}" fill="#b8485c" transform="translate(7 7)" opacity=".35"/>
 <path d="${heart}" fill="#e7899a"/><path d="${heart}" fill="#c9566b" clip-path="url(#${id}r)"/>
 <path d="M200 174V268" stroke="#f6efe1" stroke-width="1.5" opacity=".7"/>
 <path d="M96 214l34-10l-12 14zM118 218l-6 12" fill="#fbf7ee" stroke="#cdbf9f" stroke-width="1.2" stroke-linejoin="round"/>
 <text x="200" y="326" text-anchor="middle" font-family="Inter,sans-serif" font-weight="600" font-size="15" letter-spacing="2" fill="#1c2340">${esc((dt||L("Our first year","Nuestro primer año")).toUpperCase())}</text>
 <text x="200" y="352" text-anchor="middle" font-family="Inter,sans-serif" font-size="12" letter-spacing="2" fill="#7a6a4f">${esc(L("THE PAPER ANNIVERSARY","BODAS DE PAPEL"))}</text></svg>`;}
const PA_YEARS=[[1,"Paper","Papel"],[2,"Cotton","Algodón"],[3,"Leather","Cuero"],[5,"Wood","Madera"],[10,"Tin","Estaño"],[15,"Crystal","Cristal"],[20,"China","Porcelana"],[25,"Silver","Plata"],[40,"Ruby","Rubí"],[50,"Gold","Oro"]];
function paper(){
  if(document.body.dataset.page!=="paper")return;
  const g0=G.find(x=>x.id==="two-sides"),g=esGift(g0);
  const st={A:"",B:"",wd:""};
  document.title=L("Paper Anniversary Gift | Chimney Books","Regalo de bodas de papel | Chimney Books");
  document.getElementById("app").innerHTML=`<div class="wrap">
  <section class="hero md-hero"><div class="stack-lg"><div class="stack"><span class="eyebrow">${L("First anniversary gift","Regalo de primer aniversario")}</span>
   <h1>${L("Paper for your first year, in both of your words","Papel para su primer año, con las palabras de los dos")}</h1>
   <p class="lede">${L("Paper is the traditional first-anniversary gift. This one is a hardcover book: you each answer the same 12 questions on your own, and the book puts your answers side by side, with your wedding date on the cover.","El papel es el regalo tradicional del primer aniversario. Este es un libro de pasta dura: cada quien contesta las mismas 12 preguntas por su lado, y el libro pone sus respuestas una junto a la otra, con la fecha de su boda en la portada.")}</p></div>
   <div><div class="price-big">${money(g0.price)}</div><p class="notice">${L(`Hardcover, 34 pages. A second copy, so you each have one, is ${money(addOn(g0))}.`,`Pasta dura, 34 páginas. Una segunda copia, para que cada quien tenga la suya, cuesta ${money(addOn(g0))}.`)}</p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#pa-setup">${L("Put our date on the cover","Poner nuestra fecha en la portada")}</a><a class="btn ghost" href="${ES?esStartUrl(g0,{}):giftUrl(g0,null,null)}">${L("See inside the book","Ver el libro por dentro")}</a></div></div>
   <figure class="md-fig"><div id="pa-cover"></div></figure></section>
  <section class="panel stack" id="pa-setup"><h2>${L("Your names and your date","Sus nombres y su fecha")}</h2>
   <div class="fields">
    <label class="fld"><span>${L("Your first name","Tu nombre")}</span><input type="text" data-k="A" maxlength="24" autocomplete="off" placeholder="Marcus"></label>
    <label class="fld"><span>${L("Your partner's first name","El nombre de tu pareja")}</span><input type="text" data-k="B" maxlength="24" autocomplete="off" placeholder="Dana"></label>
    <label class="fld"><span>${L("Wedding date","Fecha de la boda")}</span><input type="date" data-k="wd" min="1940-01-01" max="${wdMax()}"></label></div>
   <p class="notice" id="pa-note" aria-live="polite">${L("The cover above changes as you type. Nothing here is saved or sent.","La portada de arriba cambia mientras escribes. Nada de esto se guarda ni se envía.")}</p>
   <div><a class="btn" id="pa-start" href="#">${L("Start our book","Empezar nuestro libro")}</a></div></section>
  <section class="stack-lg"><div class="stack"><h2>${L("How it works","Cómo funciona")}</h2></div><ol class="how">
   <li><b>${L("Two private links","Dos enlaces privados")}</b><span>${L("12 questions each, answered on your own. If it's a surprise, a friend sends your partner the questions as a fun quiz.","12 preguntas para cada quien, contestadas por su lado. Si es sorpresa, un amigo le manda las preguntas a tu pareja como un juego.")}</span></li>
   <li><b>${L("Your first year, told twice","Su primer año, contado dos veces")}</b><span>${L("How you met, the wedding day, the first fight you laugh about now. Same question, both answers, one spread. One of you may learn something.","Cómo se conocieron, el día de la boda, el primer pleito del que ahora se ríen. La misma pregunta, las dos respuestas, en dos páginas.")}</span></li>
   <li><b>${L("You see it first","Tú lo ves primero")}</b><span>${L("Every page, with one free round of changes, before it's printed.","Cada página, con una ronda de cambios gratis, antes de imprimir.")}</span></li>
   <li><b>${L("Open it together","Ábranlo juntos")}</b><span>${L("It comes sealed with a note: open on the day.","Llega cerrado con una nota: ábranlo ese día.")}</span></li></ol></section>
  <section class="stack-lg"><div class="stack"><h2>${L("Every anniversary has a traditional gift","Cada aniversario tiene su regalo tradicional")}</h2><p class="lede">${L("A book is paper, so it fits the first year best. But your own words fit any year. Year 10 is tin, and nobody has ever wanted tin.","Un libro es de papel, así que va perfecto con el primer año. Pero sus propias palabras van con cualquier año.")}</p></div>
   <dl class="facts pa-years">${PA_YEARS.map(([y,en,es])=>`<div${y===1?' class="on"':""}><dt>${L(y===1?"Year 1":`Year ${y}`,y===1?"Año 1":`Año ${y}`)}</dt><dd>${esc(L(en,es))}</dd></div>`).join("")}</dl></section>
  <section class="panel hp-two"><div class="stack"><h2>${L("Ready for your first year?","¿Listos para su primer año?")}</h2><p>${L(`${money(g0.price)} for a 34-page hardcover with both of your answers and your wedding date on the cover.`,`${money(g0.price)} por un libro de pasta dura de 34 páginas, con las respuestas de los dos y la fecha de su boda en la portada.`)}</p></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" id="pa-start2" href="#">${L("Start our book","Empezar nuestro libro")}</a><a class="btn ghost" href="${ES?esStartUrl(g0,{}):giftUrl(g0,null,null)}">${esc(L(`See ${g.name}`,`Ver ${g.name}`))}</a></div></section></div>`;
  const show=()=>{const o={A:st.A.trim(),B:st.B.trim(),wd:wdOk(st.wd)?st.wd:""};
    document.getElementById("pa-cover").innerHTML=paperCover(o);
    const href=startUrl(g0,{A:o.A,B:o.B,Years:o.wd?wdYears(o.wd):""},{wd:o.wd,lang:ES?"es":""});
    document.getElementById("pa-start").href=href;document.getElementById("pa-start2").href=href;};
  document.getElementById("pa-setup").addEventListener("input",e=>{const k=e.target.dataset.k;if(!k)return;st[k]=e.target.value;
    if(k==="wd"){document.getElementById("pa-note").textContent=st.wd&&!wdOk(st.wd)?L("Pick a date between 1940 and two years from now.","Escoge una fecha entre 1940 y dentro de dos años."):L("The cover above changes as you type. Nothing here is saved or sent.","La portada de arriba cambia mientras escribes. Nada de esto se guarda ni se envía.");}
    show();});
  show();
}

/* ---------- Name poem (Jian, Dec 10): a free first page that spells the hero's name down the side, one line from the giver per letter.
   We suggest a line for every letter; the giver can change any of them. Params: ac=0 turns it off, acl = their lines joined by | ---------- */
/* the people a book can't be printed without: the hero, both partners, every child of a sibling book */
const heroKeys=(g,o)=>{const has=k=>g.fields.some(f=>f.k===k&&f.type!=="select"&&f.type!=="number");
  if(g.trio)return [...(g.cast?[]:["Family"]),...o.kidPics.map((_,i)=>"Sib"+(i+1))];
  const sib=g.siblings||g.multi?[1,2,3,4,5].slice(0,g.sibSize||+o.SibCount||3).map(i=>"Sib"+i).filter(has):[];if(sib.length)return sib;
  const ks=(NAME_KEYS[g.id]||[AC_KEY[g.id]]).filter(has);return ks.length?ks:g.fields.filter(f=>f.type!=="select"&&f.type!=="number").slice(0,1).map(f=>f.k);};
const AC_KEY=likes({"you-were-there":"Par","first-everything":"Kid","who-took-six":"Kid","but-why":"Kid","crowd":"Kid","ten-years":"Kid","true-kid":"Kid","museum":"Kid","knock-knock":"Kid","do-it":"Kid","coming-this-way":"Kid","kid-parade":"Kid","youre-welcome":"Kid","one-of-each":"Par","half-of":"Par","own-room":"Par","two-against":"Par","two-and-two":"Par","only-one":"Par","illustrator":"Kid","your-room":"Kid","older-than":"Name","has-feet":"Kid","older-now":"Elder","peanut":"Kid","not-a-rex":"Kid","has-a-dragon":"Kid","clover-happy":"Kid","what-cat":"Kid","picked-us":"Kid","bottom-drawer":"Teacher","not-monday":"Honoree","our-bed":"B","thank-you-coach":"Coach","coach-rules":"Coach","everybodys-here":"Coach","tell-you-something":"Coach","again":"Coach","coach-at-home":"Coach","how-we-got-coach":"Coach","voted-to-keep":"VoteFor","used-to-be-quiet":"Sib1","oldest-quits":"Sib1","cant-find-shoe":"Sib1","each-other":"Sib1","slowpoke":"Sib1","all-did-it":"Sib1","very-old":"Sib1","in-my-words":"Rel","fridge-gallery":"Kid","two-sides":"B","grandpas-stories":"Elder","the-year-you-were":"Kid","big-sibling":"Kid","far-youve-come":"Kid","in-loving-memory":"Loved","welcome-baby":"Baby","our-pet":"Pet","from-all-of-us":"Honoree","family-epic":"Kid","not-lost-new-york":"Sib1","goodnight":"Kid","other-sock":"Kid","goodnight-goes":"Kid","goes-first":"Kid","goat-reason":"Kid","big-bedtime":"Kid","first-big-bedtime":"Kid","everybodys-nose":"Kid","wave":"Kid","good-dad":"Kid","disappear":"Kid","carry":"Kid","eight-oh-one":"Kid","goodnight-warm":"Kid","pretending":"Kid","keys-asleep":"Kid","heard-half":"Kid","one-question":"Kid","just-a-minute":"Kid","old-house":"Kid","boring-day":"Kid","loudest-no":"Kid","night-shift":"Kid","nervous-food":"Kid","one-second-ouch":"Kid","best-loser":"Kid","not-a-hat":"Kid","red-knew":"Kid","in-the-hair":"Kid","fairest":"Kid","uh-oh":"Kid","put-him-back":"Kid","mitten-fits":"Kid","sit-down":"Kid","still-up":"Kid","doctor-now":"Kid","not-yet-hose":"Kid","lost-grown-ups":"Kid","needs-something":"Kid","terribly":"Kid","crumbs-home":"Sib1","three-houses":"Sib1","never-bremen":"Sib1","same-age":"Grown","except":"Kid","you-were-right":"B","found-a-hand":"Baby","step-over":"Pet","two-mints":"Kid","your-wish":"Kid","two-stars":"Kid","some-left":"Kid","not-that-much":"Loved","hold-you":"Baby","spell-it":"Kid","im-fine":"B","stay-there":"Elder","we-forgot":"Kid","our-words":"Fam","call-back":"Caller","you-asleep":"B","clang":"Baby","a-pear":"Kid","socks":"You","shh":"Name","starts-with-u":"Kid","applause":"Grad","nothing-to-see":"To","stork":"Baby","bear-smaller":"Baby"});
const AC_TITLE=/^(grandpa|grandma|granny|gran|grandad|granddad|nana|nanna|papa|pop|pops|aunt|auntie|uncle|abuela|abuelo|abuelita|abuelito|tía|tia|tío|tio|nai|ye)$/i;
const AC_EN={A:["Always up for an adventure","Arms that give the best hugs"],B:["Big, warm hugs","Brave when it counts"],C:["Curious about everything","Cozy Sunday mornings"],D:["Dancing in the kitchen","Dreams as big as the sky"],E:["Every bedtime story","Endless jokes at dinner"],F:["Full of surprises","Funny faces at breakfast"],G:["Giggles that fill the room","Good at making things better"],H:["Heart as big as the sky","Home is wherever you are"],I:["Imagination that never stops","In every family photo"],J:["Jokes at the dinner table","Just the right words"],K:["Kind to everyone","Keeper of our secrets"],L:["Loud laughs","Lots of love"],M:["Making every day brighter","More hugs, please"],N:["Never gives up","Nights full of stories"],O:["One of a kind","Our favorite person"],P:["Pancakes on Sundays","Patient, even on Mondays"],Q:["Quiet moments together","Quick to laugh"],R:["Ready for anything","Road trips and singing"],S:["Silly faces","Sunshine on cloudy days"],T:["Telling the best stories","Tickles at bedtime"],U:["Unstoppable","Up for anything"],V:["Very, very loved","Voice we know anywhere"],W:["Warm hugs","Wonder in your eyes"],X:["eXtra special","eXtra hugs, always"],Y:["You make us smile","Yes to every adventure"],Z:["Zooming through life","Zero bad days with you"]};
const AC_ES={A:["Abrazos enormes","Aventuras sin fin"],B:["Bailes en la cocina","Buen corazón"],C:["Curiosidad sin fin","Cuentos antes de dormir"],D:["Días llenos de risas","Dulce como la miel"],E:["Energía para todo","Estrella de la casa"],F:["Feliz con poquito","Fuerza y valentía"],G:["Grandes ideas","Gracias por todo"],H:["Hogar es donde estás","Historias en la mesa"],I:["Imaginación sin límites","Ilusión en cada día"],J:["Juegos en el parque","Juntos siempre"],K:["Kilos de cariño","Kilómetros de sonrisas"],L:["Las risas más fuertes","Luz de la casa"],M:["Mil abrazos","Mañanas de panqueques"],N:["Nunca se rinde","Noches de cuentos"],O:["Ojos que brillan","Otra aventura más"],P:["Panqueques los domingos","Paciencia infinita"],Q:["Qué suerte tenerte","Querer sin medida"],R:["Risas sin parar","Ruido y alegría"],S:["Siempre a nuestro lado","Sonrisa contagiosa"],T:["Tesoro de la familia","Tardes de juego"],U:["Un abrazo para todo","Una luz en casa"],V:["Valiente","Vamos juntos"],W:["Wow, cuánto te queremos","Wow, qué alegría"],X:["eXtra de cariño","eXtra de abrazos"],Y:["Ya te queremos tanto","Y siempre más"],Z:["Zapateando de alegría","Zumbando de felicidad"]};
function acWord(s){const w=String(s||"").trim().split(/\s+/).filter(Boolean);if(!w.length)return "";return w.length>1&&AC_TITLE.test(w[0])?w[w.length-1]:w[0];}
const acLetters=w=>[...String(w).normalize("NFC").toUpperCase()].filter(c=>/\p{L}/u.test(c)).slice(0,12);
const acBase=c=>c.normalize("NFD").replace(/[̀-ͯ]/g,"");
function acSug(letters){const seen={},T=ES?AC_ES:AC_EN;return letters.map(c=>{const b=acBase(c),opts=T[b];if(!opts)return "";const n=seen[b]=(seen[b]||0)+1;return opts[(n-1)%opts.length];});}
function acHtml(word,letters,lines){const sug=acSug(letters);
  return `<div class="ac-page" role="img" aria-label="${esc(L(`First page: a name poem for ${word}`,`Primera página: un poema con el nombre de ${word}`))}"><ol class="ac-list">${letters.map((c,i)=>`<li><b>${esc(c)}</b><span>${esc((lines[i]||"").trim()||sug[i])}</span></li>`).join("")}</ol></div>`;}

/* The first step of a birthday book. Jian, Dec 27, 2026: one photo of the child who's standing in front of you has to be enough. More is an offer, folded away, with a list to keep for whoever wants to look for them. */
/* a shouted name in the largest letters that keep its longest word, with both quotation marks, on one line. Widths are in em of the shout's own type; max holds how much fits at each size */
function shoutFit(t,max){const W={I:.19,J:.27,L:.42,M:.77,W:.89,"-":.27,"\u2019":.15,"'":.15,"!":.2,".":.2,"?":.45},w=Math.max(...t.toUpperCase().replace(/-/g,"- ").split(/\s+/).map(x=>[...x].reduce((a,c)=>a+(W[c]||.6),0)))+.65,n=max.findIndex(m=>w<=m);return n<0?"s4":["","s1","s2","s3"][n];}
function gatherStep(el,g,list,GL){const n=list.more.reduce((a,x)=>a+(x[2]||1),0),who=g.id==="coming-this-way"||g.id==="first-everything"||g.unborn?"your baby":"your child",
    text=`Photos we could still add to "${g.name}". None of them are needed:\n\n${list.more.map(x=>`[ ] ${x[0]}. ${x[1]}`).join("\n")}\n\nThe book is here:`;
  el.innerHTML=`<div class="panel stack st-card gather"><h1>Start with one photo</h1>${GL&&GL.fill?`<p><b>${esc(GL.by||"Somebody")} is giving ${g.unborn?"you":esc(GL.kid())} this book, and it's paid for.</b></p>`:""}<p class="notice">One clear photo of ${who}'s face is enough for the whole book. Are they next to you? Take it now. ${esc(list.tip)}</p>
    <div class="ga-one" id="ga-one" aria-live="polite"></div>
    <details class="xtra ga-more"><summary><b>Have more photos?</b><small>There's room for up to ${n} more. The book is complete without them.</small></summary><div class="stack xtra-in"><ul class="ga-list">${list.more.map(x=>`<li><b>${esc(x[0])}</b><small>${esc(x[1])}</small></li>`).join("")}</ul>
    <p class="notice">You add these later, when you see the book. Tap any page that has a photo button. To find them fast, search your phone's photos for a word like "bike" or "beach", and put them in one album.</p>
    <div class="ga-send">${sendBtns(new URL(startUrl(g,{}),location.href).href,text,["Send me the list","Copy the list"]).replace(/class="btn( ghost)?"/g,'class="btn ghost"')}</div></div></details></div>`;
  const box=el.querySelector("#ga-one"),draw=()=>{if(!box.isConnected){document.removeEventListener("hh-photo",draw);return;}
    const p=HHPhotos.get("front"),small=p&&photoSpots(g).filter(s=>s.same||s.k==="front").map(s=>HHPhotos.get(s.k)).some(x=>x&&x.level===2);
    const h=p?`<img src="${esc(p.url)}" alt="Your photo"><div class="stack"><p class="ga-said">${small?"This photo is too small or too blurry for the large pages. One taken with the phone's camera will print well.":"That's all the book needs."}</p>${wordSpot(g,"skin")?skinRow():""}<div class="st-nav"><button type="button" class="btn ghost" data-phx="new" data-k="front">Use another photo</button><button type="button" class="btn" data-st="next">Next, the name</button></div>${GL&&GL.asked?`<button type="button" class="linkish" data-st="askout">Not this child? Take the photo out and let the parents add theirs</button>`:""}</div>`
      :`<button type="button" class="btn lg" data-ph="front">Take or pick a photo</button><button type="button" class="linkish" data-st="next">Add it later and see the book first</button><p class="notice">It stays on this device${GL&&GL.fill?" until you send it at the end":""}.</p>${GL&&!GL.fill?`<p class="ga-gift">${g.unborn?"Is the baby not born yet?":"Is it a gift, and you don't have a photo?"} <button type="button" class="linkish" data-st="ask">${g.unborn?"Order it for the shower":"Let the parents add it"}</button></p>`:""}`;if(box._h!==h){box._h=h;box.innerHTML=h;}};
  document.addEventListener("hh-photo",draw);draw();}
function start(){
  if(document.body.dataset.page!=="start")return;
  const qs=new URLSearchParams(location.search);
  const g=esGift(G.find(x=>x.id===qs.get("gift"))||G[0]);const given={};g.fields.forEach(f=>{if(qs.has(f.k))given[f.k]=qs.get(f.k);});NM.fill(g,given,qs);
  /* back to a book somebody left halfway (assets/waiting.js) */
  const D0=window.HHDraft&&qs.get("back")==="1"?HHDraft.read():null,left=D0&&D0.gift===g.id?D0:null;if(left)g.fields.forEach(f=>{if(typeof left.given[f.k]==="string")given[f.k]=left.given[f.k];});
  const BK=ES?HHEs.books[g.id]:window.HHBooks&&HHBooks[g.id];
  const full=!!(g.book&&window.HHBook&&BK);
  const slots=full?BK.spreads.flat().filter(p=>p.t==="photo").length:0;
  const spots=!!(g.spots&&window.HHPhotos),Q=quickOn(g),gb=()=>short(g,given);
  /* the people the story is about are one tap, and the usual one is picked already */
  if(Q)Object.entries(g.quick.who).forEach(([k,l])=>{if(!told(given,k)){const d=g.fields.find(f=>f.k===k).def;given[k]=l.includes(d)?d:l[0];}});
  const list=!ES&&spots&&window.HHGather&&HHGather[g.id];/* a birthday book: the photos are looked for first, all at once */
  /* a gift for somebody else's child: the giver orders without a photo (ask), the parents add it through a link (fill). assets/gift-link.js */
  const GL=list&&window.HHGift?HHGift.at(g,given,qs):null,asks=()=>!!GL&&GL.ask;
  const steps=[...(list?["One photo"]:[]),"Names",...(spots&&!Q&&!list?["Photos and words"]:slots?["Photos"]:[]),...(g.artUp?["Their art"]:[]),"Your book",GL&&GL.fill?"Send it":"Checkout"],SN={Names:"Nombres","Photos and words":"Fotos y palabras",Photos:"Fotos","Their art":"Sus dibujos","Your book":"Tu libro",Checkout:"Pagar"};
  const hero=HERO[g.id];
  let spell=false,step=asks()?1:0,files=[],arts=[],artBad=0,artBusy=false,capTone="funny",front=null,ed=heirOk(g)&&qs.get("ed")==="heirloom"?"heirloom":"classic",hero2=qs.get("hero2")||"",bk=null;
  const lunar=g.id==="in-my-words"&&qs.get("edn")==="lunar";
  /* a client gift: a business paid for the book (clients.html) and its line goes on the dedication page */
  const from=(qs.get("from")||"").trim().slice(0,50),bded=(qs.get("bded")||"").trim().slice(0,140);
  /* a finished story prints as its preview shows it: its free pages start switched off, and are there to add */
  const fr=(k)=>isReady(g)?qs.get(k)==="1":qs.get(k)!=="0";
  let np=npOk(g)&&fr("np"),why=(qs.get("why")||"").slice(0,140);
  let o18=o18Ok(g)&&qs.get("o18")==="1",o18f=(qs.get("o18f")||"").slice(0,40),o18t="";
  let pat=!quiet(g)&&fr("pp"),pfav=[...new Set((qs.get("fav")||"").split(","))].filter(k=>PAT_FAV[k]).slice(0,3),ppal=PAT_PAL[qs.get("pal")]?qs.get("pal"):PAT_PAL_DEF(g);if(!pfav.length)pfav=(PAT_DEF[g.id]||["stars"]).slice();
  let wd=g.id==="two-sides"&&wdOk(qs.get("wd"))?qs.get("wd"):"",ac=!quiet(g)&&!!AC_KEY[g.id]&&fr("ac"),acl=(qs.get("acl")||"").split("|").map(x=>x.slice(0,40));
  let lnyc=!lunar&&lnyOk(g)&&qs.get("cv")==="lny",lwish=(qs.get("lw")||"").slice(0,200),rh=!quiet(g)&&fr("rh"),rhUrl=null;
  let bed=bedOk(g)&&qs.get("bed")==="1",gnames=(qs.get("gn")||"").slice(0,200),gpet=(qs.get("gp")||"").slice(0,30);
  /* extras picked in the guided order (or on the gift page) carry through to checkout, and can be changed here */
  const xo={voice:voiceOk(g)&&qs.get("voice")==="1",bi:LANGS.some(l=>l[0]===qs.get("bi"))||(ES&&qs.get("bi")==="en"),more:qs.get("more")==="1",wall:qs.get("wall")==="1",puzzle:qs.get("puzzle")==="1",cal:!!g.artUp&&qs.get("cal")==="1"};
  let big=null;const bigOn=()=>big===null?(qs.has("big")?qs.get("big")==="1":bigDefault(g,vars(g,given))):big;let xlang=ES?"en":LANGS.some(l=>l[0]===qs.get("bi"))?qs.get("bi"):lunar?"zh-Hans":"es";
  const XS=ES?[...(voiceOk(g)?[["voice","Agrega su voz","Un código en el libro reproduce la grabación.",VOICE]]:[]),["bi","Hazlo bilingüe","Cada página en español, con el inglés al lado, traducido por una persona.",BI],["more","Agrega 8 páginas más","Espacio para unos 8 dibujos o fotos más.",MORE],...(g.artUp?[["cal","Un calendario con sus dibujos","12 meses, un dibujo en cada uno, de 11 × 8.5 in, con espiral para colgar. Hecho con las mismas fotos, llega por separado.",CAL]]:[]),["wall","Un póster que combina","La portada, de 11 × 14 in, en papel mate grueso, enviada enrollada.",WALL],["puzzle","Rompecabezas de la portada","Un rompecabezas de 252 piezas con la portada de tu libro, de unas 11 × 14 in, en una lata de regalo. Llega por separado.",PUZZLE]]:[...(voiceOk(g)?[["voice","Add their voice","A code in the book plays the recording.",VOICE]]:[]),["bi","Make it bilingual","Every page in English with a second language beside it, translated by a person.",BI],["more","Add 8 more pages",MORE_WHAT[g.id]||"Room for about 8 more drawings or photos.",MORE],...(g.artUp?[["cal","A calendar of their art","12 months, one piece each, 11 × 8.5 in, wire-bound to hang. Made from the same photos, ships on its own.",CAL]]:[]),["wall","A matching wall print","The cover, 11 × 14 in on thick matte paper, shipped rolled.",WALL],["puzzle","Cover puzzle","A 252-piece jigsaw of your book's cover, about 11 × 14 in, in a gift tin. Ships on its own.",PUZZLE]];
  const xt=()=>XS.reduce((s,x)=>s+(xo[x[0]]?x[3]:0),0);
  const tq=qs.get("two")||"";let away=qs.get("ship")==="1";let two=tq==="hero"&&hero?"hero":tq==="copy"&&g.gcopy?"copy":/^p\d$/.test(tq)&&g.pair[+tq.slice(1)]?tq:"none";
  let fam=g.bulk?famN(qs):0;[...(biOk(g)?[]:["bi"]),...(moreOk(g)?[]:["more"]),...["voice","cal","wall","puzzle"].filter(k=>!shopHas(k))].forEach(k=>{xo[k]=false;const at=XS.findIndex(x=>x[0]===k);if(at>=0)XS.splice(at,1);});
  document.title=L(`Start ${g.name}${lunar?", Lunar New Year edition":""}`,`Empieza: ${g.name}`)+" | Chimney Books";
  const app=document.getElementById("app");
  app.innerHTML=`<div class="wrap st"><section class="stack st-top"><span class="eyebrow">${esc(g.name)}${lunar?", Lunar New Year edition":""}${from||GL&&GL.fill&&GL.by?L(`, a gift from ${esc(from||GL.by)}`,`, un regalo de ${esc(from)}`):""}</span><ol class="st-steps" id="st-steps" aria-label="${L("Steps","Pasos")}"></ol></section><section class="st-body" id="st-body"></section></div>`;
  const body=document.getElementById("st-body"),bar=document.getElementById("st-steps");
  const o=()=>V(gb(),given);
  const awayFee=()=>two==="copy"&&away?SHIP2:0;
  const p1=()=>(ed==="heirloom"?HEIR:g.price)-(from?g.price:0),ext=()=>g.bulk?HHTeam.extra(g,fam):two==="none"?0:addOn(g);
  const row=(name,v,title,sub,add,cur)=>`<label class="pair-opt${cur===v?" on":""}"><input type="radio" name="${name}" value="${v}"${cur===v?" checked":""}><span><b>${title}</b>${sub?`<small>${sub}</small>`:""}</span><em>${add}</em></label>`;
  const payLink=()=>{const a=document.querySelector('#soon a[href*="thanks.html"]');if(a)a.href=`${root}thanks.html?`+new URLSearchParams(Object.assign({gift:g.id},Object.fromEntries(Object.entries(given).filter(([,v])=>String(v).trim()!=="")),ed==="heirloom"?{ed}:{},two!=="none"?{two}:{},awayFee()?{ship:"1"}:{},two==="hero"&&hero2.trim()?{hero2:hero2.trim()}:{},lunar?{edn:"lunar"}:{},lnyc?{cv:"lny"}:{},o18?{o18:"1"}:{},pat?{fav:pfav.join(","),pal:ppal}:{pp:"0"},wd?{wd}:{},AC_KEY[g.id]&&!ac?{ac:"0"}:{},ac&&acl.some(x=>x.trim())?{acl:acl.slice(0,acLetters(acWord(o()[AC_KEY[g.id]])).length).map(x=>x.replace(/\|/g," ").trim()).join("|")}:{},o18&&o18f.trim()?{o18f:o18f.trim()}:{},lnyc&&lwish.trim()?{lw:lwish.trim()}:{},rh?{}:{rh:"0"},ES?{lang:"es"}:{},bed?{bed:"1"}:{},bed&&gnames.trim()?{gn:gnames.trim()}:{},bed&&gpet.trim()?{gp:gpet.trim()}:{},from?{from}:{},from&&bded?{bded}:{},npOk(g)&&!np?{np:"0"}:{},np&&why.trim()?{why:why.trim()}:{},g.bulk&&fam?{fam:String(fam)}:{},xo.voice?{voice:"1"}:{},xo.bi?{bi:xlang}:{},xo.more?{more:"1"}:{},xo.wall?{wall:"1"}:{},xo.puzzle?{puzzle:"1"}:{},xo.cal?{cal:"1"}:{},bigOn()?{big:"1"}:{},g.artUp&&LOOK?{style:LOOK}:{}));};
  const go=k=>{step=Math.max(0,Math.min(steps.length-1,k));render();window.scrollTo(0,0);toHeading(body);};
  /* tap an earlier step to go back to it. Everything typed and every photo is still there */
  bar.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)go(+b.dataset.go);});
  const edit=root=>pageEdit(g,given,root,steps.slice(0,step).map((s,i)=>[ES?SN[s]:s,()=>go(i)]));
  const FREE=L("Free","Gratis");
  const fileNote=()=>ES?`${files.length} foto${files.length>1?"s":""} agregada${files.length>1?"s":""}.`:`${files.length} photo${files.length>1?"s":""} added.`;
  let lastTitle="";const bookTitle=()=>{const t=document.getElementById("st-title");return t&&t.textContent?t.textContent:g.name;};
  function lnyBox(){return `<div class="panel stack lny-box${lnyc?" on":""}" id="lny-box"><label class="st-ok"><input type="checkbox" id="lny-on"${lnyc?" checked":""}> <span><b>${L("Lunar New Year cover, free.","Portada de Año Nuevo Lunar, gratis.")}</b> ${L("Red and gold for the Year of the Goat, which starts Saturday, Feb 6, with a lucky wishes page inside. Same book, same price.","Roja y dorada para el Año de la Cabra, que empieza el sábado 6 de febrero, con una página de buenos deseos adentro. El mismo libro, el mismo precio.")}</span></label>
    ${lnyc?`<div class="lny-prev"><div class="lny-cv" id="lny-cv">${lnyAnyCover(bookTitle(),"")}</div><div id="lny-wp">${lnyWishHtml(rhWho(g,o())||g.name,lwish.trim())}</div></div><label class="fld"><span>${L("Your lucky wishes (up to 200 characters)","Tus buenos deseos (hasta 200 caracteres)")}</span><textarea id="lny-wish" rows="2" maxlength="200" placeholder="${esc(LNY_WISH_DEF())}">${esc(lwish)}</textarea></label>`:""}</div>`;}
  function o18Box(){const nm=o()[O18_HERO[g.id]]||"";return `<div class="panel stack o18-box${o18?" on":""}" id="o18-box"><label class="st-ok"><input type="checkbox" id="o18-on"${o18?" checked":""}> <span><b>${L("Open when you're 18, free.","Ábrela cuando cumplas 18, gratis.")}</b> ${L(`A letter from you to ${esc(nm||"them")}, printed at the back of the book in a sealed envelope. A keepsake they open when they're grown.`,`Una carta tuya para ${esc(nm||"ese niño")}, impresa al final del libro en un sobre cerrado. Un recuerdo para abrir cuando sea grande.`)}</span></label>
    ${o18?`<div id="o18-prev">${o18Html(nm,o18f.trim(),o18t.trim())}</div><div class="fields"><label class="fld"><span>${L("From","De parte de")}</span><input type="text" id="o18-from" maxlength="40" autocomplete="off" placeholder="${L("Mom and Dad","mamá y papá")}" value="${esc(o18f)}"></label></div><label class="fld"><span>${L("Your letter (up to 600 characters). You can also send it later, before we print.","Tu carta (hasta 600 caracteres). También puedes mandarla después, antes de imprimir.")}</span><textarea id="o18-text" rows="4" maxlength="600" placeholder="${esc(O18_DEF())}">${esc(o18t)}</textarea></label>`:""}</div>`;}
  const acW=()=>acWord(o()[AC_KEY[g.id]]),acL=()=>acLetters(acW());
  function acBox(){const w=acW(),ls=acL(),sug=acSug(ls);return `<div class="panel stack ac-box${ac?" on":""}" id="ac-box"><label class="st-ok"><input type="checkbox" id="ac-on"${ac?" checked":""}> <span><b>${L("A name poem on the first page, free.","Un poema con su nombre en la primera página, gratis.")}</b> ${ls.length?L(`${esc(w)}, spelled down the page, with a line from you for each letter. We wrote one for every letter. Change any of them.`,`${esc(w)}, letra por letra, con una línea tuya para cada una. Ya escribimos una para cada letra. Cambia las que quieras.`):L("Add their name first, and it's spelled down the page with a line from you for each letter.","Escribe su nombre primero, y aparece letra por letra con una línea tuya para cada una.")}</span></label>
    ${ac&&ls.length?`<div class="ac-wrap"><div id="ac-prev">${acHtml(w,ls,acl)}</div><fieldset class="ac-fields"><legend class="small">${L("Your line for each letter (up to 40 characters)","Tu línea para cada letra (hasta 40 caracteres)")}</legend>${ls.map((c,i)=>`<label class="fld ac-fld"><span>${esc(c)}</span><input type="text" data-ac="${i}" maxlength="40" autocomplete="off" placeholder="${esc(sug[i])}" value="${esc(acl[i]||"")}"></label>`).join("")}</fieldset></div>${[...w].filter(c=>/\p{L}/u.test(c)).length>12?`<p class="notice small">${L("Long names use the first 12 letters.","Los nombres largos usan las primeras 12 letras.")}</p>`:""}`:""}</div>`;}
  function wdBox(){return `<div class="panel stack wd-box" id="wd-box"><label class="fld"><span><b>${L("Wedding date on the cover, free.","La fecha de su boda en la portada, gratis.")}</b> ${L("Optional. It goes under your names, in place of the years together.","Opcional. Va debajo de sus nombres, en lugar de los años juntos.")}</span><input type="date" id="wd-in" min="1940-01-01" max="${wdMax()}" value="${wd}"></label><p class="notice small" id="wd-msg" aria-live="polite">${wd?esc(L(`On the cover: ${wdText(wd)}`,`En la portada: ${wdText(wd)}`)):""}</p></div>`;}
  const patPrev=()=>patSvg(g,pfav,ppal,rhWho(g,o()));
  function patBox(){const who=rhWho(g,o());return `<div class="panel stack pat-box${pat?" on":""}" id="pat-box"><label class="st-ok"><input type="checkbox" id="pat-on"${pat?" checked":""}> <span><b>${L("Pattern pages from their favorite things, free.","Páginas con sus cosas favoritas, gratis.")}</b> ${L(`The first and last pages of the book, printed with what ${esc(who||"they")} ${who&&!rhMany(g)?"loves":"love"} most. Pick up to three.`,`La primera y la última página del libro, impresas con lo que más le gusta a ${esc(who||"esa persona")}. Elige hasta tres.`)}</span></label>
    ${pat?`<figure class="pat-fig"><div id="pat-prev">${patPrev()}</div><figcaption class="small">${L("The first pages, with the name. The last pages repeat the pattern.","Las primeras páginas, con el nombre. Las últimas repiten el diseño.")}</figcaption></figure>
    <fieldset class="pat-set"><legend>${L("Their favorite things, up to three","Sus cosas favoritas, hasta tres")}</legend><div class="pat-favs">${Object.keys(PAT_FAV).map(k=>`<label class="pat-chip"><input type="checkbox" name="pat-fav" value="${k}"${pfav.includes(k)?" checked":""}><span>${patIcon(k,PAT_PAL[ppal])}${L(PAT_FAV[k][0],PAT_FAV[k][1])}</span></label>`).join("")}</div></fieldset>
    <fieldset class="pat-set"><legend>${L("Colors","Colores")}</legend><div class="pat-pals">${Object.keys(PAT_PAL).map(k=>`<label class="pat-pal"><input type="radio" name="pat-pal" value="${k}"${ppal===k?" checked":""}><span><i style="background:${PAT_PAL[k].bg};border-color:${PAT_PAL[k].c[0]}"><b style="background:${PAT_PAL[k].c[0]}"></b><b style="background:${PAT_PAL[k].c[1]}"></b></i>${L(PAT_PAL[k].en,PAT_PAL[k].es)}</span></label>`).join("")}</div></fieldset>
    <p class="notice" id="pat-msg" aria-live="polite"></p>`:""}</div>`;}
  function rhBox(){const who=rhWho(g,o());return `<div class="panel stack rh-box" id="rh-box"><h2>${L("The last page: the real hero","La última página: el verdadero protagonista")}</h2><p class="notice">${L(`Free. Your own photo of ${esc(who||"them")} goes beside the hero we drew. It's the page people show everyone. On this test site the photo stays on your device. Nothing is uploaded.`,`Gratis. Tu propia foto de ${esc(who||"esa persona")} va junto al personaje que dibujamos. Es la página que todos quieren enseñar. En este sitio de prueba la foto se queda en tu dispositivo. No se sube nada.`)}</p>
    <div id="rh-page">${rhPageHtml(g,o(),rhUrl)}</div>
    <div class="rh-act"><label class="btn ghost">${rhUrl?L("Change the photo","Cambiar la foto"):L("Add their photo","Agregar su foto")}<input type="file" id="rh-file" accept="image/jpeg,image/png,image/webp,image/gif"></label><label class="st-ok"><input type="checkbox" id="rh-on"${rh?" checked":""}> ${L("Put this page in the book","Poner esta página en el libro")}</label></div></div>`;}
  function bedBox(){return `<div class="panel stack bed-box${bed?" on":""}" id="bed-box"><h2>${L("Daytime or bedtime?","¿De día o para dormir?")}</h2><p class="notice">${L("The Bedtime edition is free. Same story, told in calm rhyme with night colors, and it ends by saying goodnight to your family and pet by name. For nights that need all the help they can get.","La edición para dormir es gratis. La misma historia, contada en rimas tranquilas con colores de noche, y termina dándole las buenas noches a tu familia y a tu mascota por su nombre.")}</p>
    <div class="seg bed-seg" role="radiogroup" aria-label="${L("Edition","Edición")}"><label><input type="radio" name="bed" value="0"${bed?"":" checked"}> ${L("Daytime","De día")}</label><label><input type="radio" name="bed" value="1"${bed?" checked":""}> ${L("Bedtime","Para dormir")} <small>${L("Free","Gratis")}</small></label></div>
    ${bed?`<div class="fields"><label class="fld"><span>${L("Say goodnight to","Dar las buenas noches a")}</span><input type="text" id="bed-names" maxlength="200" autocomplete="off" placeholder="${(ES?HHEs.goodnight:GN_EN).def}" value="${esc(gnames)}"></label><label class="fld"><span>${L("Your pet's name (optional)","Nombre de tu mascota (opcional)")}</span><input type="text" id="bed-pet" maxlength="30" autocomplete="off" placeholder="${L("Biscuit","Canela")}" value="${esc(gpet)}"></label></div><p class="notice">${L("Separate names with commas. The last page says goodnight to ","Separa los nombres con comas. La última página le da las buenas noches a ")}${esc(o()[BED_HERO[g.id]]||"")}.</p>`:""}</div>`;}
  /* The art step (My First Art Book): pick many photos at once, each is color-corrected on the spot, and small photos are flagged
     before the order, not after it prints. Then a few words about each piece, if they like: HHCaps.funnier builds funnier versions around
     the words, the parent picks one and can change every letter. Our own lines, no AI, so the page never says AI (see tools/captions/README.md). */
  const kidName=()=>firstName(o()[AC_KEY[g.id]]||"")||L("their","sus");
  const capCtx=()=>({Kid:firstName(o()[AC_KEY[g.id]]||"")||"Maya",age:String(o().Age||5),tone:capTone,es:ES});
  const toneRow=()=>window.HHCaps&&arts.length?`<div class="cap-tone" id="cap-tone"><p class="afx-q">${L("Pieces you leave empty get a short note from us. What kind?","Los dibujos que dejes sin palabras llevan una nota corta nuestra. ¿De qué tipo?")}</p><div class="tapset" role="radiogroup" aria-label="${L("Kind of note","Tipo de nota")}">${Object.keys(HHCaps.TONES).map(k=>`<button type="button" role="radio" data-tone="${k}" aria-checked="${k===capTone}" aria-pressed="${k===capTone}">${esc(HHCaps.TONES[k][ES?1:0])}</button>`).join("")}</div></div>`:"";
  const unsure=a=>a.before&&!a.mine&&a.conf<.55;
  const frontAt=()=>Math.max(0,arts.indexOf(front));
  /* the versions on offer for one piece: their own words first, then three of ours at a time, skipping lines another piece already uses */
  function versions(a,i){const c=capOf(a,i),used=new Set(arts.filter(x=>x!==a&&x.cap).map(x=>x.cap.pick)),f=HHCaps.funnier(c.words,capCtx(),used,i*3),at=(c.from||0)%Math.max(1,f.list.length);
    return {soft:f.soft,more:f.list.length>3,list:[Object.assign({id:"own"},HHCaps.asTyped(c.words,ES)),...f.list.slice(at,at+3)]};}
  function capHtml(a,i){if(!window.HHCaps)return "";const c=capOf(a,i),P=placardOf(a,i,capCtx()),n=i+1;
    const ask=`<div class="aw-ask"><label class="fld"><span>${L("A few words about it","Unas palabras sobre él")}</span><input type="text" data-aw="${i}" maxlength="${HHCaps.WMAX}" autocomplete="off" enterkeyhint="done" placeholder="${esc([L("a dog on a skateboard","un perro en patineta"),L("she says it's Grandma","dice que es la abuela"),L("our house, but purple","nuestra casa, pero morada")][i%3])}" value="${esc(c.words||"")}"></label><button type="button" class="btn ghost" data-fun="${i}">${L("Make it funnier","Hazlo más gracioso")}</button></div><p class="aw-hint" role="status"></p>`;
    if(c.open){const v=versions(a,i);return `${ask}<div class="aw-opts" role="group" aria-label="${esc(L(`Versions for piece ${n}`,`Versiones para el dibujo ${n}`))}"><p>${v.soft?L("This one sounded tender, so we kept the jokes out.","Este sonó tierno, así que no pusimos chistes."):L("Tap the one you like. You can change every word after.","Toca la que te guste. Después puedes cambiar cada palabra.")}</p>${v.list.map(x=>`<button type="button" data-cap="${i}" data-id="${x.id}">${x.id==="own"?`<small>${L("Just your words","Solo tus palabras")}</small>`:""}${x.title?`<b>${esc(x.title)}</b>`:""}${x.note?`<span>${esc(x.note)}</span>`:""}</button>`).join("")}${v.more?`<button type="button" class="linkish" data-more="${i}">${L("Show me three more","Muéstrame tres más")}</button>`:""}</div>`;}
    if(c.pick)return `<div class="aw-edit"><label class="fld"><span>${L("Title","Título")}</span><input type="text" maxlength="60" data-ae="${i}" data-f="title" placeholder="${esc(P.title)}" value="${esc(c.title||"")}"></label><label class="fld"><span>${L("Under it","Abajo")}</span><textarea rows="2" maxlength="180" data-ae="${i}" data-f="note">${esc(c.note||"")}</textarea></label>${c.said||c.saidOpen?`<label class="fld"><span>${ES?`Lo que dijo ${esc(capCtx().Kid)}`:`What ${esc(capCtx().Kid)} said about it`}</span><input type="text" maxlength="120" data-ae="${i}" data-f="said" value="${esc(c.said||"")}"></label>`:""}<p class="aw-act"><button type="button" class="linkish" data-fun="${i}">${L("See other versions","Ver otras versiones")}</button>${c.said||c.saidOpen?"":`<button type="button" class="linkish" data-said="${i}">${ES?`Agregar lo que dijo ${esc(capCtx().Kid)}`:`Add what ${esc(capCtx().Kid)} said`}</button>`}<button type="button" class="linkish" data-again="${i}">${L("Start over","Empezar de nuevo")}</button></p></div>`;
    return ask;}
  function artRow(a,i){return `<li class="aw" data-row="${i}"><div class="aw-pic"><div class="art-t${a.small?" low":""}${unsure(a)?" chk":""}">${a.before?`<button type="button" class="art-ed" data-ed="${i}" aria-label="${esc(L(`Piece ${i+1}: check the crop`,`Dibujo ${i+1}: revisar el recorte`))}"><img src="${a.url}" alt=""></button>`:`<img src="${a.url}" alt="${esc(L(`Piece ${i+1}`,`Dibujo ${i+1}`))}">`}<button type="button" class="art-rm" data-rm="${i}" aria-label="${esc(L(`Remove piece ${i+1}`,`Quitar el dibujo ${i+1}`))}">×</button>${unsure(a)?`<span class="art-warn">${L("Check the corners","Revisa las esquinas")}</span>`:a.small?`<span class="art-warn">${L("Small photo","Foto pequeña")}</span>`:""}</div><label class="aw-front"><input type="radio" name="aw-front" value="${i}"${i===frontAt()?" checked":""}> ${L("On the cover","En la portada")}</label></div><div class="aw-cap">${capHtml(a,i)}</div></li>`;}
  const artList=()=>arts.map(artRow).join("");
  /* only this piece's words change, so the page doesn't jump and the keyboard stays open */
  const redrawCap=i=>{const c=body.querySelector(`[data-row="${i}"] .aw-cap`);if(c)c.innerHTML=capHtml(arts[i],i);return c;};
  const typed=c=>{const t=HHCaps.asTyped(c.words,ES);c.title=t.title;c.note=t.note;c.set=!!(t.title||t.note);};
  /* said while they add art, under the preview and in the order: how many pages stay open, and how many pieces fill the book */
  const openLine=n=>{const {room:r,full:f}=artPlan(n);return r>0?L(` ${r} page${r>1?"s stay":" stays"} open, ${r>1?"each ":""}with an idea for what to draw there. ${f} pieces fill the book.`,` ${r} página${r>1?"s quedan libres, cada una":" queda libre,"} con una idea para dibujar. El libro se llena con ${f} dibujos.`):"";};
  function artNote(){const n=arts.length,low=arts.filter(a=>a.small).length,chk=arts.filter(unsure).length;
    if(artBusy)return L(`Cleaning up ${n} so far…`,`Limpiando ${n} hasta ahora…`);
    if(!n)return artBad?L("That photo couldn't be read. Try a JPEG or PNG.","No se pudo leer esa foto. Prueba con un JPEG o PNG."):"";
    return (ES?`${n} dibujo${n>1?"s":""} en el libro, de hasta ${g.artUp}.`:`${n} piece${n>1?"s":""} in the book, of up to ${g.artUp}.`)+(artPlan(n).room>0?openLine(n):"")+(low?L(` ${low} ${low>1?"photos are":"photo is"} small and may print soft, so retake ${low>1?"them":"it"} closer if you can.`,` ${low} ${low>1?"fotos son pequeñas y pueden":"foto es pequeña y puede"} salir borrosa${low>1?"s":""}, así que tómala${low>1?"s":""} más de cerca si puedes.`):"")+(chk?L(` We weren't sure where the paper ends in ${chk} ${chk>1?"photos":"photo"}: tap ${chk>1?"them":"it"} to drag the corners.`,` No estábamos seguros de dónde termina el papel en ${chk} foto${chk>1?"s":""}: tócala${chk>1?"s":""} para mover las esquinas.`):"")+(artBad?L(` ${artBad} couldn't be read. Try a JPEG or PNG.`,` ${artBad} no se pudo leer. Prueba con un JPEG o PNG.`):"");}
  function artStep(){const k=kidName(),full60=arts.length>=g.artUp;
    body.innerHTML=`<div class="panel stack st-card"><h1>${ES?`Agrega los dibujos${k!=="sus"?" de "+esc(k):""}`:`Add ${k==="their"?"their":esc(k)+"\u2019s"} art`}</h1><p class="notice">${L(`Pick as many as you like from your photos at once, or take new ones. Up to ${g.artUp} go in the book. Each one is straightened and cropped to the paper, with hands, table and shadows taken out. Tap any piece to see the before and after, or to move the corners. You see every page before we print. On this test site the photos stay on your device. Nothing is uploaded.`,`Escoge todos los que quieras de tus fotos a la vez, o toma fotos nuevas. Caben hasta ${g.artUp} en el libro. Cada uno se endereza y se recorta al papel, sin manos, mesa ni sombras. Toca cualquier dibujo para ver el antes y el después, o para mover las esquinas. Ves cada página antes de imprimir. En este sitio de prueba las fotos se quedan en tu dispositivo. No se sube nada.`)}</p>
      <div class="upl">${full60?"":`<label class="btn${arts.length?" ghost":""}">${arts.length?L("Add more","Agregar más"):L("Choose photos","Escoger fotos")}<input type="file" id="st-art" accept="image/*" multiple></label>`}</div>
      <p class="notice" id="art-n" aria-live="polite">${artNote()}</p>${arts.length&&window.HHCaps?`<div class="aw-head"><h2>${L("Say a few words about each one","Di unas palabras sobre cada uno")}</h2><p class="notice">${L("Optional. Type what it is or what they told you, and we suggest funnier versions built around your words. Pick one, change it, or keep yours.","Opcional. Escribe qué es o qué te contaron, y te sugerimos versiones más graciosas con tus palabras. Elige una, cámbiala o deja la tuya.")}</p></div>`:""}<ul class="aw-list" id="art-grid">${artList()}</ul>${toneRow()}
      <p class="notice small">${L("Not all of it home yet? Order now and add pieces any time before we print.","¿Todavía no llegan todos? Pide ahora y agrega dibujos cuando quieras antes de imprimir.")}</p>
      <div class="st-nav"><button type="button" class="btn ghost" data-st="back">${L("Back","Atrás")}</button><button type="button" class="btn" data-st="next">${arts.length?L("Show me the book","Muéstrame el libro"):L("Skip, show the sample","Saltar por ahora, ver la muestra")}</button></div></div>`;}
  async function addArt(list){const room=g.artUp-arts.length;artBusy=true;
    for(const f of list.slice(0,room)){try{arts.push(await cleanArt(f));}catch(_){artBad++;}const n=document.getElementById("art-n");if(n)n.textContent=artNote();}
    artBusy=false;if(steps[step]==="Their art")artStep();}
  const artPlan=n=>window.HHArtBook?HHArtBook.plan(n):{room:0};
  /* the book of their own art, in the look they picked: the same pages the print tool makes (assets/artbook.js) */
  const artBook=()=>HHArtBook.build(arts.map((a,i)=>{const P=placardOf(a,i,capCtx()),l=a.look||{};return {url:a.url,ar:a.ar,c:l.c1,c2:l.c2,title:P.title,line:P.line,said:P.said,note:P.note,words:a.cap&&a.cap.words};}),frontAt());
  function showBook(){goOk();const el=document.getElementById("st-book"),t=document.getElementById("st-title");if(!el)return;/* back from an earlier step: the book opens where it was */const at=bk&&bk.index||0;
    el.classList.toggle("bedtime",bed);
    if(full){bk=HHBook.mount(el,{book:wd?wdBook(BK,wd):BK,base:`${root}assets/books/${g.id}/`,vars:o,own:ownPages(g),edit});if(files.length)bk.photos(files);t.innerHTML=fill(BK.title,o());}
    else if(g.artUp&&arts.length&&window.HHArtBook){const B=artBook(),n=arts.length;el.classList.remove("book");bk=HHBook.mount(el,{book:B,base:"",mood:g.id,vars:o,edit,style:LOOK,pick:pickLook,note:()=>L(`Your preview, with your ${n===1?"piece":`${n} pieces`}: ${B.count} pages, as it prints.${openLine(n)}`,`Tu vista previa, con ${n===1?"tu dibujo":`tus ${n} dibujos`}: ${B.count} páginas, tal como se imprime.${openLine(n)}`)});t.innerHTML=fill(B.title,o());}
    else{const gb0=gb();if(Q)el.className="book"+(bigOn()?" bigprint":"");bk=book(el,bed?bedGift(g,o(),gnames,gpet):isReady(g)||Q?Object.assign({},gb0,{mine:L("Your book, page for page. Tap Full screen to read it like the real thing.","Tu libro, página por página. Toca pantalla completa para leerlo como el de verdad.")}):gb0,given);bk.edit(edit);t.innerHTML=bk.title();}
    if(at&&bk.go)bk.go(at,true);
    lastTitle=bookTitle();const cv=document.getElementById("lny-cv");if(cv)cv.innerHTML=lnyAnyCover(bookTitle(),"");}
  /* the group's share, kept in step with the order; the "ask the families" step uses the same numbers */
  const spNow=()=>({base:+(p1()+xt()+(g.bulk?0:ext())).toFixed(2),copies:g.bulk?fam:0}),spSet=n=>{fam=famClamp(n);checkout();};
  if(GROUP(g))SPL.ctx={g,o,now:spNow,set:spSet};
  function checkout(){if(GL&&GL.fill){GL.send(body,orderItem);return;}const sub=p1()+ext()+xt(),f=from?0:shipFee(sub),nm=npOk(g)?NAME_KEYS[g.id].map(k=>firstName(o()[k])).filter(Boolean).join(L(" and "," y ")):"";
    body.innerHTML=`<div class="panel stack st-card"><h1>${L("Make it yours","Hazlo tuyo")}</h1>
     ${heirOk(g)?`<fieldset class="pair"><legend>${L("Pick the edition","Escoge la edición")}</legend>${row("ed","classic",L("Classic hardcover","Pasta dura clásica"),L("8¼ × 8¼ in, the book in your preview","8¼ × 8¼ in, el libro que viste"),from?L("Included","Incluido"):money(g.price),ed)}${row("ed","heirloom",L("Heirloom","De colección"),L("Navy linen cover, the name in gold foil on the spine, larger 8.5 × 11 in pages","Pasta de lino azul marino, el nombre en dorado en el lomo, páginas más grandes de 8.5 × 11 in"),from?"+"+money(HEIR-g.price):money(HEIR),ed)}</fieldset>`:""}
     ${SHOP&&!g.bulk?"":g.bulk?`<fieldset class="pair" id="st-fam">${HHTeam.copies(g,o(),fam,money,"st-fam-n",p1())}</fieldset>`:`<fieldset class="pair"><legend>${L(OFFER,"$5 menos en cada libro extra")}</legend>
      ${row("two","none",L("Just this book","Solo este libro"),"",from&&!p1()?L("Included","Incluido"):money(p1()),two)}
      ${hero?row("two","hero",L("Same story, new hero","La misma historia, otro protagonista"),ES?"El mismo libro con otro protagonista, $5 menos.":`${heroLine(hero)} ${hero[1]}`,"+"+money(addOn(g)),two):""}
      ${hero&&two==="hero"?`<label class="fld sib-name"><span>${L("New hero's name","Nombre del nuevo protagonista")}</span><input type="text" id="st-hero2" maxlength="40" autocomplete="off" placeholder="${L("Their name","Su nombre")}" value="${esc(hero2)}"></label>`:""}
      ${g.gcopy?row("two","copy",ES?(g.multi?"Una copia para otra familia":`Una copia para ${esc(o().CopyShort||"los abuelos")}`):g.multi?"A copy for another family":`A copy for ${esc(o().CopyShort||"Grandma & Grandpa")}`,L(J(g,"The same book, so yours can stay at your house.","The same book, so they get their own."),"El mismo libro, para que tengan el suyo."),"+"+money(addOn(g)),two):""}
      ${two==="copy"?`<div class="gship"><label class="sib-top"><input type="checkbox" id="st-away"${away?" checked":""}><span><b>${L("Send this copy to another address","Enviar esta copia a otra dirección")}</b><small>${L("It goes in its own box, with its own tracking. We ask for the address when you order.","Va en su propia caja, con su propio rastreo. Te pedimos la dirección cuando hagas el pedido.")}</small></span><em>+${money(SHIP2)}</em></label></div>`:""}
      ${g.pair.map((x,i)=>(g.gcopy&&i===0)||(hero&&hero[2]===i)?"":row("two","p"+i,fill(x[0],o()),fill(x[1],o()),"+"+money(addOn(g)),two)).join("")}
     </fieldset>`}
     ${XS.length?`<fieldset class="pair"><legend>${L("Extras","Extras")}</legend>${XS.map(x=>`<label class="pair-opt${xo[x[0]]?" on":""}${x[0]==="puzzle"?" pz-opt":""}"><input type="checkbox" data-x="${x[0]}"${xo[x[0]]?" checked":""}><span>${x[0]==="puzzle"?puzzleThumb(g):""}<b>${x[1]}</b><small>${esc(x[2])}</small>${x[0]==="bi"&&xo.bi&&!ES?`<span class="seg go-lang" role="group" aria-label="Second language">${LANGS.map(l=>`<button type="button" data-xlang="${l[0]}" aria-pressed="${l[0]===xlang}" lang="${l[0]}">${l[1]}</button>`).join("")}</span>`:""}</span><em>+${money(x[3])}</em></label>`).join("")}</fieldset>`:""}
     <dl class="facts st-sum"><div><dt>${esc(g.name)}${lunar?", Lunar New Year edition":""}${ed==="heirloom"?L(", Heirloom",", de colección"):""}${from?L(`, a gift from ${esc(from)}`,`, un regalo de ${esc(from)}`):""}</dt><dd>${from?(ed==="heirloom"?L(`${money(p1())} upgrade`,`${money(p1())} de diferencia`):L("Paid","Pagado")):money(p1())}</dd></div>${g.artUp&&arts.length?`<div><dt>${ES?`${arts.length} dibujo${arts.length>1?"s":""}, corregidos de color`:`${arts.length} piece${arts.length>1?"s":""} of art, color-corrected`}</dt><dd>${L("Included","Incluido")}</dd></div>`:""}${g.artUp&&window.HHArtBook&&artPlan(arts.length).room>0?(({room:r,full:f})=>`<div><dt>${arts.length?L(`${r} open page${r>1?"s":""} to draw on (${f} pieces of art fill the book)`,`${r} página${r>1?"s libres":" libre"} para dibujar (el libro se llena con ${f} dibujos)`):L(`Your art, when you're ready (${f} pieces fill the book, up to ${g.artUp} fit)`,`Tus dibujos, cuando quieras (el libro se llena con ${f}, caben hasta ${g.artUp})`)}</dt><dd>${L("Included","Incluido")}</dd></div>`)(artPlan(arts.length)):""}${g.artUp&&window.HHArtBook?`<div><dt>${L("Style","Estilo")}: ${esc((x=>L(x[1],x[2]))(HHArtBook.STYLES.find(x=>x[0]===LOOK)||HHArtBook.STYLES[0]))}${LOOK==="hold"&&!(window.HHPhotos&&HHPhotos.get("face"))?L(" (send the photo of their face anytime before print)"," (manda la foto de su cara cuando quieras antes de imprimir)"):""}</dt><dd>${L("Included","Incluido")}</dd></div>`:""}${ES?`<div><dt>Escrito en español</dt><dd>Incluido</dd></div>`:""}${bed?`<div><dt>${L("Bedtime edition","Edición para dormir")}</dt><dd>${FREE}</dd></div>`:""}${o18?`<div><dt>${L("Open when you're 18 letter","Carta para abrir a los 18")}</dt><dd>${FREE}</dd></div>`:""}${wd?`<div><dt>${esc(L(`Wedding date on the cover: ${wdText(wd)}`,`Fecha de la boda en la portada: ${wdText(wd)}`))}</dt><dd>${FREE}</dd></div>`:""}${ac&&acL().length?`<div><dt>${esc(L(`First page: a name poem for ${acW()}`,`Primera página: un poema con el nombre de ${acW()}`))}</dt><dd>${FREE}</dd></div>`:""}${pat?`<div><dt>${L("Pattern pages","Páginas con diseño")}: ${esc(patNames(pfav))}</dt><dd>${FREE}</dd></div>`:""}${lnyc?`<div><dt>${L("Lunar New Year cover and lucky wishes page","Portada de Año Nuevo Lunar y página de buenos deseos")}</dt><dd>${FREE}</dd></div>`:""}${spots&&photoSpots(g).some(s=>HHPhotos.get(s.k))?`<div><dt>${L("Your own photos","Tus propias fotos")}: ${g.own?photoSpots(g).filter(s=>HHPhotos.get(s.k)).length:photoSpots(g).filter(s=>HHPhotos.get(s.k)&&!HHPhotos.get(s.k).same).map(s=>esc(plain(fill(L(s.name,s.nameEs),o())).replace(/^\S/,c=>c.toLowerCase()))).join("; ")}</dt><dd>${FREE}</dd></div>`:""}${spots&&wordSpots(g).some(s=>HHPhotos.words(s.k))?`<div><dt>${L("Your own words, throughout the book","Tus propias palabras, en todo el libro")}</dt><dd>${FREE}</dd></div>`:""}${asks()?`<div><dt>A link for the parents to add the photo</dt><dd>${FREE}</dd></div>`:""}${rh&&(!SHOP||rhUrl)?`<div><dt>${L(rhMany(g)?"Last page: the real heroes":"Last page: the real hero",rhMany(g)?"Última página: los verdaderos protagonistas":"Última página: el verdadero protagonista")}${rhUrl?"":L(" (send the photo anytime before print)"," (manda la foto cuando quieras antes de imprimir)")}</dt><dd>${FREE}</dd></div>`:""}${np&&nm?`<div><dt>${ES?`Página del nombre: qué significa${nm.includes(" y ")?"n":""} ${esc(nm)}`:`Name page: what ${esc(nm)} mean${nm.includes(" and ")?"":"s"}`}</dt><dd>${FREE}</dd></div>`:""}${from?`<div><dt>${L(`Dedication page from ${esc(from)}`,`Página de dedicatoria de ${esc(from)}`)}</dt><dd>${L("Included","Incluida")}</dd></div>`:""}${bigOn()?`<div><dt>${L("Big print","Letra grande")}</dt><dd>${FREE}</dd></div>`:""}${g.bulk&&fam?`<div><dt>${fam} family ${fam===1?"copy":"copies"}, ${money(HHTeam.each(g,fam))} each</dt><dd>${money(ext())}</dd></div>`:""}${two!=="none"?`<div><dt>${L("Second book, $5 off","Segundo libro, $5 menos")}</dt><dd>${money(addOn(g))}</dd></div>`:""}${XS.filter(x=>xo[x[0]]).map(x=>`<div><dt>${x[1]}${x[0]==="bi"?(ES?", con inglés":`, ${esc(langName(xlang))}`):""}</dt><dd>${money(x[3])}</dd></div>`).join("")}${SHOP?"":`<div><dt>${L("Shipping","Envío")}</dt><dd>${f?money(f):FREE}</dd></div>${awayFee()?`<div><dt>${L("Second address","Segunda dirección")}</dt><dd>${money(awayFee())}</dd></div>`:""}<div class="st-total"><dt>Total</dt><dd>${money(sub+f+awayFee())}</dd></div>`}</dl>
     ${SHOP?`<div id="st-order"></div>`:""}${GROUP(g)&&!ES&&!from&&!SHOP?splitHtml(g,o,spNow,spSet):""}
     ${SHOP?`<div class="st-nav"><button type="button" class="btn ghost" data-st="back">Back to the book</button></div></div>`:`<p class="notice">${from?L(`${esc(from)} has paid for your book and its shipping. Anything you add here is yours to pay.`,`${esc(from)} ya pagó tu libro y el envío. Lo que agregues aquí lo pagas tú.`):ES?`${f?"Agrega un segundo libro y el envío es gratis. ":""}Un solo precio honesto, y sin suscripción.`:`${f?"Add a second book and shipping is free. ":""}One honest price, and no subscription.`}</p>
     <div class="st-nav"><button type="button" class="btn ghost" data-st="back">${L("Back to the book","Volver al libro")}</button><a class="btn" href="#" data-soon>${from&&sub+f+awayFee()===0?L("Order my book","Pedir mi libro"):L("Continue to payment","Continuar al pago")}</a></div>${buyNote()}</div>`}`;
    if(asks())body.insertAdjacentHTML("beforeend",GL.after());payLink();if(SHOP&&window.HHOrder)HHOrder.mount(document.getElementById("st-order"),{g,make:orderItem});}
  /* everything the print tool needs for this book, and the photos themselves. shop/orders.mjs turns it into an order.json. */
  let openTodo=0;/* a spot filled in from the list on the last step: the list and the sum are drawn again, in the same place */
  document.addEventListener("hh-photo",()=>{if(SHOP&&steps[step]==="Checkout"&&openTodo&&!asks()){body.style.minHeight=body.offsetHeight+"px";checkout();setTimeout(()=>{body.style.minHeight="";},800);}});
  function orderItem(){const v=o(),answers={},ours=[],photos={},files=[],w=window.HHPhotos&&(spots||g.artUp)?HHPhotos.order():{photos:{},words:{}};
    g.fields.forEach(f=>{if(f.min&&f.sibling&&+f.min>+(v.SibCount||3))return;const t=String(given[f.k]===undefined||given[f.k]===null?"":given[f.k]).trim();
      /* nobody told us: the answer stays out of the order, and the print tool leaves the name out of the pages the same way (short) */
      if(Q&&!t&&f.type!=="select"&&!oursLeft(g,given).includes(f))return;answers[f.k]=t||String(f.def===undefined?"":f.def);if(!t&&f.type!=="select")ours.push(f.k);});
    /* players past the team's size stay on this device and out of the order */
    if(g.team)(g.spots||[]).forEach(s=>{if(s.n>+v.Size){delete w.photos[s.k];delete w.words[s.k];}});
    for(const k in w.photos){photos[k]=Object.assign({crop:w.photos[k].crop},HHPhotos.get(k).same?{same:HHPhotos.get(k).same}:{});files.push({k:"p-"+k,file:HHPhotos.get(k).file});}
    const free=Object.assign({},ac&&acL().length?{ac:"1",acl:acl.slice(0,acL().length).map(x=>x.replace(/\|/g," ").trim()).join("|")}:{},pat?{pat:pfav.join(","),pal:ppal}:{},lnyc?{lny:"1",lw:lwish.trim()}:{},np&&npOk(g)?{np:"1",why:why.trim()}:{},o18?{o18:"1",o18f:o18f.trim(),o18t:o18t.trim()}:{},wd?{wd}:{},rh&&rhUrl&&!quiet(g)?{rh:"1"}:{},bigOn()?{big:"1"}:{},bed?{bed:"1",gn:gnames.trim(),gp:gpet.trim()}:{},g.artUp&&LOOK?{style:LOOK}:{});
    if(rh&&rhUrl&&!quiet(g))files.push({k:"rh",file:rhUrl});
    const art=g.artUp&&arts.length?{cover:frontAt(),pieces:arts.map((a,i)=>{const P=placardOf(a,i,capCtx());files.push({k:"a-"+i,file:a.file,corners:a.corners});return {title:P.title,said:P.said,note:P.note,words:a.cap&&a.cap.words||"",medium:capOf(a,i).medium};})}:null;
    /* what the print tool would stop on (tools/print/print.html), said before anybody pays. fix: the same lines as buttons that lead to the spot */
    const has=k=>String(w.words[k]||"").trim(),sp=spots?photoSpots(g).concat(wordSpots(g)):[],todo=[],fix=[],need=(t,act,at)=>{todo.push(t);fix.push([t,act,at,""]);},small=": this photo is too small or blurry to print";
    sp.filter(s=>HHPhotos.get(s.k)&&HHPhotos.get(s.k).level===2).forEach(s=>need(plain(fill(L(s.name,s.nameEs),v))+small,"Change it",`data-phx="new" data-k="${s.k}"`));if(spots)for(const k in w.photos)if(/^front(-[a-z])?-at-/.test(k)&&HHPhotos.get(k)&&HHPhotos.get(k).level===2)need(`The headshot ${/back$/.test(k)?"on the back cover":/-0$/.test(k)?"on the cover":"you changed on one page"}`+small,"Change it",`data-ph="${k.split("-at-")[0]}" data-on="${k.replace(/^front-(?:([a-z])-)?at-/,(m,c)=>c?c+":":"")}"`);
    if(g.artUp&&LOOK==="hold"&&!photos.face)need("The photo of their face, for the style you picked","Add it",'data-st="art"');
    if(g.own&&!g.team){const said=(g.spots||[]).filter(s=>s.tale&&has(s.k)).length,by=(g.spots||[]).filter(s=>s.by&&has(s.k)).length;if(g.tales&&said<3)need(`At least 3 stories (${said} so far)`,"Write them",'data-st="words"');if(g.mem&&by<3)need(`At least 3 notes (${by} so far)`,"Write them",'data-st="words"');
      sp.forEach(s=>{if(s.max?!s.opt&&!s.keep&&!s.pick&&!has(s.k)&&!(s.from&&has(s.from)):!s.art&&(s.must||s.k!=="cover")&&!HHPhotos.get(s.k))need((s.who?plain(fill(s.who,v))+": ":"")+spotName(s,v),s.max?"Write it":"Add a photo",s.max?`data-ws="${s.k}" data-name="${esc(spotName(s,v))}" data-note="${esc(plain(fill(L(s.note||"",s.noteEs||s.note||""),v)))}" data-now="${esc(plain(fill(L(s.def||"",s.defEs||s.def||""),v)))}"`:`data-ph="${s.k}"`);});}
    /* a team book: a name, a title and a head for every player, and the coach's own title. The same check the print tool makes */
    if(g.team){const l=[];HHTeam.check(v,{has,url:k=>w.photos[k]?1:""},l,[],g);l.forEach(t=>need(t,"Fill it in",'data-st="words"'));}
    openTodo=todo.length;return (GL?GL.item:x=>x)({todo,fix:fix.map(leftRow),item:{book:g.id,title:lastTitle||g.name,copies:1,fam:g.bulk?fam:0,lang:ES?"es":"en",answers,ours,words:w.words,photos,free,art},files});}
  /* one page of the book beside the questions, so a color or a pet shows the moment it's tapped */
  function peek(){const el=document.getElementById("st-peek");if(!el||g.peek==null)return;el.className="book st-peek night-book day-book bleed-book";el.innerHTML=`<div class="spread one">${storyPage(gb(),o(),storySpreads(gb(),o())[g.peek][0],`${root}assets/books/${g.id}/`)}</div>`;}
  if(spots&&g.own&&/^[ab]$/.test(qs.get("side")||"")&&sideSpots(g,qs.get("side")).length&&!g.spots.some(s=>s.grp==="draw")){sidePage(g,given,qs.get("side"));return;}
  let sideNote="";
  if(spots){HHPhotos.book=g.id;const ready=HHPhotos.use(g.id,photoSpots(g));
    /* somebody whose photos are in already doesn't need the list again; Back still shows it */
    /* a photo that's here already, or one they add after all, is theirs to keep or take out: nobody else has to be asked */
    if(GL)document.addEventListener("hh-photo",()=>{if(asks()&&HHPhotos.get("front")){GL.off();if(steps[step]!=="Checkout")render();}});
    if(GL&&GL.asked)ready.then(()=>{if(HHPhotos.get("front")){GL.off();go(0);}});
    if(list&&!(GL&&(GL.fill||GL.asked)))ready.then(()=>{if(step===0&&photoSpots(g).filter(s=>s.must).every(s=>HHPhotos.get(s.k)))go(1);});
    /* a partner's answers came back in this link: seal them, then take them out of the address bar */
    if(g.own&&/#side=/.test(location.hash)){const h=location.hash;history.replaceState(null,"",location.pathname+location.search);step=1;
      ready.then(()=>openSide(g,h)).then(r=>{HHPhotos.seal(r.words);const who=esc(r.side==="a"?o().A:o().B);sideNote=L(`${who}'s answers are in the book, sealed. Now add yours.`,`Las respuestas de ${who} ya están en el libro, selladas. Ahora agrega las tuyas.`);}).catch(x=>{sideNote=sideErr(x);}).then(()=>{if(step===1)render();});}}
  /* words that say something really happened have to be chosen, not left as our example */
  /* nobody pays for a book about our sample child: the hero's own name has to be typed */
  const heroLeft=()=>{if(asks()&&g.unborn)return [];/* nobody has a name yet */const ks=Q?askNow().filter(f=>f.type!=="select").map(f=>f.k):heroKeys(g,o());return g.fields.filter(f=>ks.includes(f.k)&&!String(given[f.k]||"").trim());};
  /* the first screen of a short start, and the people in it who were picked twice */
  const askNow=()=>g.quick.ask.map(k=>g.fields.find(f=>f.k===k)).filter(f=>f&&kidIn(f,given)),
    twice=()=>{const w=Object.keys(g.quick.who),v=w.map(k=>String(given[k]||"").trim().toLowerCase());return w.find((k,i)=>v[i]&&v.indexOf(v[i])<i);};
  /* nothing left but photos the story can't do without */
  const photoOnly=()=>{const l=pickLeft(g);return l.length>0&&!mustLeft(g,given).length&&l.every(s=>s.ratio);},needs=g.mustPics?pickLeft(g).some(s=>s.ratio)||(g.spots||[]).some(s=>s.ratio&&s.must):false;
  /* everything that holds the order back, in one list above the button: [what, what to do, where it is]. The button never turns pale: tapped too early, it leads to the first of these */
  const missing=()=>{const ov=o(),name=f=>`data-st="names" data-to="${f.k}"`,l=heroLeft().map(f=>[f.label,L("Type it","Escribir"),name(f),L("The book still has our sample name.","El libro todavía tiene nuestro nombre de muestra.")]);
    if(asks()&&!GL.by)l.push(["Your own name","Type it",'data-st="names" data-to="by"',"So the parents know who it's from."]);
    if(!asks()){mustLeft(g,given).filter(f=>!l.some(x=>x[2]===name(f))).forEach(f=>l.push([f.label,L("Answer","Responder"),name(f),!given[f.k]?"":f.many&&manyOf(given[f.k]).length<f.many?L(`${f.many-manyOf(given[f.k]).length} more to pick`,`Faltan ${f.many-manyOf(given[f.k]).length}`):L("You picked that one twice.","La elegiste dos veces.")]));
      pickLeft(g).forEach(s=>l.push(s.ratio?[spotName(s,ov),L("Add a photo","Agregar foto"),`data-ph="${s.k}"`,""]:[spotName(s,ov),L("Answer","Responder"),`data-ws="${s.k}" data-name="${esc(spotName(s,ov))}" data-note="${esc(plain(fill(s.note,ov)))}" data-now="${esc(plain(fill(s.def,ov)))}"`,""]));}
    /* a photo without a head we can cut out (it can come in from the book helper): the page still shows the blank one */
    if(window.HHHeads)photoSpots(g).filter(s=>s.aim==="head").forEach(s=>{const p=HHPhotos.get(s.k),h=p&&HHHeads.now(p.url);if(h&&h.egg)l.push([spotName(s,ov),L("Another photo","Otra foto"),`data-phx="new" data-k="${s.k}"`,HHPhotos.why(h.egg)]);});
    if(!spell)l.push([L("Read the names, then tick the box","Lee los nombres y marca la casilla"),L("Show me","Mostrar"),'data-st="spell"',L("“Every name is spelled the way they spell it”","“Cada nombre está escrito como ellos lo escriben”")]);return l;};
  const leftRow=x=>`<li><button type="button" ${x[2]}><span><b>${esc(x[0])}</b>${x[3]?`<small>${esc(x[3])}</small>`:""}</span><i>${x[1]}</i></button></li>`;
  const goOk=()=>{LAST_GIVEN=given;const ms=document.getElementById("st-miss"),box=document.getElementById("st-pick");if(ms)ms.textContent="";if(!box)return;const l=missing(),ex=l.some(x=>/^data-ws|"names"/.test(x[2])&&!x[3]);box.hidden=!l.length;
    box.innerHTML=l.length?`<h2>${L(l.length>1?`${l.length} things left before you can go on`:"One thing left before you can go on",l.length>1?`Faltan ${l.length} cosas para seguir`:"Falta una cosa para seguir")}</h2><p class="notice">${ex?L("Where an answer is missing, the book still shows our example. Tap one to fill it in.","Donde falta una respuesta, el libro todavía muestra nuestro ejemplo. Toca una para llenarla."):L("Tap it, and we take you there.","Tócala y te llevamos ahí.")}</p><ul class="st-left">${l.map(leftRow).join("")}</ul>`:"";};
  /* takes them to the spot and marks it for a moment */
  const showSpot=(e,f)=>{if(!e)return;e.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});e.classList.remove("st-here");void e.offsetWidth;e.classList.add("st-here");if(f)f.focus({preventScroll:true});};
  const toSpell=()=>{const t=document.getElementById("st-ok");if(t)showSpot(t.closest("label"),t);};
  const toField=k=>{const h=k==="by"?document.getElementById("gl-by"):body.querySelector(`#st-names [data-k="${k}"],#st-names [data-pick="${k}"]`);if(!h)return;const w=h.closest(".fld");showSpot(w||h,h.type==="hidden"?w&&w.querySelector("button"):h);};
  /* the first page says which questions have to be answered, until they are */
  const marks=()=>{const f=document.getElementById("st-names");if(!f)return;const ks=new Set([...heroLeft(),...(asks()?[]:mustLeft(g,given))].map(x=>x.k));f.querySelectorAll("[data-k],[data-pick]").forEach(i=>{const w=i.closest(".fld");if(w)w.classList.toggle("need",ks.has(i.dataset.k||i.dataset.pick));});const by=document.getElementById("gl-by");if(by&&by.closest(".fld"))by.closest(".fld").classList.toggle("need",asks()&&!GL.by);};
  body.addEventListener("input",()=>queueMicrotask(marks));
  document.addEventListener("hh-photo",goOk);document.addEventListener("hh-heads",goOk);/* the heads are cut: now we know which photo has none */
  /* the number of players, changed under the open book (assets/team.js) */
  document.addEventListener("hh-size",e=>{given.Size=String(e.detail);if(full&&bk)bk.update();document.dispatchEvent(new Event("hh-photo"));});
  const freeBox=()=>`<details class="xtra" id="xtra"${g.team?" hidden":""}><summary><b>${quiet(g)?L("Big print","Letra grande"):isReady(g)?L("Free pages you can add","Páginas gratis que puedes agregar"):L("Free pages, already set up","Páginas gratis, ya listas")}</b><small>${quiet(g)?L("Free. Good for a copy that goes to somebody older.","Gratis. Para la copia de alguien mayor."):g.mustPics?L("A name poem, pattern pages from their favorite things and more. Tap to look or change any of them.","Un poema con el nombre, páginas con sus cosas favoritas y más. Toca para verlas o cambiarlas."):L("A name poem, pattern pages from their favorite things, the real-hero last page and more. Tap to look or change any of them.","Un poema con su nombre, páginas con sus cosas favoritas, la última página del verdadero protagonista y más. Toca para verlas o cambiarlas.")}</small></summary><div class="stack-lg xtra-in">
      ${npOk(g)?`<div class="panel stack np-box"><h2>${L("It opens with what the name means","Empieza con lo que significa el nombre")}</h2><p class="notice">${L("A free first spread on where the name comes from. Check it the way you check the spelling.","Las primeras dos páginas, gratis, sobre de dónde viene el nombre. Revísalas igual que revisas la ortografía.")}</p><div id="np-spread"></div>${NAME_KEYS[g.id].length===1?`<label class="fld"><span>${L("A line under it, like why the name was picked (optional, 140 characters)","Una línea abajo, como por qué escogieron el nombre (opcional, 140 caracteres)")}</span><textarea id="np-why" rows="2" maxlength="140" placeholder="${L("We named you after your great-grandpa, who also never sat still.","Te pusimos así por tu bisabuelo, que tampoco se estaba quieto nunca.")}">${esc(why)}</textarea></label>`:""}<label class="st-ok"><input type="checkbox" id="np-on"${np?" checked":""}> ${L("Put this page in the book","Poner esta página en el libro")}</label></div>`:""}
      <div class="panel bp-box"><label class="st-ok"><input type="checkbox" id="bp-on"${bigOn()?" checked":""}> <span>${ES?`<b>Letra grande, gratis.</b> Letra más grande y menos palabras en cada página, más fácil de leer sin lentes.${bigDefault(g,vars(g,given))?` <small>Ya está activada porque ${g.id==="two-sides"?"llevan mucho tiempo juntos":"este libro es para un abuelo o una abuela"}. Puedes quitarla cuando quieras.</small>`:""}`:`<b>Big print, free.</b> Larger type and fewer words on each page, easier to read without glasses.${bigDefault(g,vars(g,given))?` <small>Turned on because ${g.id==="two-sides"?"you've been together a long time":"this book is for a grandparent"}. Turn it off anytime.</small>`:""}`}</span></label></div>
      ${g.id==="two-sides"?wdBox():""}${quiet(g)?"":`${AC_KEY[g.id]?acBox():""}${patBox()}${lunar||!lnyOk(g)?"":lnyBox()}${o18Ok(g)?o18Box():""}${g.mustPics?"":rhBox()/* a birthday book shows the child themselves, not a drawn hero */}`}
      </div></details>`;
  /* ---------- the short start: names and a few taps, the finished book, and then what they feel like adding ---------- */
  const elseOn={};
  function whoHtml(f){const l=g.quick.who[f.k],v=String(given[f.k]||"").trim(),own=!!elseOn[f.k]||v!==""&&!l.includes(v),is=g.fields.find(x=>x.k===f.k+"Is");
    return `<div class="qk-who" data-who="${f.k}"><div class="fld"><span id="qk-${f.k}-l">${esc(f.label)}</span><div class="tapset" role="radiogroup" aria-labelledby="qk-${f.k}-l"><input type="hidden" data-pick="${f.k}">${l.map(x=>`<button type="button" role="radio" aria-checked="${!own&&x===v}" data-v="${esc(x)}">${esc(x)}</button>`).join("")}<button type="button" role="radio" aria-checked="${own}" data-v="">Somebody else</button></div></div>
      ${own?`<label class="fld"><span>The name to print</span><input type="text" data-k="${f.k}" id="qk-${f.k}" maxlength="${f.max||40}" autocomplete="off" placeholder="Auntie Rose, Papa, Nana" value="${esc(v)}"></label>${is?fieldHtml(Object.assign({},is,{label:"In the pictures, they are"}),given[is.k],"qk-"+is.k):""}`:""}</div>`;}
  function pickWho(k,v){const f=g.fields.find(x=>x.k===k),is=g.fields.find(x=>x.k===k+"Is");elseOn[k]=!v;given[k]=v;spell=false;if(is&&v)given[is.k]=is.opts.find(x=>/woman|mom/i.test(x)===/^(mom|grandma|auntie)/i.test(v))||is.def;
    const el=body.querySelector(`.qk-who[data-who="${k}"]`);el.outerHTML=whoHtml(f);const n=body.querySelector(`.qk-who[data-who="${k}"]`),t=!v&&n.querySelector("input[type=text]")||n.querySelector('[aria-checked="true"]');if(t)t.focus({preventScroll:true});peek();}
  function quickNames(){const F=g.quick.ask.map(k=>g.fields.find(f=>f.k===k)),n=F.filter(f=>!f.type&&!g.quick.who[f.k]).length;
    body.innerHTML=`<div class="panel stack st-card"><h1>${J(g,"Who's the star?","Who's it for?")}</h1><p class="notice">${from?`${esc(from)} has paid for this book. `:""}${F.length<2?"One name":n>1?"The names"+(F.length>n?" and a few taps":""):"One name and a few taps"}, and you see the whole book. That comes before any payment.</p>${mixNote(g,given)}
      ${g.peek!=null?`<div class="book st-peek" id="st-peek" aria-hidden="true"></div>`:""}<form class="fields" id="st-names" onsubmit="return false">${F.map((f,i)=>g.quick.who[f.k]?whoHtml(f):fieldHtml(f.type==="number"?Object.assign({},f,{def:""}):f,given[f.k],"s"+i)).join("")}</form>
      <p class="st-miss" id="st-miss" role="alert"></p><div class="st-nav"><button type="button" class="btn" data-st="next">Show me the book</button></div>${!window.HHEs||!HHEs.gifts[g.id]?"":`<p class="notice es-link"><a href="${location.pathname}?${(()=>{const q=new URLSearchParams(location.search);q.set("lang","es");return q;})()}" lang="es" hreflang="es">¿Lo quieres en español? Todo el libro en español, mismo precio.</a></p>`}</div>`;sibFields();peek();}
  /* says what is still open on the first screen, and goes there */
  function quickMiss(){const h=heroLeft()[0],t=twice(),ms=document.getElementById("st-miss"),k=h?h.k:t;if(!k){ms.textContent="";return false;}
    ms.textContent=h?`Still open: ${h.label.replace(/\?$/,"")}.`:`${given[t]} is in there twice. Pick somebody else for one of them.`;
    const x=body.querySelector(`#st-names [data-k="${k}"]`),y=x&&x.type!=="hidden"?x:body.querySelector(`[data-who="${k}"] button`)||x&&x.parentNode.querySelector("button");if(y)y.focus();return true;}
  /* what a detail changes: the first page (not the cover, if another shows it too) that reads or looks different with another answer */
  function pageWith(f){const b=gb(),alt=Object.assign({},given,{[f.k]:f.opts?f.opts.find(x=>x!==(given[f.k]||f.def)):f.type==="number"?String(+(given[f.k]||f.def)===f.max?f.min:f.max):"\u2022\u2022"}),b2=short(g,alt),o1=o(),o2=V(b2,alt),S=previewSpreads(b,o1),S2=previewSpreads(b2,o2),base=`${root}assets/books/${g.id}/`;
    let hit=null;for(let i=0;i<S.length;i++)for(let j=0;j<S[i].length;j++){if(S2[i]&&S2[i][j]&&storyPage(b,o1,S[i][j],base)!==storyPage(b2,o2,S2[i][j],base)){if(i)return S[i][j];hit=hit||S[i][j];}}return hit;}
  function detailPage(k){const el=document.getElementById("qk-page"),f=g.fields.find(x=>x.k===k);if(!el||!f)return;const p=pageWith(f);el.hidden=!p;if(!p)return;const b=gb();el.className=`book st-peek qk-page ${storyCls(b,p)} bk-${g.id}`;el.innerHTML=`<div class="spread one">${storyPage(b,o(),p,`${root}assets/books/${g.id}/`)}</div>`;storyFit(el);pageFit(el);}
  const details=()=>g.fields.filter(f=>kidIn(f,given)&&!g.quick.ask.includes(f.k)&&!(/Is$/.test(f.k)&&g.quick.who[f.k.slice(0,-2)]));
  const detailHtml=(f,i)=>fieldHtml(f.type==="number"?Object.assign({},f,{def:""}):f.type?f:Object.assign({},f,{def:oursLeft(g,given).includes(f)||told(given,f.k)&&!gb().quick.bare[f.k]?f.def:""}),given[f.k],"d"+i);
  const morePhotos=()=>photoSpots(g).slice().sort((a,b)=>(b.k==="ded")-(a.k==="ded"));
  function photoGrid(){const l=morePhotos(),n=l.filter(s=>HHPhotos.get(s.k)).length,v=o();
    return `<div class="qk-up"><label class="btn${n?" ghost":""}">${n?"Pick more photos":l.length>1?"Pick photos, a few at once if you like":"Pick a photo"}<input type="file" id="qk-files" accept="image/jpeg,image/png,image/webp" multiple></label></div>
     <p class="notice" id="qk-said" role="status">${n?"Tap a photo to move or zoom it. In the wrong place? Trade it with the next one.":`${l.length>1?`There is room for ${l.length}. We put them in, and you can move them after.`:"It goes in by itself, and you can move it after."} Photos stay on this device.`}</p>
     ${n?`<ul class="qk-pics">${l.map((s,i)=>{const p=HHPhotos.get(s.k),name=spotName(s,v);return `<li><button type="button" class="qk-pic${p?"":" empty"}" data-ph="${s.k}" aria-label="${esc(p?`Move or zoom the photo: ${name}`:`Add a photo: ${name}`)}" style="aspect-ratio:${s.ratio}">${p?`<img src="${esc(p.url)}" alt="">`:"<b>+</b>"}</button><b>${esc(name)}</b>${p&&p.level?`<small class="ph-say" data-level="${p.level}">${esc(p.text)}</small>`:""}${p?`<span class="qk-acts">${l.length>1?`<button type="button" class="linkish" data-trade="${i}">Trade with next</button>`:""}<button type="button" class="linkish" data-phx="out" data-k="${s.k}">Take out</button></span>`:""}</li>`;}).join("")}</ul>`:""}`;}
  function quickSays(){const el=document.getElementById("st-names-list");if(!el)return;const n=g.fields.filter(f=>!f.type&&told(given,f.k)&&(g.quick.ask.includes(f.k)?askNow().includes(f):true)),us=oursLeft(g,given);
    el.innerHTML=n.map(f=>`<div><dt>${esc(f.label)}</dt><dd>${esc(String(given[f.k]).trim())}</dd></div>`).join("");
    const u=document.getElementById("qk-ours");u.hidden=!us.length;u.innerHTML=us.length?`Also in the story, and ours: ${us.map(f=>`“${esc(f.def)}”`).join(", ")}. <button type="button" class="linkish" data-open="qk-details">Change ${us.length>1?"them":"it"}</button>`:"";
    const sm=(id,t)=>{const x=document.querySelector(`#${id} summary small`);if(x)x.textContent=t;};
    sm("qk-details",details().filter(f=>told(given,f.k)&&given[f.k]!==f.def).map(f=>given[f.k]).join(", "));if(!spots)return;const p=photoSpots(g).filter(s=>HHPhotos.get(s.k)).length,w=wordSpots(g).filter(s=>HHPhotos.words(s.k).trim()).length;sm("qk-photos",p?`${p} in the book`:"");sm("qk-words",w?`${w} of your own`:"");}
  const kidName2=()=>g.siblings?"your family":firstName(o()[(heroKeys(g,o())[0])]||"")||"your family";
  function quickBook(){const D=details(),W=spots?wordSpots(g):[],PH=spots?photoSpots(g):[],fold=(id,t)=>`<details class="panel" id="${id}"><summary><b>${t}</b><small></small></summary><div class="stack qk-in"></div></details>`;
    body.innerHTML=`<div class="stack-lg"><div class="stack"><h1 class="st-h">Here it is: <i id="st-title"></i></h1><p class="lede">Every page, finished. This is the book we print. You see it again before it goes to print, and one round of changes is free.</p></div>
      ${from?`<div class="panel stack"><h2>Your first page</h2><p class="notice">Your book is a gift from ${esc(from)}, so their thank-you goes on the first page.</p>${bizDedHtml(from,bded,"")}</div>`:""}
      <div id="st-book" class="book" tabindex="0" aria-label="Your book"></div>
      ${(window.HHSpineBook=g,spineBox(g))}
      <div class="panel stack st-spell"><h2>Check the spelling</h2><p class="notice">A name can't be fixed once the book is printed. Read each one out loud.</p><dl class="st-names" id="st-names-list"></dl>
      <label class="st-ok"><input type="checkbox" id="st-ok"${spell?" checked":""}> Every name is spelled the way they spell it</label><p class="notice" id="qk-ours"></p></div>
      ${g.story?`<p class="notice st-story">${esc(plain(fill(g.story,V(g,given))))}</p>`:""}<div class="panel stack" id="st-pick" hidden></div>
      <div class="stack"><div class="st-nav"><button type="button" class="btn ghost" data-st="names">Change the names</button><button type="button" class="btn" data-st="next" id="st-go">Love it, keep going</button></div><p class="st-miss" id="st-miss" role="alert"></p></div>
      <div class="stack qk-more"><h2>Want to put more of ${esc(kidName2())} in it?</h2><p class="notice">${needs?"One photo is part of the story. The rest is optional.":"All optional. The book is finished without it."}</p>
      ${PH.length?fold("qk-photos",PH.length>1?"Your photos":"Your photo"):""}${D.length?fold("qk-details","Small details"):""}${W.length?fold("qk-words","Your own words"):""}</div>
      ${freeBox()}</div>`;
    showBook();quickSays();}
  /* a box is filled when it's opened */
  if(Q){body.addEventListener("toggle",e=>{const d=e.target,i=d.open&&d.matches("details")&&d.querySelector(":scope>.qk-in:empty");if(!i)return;
      if(d.id==="qk-photos")i.innerHTML=photoGrid();
      else if(d.id==="qk-words"){i.innerHTML="<div></div>";photoPanel(i.firstChild,Object.assign({},gb(),{spots:gb().spots.filter(s=>s.max)}),given);}
      else{i.innerHTML=`<p class="notice">Leave anything as it is. The page shows what each one changes.</p><div id="qk-page" aria-hidden="true"></div><div class="fields">${details().map(detailHtml).join("")}</div>`;detailPage(details()[0].k);}},true);
    let wait=0;const soon=()=>{clearTimeout(wait);wait=setTimeout(()=>{if(steps[step]==="Your book")redraw();},250);};
    /* the same page stays open when something changes */
    const redraw=()=>{const el=document.getElementById("st-book"),at=+el.dataset.at||0,h=el.offsetHeight;el.style.minHeight=h+"px";showBook();for(let i=0;i<at;i++)el.onkeydown({key:"ArrowRight"});el.style.minHeight="";quickSays();};
    body.addEventListener("input",e=>{const t=e.target,k=t.dataset&&t.dataset.k,ms=document.getElementById("st-miss");if(ms)ms.textContent="";if(t.dataset&&t.dataset.pick){pickWho(t.dataset.pick,t.value);return;}
      if(k&&t.closest("#qk-details")){given[k]=t.value;const f=g.fields.find(x=>x.k===k);if(!f.type){spell=false;const b=document.getElementById("st-ok");if(b)b.checked=false;}detailPage(k);soon();}},true);
    body.addEventListener("focusin",e=>{const k=e.target.closest("#qk-details .fld");if(k){const i=k.querySelector("[data-k]");if(i)detailPage(i.dataset.k);}});
    body.addEventListener("click",async e=>{const p=e.target.closest("[data-open]");if(p){const d=document.getElementById(p.dataset.open);d.open=true;d.scrollIntoView({block:"start"});return;}
      const b=e.target.closest("[data-trade]");if(!b)return;const l=morePhotos(),i=+b.dataset.trade,a=l[i],z=l[(i+1)%l.length],A=HHPhotos.get(a.k),Z=HHPhotos.get(z.k);if(!A)return;const fa=A.file,fz=Z&&Z.file;await HHPhotos.place(z,fa);if(fz)await HHPhotos.place(a,fz);else HHPhotos.remove(a.k);});
    body.addEventListener("change",async e=>{if(e.target.id!=="qk-files")return;const l=[...e.target.files],free=morePhotos().filter(s=>!HHPhotos.get(s.k));let bad=0,left=0;for(const f of l){if(!free.length){left++;continue;}const s=free.shift();try{await HHPhotos.place(s,f);}catch(x){bad++;free.unshift(s);}}
      const m=document.getElementById("qk-said");if(m&&(bad||left))m.textContent=(bad?`${bad} of those couldn't be opened. Try a JPEG or PNG. `:"")+(left?`The book is full, so ${left} stayed out. Take one out to make room.`:"");});
    document.addEventListener("hh-photo",()=>{const i=document.querySelector("#qk-photos .qk-in");if(!document.getElementById("st-names-list"))return;if(i&&i.innerHTML)i.innerHTML=photoGrid();soon();});}
  function render(){
    const name=steps[step];
    bar.innerHTML=steps.map((s,i)=>`<li${i===step?' aria-current="step"':""}${i<step?' class="done"':""}>${i<step?`<button type="button" data-go="${i}" aria-label="${esc(L(`Go back to ${s}`,`Volver a ${SN[s]||s}`))}">`:""}<span>${i+1}</span>${esc(ES?SN[s]:s)}${i<step?"</button>":""}</li>`).join("");
    if(name==="One photo")gatherStep(body,g,list,GL);
    else if(name==="Names"&&Q)quickNames();
    else if(name==="Your book"&&Q)quickBook();
    else if(name==="Names"&&asks())GL.names(body,g.fields.map((f,i)=>heroKeys(g,o()).includes(f.k)?fieldHtml(f,given[f.k],"s"+i):"").join(""),g.fields.map((f,i)=>f.k==="GiverSkin"?fieldHtml(Object.assign({},f,{label:"Your skin",note:"One page shows your hands."}),given[f.k],"s"+i):"").join(""));
    else if(name==="Names"){body.innerHTML=`<div class="panel stack st-card"><h1>${L(J(g,"Who's the star?","Who's it for?"),"¿Para quién es?")}</h1><p class="notice">${GL&&GL.fill?"Check the name, and add what only you know. Next you see it all in the book.":from?L(`${esc(from)} has paid for this book. `,`${esc(from)} ya pagó este libro. `):""}${GL&&GL.fill?"":L("Type the real names. Next you see them in the book, before any price or payment."+J(g," Save the full middle name for when somebody's in trouble.",""),"Escribe los nombres reales. Luego los ves en el libro, antes de cualquier precio o pago.")}</p>
      ${g.peek!=null?`<div class="book st-peek" id="st-peek" aria-hidden="true"></div>`:""}${g.trio?`<div class="fam-sw" id="st-fam"><p><b>${L("Who are the kids?","¿Quiénes son los niños?")}</b></p><div class="fam-row"></div><div class="fam-out"></div></div>`:""}<form class="fields" id="st-names" onsubmit="return false">${g.fields.map((f,i)=>fieldHtml(f,given[f.k],"s"+i)).join("")}</form>
      <div class="st-nav">${list?`<button type="button" class="btn ghost" data-st="back">Back</button>`:""}<button type="button" class="btn" data-st="next">${slots||spots&&!list||g.artUp?L("Next","Siguiente"):L("Show me the book","Muéstrame el libro")}</button></div>${ES||!window.HHEs||!HHEs.gifts[g.id]?"":`<p class="notice es-link"><a href="${location.pathname}?${(()=>{const q=new URLSearchParams(location.search);q.set("lang","es");return q;})()}" lang="es" hreflang="es">¿Lo quieres en español? Todo el libro en español, mismo precio.</a></p>`}</div>`;if(g.trio)trioSwitch(g,given,document.getElementById("st-fam"),document.getElementById("st-names"));peek();}
    else if(name==="Photos and words"){body.innerHTML=`<div class="panel stack st-card"><h1>${g.own?g.tales?L("The stories and the photos","Las historias y las fotos"):g.team?HHTeam.kind(g).head:g.crowd?"The notes and the photos":g.mem?L("The memories and the photos","Los recuerdos y las fotos"):g.plot?L("Put your own photos and words in it","Pon tus propias fotos y palabras"):L("Your answers and photos","Sus respuestas y fotos"):L("Put your own photos and words in it","Pon tus propias fotos y palabras")}</h1><p class="notice">${g.own?L("Fill in as many as you like, or skip ahead. You can also do this later: tap any photo or any underlined words in the book.","Llena las que quieras, o sigue adelante. También puedes hacerlo después: toca cualquier foto o las palabras subrayadas en el libro."):L(((g.spots||[]).some(s=>s.ratio&&s.must)?"The photos marked as needed are part of the story. The rest is optional. ":"All optional, and in the order they come up in the story. ")+"You can also do this later: tap any photo or any underlined words in the book."+J(g," Nobody's hair has to be combed.",""),((g.spots||[]).some(s=>s.ratio&&s.must)?"Las fotos marcadas son parte del cuento. Lo demás es opcional. ":"Todo es opcional, y va en el orden del cuento. ")+"También puedes hacerlo después: toca cualquier foto o las palabras subrayadas en el libro.")}</p>${sideNote?`<p class="side-in-note" role="status">${sideNote}</p>`:""}<div id="ph-panel"></div>
      <div class="st-nav"><button type="button" class="btn ghost" data-st="back">${L("Back","Atrás")}</button><button type="button" class="btn" data-st="next">${L("Show me the book","Muéstrame el libro")}</button></div></div>`;photoPanel(document.getElementById("ph-panel"),g,given);}
    else if(name==="Photos"){body.innerHTML=`<div class="panel stack st-card"><h1>${L("Add a few photos","Agrega unas fotos")}</h1><p class="notice">${L(`Optional. Add up to ${slots} and they go straight onto the photo pages, with crayon doodles around them. You can add or swap photos later. On this test site they stay on your device. Nothing is uploaded.`,`Opcional. Agrega hasta ${slots} y van directo a las páginas de fotos, con dibujitos en crayón alrededor. Puedes agregar o cambiar fotos después. En este sitio de prueba se quedan en tu dispositivo. No se sube nada.`)}</p>
      <div class="upl"><label class="btn ghost">${L("Add photos","Agregar fotos")}<input type="file" id="st-files" accept="image/jpeg,image/png,image/webp,image/gif" multiple></label></div><p class="notice" id="st-fn" aria-live="polite">${files.length?fileNote():""}</p>
      <div class="st-nav"><button type="button" class="btn ghost" data-st="back">${L("Back","Atrás")}</button><button type="button" class="btn" data-st="next">${L("Show me the book","Muéstrame el libro")}</button></div></div>`;}
    else if(name==="Their art")artStep();
    else if(name==="Your book"){body.innerHTML=`<div class="stack-lg"><div class="stack"><h1 class="st-h">${L("Here it is:","Aquí está:")} <i id="st-title"></i></h1><p class="lede">${asks()?`${g.unborn?`Turn the pages. The name goes where it says Baby, and the face goes in the hood. Once the parents add them, you see every finished page before it prints.`:`Turn the pages. Every + is a place for ${esc(GL.kid())}'s photo. Once the parents add it, you see every finished page before it prints.`}`:GL&&GL.fill?`Turn the pages. This is the book we print, page for page, and ${esc(GL.by||"the giver")} sees every page again before it goes to print.`:ES?`Pasa las páginas${files.length?". Ya están tus fotos":""}. Lo que ves aquí es el libro que imprimimos, página por página. Vas a ver cada página otra vez antes de imprimir, y puedes cambiar lo que quieras una vez gratis.`:`Turn the pages${files.length?". Your photos are in":""}. What you see here is the book we print, page for page. You'll see every page again before it goes to print, and you can change anything once for free.`}</p></div>
      ${bedOk(g)?bedBox():""}
      ${from?`<div class="panel stack"><h2>${L("Your first page","Tu primera página")}</h2><p class="notice">${L(`Your book is a gift from ${esc(from)}, so their thank-you goes on the first page.`,`Tu libro es un regalo de ${esc(from)}, así que su agradecimiento va en la primera página.`)}</p>${bizDedHtml(from,bded,"")}</div>`:""}
      <div id="st-book"${full?"":` class="book" tabindex="0" aria-label="${L("Your book","Tu libro")}"`}></div>
      ${asks()?"":(window.HHSpineBook=g,spineBox(g))}
      ${list&&!asks()?`<details class="xtra ga-more"><summary><b>Add more photos, or your own words</b><small>Only if you like. The book is complete without them.</small></summary><div class="stack xtra-in" id="ph-panel"></div></details>`:""}${GL&&(GL.fill||GL.ask)?"":freeBox()}
      <div class="panel stack st-spell"><h2>${L("Check the spelling","Revisa la ortografía")}</h2><p class="notice">${L("A name can't be fixed once the book is printed. Read each one out loud."+J(g," Then ask the person who picked it.",""),"Un nombre no se puede corregir una vez impreso el libro. Lee cada uno en voz alta.")}</p>
      <dl class="st-names">${g.fields.filter(f=>(!asks()||!g.unborn&&heroKeys(g,o()).includes(f.k))&&f.type!=="select"&&(SHOP||f.type!=="number")&&!(f.min&&f.sibling&&+f.min>+(o().SibCount||3))).map(f=>`<div${String(given[f.k]||"").trim()?"":` class="${heroKeys(g,o()).includes(f.k)?"todo":"ours"}"`}><dt>${esc(f.label)}</dt><dd>${String(given[f.k]||"").trim()?esc(String(given[f.k]).trim()):`${esc(f.def)}<small>${heroKeys(g,o()).includes(f.k)?L("our sample name","nombre de muestra"):L("ours, not changed","el nuestro, sin cambios")}</small>`}</dd></div>`).join("")}${asks()?`<div${GL.by?"":` class="todo"`}><dt>From</dt><dd>${GL.by?esc(GL.by):"<small>your name is missing</small>"}</dd></div>`:""}</dl>${g.team?`<div id="st-team"></div>`:""}
      <label class="st-ok"><input type="checkbox" id="st-ok"${spell?" checked":""}> ${L("Every name is spelled the way they spell it","Cada nombre está escrito como ellos lo escriben")}</label></div>
      ${g.story?`<p class="notice st-story">${esc(plain(fill(g.story,V(g,given))))}</p>`:""}<div class="panel stack" id="st-pick" hidden></div><div class="st-nav"><button type="button" class="btn ghost" data-st="names">${asks()&&g.unborn?"Change your name":L("Change the names","Cambiar los nombres")}</button><button type="button" class="btn" data-st="next" id="st-go">${L("Love it, keep going","Me encanta, sigamos")}</button></div><p class="st-miss" id="st-miss" role="alert"></p></div>`;
      if(list&&!asks())photoPanel(document.getElementById("ph-panel"),g,given);document.getElementById("st-book").classList.toggle("bigprint",bigOn());
      const npEl=document.getElementById("np-spread");if(npEl)npEl.innerHTML=namePageHtml(g,o(),why.trim());
      if(g.team){const t=document.getElementById("st-team"),draw=()=>{if(!t.isConnected){document.removeEventListener("hh-photo",draw);return;}t.innerHTML=HHTeam.names(o(),g);};document.addEventListener("hh-photo",draw);draw();}
      showBook();}
    else checkout();
    marks();
  }
  body.addEventListener("click",e=>{const rm=e.target.closest("[data-rm]");if(rm){const a=arts.splice(+rm.dataset.rm,1)[0];if(a){if(a===front)front=null;URL.revokeObjectURL(a.url);if(a.before)URL.revokeObjectURL(a.before);}artStep();return;}
    const ed=e.target.closest("[data-ed]");if(ed){const i=+ed.dataset.ed,a=arts[i];artEditor(a,i+1,r=>{if(r&&arts[i]===a){URL.revokeObjectURL(a.url);arts[i]=r;if(front===a)front=r;}if(steps[step]==="Their art")artStep();},capCtx());return;}
    const tn=e.target.closest("[data-tone]");if(tn){capTone=tn.dataset.tone;document.getElementById("cap-tone").outerHTML=toneRow();return;}
    const fun=e.target.closest("[data-fun]");if(fun){const i=+fun.dataset.fun,c=capOf(arts[i],i);if(!(c.words||"").trim()){const r=fun.closest(".aw-cap");r.querySelector(".aw-hint").textContent=L("Type a few words first. What is it, or what did they say about it?","Primero escribe unas palabras. ¿Qué es, o qué te contaron?");r.querySelector("[data-aw]").focus();return;}c.open=true;c.from=0;redrawCap(i);return;}
    const mo=e.target.closest("[data-more]");if(mo){const i=+mo.dataset.more,c=capOf(arts[i],i);c.from=(c.from||0)+3;const r=redrawCap(i),f=r.querySelector("[data-id]:nth-of-type(2)");if(f)f.focus({preventScroll:true});return;}
    const cp=e.target.closest("[data-cap]");if(cp){const i=+cp.dataset.cap,c=capOf(arts[i],i),v=versions(arts[i],i).list.find(x=>x.id===cp.dataset.id);if(v){c.title=v.title;c.note=v.note;c.pick=v.id;c.set=true;c.open=false;const t=redrawCap(i).querySelector("input");if(t&&matchMedia("(pointer:fine)").matches)t.focus({preventScroll:true});}return;}
    const sd=e.target.closest("[data-said]");if(sd){const i=+sd.dataset.said;arts[i].cap.saidOpen=true;const f=redrawCap(i).querySelector('[data-f="said"]');if(f)f.focus();return;}
    const ag=e.target.closest("[data-again]");if(ag){const i=+ag.dataset.again,c=arts[i].cap;Object.assign(c,{words:"",title:"",note:"",said:"",set:false,pick:null,open:false,saidOpen:false});const f=redrawCap(i).querySelector("input");if(f)f.focus({preventScroll:true});return;}const xl=e.target.closest("[data-xlang]");if(xl){e.preventDefault();xlang=xl.dataset.xlang;checkout();return;}const b=e.target.closest("[data-st]");if(!b)return;const a=b.dataset.st;
    if(a==="next"){if(Q&&steps[step]==="Names"){const m=quickMiss();if(m)return;}if(b.id==="st-go"){const m=missing();if(m.length){document.getElementById("st-miss").textContent=L("Still missing: ","Todavía falta: ")+m.slice(0,3).map(x=>x[0].replace(/\?$/,"")).join("; ")+(m.length>3?L(`, and ${m.length-3} more`,` y ${m.length-3} más`):"")+".";if(m.length===1&&!spell)toSpell();else{const x=document.getElementById("st-pick");showSpot(x,x.querySelector("button"));}return;}}go(step+1);}else if(a==="ask"){GL.on();go(steps.indexOf("Names"));}else if(a==="photo"){GL.off();go(0);}else if(a==="askout"){Object.keys(HHPhotos.order().photos).forEach(k=>HHPhotos.remove(k));GL.on();go(steps.indexOf("Names"));}else if(a==="back")go(step-1);else if(a==="names"){go(steps.indexOf("Names"));if(b.dataset.to)toField(b.dataset.to);}else if(a==="spell")toSpell();else if(a==="words"||a==="art"){const i=steps.indexOf(a==="art"?"Their art":"Photos and words");go(i<0?steps.indexOf("Your book"):i);}});
  if(g.bulk)HHTeam.steps(body,()=>fam,n=>{fam=famClamp(n);checkout();});
  body.addEventListener("input",e=>{const aw=e.target.dataset;if(aw&&aw.aw!==undefined){const i=+aw.aw,c=capOf(arts[i],i);c.words=e.target.value;typed(c);const w=e.target.closest(".aw-cap");w.querySelector(".aw-hint").textContent="";if(c.open){c.open=false;const op=w.querySelector(".aw-opts");if(op)op.remove();}return;}if(aw&&aw.ae!==undefined){const c=arts[+aw.ae].cap;c[aw.f]=e.target.value;if(aw.f!=="said")c.set=true;return;}const k=e.target.dataset&&e.target.dataset.k;if(k&&e.target.closest("#st-names")){given[k]=e.target.value;/* an answer picked from a list has no spelling to check again */const f=g.fields.find(x=>x.k===k);if(!f||f.type!=="select")spell=false;peek();}if(e.target.id==="st-hero2"){hero2=e.target.value;payLink();}if(e.target.dataset&&e.target.dataset.ac!==undefined){acl[+e.target.dataset.ac]=e.target.value.slice(0,40);document.getElementById("ac-prev").innerHTML=acHtml(acW(),acL(),acl);payLink();}if(e.target.id==="bed-names"){gnames=e.target.value.slice(0,200);showBook();}if(e.target.id==="bed-pet"){gpet=e.target.value.slice(0,30);showBook();}if(e.target.id==="o18-from"||e.target.id==="o18-text"){if(e.target.id==="o18-from")o18f=e.target.value.slice(0,40);else o18t=e.target.value.slice(0,600);document.getElementById("o18-prev").innerHTML=o18Html(o()[O18_HERO[g.id]]||"",o18f.trim(),o18t.trim());payLink();}if(e.target.id==="lny-wish"){lwish=e.target.value.slice(0,200);document.getElementById("lny-wp").innerHTML=lnyWishHtml(rhWho(g,o())||g.name,lwish.trim());}if(e.target.id==="np-why"){why=e.target.value.slice(0,140);document.getElementById("np-spread").innerHTML=namePageHtml(g,o(),why.trim());}});
  body.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset&&e.target.dataset.aw!==undefined){e.preventDefault();e.target.closest(".aw-cap").querySelector("[data-fun]").click();}});
  body.addEventListener("change",e=>{const t=e.target;
    if(t.name==="aw-front"){front=arts[+t.value];return;}
    if(t.id==="st-art"){const l=[...t.files].filter(x=>!x.type||/^image\//.test(x.type));t.value="";if(l.length&&!artBusy)addArt(l);}
    else if(t.id==="st-files"){files=[...t.files].filter(x=>/^image\//.test(x.type)).slice(0,slots);document.getElementById("st-fn").textContent=files.length?fileNote():"";}
    else if(t.name==="bed"){bed=t.value==="1";document.getElementById("bed-box").outerHTML=bedBox();showBook();}
    else if(t.id==="lny-on"){lnyc=t.checked;document.getElementById("lny-box").outerHTML=lnyBox();const cv=document.getElementById("lny-cv");if(cv)cv.innerHTML=lnyAnyCover(bookTitle(),"");}
    else if(t.id==="rh-on")rh=t.checked;
    else if(t.id==="ac-on"){ac=t.checked;document.getElementById("ac-box").outerHTML=acBox();payLink();}
    else if(t.id==="wd-in"){const v=t.value,m=document.getElementById("wd-msg");if(!v){wd="";m.textContent="";}else if(wdOk(v)){wd=v;m.textContent=L(`On the cover: ${wdText(wd)}`,`En la portada: ${wdText(wd)}`);}else{wd="";m.textContent=L("Pick a date between 1940 and two years from now.","Escoge una fecha entre 1940 y dentro de dos años.");}showBook();payLink();}
    else if(t.id==="pat-on"){pat=t.checked;document.getElementById("pat-box").outerHTML=patBox();payLink();}
    else if(t.name==="pat-fav"){const m=document.getElementById("pat-msg");m.textContent="";
      if(t.checked&&pfav.length>=3){t.checked=false;m.textContent=L("Up to three. Unpick one first.","Hasta tres. Quita uno primero.");return;}
      if(!t.checked&&pfav.length<=1){t.checked=true;m.textContent=L("Keep at least one, or turn pattern pages off above.","Deja al menos uno, o quita las páginas con diseño arriba.");return;}
      pfav=t.checked?[...pfav,t.value]:pfav.filter(k=>k!==t.value);document.getElementById("pat-prev").innerHTML=patPrev();payLink();}
    else if(t.name==="pat-pal"){ppal=t.value;document.getElementById("pat-box").outerHTML=patBox();payLink();}
    else if(t.id==="o18-on"){o18=t.checked;document.getElementById("o18-box").outerHTML=o18Box();}
    else if(t.id==="rh-file"){const f=[...t.files].find(x=>/^image\//.test(x.type));if(f){const put=u=>{if(rhUrl)URL.revokeObjectURL(rhUrl);rhUrl=u;rh=true;const b=document.getElementById("rh-box");if(b)b.outerHTML=rhBox();};t.value="";if(window.HHPhotos)HHPhotos.fit({ratio:1,inch:3.6},f,p=>put(p.url));else put(URL.createObjectURL(f));}}
    else if(t.id==="np-on")np=t.checked;
    else if(t.id==="bp-on"){big=t.checked;document.getElementById("st-book").classList.toggle("bigprint",big);if(full&&bk)bk.update();}
    else if(t.id==="st-ok"){spell=t.checked;goOk();}
    else if(t.dataset&&t.dataset.x){xo[t.dataset.x]=t.checked;checkout();}
    else if(t.name==="ed"){ed=t.value;checkout();}else if(t.id==="st-away"){away=t.checked;checkout();document.getElementById("st-away").focus();}else if(t.name==="two"){two=t.value;checkout();if(two==="hero"){const h=document.getElementById("st-hero2");if(h&&!h.value)h.focus();}}
    else if(t.dataset&&t.dataset.k&&t.closest("#st-names"))given[t.dataset.k]=t.value;});
  /* keep the book for later: once they typed, picked or added something, never for a gift link, a client's book or an art book (its pictures aren't kept) */
  if(window.HHDraft&&!ES&&!from&&!g.artUp&&!qs.has("hint")){const was=JSON.stringify(given),at0=step;let dt=0;if(left){const i=steps.indexOf(left.step==="Checkout"?"Your book":left.step);if(i>=0)step=i;}
    const keep=()=>{if(GL&&(GL.fill||GL.asked||asks()))return;const photo=spots&&Object.keys(HHPhotos.order().photos).length>0;if(!left&&!photo&&JSON.stringify(given)===was&&step===at0)return;
        const k=NM.star(g),who=k?String(given[k]||"").trim():"",told={};Object.keys(given).forEach(k=>{if(given[k]!==undefined&&given[k]!==null)told[k]=String(given[k]);});
        HHDraft.save({gift:g.id,given:told,step:steps[step],who,title:lastTitle||g.name,photo});},
      soon=()=>{clearTimeout(dt);dt=setTimeout(keep,300);};
    ["input","change","click"].forEach(n=>document.addEventListener(n,soon));document.addEventListener("hh-photo",soon);document.addEventListener("hh-size",soon);addEventListener("pagehide",()=>{if(dt){clearTimeout(dt);keep();}});}
  render();
}

/* ---------- The art calendar (calendar.html): 12 of their pieces, one a month. Their name is the only thing to type. ---------- */
const MONTHS_EN=["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_ES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const monthName=m=>ES?MONTHS_ES[m]:MONTHS_EN[m];
/* the month grid, Sunday first */
function calGrid(y,m){const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),cells=[];
  for(let i=0;i<first;i++)cells.push("");for(let d=1;d<=days;d++)cells.push(d);while(cells.length%7)cells.push("");
  const wk=ES?["D","L","M","M","J","V","S"]:["S","M","T","W","T","F","S"];
  return `<table class="cal-grid"><caption>${esc(monthName(m))} ${y}</caption><thead><tr>${wk.map(w=>`<th scope="col">${w}</th>`).join("")}</tr></thead><tbody>${cells.reduce((r,c,i)=>(i%7?r[r.length-1].push(c):r.push([c]),r),[]).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;}
const CAL_SAMPLE=["kidShip","kidCat","kidDino","kidHouse","kidFamily"];
function calendar(){
  if(document.body.dataset.page!=="calendar")return;
  const app=document.getElementById("app"),qs=new URLSearchParams(location.search),now=new Date();
  const starts=[0,1,2,3].map(i=>{const d=new Date(now.getFullYear(),now.getMonth()+1+i,1);return [d.getFullYear(),d.getMonth()];});
  let name=(qs.get("Kid")||"").slice(0,40),start=0,arts=[],bad=0,busy=false;
  const kid=()=>name.trim()||"Maya";
  const monthArt=i=>arts.length?`<img src="${arts[i%arts.length].url}" alt="${esc(L(`Piece ${i%arts.length+1}`,`Dibujo ${i%arts.length+1}`))}">`:fillSvg(art(CAL_SAMPLE[i%CAL_SAMPLE.length]));
  const cover=()=>{const [y,m]=starts[start],e=new Date(y,m+11,1),cap=s=>s.slice(0,1).toUpperCase()+s.slice(1),span=m===0?String(y):`${cap(monthName(m))} ${y} ${L("to","a")} ${monthName(e.getMonth())} ${e.getFullYear()}`;
    return `<div class="cal-m cal-cover"><div class="cal-art">${monthArt(0)}</div><div class="cal-ttl"><b>${esc(ES?`El año de ${kid()} en dibujos`:`${kid()}\u2019s Year in Art`)}</b><small>${esc(span)}</small></div></div>`;};
  const months=()=>Array.from({length:12},(_,i)=>{const [y0,m0]=starts[start],d=new Date(y0,m0+i,1);return `<div class="cal-m"><div class="cal-art">${monthArt(i)}</div>${calGrid(d.getFullYear(),d.getMonth())}</div>`;}).join("");
  const note=()=>busy?L(`Cleaning up ${arts.length} so far…`,`Limpiando ${arts.length} hasta ahora…`):!arts.length?L("These are sample drawings until you add theirs.","Estos son dibujos de muestra hasta que agregues los suyos."):(arts.length<12?L(`${arts.length} of 12 picked. Months without one repeat the first pieces, so pick ${12-arts.length} more if you have them.`,`${arts.length} de 12. Los meses sin dibujo repiten los primeros, así que escoge ${12-arts.length} más si los tienes.`):L("12 of 12 picked, one for each month.","12 de 12, uno para cada mes."))+(arts.some(a=>a.small)?L(" Small photos may print soft, so retake them closer if you can."," Las fotos pequeñas pueden salir borrosas, así que tómalas más de cerca si puedes."):"")+(bad?L(` ${bad} couldn't be read. Try a JPEG or PNG.`,` ${bad} no se pudo leer. Prueba con un JPEG o PNG.`):"");
  function draw(){
    document.getElementById("cal-prev").innerHTML=cover()+months();
    document.getElementById("cal-n").textContent=note();
    const pick=document.getElementById("cal-pick");if(pick)pick.textContent=arts.length?L("Change the photos","Cambiar las fotos"):L("Choose 12 photos","Escoger 12 fotos");
    document.getElementById("cal-book").href=`${root}start.html?gift=fridge-gallery&cal=1${name.trim()?"&Kid="+encodeURIComponent(name.trim()):""}${ES?"&lang=es":""}`;}
  app.innerHTML=`<div class="wrap">
   <section class="stack" style="padding-bottom:12px"><span class="eyebrow">${L("My First Art Book Calendar","El calendario de Mi primer libro de arte")}</span><h1>${L("A year of their art on the wall.","Un año de sus dibujos en la pared.")}</h1>
    <p class="lede">${L("Twelve of their drawings, one for each month, with their name on the cover. Type their name, tap a start month, pick the photos. Stopping at twelve is the hard part.","Doce de sus dibujos, uno para cada mes, con su nombre en la portada. Escribe su nombre, toca el mes para empezar, escoge las fotos. Listo.")}</p>
    <p class="offer-line"><b>${L(`${money(CAL_SOLO)} on its own, or ${money(CAL)} added to My First Art Book.`,`${money(CAL_SOLO)} solo, o ${money(CAL)} si lo agregas a Mi primer libro de arte.`)}</b> ${L("11 × 8.5 in, wire-bound to hang. It ships in its own box.","De 11 × 8.5 in, con espiral para colgar. Llega en su propia caja.")}</p><figure class="p-photo cal-photo" style="margin:0">${img("calendar",L("A wall calendar of a child\u2019s art hanging in a kitchen, open to a crayon sun wearing sunglasses, above the matching My First Art Book","Un calendario de pared con dibujos de un niño colgado en la cocina, abierto en un sol de crayón con lentes, sobre Mi primer libro de arte"))}</figure></section>
   <section class="panel stack cal-setup" style="padding-top:20px">
    <div class="fields"><label class="fld"><span>${L("Artist's name","Nombre del artista")}</span><input type="text" id="cal-name" maxlength="40" autocomplete="off" placeholder="Maya" value="${esc(name)}"></label></div>
    <div class="fld"><span id="cal-sl">${L("Starts in","Empieza en")}</span><div class="tapset" role="radiogroup" aria-labelledby="cal-sl"><input type="hidden" id="cal-start" value="0">${starts.map(([y,m],i)=>`<button type="button" role="radio" aria-checked="${i===start}" data-v="${i}">${esc(monthName(m).slice(0,1).toUpperCase()+monthName(m).slice(1))} ${y}</button>`).join("")}</div></div>
    <div class="upl"><label class="btn"><span id="cal-pick">${L("Choose 12 photos","Escoger 12 fotos")}</span><input type="file" id="cal-file" accept="image/*" multiple></label></div>
    <p class="notice" id="cal-n" aria-live="polite"></p>
    <p class="notice small">${L("Each photo is color-corrected so the paper looks white. On this test site the photos stay on your device. Nothing is uploaded.","Cada foto se corrige de color para que el papel se vea blanco. En este sitio de prueba las fotos se quedan en tu dispositivo. No se sube nada.")}</p></section>
   <section class="stack"><h2>${L("Your calendar","Tu calendario")}</h2><div class="cal-prev" id="cal-prev"></div></section>
   <section><div class="st-nav cal-nav"><a class="btn ghost" id="cal-book" href="#">${L(`Add it to My First Art Book, ${money(CAL)}`,`Agrégalo a Mi primer libro de arte, ${money(CAL)}`)}</a><a class="btn" href="#" data-soon>${L(`Order the calendar, ${money(CAL_SOLO)}`,`Pedir el calendario, ${money(CAL_SOLO)}`)}</a></div>${buyNote()}
    <p class="notice">${L(`On its own, shipping is ${money(SHIP)}. Added to My First Art Book, the order ships free.`,`Solo, el envío cuesta ${money(SHIP)}. Agregado a Mi primer libro de arte, el pedido se envía gratis.`)}</p></section></div>`;
  app.addEventListener("input",e=>{if(e.target.id==="cal-name"){name=e.target.value.slice(0,40);draw();}else if(e.target.id==="cal-start"){start=+e.target.value||0;draw();}});
  app.addEventListener("change",async e=>{if(e.target.id!=="cal-file"||busy)return;const l=[...e.target.files].filter(x=>!x.type||/^image\//.test(x.type)).slice(0,12);e.target.value="";if(!l.length)return;
    arts.forEach(a=>URL.revokeObjectURL(a.url));arts=[];bad=0;busy=true;draw();
    for(const f of l){try{arts.push(await cleanArt(f));}catch(_){bad++;}document.getElementById("cal-n").textContent=note();}
    busy=false;draw();});
  draw();
}

/* The one line about returns beside every pay button. The full policy is help.html#changes; keep shopify/policies in step with it. */
const buyNote=()=>`<p class="notice">${L("Made for one family, so no returns or refunds once it prints. If we get it wrong, we fix it free.","Hecho para una sola familia, así que no hay devoluciones ni reembolsos después de imprimir. Si nos equivocamos, lo arreglamos gratis.")} <a href="${root}help.html#changes">${L("Read the policy","Leer la política")}</a></p>`;
/* ---------- The automatic order emails (emails.html). They go out on their own at each step, never name a date,
   and turn the usual questions into a tap, so few orders need a person. Sample names are made up. ---------- */
function emails(){
  if(document.body.dataset.page!=="emails")return;
  const app=document.getElementById("app"),K="Maya",B=(t,p)=>`<span class="em-btn${p?" pri":""}">${t}</span>`;
  const M=[
   [L("Right after they pay","Justo después de pagar"),L(`We've started on ${K}'s book`,`Ya empezamos el libro de ${K}`),
    L(`<p>Thank you. Here's every page of ${K}'s Year in Art, exactly as it will print.</p><p><b>Nothing prints until you say yes.</b> Look through it when you have a minute to yourself, if that ever happens. You can fix a name, swap a piece or add more art, and you get one free round of changes.</p>`,`<p>Gracias. Aquí está cada página de El año de ${K} en dibujos, tal como se va a imprimir.</p><p><b>Nada se imprime hasta que digas que sí.</b> Míralo cuando tengas un minuto. Puedes corregir un nombre, cambiar un dibujo o agregar más, y tienes una ronda de cambios gratis.</p>`),
    B(L("Yes, print it","Sí, imprímanlo"),1)+B(L("See or change the book","Ver o cambiar el libro"))],
   [L("Only if they haven't answered","Solo si no han contestado"),L(`${K}'s book is waiting for your yes`,`El libro de ${K} espera tu sí`),
    L(`<p>The pages are ready and very patient, and nothing prints until you say so.</p><p>If they look right, one tap sends the book to the printer. If something's off, tell us and we'll fix it.</p>`,`<p>Las páginas están listas, y nada se imprime hasta que tú lo digas.</p><p>Si se ven bien, un toque manda el libro a la imprenta. Si algo no está bien, dinos y lo corregimos.</p>`),
    B(L("Yes, print it","Sí, imprímanlo"),1)+B(L("See or change the book","Ver o cambiar el libro"))],
   [L("Only if a photo would print blurry","Solo si una foto saldría borrosa"),L(`One of ${K}'s pieces may print blurry`,`Un dibujo de ${K} puede salir borroso`),
    L(`<p>We check every photo before printing. Piece 4 is small, so it may come out soft in the book.</p><p>Retake it a little closer in good light, or keep it as it is. Either way is one tap.</p>`,`<p>Revisamos cada foto antes de imprimir. El dibujo 4 es pequeño, así que puede salir borroso en el libro.</p><p>Tómale otra foto un poco más de cerca y con buena luz, o déjalo como está. Las dos cosas son un toque.</p>`),
    B(L("Retake the photo","Tomar otra foto"),1)+B(L("Keep it as it is","Dejarla como está"))],
   [L("When they say yes","Cuando dicen que sí"),L(`${K}'s book is at the printer`,`El libro de ${K} está en la imprenta`),
    L(`<p>You said yes, so it can't be changed now. The printer makes it, checks it and packs it, which takes a few business days.</p><p>We'll email you the tracking link the moment it ships. Until then, act normal.</p>`,`<p>Dijiste que sí, así que ya no se puede cambiar. La imprenta lo hace, lo revisa y lo empaca, y eso toma unos días hábiles.</p><p>Te mandamos el enlace de rastreo en cuanto salga.</p>`),
    B(L("See the pages again","Ver las páginas otra vez"))],
   [L("When the printer ships it","Cuando la imprenta lo envía"),L(`${K}'s book is on its way`,`El libro de ${K} va en camino`),
    L(`<p>It shipped today. The tracking link shows where it is and when the carrier expects it.</p><p>Giving it as a gift? Get to the mailbox first. Your printable "on its way" card is ready to hand over.</p>`,`<p>Salió hoy. El enlace de rastreo muestra dónde está y cuándo espera entregarlo la paquetería.</p><p>¿Es un regalo? Tu tarjeta para imprimir que dice "va en camino" ya está lista.</p>`),
    B(L("Track it","Rastrearlo"),1)+B(L("Print the card","Imprimir la tarjeta"))],
   [L("When they write to us","Cuando nos escriben"),L("We got your message","Recibimos tu mensaje"),
    L(`<p>Thanks for writing. Most questions have a one-tap answer:</p><ul><li><b>Where is my order?</b> The tracking link has the latest.</li><li><b>Can I still change it?</b> Yes, until you tell us to print it.</li><li><b>Something's wrong with my book?</b> Send a photo of the page and we'll look at it right away.</li></ul><p>Anything else, just reply. A person reads every reply.</p>`,`<p>Gracias por escribir. Casi todas las preguntas se responden con un toque:</p><ul><li><b>¿Dónde está mi pedido?</b> El enlace de rastreo tiene lo más reciente.</li><li><b>¿Todavía puedo cambiarlo?</b> Sí, hasta que nos digas que lo imprimamos.</li><li><b>¿Algo salió mal en mi libro?</b> Mándanos una foto de la página y la revisamos enseguida.</li></ul><p>Para cualquier otra cosa, solo responde. Una persona lee cada respuesta.</p>`),
    B(L("Track my order","Rastrear mi pedido"),1)+B(L("Change my book","Cambiar mi libro"))+B(L("Send a photo of a problem","Mandar foto de un problema"))]];
  app.innerHTML=`<div class="wrap"><section class="stack"><span class="eyebrow">${L("Behind the scenes","Detrás de escena")}</span><h1>${L("The order emails go out on their own.","Los correos del pedido salen solos.")}</h1>
   <p class="lede">${L("Six emails cover every order from payment to the door. None of them names a date, and each turns the usual question into one tap, so most orders never need a person.","Seis correos cubren cada pedido, desde el pago hasta la puerta. Ninguno da una fecha, y cada uno convierte la pregunta de siempre en un toque, así que casi ningún pedido necesita a una persona.")}</p>
   <p class="notice">${L("Samples for this test site. Maya is made up, and nothing here is sent.","Muestras para este sitio de prueba. Maya es inventada, y nada de esto se envía.")}</p></section>
   <section class="em-list">${M.map(([when,subj,body,btns],i)=>`<article class="em"><p class="em-when">${i+1}. ${when}</p><div class="em-card"><p class="em-from">Chimney Books</p><h2 class="em-subj">${subj}</h2><div class="em-body">${body}</div><div class="em-btns">${btns}</div></div></article>`).join("")}</section></div>`;
}

/* ---------- Print templates for the free pages (tools/print/print.html renders them at the printer's size) ---------- */
/* One pattern page, square: the full pattern for the last page, or with the name plate for the first page. */
function patPage(g,keys,pk,name,plate){const p=PAT_PAL[pk]||PAT_PAL.sky,id="pq"+(++patN),ks=keys.length?keys:["stars"];
  const spots=[[8,8,-10,.9],[64,16,12,.72],[18,62,8,.72],[66,64,-6,.9]];
  const tile=spots.map((s,i)=>`<g transform="translate(${s[0]} ${s[1]}) rotate(${s[2]} 20 20) translate(20 20) scale(${s[3]}) translate(-20 -20)">${PAT_FAV[ks[i%ks.length]][2](p.c[(i+(i>>1))%3],p)}</g>`).join("");
  const top=g.id==="in-loving-memory"?L("In loving memory of","En memoria de"):g.id==="step-over"?L("In memory of","En memoria de"):PAT_KIDS.includes(g.id)?L("This book belongs to","Este libro es de"):L("Made for","Hecho para");
  const n=String(name||"").trim()||L("Their name here","Su nombre aquí"),fs=Math.max(24,Math.min(54,Math.floor(470/Math.max(7,n.length))));
  return `<svg class="pr-pat" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(L(`Pattern page with ${patNames(ks)}`,`Página con ${patNames(ks)}`))}"><defs><pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse" patternTransform="translate(-6 -6)"><rect width="110" height="110" fill="${p.bg}"/><g transform="scale(.909)" stroke="${PAT_INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${tile}<circle cx="56" cy="4" r="2.2" fill="${p.c[1]}" opacity=".55" stroke="none"/><circle cx="4" cy="56" r="2.2" fill="${p.c[0]}" opacity=".45" stroke="none"/><circle cx="58" cy="104" r="2.2" fill="${p.c[2]}" opacity=".5" stroke="none"/></g></pattern></defs>
   <rect width="400" height="400" fill="url(#${id})"/>${plate?`<rect x="62" y="128" width="276" height="144" rx="18" fill="#fff" stroke="${p.c[0]}" stroke-width="3"/><rect x="71" y="137" width="258" height="126" rx="12" fill="none" stroke="${p.c[0]}" stroke-width="1" stroke-dasharray="4 4" opacity=".6"/>
   <text x="200" y="176" text-anchor="middle" font-family="Inter,sans-serif" font-size="15" font-weight="600" fill="#5b5662" letter-spacing=".5">${esc(top)}</text>
   <text x="200" y="${222+Math.round(fs/4)}" text-anchor="middle" font-family="Caveat,cursive" font-size="${fs}" fill="${PAT_INK}">${esc(n)}</text>`:""}</svg>`;}
/* The name poem as a full page: the name on top, one letter and line per row. */
function acPage(word,letters,lines){const sug=acSug(letters),n=Math.max(4,letters.length);
  return `<div class="pr-ac" style="--n:${n}"><p class="pr-ac-h">${esc(word)}</p><ol>${letters.map((c,i)=>`<li><b>${esc(c)}</b><span>${esc((lines[i]||"").trim()||sug[i])}</span></li>`).join("")}</ol></div>`;}
setTimeout(sibFields,0);
window.HHName=NM;
window.HHPrint={ready:isReady,backPage,kids:kidsDone,curly,title:(g,given)=>plain(fill(isReady(g)?g.sample.title:g.name,V(g,given))),last:given=>{LAST_GIVEN=given;},site:{open:(el,g,given)=>{const k=window.HHBook&&window.HHBooks&&HHBooks[g.id];return k&&!isReady(g)?HHBook.mount(el,{book:k.sampleSpreads?Object.assign({},k,{whole:wholeOf(g,k),spreads:k.spreads.slice(0,k.sampleSpreads)}):k,base:`${root}assets/books/${g.id}/`,vars:()=>vars(g,given),note:()=>artNote(g,vars(g,given)),own:ownPages(g)}):book(el,g,given);},G,root,esc,money,giftUrl,startUrl,packTotal,shipLine},artNote,npOk,namePageHtml,curly,spotName,ownPages,ownSpots,lastYear,book,customGift,short,told,oursLeft,storyPage,stick,storyCls,endUsed,endKept,ageLine,storySpreads,storyFit,esGift,storyVars:V,curly,fill,cleanCanvas,calGrid,monthName,vars,gift:id=>G.find(x=>x.id===id),ES,L,lnyAnyCover,lnyWishHtml,rhPageHtml,rhWho,rhMany,o18Html,O18_HERO,o18Ok,patPage,PAT_DEF,PAT_PAL_DEF,acPage,acWord,acLetters,AC_KEY,wdBook,wdOk};

/* what the birthday invitation needs from here (assets/invite.js): the child's head sits the same way as on the book covers */
if(document.body.dataset.page==="invite")window.HHInvite={G,root,NM,giftUrl,ageBooks:AGE_BOOKS,face:kidFace,tone:kidTone,spot:kidSpot,fill:kidFill};
chrome();if(!closedPage()){home();esHome();valentines();listen();party();mothers();lunar();artbox();helper();teacher();farewell();reaction();paper();clients();thanks();reveal();gift();start();pickBook();calendar();emails();closedLinks();}
})();
