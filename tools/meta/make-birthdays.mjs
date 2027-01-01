// Writes birthday-books.html: all birthday books on one page, by age, with the words in the page itself so search engines can read them.
// node tools/meta/make-birthdays.mjs            after a birthday book's name, words, picture or price changes. Then run make-meta.mjs
// node tools/meta/make-birthdays.mjs --check    changes nothing; exits 1 if the page is out of date
import fs from 'fs';import path from 'path';import vm from 'vm';
const root=path.join(import.meta.dirname,'../..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),w={};w.window=w;vm.runInNewContext(read('assets/gifts.js'),w);
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const books=w.HHGifts.filter(g=>g.set==='birthday'&&g.fit.ages[0]===g.fit.ages[1]).map(g=>({g,n:g.fit.ages[0]})).sort((a,b)=>a.n-b.n);
const lo=books[0].n,hi=books.at(-1).n,[,ship,free]=/const SHIP=([\d.]+),FREE_AT=([\d.]+)/.exec(read('assets/site.js')),usd=x=>'$'+(Number.isInteger(+x)?+x:(+x).toFixed(2));
const prices=[...new Set(books.map(b=>b.g.price))];if(prices.length>1)throw new Error('The page says one price for all birthday books, and they have several');
if(books.length!==hi-lo+1)throw new Error('An age is missing or has two books');
/* a line that isn't about the money or an order may have one small joke (project memory: website voice) */
const faq=[
 ['Which age do I pick?',`The age they're turning. Each story is made for that one birthday, so a book for turning five wouldn't work at six. Six-year-olds check.`],
 ['How many photos do I need?','One. A clear photo of their face is enough for the whole book, and you can take it today. If you have more from this year, there is room for them.'],
 ['Is there a birthday party in the story?','No. The stories are about the year before the birthday, so you can give the book that morning, before any party.'],
 ['Can we do one every year?',`Yes. It's a new story each time, with new characters and new jokes, and all of them are the same size on the shelf.`],
 ['What does it cost?',`Each birthday book is ${usd(prices[0])}. Shipping in the United States is ${usd(ship)}, and orders of ${usd(free)} or more ship free. Every extra book in the same order is ${usd(w.HHChoose.EXTRA_OFF)} off.`],
 ['When should I order?','As early as you can. We print each book after you say yes to its pages, and then it ships. Every order also comes with a card to print at home, so you have something to hand over if the birthday comes first.'],
 ['Do you check the book before it prints?','Yes. We plan every story, edit every line, and check the pages before they print. The year in it is yours.'],
 [`What if they're older than ${hi}?`,`We don't have a birthday book for that yet. <a href="contact.html">Tell us the age</a>, and we'll see what we can do.`]];
const row=({g,n})=>`<article class="bb" id="turning-${n}"><a class="bb-pic" href="gifts/${g.id}.html" tabindex="-1" aria-hidden="true"><img src="assets/img/${g.id}-sm.webp" alt="" width="640" height="480"${n>lo+1?' loading="lazy"':''}></a>
<div class="stack"><span class="turn-line">Turning ${n}</span><h2>${esc(g.name)}</h2><p>${esc(g.tagline)}</p><p class="notice"><b>What we need from you:</b> ${esc(g.time.needs[0].toLowerCase()+g.time.needs.slice(1))}.</p>
<a class="btn" href="gifts/${g.id}.html" aria-label="See ${esc(g.name)}, the book for turning ${n}">See the book</a></div></article>`;
const main=`<main id="app"><div class="wrap">
<section class="bb-top stack"><h1>Personalized birthday books for ages ${lo} to ${hi}</h1>
<p class="lede">A different story for every birthday, about the year your child just had, with their name and face in it. One photo is enough. Cake is not included.</p>
<nav class="bb-ages" aria-label="How old are they turning?"><b>How old are they turning?</b>${books.map(({n})=>`<a href="#turning-${n}" aria-label="Turning ${n}">${n}</a>`).join('')}</nav>
<p>Having a party? <a class="h-link" href="party-invitation.html">Make a free invitation with their face in it</a>. Afterward, there's <a class="h-link" href="party-thanks.html">a thank-you card</a>, too.</p></section>
${books.map(row).join('\n')}
<section class="stack bb-how"><h2>How it works</h2><ol class="how"><li><b>Pick the age</b><span>The one they're turning. Nobody wants last year's number.</span></li><li><b>Add a name and one photo</b><span>And a few things about their year, mostly taps.</span></li><li><b>See every page</b><span>Free, before you pay. Change anything once for free.</span></li><li><b>We print it</b><span>A hardcover, ${esc(books[0].g.priceNote.split(', ')[1])}, made to order.</span></li></ol></section>
<section class="stack bb-faq"><h2>Questions</h2><div class="faq">${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}</div></section>
</div></main>`;
const css=`<style>
.bb-top{padding-block:44px 12px}.bb-top h1{text-wrap:balance}.bb-top .lede{max-width:60ch}
.bb-ages{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.bb-ages b{flex-basis:100%}
.bb-ages a{min-width:46px;height:46px;display:grid;place-items:center;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font-weight:600;font-size:18px;text-decoration:none}
.bb-ages a:hover{border-color:var(--brand);background:var(--brand);color:#fff}
.bb{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,5vw,64px);align-items:center;padding-block:32px;scroll-margin-top:90px}
.bb+.bb{border-top:1px solid var(--line)}.bb:nth-of-type(even) .bb-pic{order:2}
.bb-pic img{display:block;width:100%;height:auto;border-radius:14px}.bb .btn{align-self:flex-start}.bb p{max-width:52ch}
.bb-how,.bb-faq{padding-block:44px 0}.bb-faq{padding-bottom:56px}
@media(max-width:760px){.bb{grid-template-columns:minmax(0,1fr);gap:18px;padding-block:26px}.bb:nth-of-type(even) .bb-pic{order:0}.bb .btn{align-self:stretch;justify-content:center}\n.bb-ages{display:grid;grid-template-columns:repeat(5,1fr)}.bb-ages b{grid-column:1/-1}}
</style>`;
const f='birthday-books.html',old=fs.existsSync(path.join(root,f))?read(f):'',shell=read('help.html');
/* the head and the scripts are the ones of the help page; the title and description are make-meta's */
const meta=/<!-- meta:[\s\S]*?<!-- \/meta -->/,a=shell.indexOf('<main'),b=shell.indexOf('</main>')+7;
const page=(shell.slice(0,a)+main+shell.slice(b)).replace('</head>',()=>css+'\n</head>').replace(meta,()=>(meta.exec(old)||['<!-- meta: written by tools/meta/make-meta.mjs -->\n<!-- /meta -->'])[0]);
/* the ?v= numbers change with every update of the site and don't make this page old */
const same=(x,y)=>x.replace(/\?v=\d+/g,'')===y.replace(/\?v=\d+/g,'');
if(same(page,old))console.log(f+' is up to date');
else if(process.argv.includes('--check')){console.log(f+' is out of date: run node tools/meta/make-birthdays.mjs');process.exit(1);}
else{fs.writeFileSync(path.join(root,f),page);console.log(f+' written, '+books.length+' books');}
