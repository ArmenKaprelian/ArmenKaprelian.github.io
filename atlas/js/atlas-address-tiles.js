// Each address tile holds one year, in original coordinate order, with no firm identifiers.
const TILE_METRES = 32000, TILE_HEADER = 16;
function decodeTile(buffer, tx, ty, industryClass, breaks) {
  const dv = new DataView(buffer);
  const n = dv.getUint32(4, true);
  if (dv.getUint32(0,true)!==0x314c4954 || dv.getInt32(8,true)!==tx || dv.getInt32(12,true)!==ty || buffer.byteLength!==TILE_HEADER+29*n) throw Error('Incorrect 2024 address tile.');
  let offset = TILE_HEADER;
  const bytes = new Uint8Array(buffer);
  function plane16() {
    const out=new Uint16Array(n);
    for(let i=0;i<n;i++) out[i]=bytes[offset+i] | (bytes[offset+n+i]<<8);
    offset+=2*n;
    return out;
  }
  function plane8() {const c=bytes.subarray(offset,offset+n);offset+=n;return c;}
  const dx=plane16(),dy=plane16(),x=new Int32Array(n),y=new Int32Array(n);
  let xx=0,yy=0;
  for(let i=0;i<n;i++){xx+=dx[i];yy=dx[i] ? dy[i] : yy+dy[i];x[i]=tx*TILE_METRES+xx;y[i]=ty*TILE_METRES+yy;}
  const nn=plane16(),a=plane16(),f=plane16(),rv=plane16(),cls=plane8();
  const mixInd=[],mixSh=[];
  for(let k=0;k<8;k++){mixInd.push(plane8());mixSh.push(plane8());}
  const indCls=new Uint8Array(n),share=new Uint8Array(n);
  for(let i=0;i<n;i++){
    nn[i]++;a[i]=nn[i]-a[i];indCls[i]=industryClass[mixInd[0][i]];
    let k=0,s=100*a[i]/nn[i];while(k<breaks.length&&s>=breaks[k])k++;share[i]=k;
  }
  return {year:2024,n,x,y,nn,a,f,rv,cls,mixInd,mixSh,indCls,share,ind:mixInd[0],ish:mixSh[0],mk:8};
}
function mergeTiles(parts) {
  const n=parts.reduce((sum,p)=>sum+p.n,0),dest={year:2024,n,mk:8,mixInd:[],mixSh:[]};
  function join(column,Type) {
    const buf=new Type(n);let i=0;
    for(const part of parts){const v=column(part);buf.set(v,i);i+=v.length;}
    return buf;
  }
  const x=join(p=>p.x,Int32Array),y=join(p=>p.y,Int32Array);
  const ord=Uint32Array.from(x,(_,i)=>i);
  ord.sort((i,j)=>x[i]-x[j] || y[i]-y[j]);
  function ordered(a) {const out=new a.constructor(n);for(let i=0;i<n;i++)out[i]=a[ord[i]];return out;}
  dest.x=ordered(x);dest.y=ordered(y);
  for(const key of ['nn','a','f','rv','cls','share','indCls'])dest[key]=ordered(join(p=>p[key],parts[0][key].constructor));
  for(let k=0;k<8;k++)for(const key of ['mixInd','mixSh'])dest[key].push(ordered(join(p=>p[key][k],Uint8Array)));
  dest.ind=dest.mixInd[0];dest.ish=dest.mixSh[0];
  return dest;
}

const tileCache = new Map();
let divisionClasses, statementBreaks;
async function getTile(tile) {
  const {x,y}=tile, key=x+','+y;
  if (!tileCache.has(key)) {
    const job=(async()=>{
      const raw=await new Response(tile.blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      return decodeTile(raw,x,y,divisionClasses,statementBreaks);
    })().catch(e=>{tileCache.delete(key);throw e});
    tileCache.set(key,job);
  }
  return tileCache.get(key);
}
self.onmessage=async({data})=>{
  if(data.init){divisionClasses=data.divisionClasses;statementBreaks=data.breaks;return;}
  try {
    const parts=await Promise.all(data.tiles.map(getTile)), result=mergeTiles(parts);
    const buffers=new Set();
    for(const [k,v] of Object.entries(result)){
      if(ArrayBuffer.isView(v))buffers.add(v.buffer);
      else if(Array.isArray(v))for(const col of v)buffers.add(col.buffer);
    }
    self.postMessage({id:data.id,result},[...buffers]);
  }catch(e){self.postMessage({id:data.id,error:e.message});}
};
