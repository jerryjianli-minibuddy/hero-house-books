/* The read-aloud code on a book's first page, and the words the voice will read. Used by story-book.html, print.html and art-book.html.
   The make-*.mjs scripts put the code's address in ORDER.listen.url (tools/print/listen.mjs). Without an order there is no code. */
window.HHListen={
  /* the code itself, on white with the empty edge scanners need, whatever the page's color is */
  tile(L){const u=window.ORDER&&ORDER.listen&&ORDER.listen.url;if(!u)return "";
    const q=qrcode(0,"M");q.addData(u);q.make();const n=q.getModuleCount();let d="";
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c} ${r}h1v1h-1z`;
    return `<div class="hear"><svg viewBox="-4 -4 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="${L("Read-aloud code","Código para escuchar")}"><rect x="-4" y="-4" width="${n+8}" height="${n+8}" rx="3" fill="#fff"/><path d="${d}" fill="#111"/></svg><span>${L("Scan to hear this book read aloud","Escanea para escuchar este libro")}</span></div>`;},
  css:`.hear{position:absolute;left:0;right:0;bottom:.72in;display:flex;flex-direction:column;align-items:center;gap:.09in;transform:none!important}
.hear svg{display:block;width:1.2in;height:1.2in}.hear span{font:500 .15in/1.3 Inter,sans-serif;letter-spacing:0;opacity:.85}`,
  /* The words on every page marked data-read, page by page: what prints is what is read. Tables, lines to write on and letters inside drawings are left out. */
  words(){const st=document.head.appendChild(document.createElement("style"));
    st.textContent="[data-read] *{text-transform:none!important}[data-read] :is(svg,table,button,.name-tags,[aria-hidden=true]){display:none!important}";
    const pages=[...document.querySelectorAll("#out .ppg,#out .pg")].map((p,i)=>({page:i+1,text:p.hasAttribute("data-read")?p.innerText.replace(/\u00a0/g," ").replace(/[ \t]+/g," ").trim():""}));
    st.remove();return pages;}
};
document.head.insertAdjacentHTML("beforeend",`<style>${HHListen.css}</style>`);
