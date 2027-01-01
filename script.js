/*ENGINE*/
// Bố cục và dãy phím theo hướng dẫn 1–4f dòng của meuz-casio.vercel.app (người dùng xác nhận chạy trên máy thật).
const L={A:'7',B:'8',C:'9',D:'(-)',E:'DMS',F:'INV'},HX={},KY={' ':'SHIFT 8 3 4'};
// Bảng F4: hàng 1..9, cột 0..F
['ẠẮẰẶẤẦẨẬẼẸẾỀỂỄỆỐ','ỒỔỖỘỢỚỜỞỊỎỌỈỦŨỤỲ','Õắằặấầẩậẽẹếềểễệố','ồổỗỠƠộờởịỰỨỪỬơớƯ','ÀÁÂÃẢĂẳẵÈÉÊẺÌÍĨỳ','ĐứÒÓÔạỷừửÙÚỹỵÝỡư','àáâãảăữẫèéêẻìíĩỉ','đựòóôõỏọụùúũủýợỮ','ẲẴẪỶỸỴ'].forEach((r,i)=>[...r.normalize('NFC')].forEach((c,j)=>HX[c]='F4'+(i+1)+j.toString(16).toUpperCase()));
for(const c of "LMNOTUVWXYZabcdefgjk%'()+/:;<=>?@[]^_{}~")HX[c]=c.charCodeAt(0).toString(16).toUpperCase();
Object.assign(HX,{'×':'24','÷':'26','°':'85','→':'8D','∞':'84'});
'A|Ans,B|ALPHA (-),C|ALPHA DMS,D|ALPHA INV,E|ALPHA sin,F|ALPHA cos,G|ALPHA tan,H|X,I|ALPHA ),J|ALPHA Ans,K|ALPHA S⇔D,P|SHIFT X,Q|∫,R|SHIFT ∫,S|ALPHA X,h|SHIFT (,i|SHIFT 0,l|OPTN 1 1,m|OPTN 1 2,n|OPTN 1 3,o|OPTN 1 4,p|OPTN 1 5,q|OPTN 1 6,r|SHIFT ln,s|SHIFT log,t|√,u|ln,v|SHIFT √,w|sin,x|cos,y|tan,z|SHIFT sin,!|ALPHA E10,"|SHIFT E10,#|ALPHA ∫,.|.,-|('.split(',').forEach(p=>{const i=p.indexOf('|',1);KY[p.slice(0,i)]=p.slice(i+1)});
KY[',']='SHIFT )';for(const d of '0123456789')KY[d]=d;
HX['\u2009']='01'; // dấu cách hẹp, rộng 1/3 ô
// LO: byte sau của chữ F4xx mà bàn phím gõ thẳng được
const LO={'60':'(','84':'ALPHA −'};for(const c in KY)if(c!=='-'&&c!==' ')LO[c.charCodeAt(0).toString(16).toUpperCase()]=KY[c];
const isD=c=>c>='0'&&c<='9',rep=(s,n)=>Array(n).fill(s).join(' '),so10=n=>Array.from({length:n},(_,i)=>(i+1)%10).join(' ');
const nByte=c=>c===' '?2:HX[c]?HX[c].length/2:1,tong=s=>s.reduce((a,c)=>a+nByte(c),0);
const TOI=85,MAX=198; // dòng đầu bắt đầu ở byte 85; bộ đệm gõ của máy tối đa 199 byte
// Xếp các chữ phải ghi bằng mã vào 1–3 số. Số đầu chứa 5 byte, các số sau 7 byte, thêm 1 byte ở số mũ.
// Hai chữ có dấu liền nhau gõ được byte sau thì chỉ ghi F4F4 (2 byte), phần còn lại gõ tay.
function xep(s,duoi){
  const U=s.flatMap((c,i)=>HX[c]?[{i,h:HX[c].match(/../g)}]:[]),nho={};
  const gia=h=>h.reduce((a,x)=>a+[...x].reduce((b,y)=>b+(L[y]?8:1),1),0);
  const vua=(h,n,p)=>{const c=n?7:5,g=n?5:3;return p+h.length<=c+1&&h.every((x,q)=>{const o=p+q;return(o!==g||isD(x[0]))&&(o<c||isD(x[0])&&isD(x[1]))})};
  const di=(k,n,p)=>{ // trả về cách rẻ nhất từ chữ thứ k, ở số n, byte p
    const id=k+','+n+','+p;if(id in nho)return nho[id];nho[id]=null;let r=null;
    const c=n?7:5,thu=(x,g,m)=>{if(x&&(!r||x.g+g<r.g))r={g:x.g+g,m:[m,...x.m]}};
    if(k===U.length&&vua(duoi,n,p))return nho[id]={g:gia(duoi),m:[{n,k:'D',h:duoi}]};
    if(k<U.length){const u=U[k],v=U[k+1];
      if(vua(u.h,n,p))thu(di(k+1,n,p+u.h.length),gia(u.h),{n,k:'U',h:u.h,i:u.i});
      if(v&&u.h[0]==='F4'&&v.h[0]==='F4'&&LO[u.h[1]]&&LO[v.h[1]]&&p+2<=c&&vua(['F4','F4'],n,p))
        thu(di(k+2,n,p+2),gia(['F4','F4'])+1+(LO[u.h[1]]+' '+LO[v.h[1]]).split(' ').length,{n,k:'P',h:['F4','F4'],i:u.i,j:v.i,a:u.h[1],b:v.h[1]});
      if(v&&u.h[0]==='F4'&&v.h[0]==='F4'&&LO[u.h[1]]&&!LO[v.h[1]]&&p+3<=c&&vua(['F4',...v.h],n,p)) // chữ sau không gõ tay được: ghi F4 rồi cả chữ sau
        thu(di(k+2,n,p+3),gia(['F4',...v.h])+2+LO[u.h[1]].split(' ').length,{n,k:'P',h:['F4',...v.h],i:u.i,j:v.i,a:u.h[1]})}
    if(p<=c)thu(di(k,n,p+1),5,{n,k:'F',h:['20']});
    else if(n<2){thu(di(k,n+1,0),1000,{n,k:'N',h:[]}); // thêm một số thì đắt hơn mọi cách khác
      if(k<U.length&&U[k].h[0]==='01')thu(di(k+1,n+1,0),1002,{n,k:'N',h:[],i:U[k].i})} // giữa hai số luôn có hai byte 01, giữ một byte làm dấu cách hẹp
    return nho[id]=r};
  const r=di(0,0,0);if(!r)return null;
  const so=[[]];for(const x of r.m)x.k==='N'?so.push([]):so[so.length-1].push(...x.h);
  return{g:r.g,m:r.m,so:so.map((b,n)=>{const c=n?7:5;return{dau:n?'1.':'1.0000',b:b.slice(0,c).join(''),mu:b[c]||''}})};
}
// Phím gõ chữ: con trỏ đang ở đầu, chữ ghi bằng mã đã có sẵn nên chỉ đi qua
function goChu(s,m){
  const k=[];let i=0,thua=0;const toi=j=>{for(;i<j;i++)if(!HX[s[i]])k.push(KY[s[i]])},xoa=()=>{if(thua)k.push(rep('>',thua),rep('DEL',thua));thua=0};
  for(const x of m){
    if(x.k==='F'){thua++;continue}if(x.k==='N'){if(x.i===undefined)thua+=2;else{xoa();toi(x.i);k.push('> > DEL');i++}continue}
    xoa();if(x.k==='D')break;
    toi(x.i);
    if(x.k==='U')k.push('>');else{k.push('>',x.b?LO[x.b]:'>','<',LO[x.a]);i++;toi(x.j);k.push('>')}
    i++;
  }
  toi(s.length);return k.join(' ');
}
const OV='X ALPHA CALC SHIFT X X SHIFT ) 9 SHIFT ) 9',TRAN=OV+' 9 9 CALC = AC < DEL DEL CALC = <',TRAN2=OV+' CALC = <',AT=['7 4 8','7 4 9','7 1 4'],BN=['(-)','DMS','INV'];
const dam=x=>[...x.b+x.mu].filter(c=>L[c]),ks=h=>[...h].map(c=>L[c]?'>':c).join(' '),soPhim=x=>[...x.dau].join(' ')+(x.b?' '+ks(x.b):'')+(x.mu?' E10 '+ks(x.mu):''),soChu=x=>x.dau+x.b+(x.mu?'×10 '+x.mu:'');
const lay=(a,n)=>'SHIFT . '+a.join(' ')+' | '+rep('< 9 DEL',a.length)+' | '+rep('DEL',n);
// ghi thẳng bằng @, dùng cho cách nhiều dòng
function ghiThang(v){
  return{k:lay(v.flatMap((x,i)=>['SHIFT '+AT[i],...dam(x).map(c=>'SHIFT 7 3 '+L[c])]),10)+' | '+v.map(x=>'ALPHA ∫ > ALPHA CALC '+soPhim(x)).join(' | ')+' | CALC '+rep('=',2*v.length+3)+' AC v',
    see:'trước khi bấm CALC: x'+v.map(x=>':@='+soChu(x)).join('')};
}
function dongChu(t,mot){
  const ch=[...t],bad=[...new Set(ch.filter(c=>!HX[c]&&!KY[c]))];
  if(bad.length)return{err:'Máy không viết được: '+bad.join(' ')+'. Hãy đổi ký tự khác.'+(/[♥❤]/.test(t)?' Trái tim thì gõ <3.':'')};
  const o=ch.flatMap((c,i)=>c===' '?[i]:[]),du=Math.max(0,Math.ceil((ch.length-17)*1.5-.5));
  if(du>o.length){const r=ch.length-o.length*2/3;return{err:`“${t}” rộng quá: ${ch.length} ký tự, dù đã thu hẹp dấu cách vẫn cần ${Math.ceil(r)} ô, màn hình chỉ có 17. Hãy bớt chữ hoặc xuống dòng.`}}
  const l=Math.max(0,(17-ch.length)>>1),duoi=mot?['3C','23']:['23'];let best=null;
  const chon=(a,n,i)=>n?o.slice(i).flatMap((x,q)=>chon([...a,x],n-1,i+q+1)):[a];
  for(const h of chon([],du,0)){
    const s=[...' '.repeat(l),...ch.map((c,i)=>h.includes(i)?'\u2009':c),...(mot?' '.repeat(Math.max(0,17-ch.length-l)):'')];
    const x=xep(s,duoi);if(x&&(!best||x.g<best.x.g))best={s,x}}
  if(!best){const y=goiY(ch.join(''),q=>xep([...q],duoi));return{err:`“${t}” có quá nhiều chữ phải ghi bằng mã, ba ký hiệu @ không chứa hết.`+(y?` Viết được: “${y}”.`:' Hãy bớt chữ có dấu.')}}
  return{t,s:best.s,x:best.x,n:tong(best.s)};
}
// Gợi ý: viết hoa a b c d e g j ở đầu từ hoặc bỏ dấu, sao cho đổi ít nhất
function goiY(t,vua){
  const s=[...t],kd=c=>{const x=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace('đ','d').replace('Đ','D');return HX[x]||KY[x]?x:c},o=[];
  s.forEach((c,i)=>{if('abcdegjfk'.includes(c))o.push([i,c.toUpperCase(),!i||s[i-1]===' '?1:4]);else if((HX[c]||'').length===4)o.push([i,kd(c),1.5])});
  let best=null;if(o.length<=12)for(let m=1;m<1<<o.length;m++){let g=0;const r=s.slice();o.forEach(([i,x,w],q)=>{if(m>>q&1){r[i]=x;g+=w}});if((!best||g<best.g)&&vua(r.join('')))best={g,t:r.join('')}}
  return best&&best.t;
}
// Gom phím thành khung: {g:[phím],n} nghĩa là bấm cả khung n lần. Không cắt đôi một lệnh như SHIFT 8 3 4.
function gom(a){
  const t=[],r=[];for(let i=0;i<a.length;){const n=a[i]==='SHIFT'&&(a[i+1]==='7'||a[i+1]==='8'&&a[i+2]==='3')?4:a[i]==='OPTN'?3:a[i]==='SHIFT'||a[i]==='ALPHA'?2:1;t.push(a.slice(i,i+n));i+=n}
  const S=t.map(x=>x.join(' '));
  for(let i=0;i<t.length;){let b=null;
    for(let l=1;l<=10&&i+2*l<=t.length;l++){
      const u=S.slice(i,i+l),g=t.slice(i,i+l).flat();if(g.length>10)break;
      if(l>1&&u.some((x,q)=>q>1&&x===u[q-1]&&x===u[q-2]))continue;
      let n=1;while(u.every((x,q)=>S[i+n*l+q]===x))n++;
      if(n<(g.length>1?2:3))continue;
      if(!b||n*l>b.n*b.l)b={g,n,l}}
    if(b){r.push({g:b.g,n:b.n});i+=b.n*b.l}else r.push(t[i++])}
  return r;
}
// Xếp vào hàng: tối đa 10 phím rời; khung tính thêm một ô cho ×n
function hang(a){
  const R=[];let h=[],w=0;
  for(const x of gom(a)){const k=x.g?x.g.length+1.2:x.length,co=h.some(y=>y.g)||x.g;if(h.length&&w+k>(co?11.3:10)){R.push(h);h=[];w=0}x.g?h.push(x):h.push(...x);w+=k}
  if(h.length)R.push(h);return R;
}
function chia(raw){
  let d=raw.normalize('NFC').replace(/\r/g,'').split('\n').map(x=>x.trim().replace(/ +/g,' ')).filter(Boolean);
  if(d.length===1&&[...d[0]].length>17&&(dongChu(d[0],true).err||[...d[0]].length>20)){ // tự ngắt ở dấu cách: ít dòng nhất, rồi cân nhất
    const w=d[0].split(' ');
    for(let n=2;n<=4;n++){let b=null;const di=(i,a)=>{if(a.length===n){if(i===w.length){const m=Math.max(...a.map(x=>[...x].length));if(m<=17&&(!b||m<b.m))b={m,a}}return}
      for(let j=i+1;j<=w.length;j++){const q=w.slice(i,j).join(' ');if([...q].length>17)break;di(j,[...a,q])}};
      if(w.length<40)di(0,[]);if(b)return b.a}}
  return d;
}
function gen(raw){
  const d=chia(raw);if(!d.length)return{err:'Hãy nhập câu muốn viết.'};
  if(d.length>4)return{err:`Có ${d.length} dòng, màn hình chỉ hiện được 4. Hãy gộp hoặc bớt dòng.`};
  const mot=d.length===1,D=d.map(x=>dongChu(x,mot)),e=D.find(x=>x.err);if(e)return e;
  const VAO=['Xoá máy và vào LineI/LineO','Bước này xoá hết dữ liệu đã lưu trong máy.','SHIFT 9 3 = = | SHIFT MENU 1 3'];
  const nT='Sau CALC, bấm = rồi AC thật nhanh, gần như liền nhau.',nQ='Phím ▶ là đi qua ký hiệu có sẵn, không gõ lại. Phím 9 là số 9 bình thường.';let S;
  if(mot){
    const{s,x,n,t}=D[0],v=x.so,N=v.length;
    if(n>34)return{err:'Câu này quá dài khi có nhiều chữ có dấu. Hãy bớt dấu.'};
    S=[VAO,['Tạo lỗi tràn',nT,TRAN],
    [`Cất chữ vào ${['A','A và B','A, B, C'][N-1]}`,nQ,lay(v.flatMap(dam).map(c=>'SHIFT 7 3 '+L[c]),10)+' | '+v.map((q,i)=>`ALPHA ∫ ALPHA ${BN[i]} ALPHA CALC ${soPhim(q)}`).join(' | ')+' | CALC '+rep('=',N+1),'trước khi bấm CALC: x'+v.map((q,i)=>':'+'ABC'[i]+'='+soChu(q)).join('')],
    ['Lấy “an”','Thay cho bước nhập 100 chữ số. Dãy phím này giống nhau với mọi câu.',TRAN2+' | '+lay(['SHIFT 7 4 8','SHIFT 7 3 INV','SHIFT 7 3 (-)','SHIFT 7 3 DMS'],10)+' | ALPHA ∫ > ALPHA CALC 1 . 0 0 0 0 > > 2 > 9 7 2 3 | CALC = = | AC v < SQ + E10 1 =','trước khi bấm CALC: x:@=1.0000FD2E9723'],
    ['Đưa chữ ra màn hình','Lần này bấm DEL 11 lần, xoá luôn cả x.',TRAN2+' | '+lay(AT.slice(0,N).map(a=>'SHIFT '+a),11)+' | 1 2 3 4 5 6 7 8 9 X | '+BN.slice(0,N).map(a=>'ALPHA ∫ > ALPHA CALC ALPHA '+a).join(' | ')+' | CALC '+rep('=',N+1)+' ^','trước khi bấm CALC: 123456789x'+[...'ABC'].slice(0,N).map(a=>':@='+a).join('')],
    [`Gõ chữ “${t}”`,'Phím ▶ là đi qua chữ có sẵn, DEL xoá ký tự thừa. SHIFT 8 3 4 là dấu cách.','> '+goChu(s,x.m)],
    ['Chữ số lấp và kết thúc',34-n?`Gõ đúng ${34-n} chữ số, rồi các phím cuối.`:'Không cần chữ số lấp.',(34-n?so10(34-n)+' | ':'')+'SHIFT ( > 2 X | CALC =',t]];
  }else{
    let o=TOI;D.forEach(x=>{x.o=o;o+=x.n+1});
    if(o-1>MAX)return{err:`${d.length} dòng này cần ${o-1} byte, máy chỉ gõ được ${MAX}. Hãy bớt khoảng ${Math.ceil((o-1-MAX)/2)} dấu cách hoặc chữ có dấu.`};
    S=[VAO];
    for(let i=D.length-1;i>=0;i--){const{x,s,t,o}=D[i],g=ghiThang(x.so),dau=i===D.length-1,T=`Dòng ${i+1}: `;
      S.push([T+'tạo lỗi tràn',dau?nT:'Từ dòng này không cần bấm nhanh.',dau?TRAN:TRAN2],
      [T+'ghi mã',nQ,g.k,g.see],
      [T+`gõ ${o} chữ số lấp`,'Bấm ▶ một lần, rồi gõ đúng số chữ số này.','> | '+so10(o)],
      [T+`gõ “${t}”`,'Phím ▶ là đi qua chữ có sẵn, DEL xoá ký tự thừa. Cuối cùng bấm = rồi ON.',goChu(s,x.m)+' | = ON'])}
    const g=ghiThang([{dau:'1.0000',b:'FD24C29923',mu:''}]);
    S.push([`Hiện cả ${d.length} dòng: tạo lỗi tràn`,'Dãy phím từ đây giống nhau với mọi câu.',TRAN2],['Ghi lệnh hiện chữ',nQ,g.k,g.see],['Hiện chữ','',' > > 0 0 4 SHIFT cos 1 0 sin SQ 0 0 v 0 0 ='.trim(),d.join(' / ')]);
  }
  return{t:d.join(' / '),dong:d,chu:D.map(x=>x.s),D,steps:S.map(([title,note,k,see])=>{
    const doan=k.split(' | ').map(r=>r.split(' ').filter(Boolean));
    return{title,note,keys:doan.flat(),rows:doan.flatMap(hang),see}})};
}
/*END*/
{
const $=i=>document.getElementById(i),esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const AR={'<':'◀','>':'▶','^':'▲',v:'▼'};
const cls=k=>k==='SHIFT'?'s w':k==='ALPHA'?'a w':AR[k]?'r':k==='DEL'?'d w':k.length>2&&k!=='INV'&&k!=='DMS'?'w':'';
const face=k=>AR[k]||({X:'<i>x</i>',INV:'<i>x</i><sup>-1</sup>',SQ:'<i>x</i><sup>2</sup>',E10:'×10<sup>x</sup>',FRAC:'□/□',DMS:'° ′ ″'})[k]||esc(k);
let cur,done={},pdfOK=true,dl=null;
const store=()=>{try{localStorage.setItem('spell',JSON.stringify({t:$('txt').value,m:15,done}))}catch{}};
const kb=k=>`<kbd class="${cls(k)}">${face(k)}</kbd>`,dai=k=>k.g&&k.n>4&&k.g.length>4;
const nut=(id,n)=>{const c=done['d'+id]||0;return`<button class="dem${c>=n?' du':''}" data-d="${id}" data-n="${n}">${c>=n?`Đủ ${n} lượt`:`Đã bấm ${c}/${n} lượt`}</button>`};
const vuaLcd=()=>{const l=$('lcd');l.style.fontSize='';for(let z=parseFloat(getComputedStyle(l).fontSize);l.scrollWidth>l.clientWidth&&z>12;)l.style.fontSize=--z+'px'};
document.fonts?.ready.then(()=>vuaLcd());addEventListener('resize',()=>vuaLcd());
function draw(){
  const t=$('txt').value,D=chia(t);cur=gen(t);const d=cur.dong||D;
  $('cnt').textContent=(d.length?d:['']).map(x=>[...x].length).join(' + ')+' ký tự';
  $('lcd').innerHTML=cur.chu?cur.chu.map(c=>esc(c.join('').trim()).replace(/\u2009/g,'<i></i>')).join('\n'):esc(D.slice(0,4).join('\n'))||' ';vuaLcd();
  $('msg').className=cur.err?'bad':'';$('pdf').disabled=!!cur.err||!pdfOK;
  if(cur.err){$('msg').textContent=cur.err;$('out').innerHTML='';return}
  $('msg').textContent=`${d.length} dòng, ${cur.steps.length} bước, ${cur.steps.reduce((a,s)=>a+s.keys.length,0)} lần bấm.`+(D.length>1&&!t.trim().includes('\n')?' Câu dài nên đã tự tách dòng.':'')+(d.length>1?' Máy hiện cả mấy dòng cùng lúc ở bước cuối.':'');
  $('out').innerHTML=cur.steps.map((s,i)=>`<section class="step"><h2>Bước ${i+1}. ${esc(s.title)}</h2><p>${esc(s.note)}</p>${s.rows.map((r,j)=>{const id=`${i+1}.${j+1}`;return`<div class="row"><label><input type="checkbox" data-id="${id}"${done[id]?' checked':''} aria-label="Đã bấm hàng ${id}">${id}</label><div><div class="keys">${r.map(k=>k.g?`<span class="grp"><span class="box" style="--c:${k.g.length}">${k.g.map(kb).join('')}</span><b>×${k.n}</b></span>`:kb(k)).join('')}</div>${r.filter(dai).map(k=>nut(id,k.n)).join('')}</div></div>`}).join('')}${s.see?`<p class="see"><b>Màn hình:</b> ${esc(s.see)}</p>`:''}</section>`).join('');
}
// ---- PDF: vẽ từng trang lên canvas rồi nhúng JPEG
const F='"Be Vietnam Pro",Arial,sans-serif';
function pages(d){
  const W=1240,H=1754,M=84,list=[];let c,y;
  const tx=(s,x,yy,f,col='#18222d',al='left')=>{c.font=f;c.fillStyle=col;c.textAlign=al;c.fillText(s,x,yy)};
  const wrap=(s,x,w,f,col,lh)=>{c.font=f;let a='';for(const p of s.split(' ').flatMap(q=>q.length>44?q.match(/.{1,44}/g):q)){if(a&&c.measureText(a+' '+p).width>w){tx(a,x,y,f,col);y+=lh;a=p}else a=a?a+' '+p:p}tx(a,x,y,f,col);y+=lh};
  const page=()=>{const v=document.createElement('canvas');v.width=W;v.height=H;c=v.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,W,H);list.push(v);y=110};
  const key=(k,x,yy)=>{const w=74,h=54,C={SHIFT:['#ffe08a','#b58a00'],ALPHA:['#ffc9c9','#b83a3a'],DEL:['#e3e6ea','#8a94a1']}[k]||(AR[k]?['#dbe9ff','#4a72b0']:['#fff','#8a94a1']);
    c.beginPath();c.moveTo(x+10,yy);c.arcTo(x+w,yy,x+w,yy+h,10);c.arcTo(x+w,yy+h,x,yy+h,10);c.arcTo(x,yy+h,x,yy,10);c.arcTo(x,yy,x+w,yy,10);c.closePath();
    c.fillStyle=C[0];c.fill();c.strokeStyle=C[1];c.lineWidth=2;c.stroke();const m=x+w/2,b=yy+h/2;
    if(AR[k]){const q={'<':[-13,0,11,-13,11,13],'>':[13,0,-11,-13,-11,13],'^':[0,-13,-13,11,13,11],v:[0,13,-13,-11,13,-11]}[k];c.beginPath();c.moveTo(m+q[0],b+q[1]);c.lineTo(m+q[2],b+q[3]);c.lineTo(m+q[4],b+q[5]);c.fillStyle='#18222d';c.fill();return}
    const it='italic 700 34px Georgia,serif',sup={INV:['x','-1',it],SQ:['x','2',it],E10:['×10','x','600 24px '+F]}[k];
    if(sup){c.font=sup[2];const a=c.measureText(sup[0]).width;c.font='600 16px '+F;const e=c.measureText(sup[1]).width,x0=m-(a+e)/2;tx(sup[0],x0,b+10,sup[2]);tx(sup[1],x0+a+1,b-5,'600 16px '+F);return}
    if(k==='X')return tx('x',m,b+10,it,'#18222d','center');
    const z=k.length>4?18:k.length>2?20:28;tx(k==='DMS'?'° ′ ″':k==='FRAC'?'□/□':k,m,b+z*.36,`600 ${z}px `+F,'#18222d','center')};
  page();tx('Viết chữ lên Casio fx-580VN X',M,y,'800 44px '+F);y+=62;
  d.dong.forEach((q,i)=>{tx((i?'':'“')+q+(i<d.dong.length-1?'':'”'),M+(i?16:0),y,'600 36px '+F,'#3c5068');y+=46});y+=6;
  ['Bấm từ trái sang phải. Xong hàng nào đánh dấu ô vuông đó.','Khung cam có ×8: bấm hết các phím trong khung, lặp lại đủ 8 lần.','Phím x nghiêng là biến x, phím × là phím nhân.','Bấm nhầm mà không chắc: SHIFT 9 3 = = (xoá dữ liệu) rồi làm lại từ bước 1.','Dùng cho Casio fx-580VN X. Bước 1 xoá hết dữ liệu đã lưu trong máy.'].forEach(s=>{tx(s,M,y,'400 23px '+F);y+=36});y+=44;
  d.steps.forEach((s,i)=>{const R=s.rows,cao=r=>r.some(dai)?118:r.some(k=>k.g)?78:66;if(y+100+R.reduce((a,r)=>a+cao(r),0)+(s.see?90:0)>H-90&&y>120)page();
    tx(`Bước ${i+1}. ${s.title}`,M,y,'800 31px '+F,'#2c4663');y+=36;tx(s.note,M,y,'400 22px '+F,'#546170');y+=18;
    R.forEach((r,j)=>{const Z=cao(r),g=r.some(k=>k.g);if(y+Z>H-90)page();if(g)y+=6;c.strokeStyle='#546170';c.lineWidth=2;c.strokeRect(M,y+16,24,24);tx(`${i+1}.${j+1}`,M+36,y+36,'400 21px '+F,'#546170');let x=M+108;r.forEach(k=>{if(!k.g){key(k,x,y);x+=84;return}
      const w=k.g.length*84-10;c.strokeStyle='#d0722a';c.lineWidth=4;c.strokeRect(x-1,y-7,w+14,68);k.g.forEach((q,i)=>key(q,x+6+i*84,y));tx('×'+k.n,x+w+22,y+38,'800 30px '+F,'#a84e0c');
      if(dai(k))for(let i=0;i<k.n;i++){const a=x+i*46;c.strokeStyle='#8a94a1';c.lineWidth=2;c.strokeRect(a,y+70,34,30);tx(String(i+1),a+17,y+92,'400 17px '+F,'#8a94a1','center')}
      x+=w+30+c.measureText('×'+k.n).width+26});y+=Z-(g?6:0)});
    if(s.see){y+=22;wrap('Màn hình: '+s.see,M+108,W-2*M-108,'600 21px '+F,'#1c6a39',30)}y+=48});
  list.forEach((v,i)=>{c=v.getContext('2d');tx(`Trang ${i+1}/${list.length}`,W/2,H-44,'400 20px '+F,'#546170','center')});return list}
function toPDF(cs){
  const en=new TextEncoder(),parts=[],off=[];let n=0;const w=x=>{const b=typeof x==='string'?en.encode(x):x;parts.push(b);n+=b.length},ob=(i,f)=>{off[i]=n;w(i+' 0 obj\n');f();w('\nendobj\n')};
  w('%PDF-1.4\n');ob(1,()=>w('<</Type/Catalog/Pages 2 0 R>>'));ob(2,()=>w(`<</Type/Pages/Count ${cs.length}/Kids[${cs.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`));
  cs.forEach((v,i)=>{const p=3+i*3,j=Uint8Array.from(atob(v.toDataURL('image/jpeg',.9).split(',')[1]),x=>x.charCodeAt(0)),q='q 595 0 0 842 0 0 cm /I Do Q';
    ob(p,()=>w(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${p+2} 0 R>>>>/Contents ${p+1} 0 R>>`));
    ob(p+1,()=>w(`<</Length ${q.length}>>stream\n${q}\nendstream`));
    ob(p+2,()=>{w(`<</Type/XObject/Subtype/Image/Width ${v.width}/Height ${v.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`);w(j);w('\nendstream')})});
  const x=n,k=off.length;w(`xref\n0 ${k}\n0000000000 65535 f \n`);for(let i=1;i<k;i++)w(String(off[i]).padStart(10,'0')+' 00000 n \n');
  w(`trailer<</Size ${k}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
$('pdf').onclick=async()=>{
  const b=$('pdf');b.disabled=true;b.textContent='Đang tạo PDF…';
  try{
    try{await Promise.race([Promise.all([400,600,800].map(w=>document.fonts.load(w+' 20px "Be Vietnam Pro"','Bước ớậ'))),new Promise(r=>setTimeout(r,2500))])}catch{}
    const data=toPDF(pages(cur)),name=('Casio '+cur.t.replace(/[^\p{L}\p{N} ]/gu,' ')).replace(/\s+/g,' ').trim()+'.pdf';
    if(dl)await dl.save({filename:name,data});
    else{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
    $('msg').textContent='Đã tạo '+name+'.';
  }catch(e){$('msg').textContent=e?.code==='declined'?'Bạn đã huỷ tải PDF.':e?.code==='host_unavailable'?'Ứng dụng này không lưu được file. Hãy mở trang bằng trình duyệt để tải PDF.':'Chưa lưu được PDF. Bấm lại, hoặc làm theo các bước bên dưới.'}
  b.disabled=!!cur.err;b.textContent='Tải PDF các bước'};
$('txt').oninput=()=>{done={};draw();store()};
$('out').onchange=e=>{const i=e.target.dataset.id;if(e.target.checked)done[i]=1;else delete done[i];store()};
$('out').onclick=e=>{const b=e.target.closest('.dem');if(!b)return;const k='d'+b.dataset.d,n=+b.dataset.n;done[k]=((done[k]||0)+1)%(n+1);store();b.outerHTML=nut(b.dataset.d,n);$('out').querySelector(`[data-d="${b.dataset.d}"]`).focus()};
$('clr').onclick=()=>{done={};draw();store()};
try{const o=JSON.parse(localStorage.getItem('spell'));if(o&&o.t){$('txt').value=o.t;done=o.m===15&&o.done||{}}}catch{}
draw();
// Trên claude.ai việc tải file đi qua quyền riêng; mở file .html trực tiếp thì tải thẳng
if(window.claude?.use){pdfOK=false;draw();$('pdf').textContent='Đang chuẩn bị…';claude.use('downloads').then(d=>{dl=d;pdfOK=!!d;$('pdf').textContent=d?'Tải PDF các bước':'Không tải được PDF ở đây';draw()}).catch(()=>{$('pdf').textContent='Không tải được PDF ở đây'})}
}
