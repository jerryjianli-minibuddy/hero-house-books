/* The shop's look and its first books, by date (Jian, Dec 25, 2026: four seasons, holidays on top). This file is the only place with dates.
   A day is "month-day", every year, or "year-month-day", once. First and last day are both included, Pacific time.
   LOOKS is read from the top: the first line that fits today wins, so a holiday stands above the seasons. The colors are in style.css under "Season looks".
   FIRST: the categories (SHELVES in site.js) that move to the front of the opening screen, in this order. The others keep the order of CAST in motion.js.
   See a look early:   index.html?season=spring   (winter, spring, summer, fall, mothers, holidays; it stays while you click around; ?season=off ends it)
   See any day:        index.html?day=2027-04-05  (look and books of that day, on that page)
   The first one named is the big book in the middle: only a best seller goes there (Jian, Dec 28, 2026), so birthday stays first and the season's book stands next to it. Mom & Dad may lead before their days.
   To drop a look or a change of books, delete its line.
   Holidays that move, like Mother's Day, need a new line every year. */
(function(){
const LOOKS=[
  ["mothers","2027-04-05","2027-05-09"],
  ["holidays","11-26","01-01"],
  ["winter","01-02","02-29"],
  ["spring","03-01","05-31"],
  ["summer","06-01","08-31"],
  ["fall","09-01","11-25"]
];
const FIRST=[
  [["parents","coach"],"2027-04-05","2027-06-20"], /* Mother's Day, graduation, Father's Day. BEFORE APRIL 5: In My Words needs a cover with Mom for Mother's Day; the one it has is of Dad */
  [["birthday","hard-things"],"2027-07-12","2027-08-08"],  /* back to school */
  [["birthday","grandparents"],"2027-08-09","2027-09-12"]  /* until Grandparents Day */
];
/* SWAP: another book stands for a category in the ring while its season ends (Jian, Dec 30, 2026: basketball for the coaches until mid-March). [category: [color of the spine, book]], first day, last day. The book needs its cover in motion.js (COVERS, HAVE, FACE, USES) and inside.js (COVER). */
const SWAP=[
  [{coach:["#c8500f","coach-basketball"]},"12-01","03-15"]  /* winter basketball leagues finish by mid-March */
];
/* the words in front of the offer, English and Spanish. A look without words shows the offer alone. */
const HI={holidays:{hi:"Happy holidays",es:"Felices fiestas"},mothers:{hi:"Mother's Day is May 9",es:"El Día de la Madre es el 9 de mayo"}};
const NAMES=new Set(LOOKS.map(l=>l[0]));
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const fits=(day,a,b)=>{if(a.length<6)day=day.slice(5);return a<=b?a<=day&&day<=b:day>=a||day<=b;};
try{
  const q=new URLSearchParams(location.search),asked=/^\d{4}-\d\d-\d\d$/.test(q.get("day"))&&q.get("day"),day=asked||today();
  let pick=q.get("season");
  try{if(pick==="off")sessionStorage.removeItem("hh-season");else if(pick)sessionStorage.setItem("hh-season",pick);else if(!asked)pick=sessionStorage.getItem("hh-season");}catch(e){}
  const of=list=>(list.find(l=>fits(day,l[1],l[2]))||[])[0],id=pick==="off"?null:NAMES.has(pick)?pick:of(LOOKS);
  window.HHSeason={id,first:of(FIRST)||[],swap:of(SWAP)||{},...HI[id]};
  if(id)document.documentElement.dataset.season=id;
}catch(e){} /* an old browser simply keeps the regular look */
})();

/* FRESH STYLES: a browser once showed Jian's page with a stylesheet four days old, and the age dial fell apart (Jan 1, 2027).
   The ?v= number can't rule that out: while an update goes live, the host can answer a new number with the old file.
   So after the page has loaded, ask the host which file is current; if the browser used another one, load the current one and keep it. One tiny request per page. */
addEventListener("load",async()=>{
  const tag=r=>r.ok&&(r.headers.get("etag")||r.headers.get("last-modified"));
  for(const old of document.querySelectorAll('link[rel="stylesheet"][href*="assets/style.css"]'))try{
    const url=old.href,[used,now]=(await Promise.all([fetch(url,{cache:"force-cache"}),fetch(url,{method:"HEAD",cache:"no-store"})])).map(tag);
    if(!used||!now||used===now)continue;
    await (await fetch(url,{cache:"reload"})).text();
    const neu=old.cloneNode();neu.href=url+(url.includes("?")?"&":"?")+"now="+Date.now();
    neu.onload=()=>old.remove();neu.onerror=()=>neu.remove();old.after(neu);
  }catch(e){} /* offline or no answer: the page stays as it is */
});
