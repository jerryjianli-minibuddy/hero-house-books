// Builds the shop that takes orders into dist/: the site's own files, with the order pages added and the "test site" lines changed.
// node build.mjs demo   pretend payments, still hidden from search engines
// node build.mjs live   real payments. Only after Jian's yes.
import fs from 'fs';import path from 'path';import vm from 'vm';import {execSync} from 'child_process';import {seo} from './seo.mjs';
const mode=process.argv[2]||'demo',here=import.meta.dirname,root=path.join(here,'..'),out=path.join(here,'dist'),live=mode==='live';
if(!['demo','live'].includes(mode))throw new Error('demo or live');
const cfg=JSON.parse(fs.readFileSync(path.join(here,'config.json'),'utf8'));
const files=execSync('git ls-files -z --cached --others --exclude-standard',{cwd:root,maxBuffer:1e8}).toString().split('\0').filter(f=>f&&!/^(tools|shopify|shop|out|\.\w+)\/|^(README\.md|CNAME|\.[^/]*|[^/]*\.png|monster-sheet\.html|calendar\.html)$/.test(f)&&fs.existsSync(path.join(root,f)));
fs.rmSync(out,{recursive:true,force:true});
for(const f of files){const to=path.join(out,f);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(root,f),to);}
fs.cpSync(path.join(here,'pages/assets'),path.join(out,'assets'),{recursive:true});
/* prices come from the same file the site shows them from */
const w={};w.window=w;vm.runInNewContext(fs.readFileSync(path.join(root,'assets/gifts.js'),'utf8'),w);
const cents=x=>Math.round(x*100),books={};
for(const g of w.HHGifts)books[g.id]={name:g.name,price:cents(g.price),...(g.team||g.crowd?{team:true}:{}),...(g.bulk?{bulk:g.bulk.map(([n,p])=>[n,cents(p)])}:{})};
for(const id of cfg.sell)if(!books[id])throw new Error('config.json sells a book that does not exist: '+id);
if(cents(w.HHChoose.EXTRA_OFF)!==cfg.extra_off)throw new Error('The extra-book discount on the site is not the one in config.json');
const bun=w.HHChoose.BUNDLE;if(JSON.stringify({steps:bun.steps.map(([n,d])=>[n,cents(d)]),families:bun.families})!==JSON.stringify(cfg.bundle))throw new Error('The coach and teacher bundle on the site is not the one in config.json');
const site=fs.readFileSync(path.join(root,'assets/site.js'),'utf8'),n=/const SHIP=([\d.]+),FREE_AT=([\d.]+)/.exec(site);
if(cents(+n[1])!==cfg.ship||cents(+n[2])!==cfg.free_at)throw new Error('Shipping on the site is not the one in config.json');
fs.writeFileSync(path.join(here,'src/books.json'),JSON.stringify(books,null,1)+'\n');
const edit=(f,list)=>{const p=path.join(out,f);let s=fs.readFileSync(p,'utf8');for(const [a,b,many] of list){const c=typeof a==='string'?s.split(a).length-1:(s.match(a)||[]).length;if(!c||(!many&&c>1))throw new Error(`${f}: expected ${many?'some':'one'}, found ${c}: ${String(a).slice(0,90)}`);s=typeof a==='string'?s.split(a).join(b):s.replace(a,b);}fs.writeFileSync(p,s);};
const flag=`window.HHShop=${JSON.stringify({mode,sell:cfg.sell,extras:cfg.extras,heirloom:cfg.heirloom,ship:cfg.ship,free_at:cfg.free_at,extra_off:cfg.extra_off,bundle:cfg.bundle,first_off:cfg.first_off,birthday_off:cfg.birthday_off,sale_from:cfg.sale_from,sales:cfg.sales})};\n`;
/* pages/assets/sale.js goes right behind the prices: on a sale day it lowers them before anything shows them */
fs.writeFileSync(path.join(out,'assets/gifts.js'),flag+fs.readFileSync(path.join(out,'assets/gifts.js'),'utf8')+'\n'+fs.readFileSync(path.join(here,'pages/assets/sale.js'),'utf8'));fs.rmSync(path.join(out,'assets/sale.js'));
for(const s of cfg.sales)if(![s.from,s.to].every(d=>new Date(d+'T12:00Z').toJSON().startsWith(d))||s.from>s.to||!(s.pct>0&&s.pct<50))throw new Error('config.json has a sale with wrong dates or a wrong percentage: '+s.name);
const SENT=' Your photos stay on your device until you order.';
edit('assets/site.js',[
  [/ On this test site (?:the|your) (?:photos?|pictures|drawing|logo) stays? on your device\. Nothing is uploaded\./g,SENT,true],
  [/ On this test site they stay on your device\. Nothing is uploaded\./g,SENT,true],
  ['A test site: no orders, no uploads, nothing saved.',live?'Made for one family at a time.':'A demo: nothing is charged or printed.'],
  ["Not all of it home yet? Order now and add pieces any time before we print.","You can add more pieces later by asking for a change before we print."],
  ['<div class="testbar">Test site.<span class="ob-more"> Every person, quote, drawing and photo here is made up, and nothing is for sale yet.</span><span class="ob-short"> Nothing is for sale yet.</span></div>',live?'':'<div class="testbar">Demo shop. Payments are pretend, and nothing is printed.</div>']]);
edit('help.html',[["While you're trying books on this site, your photos stay on your own phone or computer. Nothing is uploaded.","While you're trying books, your photos stay on your own phone or computer. They're sent to us only when you continue to payment, over a secure connection, and kept in private storage. If you don't pay, they're deleted after about a day. If you do, we keep them for 60 days after your book ships, in case it has to be printed again, and then delete them. When a team or a class fills in a book through one shared link, each family's page is sent to us as soon as they save it. Only that family and the parent who made the link can open it, a family can take its page out at any time, and we delete all of it when nobody has changed anything for 60 days.</p><p>If you sign in with Google, we keep your email address and your first name, so you can find your orders again. We can't see your password or anything else in your Google account. Books you haven't ordered are never copied to your account. You can delete the account on its own page at any time, and we delete it when nobody has used it for two years.</p><p>If you join our email list, we keep your email address, the day you joined and, if you tell us, the months of your children's birthdays, and write to you now and then. Every one of those emails has a link to unsubscribe, and we delete your address within 31 days after you do.</p><p>Who else sees what, and how long we keep each thing, is in our <a href=\"privacy.html\">privacy policy</a>."]]);
/* the shop really takes messages */
edit('assets/contact.js',[["This is a test site, so messages can't be sent yet. You can try the form.",''],['Nothing was sent. This is a test site, so nobody would get your message yet.','Nothing was sent.']]);
/* the order box on the last step, and the three order pages */
const v=/site\.js\?v=(\w+)/.exec(fs.readFileSync(path.join(root,'start.html'),'utf8'))[1],css=`<link rel="stylesheet" href="assets/checkout.css?v=${v}">`,js=f=>`<script src="assets/${f}.js?v=${v}"></script>`;
edit('start.html',[['</head>',css+'</head>'],[/<script src="assets\/site\.js/,js('first')+js('checkout')+'<script src="assets/site.js']]);
const shell=fs.readFileSync(path.join(root,'help.html'),'utf8').replace(/<!-- meta -->[\s\S]*?<!-- \/meta -->/,'').replace(/<title>[\s\S]*?<\/title>/,'').replace(/<meta name="description"[^>]*>/,'');
const page=(f,title,id,scripts)=>{const a=shell.indexOf('<main'),b=shell.indexOf('</main>');let s=shell.slice(0,a)+`<main id="app"><div class="wrap" id="${id}"></div>`+shell.slice(b);s=s.replace('</head>',`<title>${title} | Chimney Books</title><meta name="referrer" content="no-referrer">${/name="robots"/.test(s)?'':'<meta name="robots" content="noindex,nofollow">'}${css}</head>`).replace('</body>',scripts.map(js).join('')+'</body>');fs.writeFileSync(path.join(out,f),s);};
page('cart.html','Your order','cart',['first','checkout']);page('account.html','Your account','account',['first','checkout','account']);page('order.html','Your order','order',['first','checkout','gift-link','order']);page('orders.html','Orders','orders',['first','checkout','orders']);page('leave.html','Unsubscribe','leave',['first']);
/* the privacy policy. The live shop has to say who runs it: `legal` in config.json, {"name":"...","address":"..."} */
const who=cfg.legal;if(live&&!(who&&who.name&&who.address))throw new Error('The privacy policy needs the legal name and public address of the business: "legal" in config.json');
const h=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
page('privacy.html','Privacy policy','privacy',[]);edit('privacy.html',[['<div class="wrap" id="privacy"></div>',`<div class="wrap help" id="privacy">${fs.readFileSync(path.join(here,'pages/privacy.html'),'utf8').replace(/<!--[\s\S]*?-->\s*/,'').replace('{{WHO}}',()=>who&&who.name?`run by ${h(who.name)}, ${h(who.address||'California')}`:'a small shop in California')}</div>`]]);
edit('assets/site.js',[['<li><a href="${root}help.html#photos">Your photos and privacy</a></li>','<li><a href="${root}help.html#photos">Your photos and privacy</a></li><li><a href="${root}privacy.html">Privacy policy</a></li>'],['${li(root+"help.html#photos","Your photos and privacy",en)}','${li(root+"help.html#photos","Your photos and privacy",en)}${li(root+"privacy.html","Privacy policy",en)}']]);
/* a wrong address. Its links start at the top, because the address can be any depth */
page('404.html','Not found','lost',[]);edit('404.html',[['<div class="wrap" id="lost"></div>','<div class="wrap" id="lost"><section class="stack" style="padding-block:44px 72px"><h1>There\'s no page here.</h1><p class="lede">The address may have a typo, or the page has moved.</p><p><a class="btn" href="/">Go to the front page</a></p></section></div>'],['<head>','<head><base href="/">']]);
/* the art calendar can't be ordered: the order service doesn't know it, and the printer doesn't make wall calendars. Nothing in the shop leads to it */
edit('assets/site.js',[[/,\{href:"calendar\.html"[^}]*\}/,''],['<li><a href="${root}calendar.html">Art calendar</a></li>',''],[/\$\{g\.id==="fridge-gallery"\?`<p class="md-line"><b>A calendar of their art:[\s\S]*?<\/p>`:""\}/,'']]);
edit('es.html',[[/<section><div class="cta-band cal-band">[\s\S]*?<\/section>/,'']]);
edit('index.html',[[/\n *<a href="calendar\.html"[^\n]*/,'']]);
/* joining the email list takes the place of the test site's reminder box: that one can't keep an address (src/first.js) */
edit('index.html',[['</head>',css+'</head>'],['</body>',js('first')+'</body>'],[/<section class="h-news"[\s\S]*?<\/section>/,`<section class="h-news" id="first" aria-labelledby="news-h"><div class="h-wide"><h2 id="news-h">$${cfg.first_off/100} off your first order</h2><p>Join our email list. We write now and then, mostly before birthdays and holidays. Unsubscribe anytime. <a href="privacy.html">Privacy policy</a></p><div id="first-box"></div></div></section>`],
  ['Orders of $69 or more ship free.</p></details>',`Orders of $69 or more ship free. Your first order is $${cfg.first_off/100} off when you join our email list.</p></details>`]]);
/* every book page hides what the shop can't make yet */
for(const f of files.filter(f=>/^gifts\/[^/]+\.html$/.test(f)))edit(f,[['</head>',css.replace('assets/','../assets/')+'</head>']]);
/* what search engines and AI assistants read; in the live shop, only the books on sale and the pages in `find` can be found */
const found=seo({out,books:w.HHGifts,cfg,live});
fs.writeFileSync(path.join(out,'_headers'),'/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n/leave.html\n  Referrer-Policy: no-referrer\n/leave\n  Referrer-Policy: no-referrer\n/order.html\n  Referrer-Policy: no-referrer\n/orders.html\n  Referrer-Policy: no-referrer\n/gift.html\n  Referrer-Policy: no-referrer\n/gift\n  Referrer-Policy: no-referrer\n/card.html\n  Referrer-Policy: no-referrer\n/card\n  Referrer-Policy: no-referrer\n/join*\n  Referrer-Policy: no-referrer\n/team*\n  Referrer-Policy: no-referrer\n');
/* whatever still talks like a test site */
const left=[];for(const f of files.filter(f=>/^[^/]+\.html$|^assets\/[^/]+\.js$/.test(f))){const s=fs.readFileSync(path.join(out,f),'utf8');for(const m of s.matchAll(/[^."`>]*\b(test site|A sample\. On the real site)\b[^."`<]*/gi))left.push(`${f}: ${m[0].trim().slice(0,110)}`);}
console.log(`${mode}: ${files.length} site files, ${cfg.sell.length} books on sale${live?`, ${found} pages open to search engines`:''}`);
if(left.length)console.log(`${left.length} lines still talk about a test site:\n- `+left.join('\n- '));
if(live&&left.length){console.error('Fix those before opening.');process.exit(1);}
