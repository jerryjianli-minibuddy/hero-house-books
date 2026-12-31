// The three things we need from Stripe, over plain HTTPS. No card number ever reaches this code: customers type it on Stripe's own page.
const VERSION='2026-12-16.endive',BOOK='txcd_99999999';
function form(o,pre='',out=new URLSearchParams()){for(const [k,v] of Object.entries(o)){if(v===undefined||v===null)continue;const key=pre?`${pre}[${k}]`:k;typeof v==='object'?form(v,key,out):out.append(key,String(v));}return out;}
async function call(env,method,path,body,idem){
  const r=await fetch(`${env.STRIPE_API||'https://api.stripe.com'}/v1/${path}`,{method,headers:{authorization:`Bearer ${env.STRIPE_KEY.trim()}`,'stripe-version':VERSION,...(body?{'content-type':'application/x-www-form-urlencoded'}:{}),...(idem?{'idempotency-key':idem}:{})},body:body?form(body):undefined});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(`Stripe ${r.status}: ${j.error&&j.error.message||path}`);return j;}
export const createSession=(env,o,{lines,away})=>call(env,'POST','checkout/sessions',{
  mode:'payment',client_reference_id:o.id,metadata:{order:o.id},payment_intent_data:{metadata:{order:o.id}},
  success_url:`${env.SITE}/order.html?id=${o.id}`,cancel_url:`${env.SITE}/cart.html`,
  line_items:lines.map(l=>({quantity:l.n,price_data:{currency:'usd',unit_amount:l.unit,tax_behavior:'exclusive',product_data:{name:l.name,tax_code:BOOK}}})),
  shipping_address_collection:{allowed_countries:['US']},phone_number_collection:{enabled:true},
  shipping_options:[{shipping_rate_data:{type:'fixed_amount',display_name:away?`Shipping, with ${away} extra ${away>1?'addresses':'address'}`:'Shipping in the United States',fixed_amount:{amount:o.shipping,currency:'usd'},tax_behavior:'exclusive'}}],
  automatic_tax:{enabled:env.TAX==='on'},allow_promotion_codes:env.CODES==='on'
},`${o.id}-${Math.floor(Date.now()/36e5)}`);
export const readSession=(env,id)=>{if(!/^cs_\w+$/.test(id||''))throw new Error('Not a session');return call(env,'GET','checkout/sessions/'+id);};
/* the demo shop takes Stripe's sandbox keys only, the live shop anything but those */
export const testKey=env=>/^(sk|rk)_test_/.test((env.STRIPE_KEY||'').trim());
export const readEvent=(env,id)=>{if(!/^evt_\w+$/.test(id||''))throw new Error('Not an event');return call(env,'GET','events/'+id);};
export const HEARS=['checkout.session.completed','checkout.session.async_payment_succeeded','charge.refunded','charge.dispute.created'];
/* tells Stripe once where to report payments */
export async function listen(env){const url=env.SITE+'/api/stripe/hook',l=await call(env,'GET','webhook_endpoints?limit=100');if(l.data.some(w=>w.url===url&&w.status==='enabled'))return 'was there';
  await call(env,'POST','webhook_endpoints',{url,enabled_events:HEARS,description:'Chimney Books shop'});return 'added';}
/* https://docs.stripe.com/webhooks#verify-manually : t=time, v1=HMAC of "time.body", no older than 5 minutes */
export async function checkHook(secret,header,raw,hmac,same){const ps=header.split(',').map(x=>x.split('=')),t=(ps.find(x=>x[0]==='t')||[])[1];if(!t||Math.abs(Date.now()/1000-t)>300)return false;
  const want=await hmac(secret,`${t}.${raw}`);for(const [k,v] of ps)if(k==='v1'&&await same(v,want))return true;return false;}
