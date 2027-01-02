// Gives every page its own name, one-line description and picture for search results and shared links.
// node tools/meta/make-meta.mjs            writes them into gifts/*.html and the pages listed below
// node tools/meta/make-meta.mjs --check    changes nothing; exits 1 if a page is out of date
// Run it after adding a book or changing its name, tagline, price or photo. When the shop gets its own address, change SITE and run it again.
import fs from 'fs';import path from 'path';import vm from 'vm';import {fileURLToPath} from 'url';
const SITE='https://chimneybooks.com/',SHOP='Chimney Books';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'),check=process.argv.includes('--check');
const w={location:{hostname:'',search:''}};w.window=w;vm.createContext(w);vm.runInContext(fs.readFileSync(path.join(root,'assets/gifts.js'),'utf8'),w);
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const cut=(t,n=155)=>{t=t.replace(/\s+/g,' ').trim();if(t.length<=n)return t;const s=t.slice(0,n+1),e=Math.max(s.lastIndexOf('. '),s.lastIndexOf('? '));return e>70?s.slice(0,e+1):s.slice(0,s.lastIndexOf(' ')).replace(/[,;:]$/,'')+'…';};
/* share = the title in a message, when the page's own title is too long: phones show about two lines of 20 letters. */
const block=({title,share,desc,url,img,product})=>`<!-- meta: written by tools/meta/make-meta.mjs -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:site_name" content="${SHOP}"><meta property="og:type" content="${product?'product':'website'}"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(share||title.replace(` | ${SHOP}`,''))}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image">
<!-- /meta -->`;
const dayOf=g=>((g.fit||{}).occ||[]).includes('fathers')?"Mother's Day or Father's Day":"Mother's Day";
let stale=[];
function put(file,m){const p=path.join(root,file);let s=fs.readFileSync(p,'utf8');const b=block(m);
  const next=/<!-- meta:[\s\S]*?<!-- \/meta -->/.test(s)?s.replace(/<!-- meta:[\s\S]*?<!-- \/meta -->/,()=>b):s.replace(/<meta name="description"[^>]*>\n?/,'').replace(/<title>[\s\S]*?<\/title>/,()=>b);
  if(next!==s){stale.push(file);if(!check)fs.writeFileSync(p,next);}}
const photo=id=>{for(const f of [`assets/img/${id}.webp`,`assets/books/${id}/cover.webp`])if(fs.existsSync(path.join(root,f)))return SITE+f;return SITE+'assets/img/share.jpg';};
/* The book's name stands on the page from the first second, before any script has arrived. gift() in site.js draws the same lines in the same place, so nothing moves. Books that change their title with the children (mix) are left out. */
function opening(file,g,age){const p=path.join(root,file),s=fs.readFileSync(p,'utf8');
  const over=age?`<span class="turn-line">The birthday book for turning ${age}</span>`:g.gift?`<span class="turn-line">A ${dayOf(g)} gift</span><p class="gift-line">${esc(g.gift)}. Good for a birthday, too, or any other day.</p>`:`<span class="eyebrow">${esc(g.forLine)}</span>`;
  const next=s.replace(/<main id="app">[\s\S]*?<\/main>/,()=>`<main id="app">${g.mix?'':`<div class="wrap"><section class="p-hero"><div class="stack-lg"><div class="stack">${over}<h1>${esc(g.name)}</h1></div></div></section></div>`}</main>`);
  if(next!==s){if(!stale.includes(file))stale.push(file);if(!check)fs.writeFileSync(p,next);}}
let n=0;
for(const g of w.HHGifts){const f=`gifts/${g.id}.html`;if(!fs.existsSync(path.join(root,f)))continue;n++;
  const [a,z]=g.set==='birthday'&&g.fit.ages||[0,1];
  /* after the name, the words people type when they look for it: the age, the day, or a gift from the team. site.js leaves this title alone. */
  const kind=a===z?`Personalized ${a}${['th','st','nd','rd'][a]||'th'} birthday book`:g.gift?`A gift for ${dayOf(g)}`:g.set==='coach'?'A gift book from the whole team':'A personalized book';
  put(f,{title:`${g.name}${/[?!.]$/.test(g.name)?' ':': '}${kind} | ${SHOP}`,desc:cut(g.tagline),url:SITE+f,img:photo(g.id),product:true});opening(f,g,g.set==='birthday'&&a===z?a:0);}
put('index.html',{title:`Personalized hardcover books for the people you love | ${SHOP}`,share:'Personalized books starring your family',desc:'Finished stories with their name, your words and your own photos in them. For kids, parents, grandparents and couples. See every page before you pay.',url:SITE,img:SITE+'assets/img/share.jpg'});
put('birthday-books.html',{title:`Personalized birthday books for ages 1 to 10 | ${SHOP}`,desc:'A different story for every birthday, about the year your child just had, with their name and face in it. One photo is enough. See every page before you pay.',url:SITE+'birthday-books.html',img:SITE+'assets/img/youre-welcome.webp'});
put('accessibility.html',{title:`Ordering with a screen reader or a keyboard | ${SHOP}`,desc:"How the shop works without a mouse or without seeing the screen, and how to get help from a person.",url:SITE+'accessibility.html',img:SITE+'assets/img/share.jpg'});
put('help.html',{title:`Shipping, changes and your photos | ${SHOP}`,desc:"What shipping costs, what you can change, when you get your money back, and what happens to your family's photos.",url:SITE+'help.html',img:SITE+'assets/img/share.jpg'});
put('listen.html',{title:`Listen to our books | ${SHOP}`,desc:'Tap a book and it reads itself out loud, with music and turning pages.',url:SITE+'listen.html',img:SITE+'assets/img/goat-reason.webp'});
put('party-gift.html',{title:`Birthday party gifts | ${SHOP}`,desc:"Going to a child's birthday party? These books need only a name and a few taps.",url:SITE+'party-gift.html',img:SITE+'assets/img/illustrator.webp'});
put('party-invitation.html',{title:`Free birthday invitation with their face in it | ${SHOP}`,desc:'Add one photo, a day and a place. Your child stands in a funny drawing, and you text the invitation or print it. Free.',url:SITE+'party-invitation.html',img:SITE+'assets/img/kid-parade.webp'});
put('party-thanks.html',{title:`Free birthday thank-you card with their face in it | ${SHOP}`,desc:'Add one photo and a name. Your child stands in a funny drawing and thanks everybody who came. Text the card or print it. Free.',url:SITE+'party-thanks.html',img:SITE+'assets/img/kid-parade.webp'});
put('contact.html',{title:`Message us | ${SHOP}`,desc:'Ask about a book, an order or a photo, or tell us what you would like us to make next.',url:SITE+'contact.html',img:SITE+'assets/img/share.jpg'});
put('choose.html',{title:`Pick a book by occasion | ${SHOP}`,desc:"A birthday, a new baby, Mother's Day, the end of a season, or no special day. Pick the occasion and see the books for it.",url:SITE+'choose.html',img:SITE+'assets/img/chooser.webp'});
console.log(`${n} books checked, ${stale.length} page${stale.length===1?'':'s'} ${check?'out of date':'updated'}`);
if(check&&stale.length){console.log(stale.join('\n'));process.exit(1);}
