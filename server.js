const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const {C,POOL,moves,zone}=require('./public/shared.js');
const PUB=path.join(__dirname,'public');
const MT={'.html':'text/html;charset=utf-8','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{
 let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';
 const f=path.join(PUB,u);if(!f.startsWith(PUB+path.sep)){r.writeHead(403);return r.end()}
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end('404')}r.writeHead(200,{'Content-Type':MT[path.extname(f)]||'application/octet-stream'});r.end(d)});
});
const wss=new WebSocketServer({server:srv});
const rooms=new Map();let waiting=null;
const pick=()=>POOL[Math.random()*POOL.length|0];
function mkGame(){
 const b=Array(64).fill(null),t=Date.now()+3000,back=['rook','knight','bishop',0,'king','bishop','knight','rook'];
 for(let c=0;c<8;c++){
  b[8+c]={t:'pawn',s:1,r:t};b[48+c]={t:'pawn',s:0,r:t};
  if(back[c]){b[c]={t:back[c],s:1,r:t};b[56+c]={t:back[c],s:0,r:t}}
 }
 return {b,el:[5,5],h:[[pick(),pick(),pick(),pick()],[pick(),pick(),pick(),pick()]],w:null,last:Date.now()};
}
function send(ws,o){if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))}
function bcast(R){
 const g=R.g;
 R.pl.forEach((ws,s)=>send(ws,{t:'st',now:Date.now(),s,b:g.b,el:g.el,h:g.h[s],w:g.w}));
}
function handle(R,s,m){
 const g=R.g;if(!g||g.w!==null)return;const now=Date.now();
 if(m.type==='move'){
  const p=g.b[m.from];
  if(!p||p.s!==s||now<p.r||!moves(g.b,m.from).includes(m.to))return;
  const q=g.b[m.to];g.b[m.to]=p;g.b[m.from]=null;p.r=now+C[p.t].cd;
  if(p.t==='pawn'&&(m.to>>3)===(s?7:0))p.t='queen';
  if(q&&q.t==='king')g.w=s;
 }else if(m.type==='deploy'||m.type==='spell'){
  const id=g.h[s][m.k],sp=C[id];if(!sp||g.el[s]<sp.c)return;
  if(m.type==='deploy'){
   if(sp.spell||g.b[m.to]||!zone(s,m.to))return;
   g.b[m.to]={t:id,s,r:now+1500};
  }else{
   if(!sp.spell)return;
   if(id==='fireball'){const q=g.b[m.to];if(!q||q.s===s||q.t==='king')return;g.b[m.to]=null}
   else for(const q of g.b)if(q&&q.s!==s)q.r=Math.max(q.r,now)+3000;
  }
  g.el[s]-=sp.c;g.h[s][m.k]=pick();
 }
 bcast(R);
}
wss.on('connection',ws=>{
 let R=null,S=-1;
 ws.on('message',raw=>{
  let m;try{m=JSON.parse(raw)}catch{return}
  if(m.type==='join'&&!R){
   let id=String(m.room||'').replace(/[^\w-]/g,'').slice(0,20);
   if(!id){
    if(waiting&&rooms.has(waiting)&&rooms.get(waiting).pl.length===1)id=waiting;
    else{id='q'+Math.random().toString(36).slice(2,8);waiting=id}
   }
   R=rooms.get(id);if(!R){R={id,pl:[],g:null};rooms.set(id,R)}
   if(R.pl.length>=2){R=null;return send(ws,{t:'err',msg:'Комната занята'})}
   S=R.pl.length;R.pl.push(ws);send(ws,{t:'joined',s:S,room:id});
   if(R.pl.length===2){R.g=mkGame();bcast(R)}
  }else if(R&&R.g)handle(R,S,m);
 });
 ws.on('close',()=>{
  if(!R)return;
  if(R.g&&R.g.w===null){R.g.w=1-S;bcast(R)}
  R.pl[S]=null;if(!R.pl.some(Boolean)){rooms.delete(R.id);if(waiting===R.id)waiting=null}
 });
});
setInterval(()=>{
 const now=Date.now();
 for(const R of rooms.values()){const g=R.g;if(!g||g.w!==null)continue;
  const dt=now-g.last;g.last=now;g.el=g.el.map(e=>Math.min(10,e+dt/2000));bcast(R)}
},100);
srv.listen(process.env.PORT||3000,()=>console.log('Chess Royale: http://localhost:'+(process.env.PORT||3000)));
