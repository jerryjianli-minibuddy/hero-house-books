/* Coupons a month before the days that matter (Jian, Dec 23): the child's birthday, Mother's Day, Father's Day and the rest.
   SWITCHED OFF. The site can't keep an email address or send an email yet, so nobody is offered a coupon. It used to stand under the book helper's answers; the helper is gone since Jan 1, 2027, so no page loads this file now. To use it, load it on a page and call HHCoupons.mount(box,"2022-03").
   To switch it on: 1. AMOUNT is $10 (Jian, Dec 23), 2. set SEND to a function that hands the signup to the store's email tool and returns a promise, 3. ON=true.
   Then update "Your photos and privacy" in help.html, and the birthday form on the thank-you page (site.js, #bday), which says it is the only email we send.
   A signup holds the parent's email, the days they picked, and the child's birth month and year. Never the child's name or photo. */
(function(){
const ON=false,AMOUNT="$10",SEND=null;
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const day=(y,m,d)=>new Date(y,m,d,12),sunday=(y,m,n)=>day(y,m,1+(7-day(y,m,1).getDay())%7+7*(n-1)),labor=y=>day(y,8,1+(8-day(y,8,1).getDay())%7);
const LUNAR={2027:[1,6],2028:[0,26],2029:[1,13],2030:[1,3],2031:[0,23],2032:[1,11]};
/* [key, label, the date in a given year] */
const DAYS=[["birthday","Their birthday",(y,b)=>b?day(y,b-1,1):null],["mothers","Mother's Day",y=>sunday(y,4,2)],["fathers","Father's Day",y=>sunday(y,5,3)],["grandparent","Grandparents Day",y=>{const l=labor(y);return day(y,8,l.getDate()+6);}],
  ["valentines","Valentine's Day",y=>day(y,1,14)],["lunar","Lunar New Year",y=>LUNAR[y]?day(y,...LUNAR[y]):null],["holidays","The holidays",y=>day(y,11,25)]];
/* a month before, on the same date; a birthday goes by its month, so on the 1st of the month before */
const before=d=>{const e=day(d.getFullYear(),d.getMonth(),0).getDate();return day(d.getFullYear(),d.getMonth()-1,Math.min(d.getDate(),e));};
/* the next coupon for each day picked, soonest first */
function plan(s,now=new Date()){const t=day(now.getFullYear(),now.getMonth(),now.getDate()),b=s.birth?+s.birth.split("-")[1]:0;
  return DAYS.filter(d=>s.days.includes(d[0])).map(d=>{for(let y=t.getFullYear();y<t.getFullYear()+3;y++){const x=d[2](y,b);if(x&&before(x)>=t)return {key:d[0],label:d[1],on:x,send:before(x)};}return null;}).filter(Boolean).sort((x,y)=>x.send-y.send);}
const say=d=>`${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
const preview=()=>typeof location!=="undefined"&&new URLSearchParams(location.search).get("coupons")==="preview",ready=()=>ON&&!!AMOUNT&&!!SEND;
/* draws the signup into el. birth is "2022-03" or "" */
function mount(el,birth){if(!el||!(ready()||preview()))return;const live=ready(),m=birth?+birth.split("-")[1]:0;
  el.innerHTML=`<form class="ad-coupon" novalidate>${live?"":`<p class="ad-note"><b>Preview.</b> Shoppers don't see this yet, and nothing is saved or sent.</p>`}<h3>Want a coupon before the big days?</h3>
    <p>We'll email you ${AMOUNT} off a month before each day you pick. Unsubscribe anytime.</p>
    <fieldset><legend>Which days?</legend><div class="ad-days">${DAYS.map(d=>`<label><input type="checkbox" value="${d[0]}"${d[0]==="birthday"&&m||d[0]==="mothers"||d[0]==="fathers"?" checked":""}><span>${d[1]}${d[0]==="birthday"&&m?`, in ${MONTHS[m-1]}`:""}</span></label>`).join("")}</div></fieldset>
    ${m?"":`<label class="fld"><span>Child's birthday month</span><select id="cp-month"><option value="">Pick a month</option>${MONTHS.map((x,i)=>`<option value="${i+1}">${x}</option>`).join("")}</select></label>`}
    <label class="fld"><span>Your email</span><input type="email" id="cp-email" autocomplete="email" maxlength="120"></label>
    <div><button class="btn">Send me coupons</button></div><p class="ad-note" id="cp-msg" aria-live="polite"></p></form>`;
  const f=el.firstElementChild,msg=f.querySelector("#cp-msg"),email=f.querySelector("#cp-email"),mo=f.querySelector("#cp-month");
  if(mo)mo.onchange=()=>{f.querySelector("[value=birthday]").checked=!!mo.value;};
  f.onsubmit=async e=>{e.preventDefault();const days=[...f.querySelectorAll("[type=checkbox]:checked")].map(x=>x.value),b=birth||(mo&&mo.value?"-"+mo.value.padStart(2,"0"):"");
    if(!days.length){msg.textContent="Pick at least one day.";return;}
    if(days.includes("birthday")&&!b){msg.textContent="Pick the birthday month, or untick the birthday.";mo.focus();return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){msg.textContent="That email doesn't look right.";email.focus();return;}
    const s={email:email.value.trim(),days,birth:days.includes("birthday")?b:""},l=plan(s).map(x=>`${x.label}: ${say(x.send)}`).join(". ");
    if(!live){msg.textContent=`Coupons would go out on these days. ${l}. Nothing was saved or sent.`;return;}
    try{await SEND(s);msg.textContent=`You're on the list. ${l}.`;f.querySelector("button").disabled=true;}catch(x){msg.textContent="That didn't go through. Please try again.";}};}
window.HHCoupons={plan,mount,DAYS,MONTHS,ready};
})();
