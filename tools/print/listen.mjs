// The read-aloud code of one order. The code holds only a random key, so it can print before the reading is recorded, and the reading can be made again later.
// The key is written into order.json the first time: a reprint must carry the same code. How the reading is made: tools/listen/README.md
import fs from 'fs'; import path from 'path'; import {randomBytes} from 'crypto'; import {fileURLToPath} from 'url';
const cfg=JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'../listen/config.json'),'utf8'));
export function addCode(order,orderPath){
  if(!/^[\w-]{22}$/.test(order.listen?.key||'')){
    const saved=JSON.parse(fs.readFileSync(orderPath,'utf8'));
    saved.listen={...saved.listen,key:randomBytes(16).toString('base64url')};
    fs.writeFileSync(orderPath,JSON.stringify(saved,null,1));order.listen=saved.listen;
  }
  order.listen={...order.listen,url:`${cfg.base}l/#${order.listen.key}`};
}
// what the voice will read, saved next to the PDFs as read.json
export async function saveWords(p,order,out,book,title){
  const pages=await p.evaluate(()=>HHListen.words());
  fs.writeFileSync(path.join(out,'read.json'),JSON.stringify({book,lang:order.lang||'en',title,key:order.listen.key,url:order.listen.url,say:order.say||{},pages},null,1));
}
export const codeNotes=[...(cfg.base_is_permanent?[]:['The read-aloud code uses the test address. A code can\'t be changed once it is printed, so set the permanent one in tools/listen/config.json before a real order']),
  'Make the reading and put it online before this goes to the printer (tools/listen/README.md)'];
