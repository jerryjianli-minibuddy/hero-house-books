// What search engines and AI assistants get to read. Called by build.mjs on the finished dist/ folder.
// The book pages are drawn by JavaScript, which most AI crawlers don't run: without this they see an empty page.
//   every build:  each book's own words, picture and price stand in the page itself. site.js replaces them with the full page when it starts.
//   live only:    pages people may find lose their noindex and get a canonical address and product data; sitemap.xml, robots.txt and
//                 products.xml (for Google Merchant Center) are written. Everything else stays hidden: books that aren't on sale or are
//                 still drafts, order pages, samples, Spanish. In config.json, `sell` = the books, `find` = the other pages.
// No ratings or reviews here until real ones exist.
import fs from 'fs';import path from 'path';
export const SITE='https://chimneybooks.com/';
const SHOP='Chimney Books';
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const usd=c=>(c/100).toFixed(2),cents=g=>Math.round(g.price*100);
/* Cloudflare serves gifts/museum.html at /gifts/museum and sends the .html address there, so the short one is the real one */
export const address=f=>SITE+f.replace(/(^|\/)index\.html$/,'$1').replace(/\.html$/,'');
/* The sample names go in. A line that needs more than that (a pronoun, somebody's answer) is left out, never shown half filled. */
export function say(g,t){
  const o={};for(const f of g.fields||[])if(typeof f.def==='string')o[f.k]=f.def;
  const s=String(t??'').replace(/\{(\w+)\}/g,(m,k)=>o[k]||m).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  return /[{}]/.test(s)?'':s;
}
const each=(l,f)=>(l||[]).map(f).filter(Boolean).join('');
const turning=g=>g.set==='birthday'&&g.fit?.ages&&g.fit.ages[0]===g.fit.ages[1]?g.fit.ages[0]:0;
const file=g=>`gifts/${g.id}.html`;

/* the same words, in the same order and the same boxes as productPage() in assets/site.js */
function body(g,cfg,others,pic){
  const c=cents(g),why=say(g,g.why),age=turning(g),part=(h,x)=>x?`<section class="stack"><h2>${h}</h2>${x}</section>`:'';
  return `<div class="wrap">
<section class="p-hero"><div class="stack-lg"><div class="stack">${age?`<span class="turn-line">The birthday book for turning ${age}</span>`:`<span class="eyebrow">${esc(say(g,g.forLine))}</span>`}<h1>${esc(say(g,g.name))}</h1><p class="lede">${esc(say(g,g.tagline))}</p></div>
<div><div class="price-big">$${usd(c)}</div><p class="notice">${esc(say(g,g.priceNote))}</p><p class="price-ship">${c>=cfg.free_at?'Ships free in the United States':`$${usd(cfg.ship)} shipping in the United States`}</p></div>
<a class="btn lg block" href="../start.html?gift=${g.id}">Personalize this book</a>
<dl class="facts">${each(g.facts,([a,b])=>say(g,b)&&`<div><dt>${esc(a)}</dt><dd>${esc(say(g,b))}</dd></div>`)}</dl></div>
<div class="stack-lg">${pic?`<figure class="p-photo"><img src="../${pic}" alt="${esc(say(g,g.photo)||g.name)}"></figure>`:''}</div></section>
${part('Why we made it',why&&`<p class="why">${esc(why)}</p>`)}
${part("How it's made",`<ol class="how">${each(g.how,([a,b])=>say(g,b)&&`<li><b>${esc(say(g,a))}</b><span>${esc(say(g,b))}</span></li>`)}</ol>`)}
${part("What's inside",`<ul>${each(g.inside,x=>say(g,x)&&`<li>${esc(say(g,x))}</li>`)}</ul>`)}
${part('Questions',each(g.faq,([a,b])=>say(g,a)&&say(g,b)&&`<h3>${esc(say(g,a))}</h3><p>${esc(say(g,b))}</p>`))}
${part('You might also like',others.length&&`<ul>${others.map(x=>`<li><a href="${x.id}.html">${esc(x.name)}</a>. ${esc(say(x,x.forLine))}</li>`).join('')}</ul>${age?'<p><a href="../birthday-books.html">See the birthday books for every age, 1 to 10</a></p>':''}`)}</div>`;
}

const data=o=>`<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`;
const product=(g,cfg,pic)=>({'@context':'https://schema.org','@type':'Product',name:g.name,description:say(g,g.tagline),sku:g.id,image:pic?[SITE+pic]:undefined,url:address(file(g)),brand:{'@type':'Brand',name:SHOP},
  offers:{'@type':'Offer',url:address(file(g)),price:usd(cents(g)),priceCurrency:'USD',availability:'https://schema.org/InStock',itemCondition:'https://schema.org/NewCondition',seller:{'@type':'Organization',name:SHOP},
    shippingDetails:{'@type':'OfferShippingDetails',shippingRate:{'@type':'MonetaryAmount',value:usd(cents(g)>=cfg.free_at?0:cfg.ship),currency:'USD'},shippingDestination:{'@type':'DefinedRegion',addressCountry:'US'}},
    /* the rule in help.html#changes: made for one family, so no returns (a damaged book is replaced free) */
    hasMerchantReturnPolicy:{'@type':'MerchantReturnPolicy',applicableCountry:'US',returnPolicyCategory:'https://schema.org/MerchantReturnNotPermitted'}}});

/* One entry per book on sale, in the format Google Merchant Center fetches. Printed to order, so there is no ISBN or barcode. */
const entry=(g,title,cfg,pic)=>`<item><g:id>${g.id}</g:id><g:title>${title}</g:title><g:description>${esc([say(g,g.tagline),say(g,g.priceNote)].filter(Boolean).join(' '))}</g:description><g:link>${address(file(g))}</g:link><g:image_link>${SITE+pic}</g:image_link><g:availability>in_stock</g:availability><g:price>${usd(cents(g))} USD</g:price><g:condition>new</g:condition><g:brand>${SHOP}</g:brand><g:identifier_exists>no</g:identifier_exists><g:shipping><g:country>US</g:country><g:price>${usd(cents(g)>=cfg.free_at?0:cfg.ship)} USD</g:price></g:shipping></item>`;

export function seo({out,books,cfg,live}){
  const has=f=>fs.existsSync(path.join(out,f)),read=f=>fs.readFileSync(path.join(out,f),'utf8'),write=(f,s)=>fs.writeFileSync(path.join(out,f),s);
  const picOf=g=>[`assets/img/${g.id}.webp`,`assets/books/${g.id}/cover.webp`].find(has);
  const swap=(f,s,a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(`${f}: expected one ${a}, found ${n}`);return s.replace(a,()=>b);};
  const sale=cfg.sell.map(id=>{const g=books.find(x=>x.id===id);if(!g)throw new Error('config.json sells a book that is still a draft: '+id);return g;});
  for(const g of books){
    const f=file(g),near=sale.filter(x=>x!==g),kin=x=>x.set===g.set;
    if(!has(f))throw new Error('No page for '+g.id);
    /* the page may already hold the book's name (tools/meta/make-meta.mjs); the whole text takes its place */
    const page=read(f),now=(/<main id="app">[\s\S]*?<\/main>/.exec(page)||['<main id="app">'])[0];
    write(f,swap(f,page,now,`<main id="app">${body(g,cfg,[...near.filter(kin),...near.filter(x=>!kin(x))].slice(0,6),picOf(g))}</main>`));
  }
  /* the home page draws its shelves by script too: plain links to the books on sale, until it does */
  const shelf='<div class="h-shelves" id="shelves-a">';
  write('index.html',swap('index.html',read('index.html'),shelf+'</div>',`${shelf}<ul class="h-wide">${sale.map(g=>`<li><a href="${file(g)}">${esc(g.name)}</a>. ${esc(say(g,g.forLine))}</li>`).join('')}</ul></div>`));
  if(!live)return 0;
  const found=[...cfg.find,...sale.map(file)],items=[];
  for(const f of found){
    if(!has(f))throw new Error('config.json, find: no such page: '+f);
    let s=swap(f,read(f),'<meta name="robots" content="noindex,nofollow">',`<link rel="canonical" href="${address(f)}">`);
    s=s.replace(/(<meta property="og:url" content=")[^"]*/,(m,a)=>a+address(f));
    const g=sale.find(x=>file(x)===f);
    if(g){
      const pic=picOf(g);if(!pic)throw new Error('No picture for '+g.id);
      s=swap(f,s,'</head>',data(product(g,cfg,pic))+'</head>');
      items.push(entry(g,(/<title>([^<]*)<\/title>/.exec(s)||[,esc(g.name)])[1].replace(` | ${SHOP}`,''),cfg,pic));
    }
    if(f==='index.html')s=swap(f,s,'</head>',data({'@context':'https://schema.org','@type':'OnlineStore',name:SHOP,url:SITE,description:"Personalized hardcover books, printed to order with one family's own names, words and photos."})+'</head>');
    write(f,s);
  }
  write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${found.map(f=>`<url><loc>${address(f)}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('products.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${SHOP}</title><link>${SITE}</link><description>Personalized hardcover books, printed to order</description>\n${items.join('\n')}\n</channel></rss>\n`);
  /* Open to every crawler, the AI ones too. A hidden page must stay readable here, or its noindex is never seen. */
  write('robots.txt',`User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE}sitemap.xml\n`);
  return found.length;
}
