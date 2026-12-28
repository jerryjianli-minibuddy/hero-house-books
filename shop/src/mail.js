// The emails an order sends. Writing them is free; sending to customers needs Cloudflare's $5 plan (CUSTOMER_MAIL on).
// Until then the orders page shows each one to copy and send by hand. No email ever names a date.
import {waiting} from './gifts.js';
const T={
  paid:(o,l)=>waiting(o).length?["One thing left: the photo",`Thank you for your order, ${o.id}. It's paid.\n\nWe still need a photo for ${waiting(o).length===1?'the book':waiting(o).length+' of the books'}, and that comes from the parents. Open your order's page and send them the link you find there:\n${l}\n\nThey don't see what you paid. We email you when the photo is in, and nothing prints until you've seen every page and said yes.`]:JSON.parse(o.items).some(i=>i.ask&&i.ask.done)?["The photo is in",`The parents sent in everything we need for order ${o.id}.\n\nNext we lay out every page and check it. Then we email you to look through it. Nothing prints until you say yes:\n${l}`]:["We've started on your book",`Thank you for your order, ${o.id}.\n\nNext we lay out every page and check it. Then we email you to look through it.\n\nNothing prints until you say yes. Your order's own page is here:\n${l}`],
  proof:(o,l)=>['Your book is ready to look through',`Every page is ready, exactly as it will print.\n\nPlease read every name out loud, even if people look at you, then tell us yes or what to change:\n${l}\n\nNothing prints until you say yes. One round of changes is free.`],
  printing:(o,l)=>['Your book is at the printer',`You said yes, so your book is being printed now and can't be changed any more.\n\nWe'll email you when it ships. Your order's page:\n${l}`],
  shipped:(o,l)=>['Your book is on its way',`It has shipped.${o.tracking?`\n\nFollow ${o.tracking.includes('\n')?'each box':'it'} here:\n${o.tracking}`:''}\n\nIf anything is wrong with it, send us a photo within 14 days:\n${l.split('/order.html')[0]}/contact.html?about=problem&order=${o.id}\n\nYour order's page:\n${l}`]};
export const letter=(o,step,link)=>{if(!T[step])return null;const [subject,text]=T[step](o,link);return {to:o.email,subject,text,sent:false};};
export async function customerMail(env,o,step,link){
  const m=letter(o,step,link);if(!m)return null;const {subject,text}=m;
  if(env.CUSTOMER_MAIL==='on'&&env.EMAIL&&o.email)try{await env.EMAIL.send({from:env.MAIL_FROM,to:o.email,subject,text});m.sent=true;}catch(e){console.error('mail',e&&e.message);await tellOwner(env,`An email didn't go out: ${o.id}`,`${subject}\nSend it from the orders page.`);}
  return m;}
export async function tellOwner(env,subject,text){if(!env.EMAIL||!env.OWNER_MAIL)return;try{await env.EMAIL.send({from:env.MAIL_FROM,to:env.OWNER_MAIL,subject,text:`${text}\n\n${env.SITE}/orders.html`});}catch(e){console.error('owner mail',e&&e.message);}}
