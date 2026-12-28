/* The card a guest hands over at a baby shower (First Everything): the cover, a line, and the parents' link as a code. One letter page, one side; cut along the line.
   card.html#<by>|<link>. Both come after the #, so nobody's server sees them. Only links to our own gift page are drawn. */
(()=>{const el=document.getElementById("shower-card"),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let by="",url="";try{const [a,b]=location.hash.slice(1).split("|");by=decodeURIComponent(a||"").replace(/\s+/g," ").trim().slice(0,50);url=decodeURIComponent(b||"");const u=new URL(url);if(!/^https?:$/.test(u.protocol)||!/(^|\/)gift\.html$/.test(u.pathname)||u.origin!==location.origin&&u.hostname!=="chimneybooks.com")throw 0;}catch(e){url="";}
if(!url){el.innerHTML="<h1>This card is missing its link</h1><p>Open it again from your order's page.</p>";return;}
const q=qrcode(0,"M");q.addData(url);q.make();const demo=/#demo=/.test(url);
el.innerHTML=`<div class="sc-top"><h1>Your card for the shower</h1><p class="notice">${demo?"This is a demo card. Its code opens the page the parents would see.":"Print it on thick paper if you have some, and cut along the line. The code is for the parents only: whoever scans it can fill in the book."}</p><p><button type="button" class="btn" id="sc-print">Print the card</button></p></div>
<div class="sc" role="group" aria-label="The card"><img class="sc-pic" src="assets/books/first-everything/card.webp" alt="A very old tortoise and a baby in a coral blanket look at each other">
<div class="sc-in"><div class="sc-say"><h2>This is a book about somebody we haven't met yet.</h2><p>It needs a name and a face, so it isn't printed. When the baby is here, scan the code and add both. No rush. The tortoise is a hundred and four.</p>${by?`<p class="sc-by">${esc(by)}</p>`:""}</div>
<div class="sc-code">${q.createSvgTag({cellSize:4,margin:8,scalable:true})}<small>Keep this card</small></div></div></div>`;
document.getElementById("sc-print").onclick=()=>print();})();
