// A pretend Stripe and a pretend RPI, for tests and for trying the shop by hand: node test/pretend.mjs 8790   (then STRIPE_API and RPI_API = http://localhost:8790). /move/<print number>/SHIPPED moves a print on
import http from 'http';
export const state={passes:0,pass:'-',rates:{},refunds:[],discount:0,lost:false,sessions:{},events:{},hooks:[],orders:{},asked:[],down:false,refuse:null,track:null};
const read=q=>new Promise(r=>{let s='';q.on('data',d=>s+=d);q.on('end',()=>r(s));});
export const server=http.createServer(async(q,r)=>{
  const s=await read(q),u=new URL(q.url,'http://x'),p=u.pathname,send=(o,c=200)=>{r.statusCode=c;r.setHeader('content-type','application/json');r.end(JSON.stringify(o));};
  state.asked.push({m:q.method,p,h:q.headers,s});
  if(p.startsWith('/pay/')){const x=state.sessions[p.slice(5)];Object.assign(x,{status:'complete',payment_status:'paid'});r.statusCode=303;r.setHeader('location',x.back);return r.end();} /* what a customer does on Stripe's page */
  if(p==='/seen')return send(state.orders);if(p.startsWith('/move/')){const [,,id,st]=p.split('/');state.orders[id].status=st;return send({});}
  /* the state's rate lookup */
  if(p==='/api/taxrate/GetRateByAddress'){if(state.lost)return send({},500);const c=u.searchParams.get('city').toUpperCase();return send({taxRateInfo:c==='FRESNO'?[{rate:.0835,jurisdiction:'FRESNO',city:'FRESNO',county:'FRESNO'}]:c==='CLOVIS'?[{rate:.0885,jurisdiction:'CLOVIS',city:'CLOVIS',county:'FRESNO'}]:[{rate:.095,jurisdiction:'LOS ANGELES',city:'LOS ANGELES',county:'LOS ANGELES'}]});}
  if(p.startsWith('/v1/')){
    if(!/^Bearer sk_test_/.test(q.headers.authorization||''))return send({error:{message:'bad key'}},401);const f=new URLSearchParams(s),[,,what,a,b]=p.split('/');
    if(what==='account')return send({settings:{dashboard:{display_name:'Chimney Books'}}});
    if(what==='tax_rates'){const id='txr_'+(Object.keys(state.rates).length+1);return send(state.rates[id]={id,percentage:+f.get('percentage'),jurisdiction:f.get('jurisdiction')});}
    if(what==='refunds'){if(q.method==='POST'){const r={id:'re_'+(state.refunds.length+1),payment_intent:f.get('payment_intent'),amount:+f.get('amount'),status:'succeeded',created:Math.floor(Date.now()/1000),metadata:{tax:f.get('metadata[tax]')}};state.refunds.push(r);return send(r);}return send({data:state.refunds.filter(r=>r.payment_intent===u.searchParams.get('payment_intent'))});}
    if(what==='payment_intents')return send({id:a,latest_charge:{balance_transaction:{fee:175}}});
    if(what==='webhook_endpoints'){if(q.method==='POST')state.hooks.push({url:f.get('url'),status:'enabled'});return send({data:state.hooks});}
    if(what==='events')return state.events[a]?send(state.events[a]):send({error:{message:'none'}},404);
    if(q.method==='POST'){const id='cs_test_'+(Object.keys(state.sessions).length+1);let sub=0,tax=0;for(let i=0;f.has(`line_items[${i}][quantity]`);i++)sub+=f.get(`line_items[${i}][quantity]`)*f.get(`line_items[${i}][price_data][unit_amount]`);
      const off=state.discount;for(let i=0;f.has(`line_items[${i}][quantity]`);i++){const r=state.rates[f.get(`line_items[${i}][tax_rates][0]`)];if(r)tax+=Math.round(f.get(`line_items[${i}][quantity]`)*f.get(`line_items[${i}][price_data][unit_amount]`)*(1-off)*r.percentage/100);}const cut=Math.round(sub*off);
      const ship=+f.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]');
      return send(state.sessions[id]={id,status:'open',url:`http://localhost:${server.address().port}/pay/${id}`,back:f.get('success_url'),client_reference_id:f.get('client_reference_id'),payment_status:'unpaid',currency:'usd',amount_subtotal:sub,amount_total:sub-cut+ship+tax,total_details:{amount_tax:tax,amount_discount:cut},payment_intent:'pi_'+id,customer_details:{email:'ann@example.com',name:'Ann Lee',phone:'+12015550123'},collected_information:null});}
    const x=state.sessions[b];return x?send(x):send({error:{message:'none'}},404);}
  if(p==='/oauth2/token'){state.passes++;if(q.headers.authorization!=='Basic '+Buffer.from('test-id:test-secret').toString('base64')||s!=='grant_type=client_credentials')return send({error:'invalid_client'},400);state.pass=`x.${Buffer.from(JSON.stringify({scope:'order/read order/write product/read'})).toString('base64url')}.${state.passes}`;return send({access_token:state.pass,token_type:'Bearer',expires_in:3600});}
  if(q.headers.authorization!=='Bearer '+state.pass)return send({message:'Unauthorized'},401);
  const b=s?JSON.parse(s):null;
  if(p==='/orders/pricing/estimate'){const n=b.orderItems.reduce((t,i)=>t+i.quantity,0),pr=b.orderItems.reduce((t,i)=>t+i.quantity*(10+i.product.pageCount*.12),0);return send({productionPrice:pr,shippingPrice:6.99,shippingTax:0,itemsPricing:b.orderItems.map(()=>({unitPrice:1,totalTaxAmount:1.1}))});}
  if(p==='/orders/create'){if(state.refuse)return send({message:state.refuse},400);const id=b.customerOrderId;if(state.orders[id])return send({message:'Duplicate customerOrderId'},400);state.orders[id]={body:b,status:'RECEIVED'};if(state.down){state.down=false;return q.socket.destroy();}return send({customerOrderId:id,statusCode:'Success'},201);}
  const o=state.orders[p.split('/').pop()];if(!o)return send({message:'Order not found'},404);
  if(q.method==='DELETE')o.status='CANCELLED';
  send({order:{status:o.status},validations:o.bad?[{fatalError:true,humanReadableString:o.bad}]:[],pricing:{orderTotal:22.4},shipmentTracking:o.status==='SHIPPED'?[{trackingNumbers:[{trackingUrl:'https://track.example/'+p.split('/').pop()}]}]:[]});});
if(process.argv[1]===import.meta.filename){
  server.listen(+process.argv[2]||8790,()=>console.log('pretend Stripe and RPI on '+server.address().port));
}
