#!/usr/bin/env node
// Makes the 3D books for "See it on your table" (HHTable in assets/site.js): the closed book, lying down, at its printed size.
//   node tools/ar/make-ar.mjs [book id ...]      without ids: every book already in assets/ar/
// Writes assets/ar/<id>.usdz (iPhone, iPad) and assets/ar/<id>.glb (Android). The cover is the real cover sheet from tools/print/story-book.html
// with the sample's names, so run this again when a cover changes. A new book also needs its id in TABLE in assets/site.js.
// The size comes from TRIM in assets/size.js (size:[w,h] in gifts.js for a book of another size). Pages and covers only: no animation, one texture.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url'; import {createRequire} from 'node:module';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),OUT=path.join(ROOT,'assets/ar');
const {chromium}=createRequire(import.meta.url)('playwright');
fs.mkdirSync(OUT,{recursive:true});
const win={ORDER:{}};new Function('window','document',fs.readFileSync(path.join(ROOT,'assets/gifts.js'),'utf8'))(win,{});
const TRIM=JSON.parse(/const TRIM=(\[[^\]]+\])/.exec(fs.readFileSync(path.join(ROOT,'assets/size.js'),'utf8'))[1]);
const ids=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync(OUT).filter(f=>f.endsWith('.glb')).map(f=>f.slice(0,-4));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));

/* ---- the book, in meters, lying face up: x to the right, y up, z toward the reader ---- */
const IN=.0254,BOARD=.07,LIP=.125; /* thickness of a cover board, and how far it stands out past the pages, in inches */
function book([w,h],spine,uv){
  const X=w/2,Z=h/2,D=spine,cover={p:[],n:[],t:[],i:[]},paper={p:[],n:[],t:[],i:[]};
  /* corners counterclockwise seen from outside */
  const quad=(m,c,n,t)=>{const k=m.p.length;c.forEach((v,j)=>{m.p.push(v.map(x=>x*IN));m.n.push(n);m.t.push(t?t[j]:[0,0]);});m.i.push(k,k+1,k+2,k,k+2,k+3);};
  const {back:[b0,b1],sp:[s0,s1],front:[f0,f1]}=uv,e=.002;
  const top=(y,u0,u1)=>quad(cover,[[-X,y,Z],[X,y,Z],[X,y,-Z],[-X,y,-Z]],[0,1,0],[[u0,1],[u1,1],[u1,0],[u0,0]]);
  const under=(y,u0,u1)=>quad(cover,[[-X,y,-Z],[X,y,-Z],[X,y,Z],[-X,y,Z]],[0,-1,0],[[u0,0],[u1,0],[u1,1],[u0,1]]);
  /* the thin edges of a board take the color of the cover beside them */
  const rim=(y0,y1,l,r)=>{const L=(r-l)*.01;
    quad(cover,[[-X,y0,Z],[X,y0,Z],[X,y1,Z],[-X,y1,Z]],[0,0,1],[[l,1-e],[r,1-e],[r,1-e],[l,1-e]]);
    quad(cover,[[X,y0,-Z],[-X,y0,-Z],[-X,y1,-Z],[X,y1,-Z]],[0,0,-1],[[r,e],[l,e],[l,e],[r,e]]);
    const fore=l===f0?r-L:r+0*L;quad(cover,[[X,y0,Z],[X,y0,-Z],[X,y1,-Z],[X,y1,Z]],[1,0,0],[[fore,1],[fore,0],[fore,0],[fore,1]]);};
  top(D,f0,f1);under(D-BOARD,f0,f0+e);rim(D-BOARD,D,f0,f1);
  under(0,b1,b0);top(BOARD,b1-e,b1);rim(0,BOARD,b1,b0);
  /* spine: its left edge on the sheet meets the back cover, its right edge the front */
  quad(cover,[[-X,0,-Z],[-X,0,Z],[-X,D,Z],[-X,D,-Z]],[-1,0,0],[[s0,0],[s0,1],[s1,1],[s1,0]]);
  const S=-X+BOARD;quad(cover,[[S,BOARD,Z],[S,BOARD,-Z],[S,D-BOARD,-Z],[S,D-BOARD,Z]],[1,0,0],[[s0,1],[s0,0],[s1,0],[s1,1]]);
  for(const [z,n,a,b] of [[Z,1,-X,S],[-Z,-1,S,-X]])quad(cover,[[a,BOARD,z],[b,BOARD,z],[b,D-BOARD,z],[a,D-BOARD,z]],[0,0,n],[[s0,n>0?1-e:e],[s1,n>0?1-e:e],[s1,n>0?1-e:e],[s0,n>0?1-e:e]]);
  const x=X-LIP,z=Z-LIP,y0=BOARD,y1=D-BOARD;
  quad(paper,[[S,y0,z],[x,y0,z],[x,y1,z],[S,y1,z]],[0,0,1]);quad(paper,[[x,y0,-z],[S,y0,-z],[S,y1,-z],[x,y1,-z]],[0,0,-1]);quad(paper,[[x,y0,z],[x,y0,-z],[x,y1,-z],[x,y1,z]],[1,0,0]);
  return {cover,paper};
}
const PAPER=[.9,.86,.78]; /* linear light */

function glb(m,jpg,name){
  const parts=[],views=[],acc=[];let at=0;
  const put=(buf,target)=>{views.push({buffer:0,byteOffset:at,byteLength:buf.length,...(target?{target}:{})});parts.push(buf);at+=buf.length;const pad=(4-at%4)%4;if(pad){parts.push(Buffer.alloc(pad));at+=pad;}return views.length-1;};
  const f32=a=>Buffer.from(new Float32Array(a.flat()).buffer),prim=(q,mat)=>{const n=q.p.length,mm=f=>[0,1,2].map(k=>Math[f](...q.p.map(v=>Math.fround(v[k]))));
    acc.push({bufferView:put(f32(q.p),34962),componentType:5126,count:n,type:'VEC3',min:mm('min'),max:mm('max')});const P=acc.length-1;
    acc.push({bufferView:put(f32(q.n),34962),componentType:5126,count:n,type:'VEC3'});const N=acc.length-1;const at={POSITION:P,NORMAL:N};
    if(!mat){acc.push({bufferView:put(f32(q.t),34962),componentType:5126,count:n,type:'VEC2'});at.TEXCOORD_0=acc.length-1;}
    acc.push({bufferView:put(Buffer.from(new Uint16Array(q.i).buffer),34963),componentType:5123,count:q.i.length,type:'SCALAR'});
    return {attributes:at,indices:acc.length-1,material:mat};};
  const primitives=[prim(m.cover,0),prim(m.paper,1)],img=put(jpg);
  const j={asset:{version:'2.0',generator:'Chimney Books'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name}],meshes:[{name,primitives}],
    materials:[{name:'Cover',pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.55}},{name:'Pages',pbrMetallicRoughness:{baseColorFactor:[...PAPER,1],metallicFactor:0,roughnessFactor:.95}}],
    textures:[{source:0,sampler:0}],samplers:[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}],images:[{bufferView:img,mimeType:'image/jpeg'}],accessors:acc,bufferViews:views,buffers:[{byteLength:at}]};
  let js=Buffer.from(JSON.stringify(j));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);const bin=Buffer.concat(parts),u=(...a)=>{const b=Buffer.alloc(a.length*4);a.forEach((x,i)=>b.writeUInt32LE(x,i*4));return b;};
  return Buffer.concat([u(0x46546C67,2,28+js.length+bin.length,js.length,0x4E4F534A),js,u(bin.length,0x004E4942),bin]);
}

/* a usdz is a zip that isn't compressed, with every file starting at a multiple of 64 bytes */
function usdz(m,jpg){
  const v=a=>a.map(p=>`(${p.map(x=>+x.toFixed(6)).join(', ')})`).join(', ');
  const mesh=(n,q,mat,uv)=>`
    def Mesh "${n}" (
        prepend apiSchemas = ["MaterialBindingAPI"]
    )
    {
        uniform bool doubleSided = 0
        int[] faceVertexCounts = [${Array(q.i.length/3).fill(3).join(', ')}]
        int[] faceVertexIndices = [${q.i.join(', ')}]
        rel material:binding = </Book/${mat}>
        normal3f[] normals = [${v(q.n)}] (
            interpolation = "vertex"
        )
        point3f[] points = [${v(q.p)}]
${uv?`        texCoord2f[] primvars:st = [${v(q.t.map(([a,b])=>[a,1-b]))}] (
            interpolation = "vertex"
        )\n`:''}        uniform token subdivisionScheme = "none"
    }`;
  const usda=Buffer.from(`#usda 1.0
(
    defaultPrim = "Book"
    metersPerUnit = 1
    upAxis = "Y"
)

def Xform "Book" (
    kind = "component"
)
{${mesh('Cover',m.cover,'CoverMat',true)}${mesh('Pages',m.paper,'PagesMat')}

    def Material "CoverMat"
    {
        token outputs:surface.connect = </Book/CoverMat/Surface.outputs:surface>

        def Shader "Surface"
        {
            uniform token info:id = "UsdPreviewSurface"
            color3f inputs:diffuseColor.connect = </Book/CoverMat/Picture.outputs:rgb>
            float inputs:metallic = 0
            float inputs:roughness = 0.55
            token outputs:surface
        }

        def Shader "Reader"
        {
            uniform token info:id = "UsdPrimvarReader_float2"
            string inputs:varname = "st"
            float2 outputs:result
        }

        def Shader "Picture"
        {
            uniform token info:id = "UsdUVTexture"
            asset inputs:file = @cover.jpg@
            token inputs:sourceColorSpace = "sRGB"
            float2 inputs:st.connect = </Book/CoverMat/Reader.outputs:result>
            token inputs:wrapS = "clamp"
            token inputs:wrapT = "clamp"
            float3 outputs:rgb
        }
    }

    def Material "PagesMat"
    {
        token outputs:surface.connect = </Book/PagesMat/Surface.outputs:surface>

        def Shader "Surface"
        {
            uniform token info:id = "UsdPreviewSurface"
            color3f inputs:diffuseColor = (${PAPER.join(', ')})
            float inputs:metallic = 0
            float inputs:roughness = 0.95
            token outputs:surface
        }
    }
}
`);
  const out=[],dir=[];let at=0;
  for(const [name,data] of [['book.usda',usda],['cover.jpg',jpg]]){
    const nm=Buffer.from(name),crc=zlib.crc32(data);let pad=(64-(at+30+nm.length)%64)%64;if(pad&&pad<4)pad+=64;
    const extra=Buffer.alloc(pad);if(pad){extra.writeUInt16LE(0x1986,0);extra.writeUInt16LE(pad-4,2);}
    const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(0x21,12);h.writeUInt32LE(crc,14);h.writeUInt32LE(data.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(nm.length,26);h.writeUInt16LE(pad,28);
    const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x21,14);c.writeUInt32LE(crc,16);c.writeUInt32LE(data.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(nm.length,28);c.writeUInt32LE(at,42);
    dir.push(c,nm);out.push(h,nm,extra,data);at+=30+nm.length+pad+data.length;}
  const cd=Buffer.concat(dir),e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(2,8);e.writeUInt16LE(2,10);e.writeUInt32LE(cd.length,12);e.writeUInt32LE(at,16);
  return Buffer.concat([...out,cd,e]);
}

const b=await chromium.launch();let bad=0;
await Promise.all(ids.map(async id=>{
  const g=win.HHGifts.find(x=>x.id===id);if(!g||g.draft||!g.sample||!g.sample.spreads){bad++;return console.log(`STOP ${id}: no live book with a story cover sheet`);}
  const spine=g.sample.spine||.25,size=g.size||TRIM,W=18.75+spine,H=10.25,wrap=.75,fw=9.375;
  /* 2,048 pixels for both boards and the spine */
  const cw=W-2*wrap,ch=H-2*wrap,p=await b.newPage({viewport:{width:Math.ceil(W*96),height:Math.ceil(H*96)},deviceScaleFactor:2048/(cw*96)}),err=[];
  p.on('pageerror',e=>err.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/order\.json|favicon/.test(r.url()))err.push(`${r.status()} ${r.url()}`);});
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/print/story-book.html?book=${id}&part=cover`,{waitUntil:'networkidle'});await p.waitForTimeout(600);
  await p.addStyleTag({content:'.board{display:none!important}body{margin:0!important}'});
  const jpg=await p.screenshot({type:'jpeg',quality:86,clip:{x:wrap*96,y:wrap*96,width:cw*96,height:ch*96}});await p.close();
  const u=x=>(x-wrap)/cw,m=book(size,spine,{back:[0,u(fw)],sp:[u(fw),u(fw+spine)],front:[u(fw+spine),1]});
  const G=glb(m,jpg,g.name),U=usdz(m,jpg);fs.writeFileSync(path.join(OUT,id+'.glb'),G);fs.writeFileSync(path.join(OUT,id+'.usdz'),U);
  if(err.length)bad++;console.log(`${err.length?'LOOK':'OK'} ${id}: ${size.join(' x ')} x ${spine} in, ${Math.round(G.length/1024)} KB${err.length?' '+err.join(' | '):''}`);
}));
await b.close();srv.close();process.exit(bad?1:0);
