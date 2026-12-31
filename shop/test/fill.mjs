/* the buyer's own address in the cart, for the browser tests */
export const fill=async p=>{const f=k=>p.locator(`[data-to=me] [data-f=${k}]`);for(const [k,v] of [['name','Ann Lee'],['line1','1 Main St'],['city','Fresno'],['zip','93650']])await f(k).fill(v);await f('state').selectOption('CA');};
