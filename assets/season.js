/* Holiday looks. This list is the only place with dates: [look, first day, last day], both days included, Pacific time.
   On every other day the shop wears its regular soft sage. The colors of a look are in style.css under "Holiday looks".
   Look at one early:    index.html?season=christmas   (stays while you click around; ?season=off ends it)
   Look at a given day:  index.html?day=2027-01-02
   Take a look down early: delete its line here. */
(function(){
const DATES=[
  ["christmas","2026-12-25","2027-01-01"]
];
/* the greeting in the offer bar */
const LOOKS={christmas:{hi:"Happy holidays",es:"Felices fiestas"}};
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
try{
  const q=new URLSearchParams(location.search),day=/^\d{4}-\d\d-\d\d$/.test(q.get("day"))?q.get("day"):today();
  let pick=q.get("season");
  try{if(pick)sessionStorage.setItem("hh-season",pick);else if(!q.has("day"))pick=sessionStorage.getItem("hh-season");}catch(e){}
  const due=(DATES.find(d=>d[1]<=day&&day<=d[2])||[])[0],id=pick==="off"?null:LOOKS[pick]?pick:due;
  if(pick==="off")try{sessionStorage.removeItem("hh-season");}catch(e){}
  if(id){document.documentElement.dataset.season=id;window.HHSeason={id,...LOOKS[id]};}
}catch(e){} /* an old browser simply keeps the regular look */
})();
