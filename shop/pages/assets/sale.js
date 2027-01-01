/* The sale of the day (shop/config.json, `sales`). Every price on the site comes from HHGifts, so it is lowered here, once, but not for coach and teacher books; `was` keeps the regular one.
   The service works the price out again by its own clock (shop/src/offers.js). Look at another day in the demo shop: index.html?day=2027-04-13, until the tab closes or ?day=off. */
(function(){
const S=window.HHShop;if(!S)return;let day="";
if(S.mode==="demo")try{const q=new URLSearchParams(location.search).get("day");if(q==="off")sessionStorage.removeItem("hh-day");else if(/^\d{4}-\d\d-\d\d$/.test(q))sessionStorage.setItem("hh-day",q);day=sessionStorage.getItem("hh-day")||"";}catch(e){}
S.day=day;day=day||new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const s=S.sales.find(s=>s.from<=day&&day<=s.to);if(!s)return;
const until=l=>new Intl.DateTimeFormat(l,{timeZone:"UTC",month:"long",day:"numeric"}).format(new Date(s.to+"T12:00:00Z"));
S.sale={name:s.name,es:s.es,pct:s.pct,until:until("en-US"),hasta:until("es")};
window.HHGifts.forEach(g=>{const c=Math.round(g.price*100);if(c>=S.sale_from&&!g.team&&!g.crowd){g.was=g.price;g.price=Math.round(c*(100-s.pct)/100)/100;}});
})();
