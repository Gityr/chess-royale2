(function(g){
const C={
 pawn:{n:'Пешка',g:'♟️',c:1,cd:2000,v:1,m:[['p']],d:'ходит как шахматная пешка'},
 skeleton:{n:'Скелет',g:'💀',c:1,cd:1500,v:1,m:[['f',1],['d',1]],d:'на 1 вперёд или по диагонали'},
 goblin:{n:'Гоблин',g:'👺',c:2,cd:1800,v:2,m:[['g'],['o',1]],d:'прыгает на 2 клетки по прямой'},
 knightc:{n:'Рыцарь',g:'🛡️',c:3,cd:2200,v:3,m:[['k',1]],d:'1 клетка в любую сторону'},
 archer:{n:'Лучница',g:'🏹',c:3,cd:2400,v:3,m:[['d',3]],d:'по диагонали до 3 клеток'},
 hog:{n:'Всадник на кабане',g:'🐗',c:4,cd:2600,v:4,m:[['f',4]],d:'таран вперёд до 4 клеток'},
 valk:{n:'Валькирия',g:'🪓',c:4,cd:2800,v:4,m:[['k',2]],d:'в любую сторону до 2 клеток'},
 wizard:{n:'Волшебник',g:'🧙',c:5,cd:2800,v:5,m:[['d',2],['o',1]],d:'диагональ до 2 + 1 по прямой'},
 giant:{n:'Гигант',g:'🗿',c:5,cd:3500,v:5,m:[['o',3]],d:'по прямой до 3 клеток'},
 dragon:{n:'Дракон',g:'🐉',c:6,cd:3200,v:7,m:[['k',3]],d:'любое направление до 3 клеток'},
 pekka:{n:'П.Е.К.К.А',g:'🤖',c:7,cd:3600,v:8,m:[['o',4],['n']],d:'прямые до 4 + ход конём'},
 knight:{n:'Конь',g:'🐴',c:3,cd:2500,v:3,m:[['n']],d:'шахматный конь'},
 bishop:{n:'Слон',g:'⛪',c:3,cd:2500,v:3,m:[['d',8]],d:'шахматный слон'},
 rook:{n:'Ладья',g:'🏰',c:5,cd:3000,v:5,m:[['o',8]],d:'шахматная ладья'},
 queen:{n:'Ферзь',g:'👸',c:8,cd:4000,v:9,m:[['k',8]],d:'шахматный ферзь'},
 king:{n:'Король',g:'👑',c:0,cd:3000,v:100,m:[['k',1]],d:'1 клетка. Береги его!'},
 fireball:{n:'Огненный шар',g:'🔥',c:4,spell:1,d:'сжигает вражескую фигуру (не короля)'},
 freeze:{n:'Заморозка',g:'❄️',c:3,spell:1,d:'замораживает все фигуры врага на 3 сек'}
};
const POOL=Object.keys(C).filter(k=>k!=='king');
const O=[[1,0],[-1,0],[0,1],[0,-1]],X=[[1,1],[1,-1],[-1,1],[-1,-1]];
const NJ=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
function moves(b,i,att){
 const p=b[i],r=i>>3,c=i&7,o=[],f=p.s?1:-1;
 const add=(rr,cc)=>{if(rr<0||rr>7||cc<0||cc>7)return 0;const j=rr*8+cc,q=b[j];if(!q||q.s!==p.s)o.push(j);return !q};
 for(const [k,mx] of C[p.t].m){
  if(k==='p'){
   for(const dc of[-1,1]){const rr=r+f,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8){const j=rr*8+cc;if(att||(b[j]&&b[j].s!==p.s))o.push(j)}}
   if(!att&&r+f>=0&&r+f<8&&!b[(r+f)*8+c]){o.push((r+f)*8+c);
    const r2=r+2*f;if((p.s?r<=1:r>=6)&&r2>=0&&r2<8&&!b[r2*8+c])o.push(r2*8+c)}
  }else if(k==='n')for(const[a,d]of NJ)add(r+a,c+d);
  else if(k==='g')for(const[a,d]of O)add(r+2*a,c+2*d);
  else{const D=k==='o'?O:k==='d'?X:k==='k'?O.concat(X):[[f,0]];
   for(const[a,d]of D){let rr=r+a,cc=c+d,n=1;while(n++<=mx&&add(rr,cc)){rr+=a;cc+=d}}}
 }
 return o;
}
const zone=(s,j)=>s===0?(j>>3)>=5:(j>>3)<=2;
const X_={C,POOL,moves,zone};
if(typeof module!=='undefined')module.exports=X_;else g.SH=X_;
})(this);
