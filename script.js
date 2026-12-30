/*ENGINE*/
const L={A:'7',B:'8',C:'9',D:'(-)',E:'DMS',F:'INV'},HX={},KY={' ':'SHIFT 8 3 4'};
// Bảng F4: hàng 1..9, cột 0..F
['ẠẮẰẶẤẦẨẬẼẸẾỀỂỄỆỐ','ỒỔỖỘỢỚỜỞỊỎỌỈỦŨỤỲ','Õắằặấầẩậẽẹếềểễệố','ồổỗỠƠộờởịỰỨỪỬơớƯ','ÀÁÂÃẢĂẳẵÈÉÊẺÌÍĨỳ','ĐứÒÓÔạỷừửÙÚỹỵÝỡư','àáâãảăữẫèéêẻìíĩỉ','đựòóôõỏọụùúũủýợỮ','ẲẴẪỶỸỴ'].forEach((r,i)=>[...r.normalize('NFC')].forEach((c,j)=>HX[c]='F4'+(i+1)+j.toString(16).toUpperCase()));
for(const c of "LMNOTUVWXYZabcdegj%'()+/:;<=>?@[]^_{}~")HX[c]=c.charCodeAt(0).toString(16).toUpperCase();
Object.assign(HX,{'×':'24','÷':'26','°':'85','→':'8D','∞':'84'});
'A|Ans,B|ALPHA (-),C|ALPHA DMS,D|ALPHA INV,E|ALPHA sin,F|ALPHA cos,G|ALPHA tan,H|X,I|ALPHA ),J|ALPHA Ans,K|ALPHA S⇔D,P|SHIFT X,Q|∫,R|SHIFT ∫,S|ALPHA X,f|),h|SHIFT (,i|SHIFT 0,k|SQ,l|OPTN 1 1,m|OPTN 1 2,n|OPTN 1 3,o|OPTN 1 4,p|OPTN 1 5,q|OPTN 1 6,r|SHIFT ln,s|SHIFT log,t|√,u|ln,v|SHIFT √,w|sin,x|cos,y|tan,z|SHIFT sin,!|ALPHA E10,"|SHIFT E10,#|ALPHA ∫,.|.,-|E10'.split(',').forEach(p=>{const i=p.indexOf('|',1);KY[p.slice(0,i)]=p.slice(i+1)});
KY[',']='SHIFT )';for(const d of '0123456789')KY[d]=d;
const isD=c=>c>='0'&&c<='9',rep=(s,n)=>Array(n).fill(s).join(' ');
function pack(units,useExp){
  units=units.slice();const vs=[],T=['62','3F','23'];
  for(;;){
    const n=vs.length?7:5,dg=vs.length?5:3;
    // xếp các byte; chữ số thứ 11 phải là 0-9, số mũ phải là 2 chữ số
    const put=(list,cap,expo)=>{const b=[];let k=0;
      while(k<list.length){const u=list[k];if(b.length+u.length>cap)break;
        const bad=u.some((x,q)=>{const p=b.length+q;return p===dg&&!isD(x[0])||expo&&p===n&&!(isD(x[0])&&isD(x[1]))});
        if(bad){if(b.length+1>cap)break;b.push({h:'20',f:1})}else{u.forEach((x,q)=>b.push({h:x,n:q>0}));k++}}
      return{b,k}};
    let r=put([...units,...T.map(x=>[x])],n,false);
    if(r.k===units.length+3){vs.push({b:r.b,last:1});return vs}
    r=put(units,useExp?n+1:n,useExp);
    while(r.b.length<n+1)r.b.push({h:'20',f:1});
    vs.push({b:r.b});units.splice(0,r.k);
    if(vs.length>3)return null;
  }
}
const QUA='Câu có quá nhiều chữ phải ghi bằng mã. Hãy bớt chữ có dấu, hoặc bớt các chữ a b c d e g j và L M N O T U V W X Y Z.';
function line(raw){
  const t=raw.normalize('NFC'),ch=[...t];
  if(!t.trim())return{err:'Hãy nhập câu muốn viết.'};
  const bad=[...new Set(ch.filter(c=>!HX[c]&&!KY[c]))];
  if(bad.length)return{err:'Máy không viết được: '+bad.join(' ')+'. Hãy đổi ký tự khác.'};
  if(ch.length>17)return{err:`Dài ${ch.length} ký tự, một dòng chỉ chứa 17. Hãy bớt ${ch.length-17} ký tự.`};
  const l=(17-ch.length)>>1,s=[...' '.repeat(l),...ch,...' '.repeat(17-ch.length-l)];
  return{t,s};
}
// ---- CÁCH CŨ: có bước nhập 100 chữ số
function gen(raw){
  const g=line(raw);if(g.err)return g;const{t,s}=g;
  const U=s.filter(c=>HX[c]).map(c=>HX[c].match(/../g));
  let v=pack(U,false);if(!v||v.length>3)v=pack(U,true);
  if(!v||v.length>3)return{err:QUA};
  const n=v.length,N=['(-)','DMS','INV'],AT=['7 4 8','7 4 9','7 1 4'],nm='ABC';
  const ks=h=>[...h].map(x=>L[x]?'>':x).join(' '),OV='X ALPHA CALC SHIFT X X SHIFT ) 9 SHIFT ) 9';
  const let_=v.flatMap(q=>[...q.b.map(x=>x.h).join('')]).filter(x=>L[x]);
  let set=[],see='x';
  v.forEach((q,i)=>{const h=q.b.map(x=>x.h),e=q.last?'':h.pop(),m=(i?'':'0000')+h.join('');
    set.push(`ALPHA ∫ ALPHA ${N[i]} ALPHA CALC 1 . ${ks(m)}`+(e?' E10 '+ks(e):''));
    see+=`:${nm[i]}=1.${m}`+(e?`×10 ${e}`:'')});
  // xoá phần thừa: đi từ cuối về đầu; 2 byte F4xx là một ký tự
  const tok=[];v.forEach((q,i)=>{if(i)tok.push(1,1);q.b.forEach(x=>{if(!x.n)tok.push(x.f?1:0)})});
  const del=tok.reverse().map(x=>x?'DEL':'<').join(' ');
  const pad=17-s.filter(c=>c===' '||(HX[c]||'').length===4).length;
  const dg=k=>Array.from({length:k},(_,i)=>(i+1)%10).join(' ');
  const S=[
  ['Reset máy, vào LineI/LineO','Bước này xoá hết dữ liệu đã lưu trong máy.','SHIFT 9 3 = = SHIFT MENU 1 3'],
  ['Tạo lỗi tràn','Sau CALC, bấm = rồi AC thật nhanh, gần như liền nhau.',OV+' 9 9 CALC = AC < DEL DEL CALC = < SHIFT .'],
  [`Lấy các chữ in đậm: ${let_.join(' ')}`,'Phím × là phím nhân, không phải biến x.',let_.map(x=>'SHIFT 7 3 '+L[x]).join(' ')+' '+rep('< × DEL',let_.length)+' '+rep('DEL',10),`x rồi tới ${let_.join(' ')}. Trước đó còn ký tự khác ngoài x thì bấm DEL thêm.`],
  ['Gán biến','Phím ▶ là đi qua chữ in đậm có sẵn, không gõ lại.',set.join(' ')+' CALC '+rep('=',n+1),'trước khi bấm CALC: '+see],
  ['Lấy “an”','Xong hàng cuối thì sang ngay bước 6.',OV+' CALC = < SHIFT . SHIFT . < < DEL v SHIFT 8 v 2 6 < < > 9 DEL < ) +'],
  ['Nhập đúng 100 chữ số','10 hàng, mỗi hàng từ 1 đến 0.',dg(100)+' CALC ='],
  ['Xuất ký tự ra màn hình','Phím × là phím nhân.',OV+' CALC = < SHIFT . '+AT.slice(0,n).map(a=>'SHIFT '+a).join(' ')+' '+rep('< × DEL',n)+' '+rep('DEL',10)+' < 1 2 3 4 5 6 7 8 9 > '+N.slice(0,n).map(a=>'ALPHA ∫ > ALPHA CALC ALPHA '+a).join(' ')+' CALC '+rep('=',n+1)+' ^','gần cuối dòng có ký hiệu Q(. Không thấy thì làm lại từ bước 1.'],
  ['Xoá phần thừa','Đếm kỹ số lần bấm mũi tên và DEL.',del],
  [`Gõ chữ “${t.trim()}”`,'Phím ▶ là đi qua chữ có sẵn. SHIFT 8 3 4 là dấu cách.',s.map(c=>HX[c]?'>':KY[c]).join(' ')],
  ['Kết thúc',pad?`Nhập đúng ${pad} chữ số, rồi các phím cuối.`:'Không cần nhập thêm chữ số.',(pad?dg(pad)+' ':'')+'> > 2 X CALC =',s.join('').trim()]];
  return{t,s,v,steps:S.map(([title,note,k,see])=>({title,note,keys:k.split(' '),see}))};
}
// ---- CÁCH NGẮN: theo ảnh mẫu “I love you”, không nhập 100 chữ số
// Chuỗi cuối: chữ + chữ số lấp cho đủ 48 byte, rồi 68 3C 32 30 (địa chỉ 23C68), 23 23.
const LEN=48,num=o=>String(((o-25)%10+10)%10);
function packS(units,txt,useExp){
  // mỗi biến: {b:[{h,n,f,d}],last}; f = byte thừa phải xoá, d = byte trùng luôn chữ số lấp
  for(let N=1;N<=3;N++){
    const vs=[];let k=0,ok=true;
    for(let i=0;i<N&&ok;i++){
      const last=i===N-1,n=i?7:5,dg=i?5:3,cap=last?n-2:useExp?n+1:n,b=[];
      while(k<units.length){const u=units[k];if(b.length+u.length>cap)break;
        const bad=u.some((x,q)=>{const p=b.length+q;return p===dg&&!isD(x[0])||p===n&&!(isD(x[0])&&isD(x[1]))});
        if(bad){if(b.length+1>cap)break;b.push({h:'20',f:1})}else{u.forEach((x,q)=>b.push({h:x,n:q>0}));k++}}
      if(last){if(k<units.length){ok=false;break}
        if(N===1)for(let q=0;b.length<cap;q++)b.push({h:'3'+num(txt+q),d:1});b.push({h:'3C'},{h:'23'})}
      else while(b.length<n+1)b.push({h:'20',f:1});
      vs.push({b,last});
    }
    if(ok)return vs;
  }
  return null;
}
function genNgan(raw){
  const g=line(raw);if(g.err)return g;const{t,s}=g;
  const U=s.filter(c=>HX[c]).map(c=>HX[c].match(/../g));
  const txt=17+s.filter(c=>c===' '||(HX[c]||'').length===4).length;
  const v=packS(U,txt,false)||packS(U,txt,true);
  if(!v)return{err:QUA};
  const n=v.length,N=['(-)','DMS','INV'],AT=['7 4 8','7 4 9','7 1 4'];
  const ks=h=>[...h].map(x=>L[x]?'>':x).join(' '),OV='X ALPHA CALC ∫ X SHIFT ) 9 SHIFT ) 9';
  const chu=v.flatMap(q=>[...q.b.map(x=>x.h).join('')]).filter(x=>L[x]),lay=chu.map(x=>'SHIFT 7 3 '+L[x]).join(' ');
  const doi=k=>rep('< 9 DEL',k)+' '+rep('DEL',10);
  const S=[['Vào LineI/LineO','Máy đang lỗi hoặc làm lại từ đầu thì bấm SHIFT 9 3 = = trước; việc đó xoá hết dữ liệu trong máy.','SHIFT MENU 1 3'],
    ['Tạo lỗi tràn','Sau CALC, bấm = rồi AC thật nhanh, gần như liền nhau.',OV+' 9 9 CALC = AC < DEL DEL CALC = < SHIFT .']];
  const AN=['Lấy “an”, bản không cần 100 số','Có đúng 8 lần DEL liền nhau sau phím ◀ cuối.','SHIFT . < < DEL v SHIFT 8 v 2 8 < < > 9 DEL < '+rep('DEL',8)+' > ALPHA CALC SQ + E10 1 ='];
  const last=v[n-1].b.map(x=>x.h).join('');
  if(n===1){
    S.push(AN,[`Lấy @ và các chữ in đậm: ${chu.join(' ')}`,'Phím 9 ở đây là số 9 bình thường.',OV+' CALC = < SHIFT . SHIFT 7 4 8 '+lay+' '+doi(1+chu.length),`x@${chu.join('')}`],
      ['Ghi chữ vào bộ nhớ','Phím ▶ là đi qua @ hoặc chữ in đậm có sẵn, không gõ lại.','< 1 2 3 4 5 6 > ALPHA ∫ > ALPHA CALC 1 0 . 0 0 0 '+ks(last)+' CALC = = ^ < ^ ^',`trước khi bấm CALC: 123456x:@=10.000${last}`]);
  }else{
    let see='x';const set=v.map((q,i)=>{const h=q.b.map(x=>x.h),e=q.last?'':h.pop(),m=(i?'':'0000')+h.join('');
      see+=`:${'ABC'[i]}=1.${m}`+(e?`×10 ${e}`:'');return`ALPHA ∫ ALPHA ${N[i]} ALPHA CALC 1 . ${ks(m)}`+(e?' E10 '+ks(e):'')});
    S.push([`Lấy các chữ in đậm: ${chu.join(' ')}`,'Phím 9 ở đây là số 9 bình thường.',lay+' '+doi(chu.length),`x rồi tới ${chu.join(' ')}. Trước đó còn ký tự khác ngoài x thì bấm DEL thêm.`],
      ['Gán biến','Phím ▶ là đi qua chữ in đậm có sẵn, không gõ lại.',set.join(' ')+' CALC '+rep('=',n+1),'trước khi bấm CALC: '+see],
      [AN[0],AN[1],OV+' CALC = < SHIFT . '+AN[2]],
      ['Ghi chữ vào bộ nhớ','Phím ▶ là đi qua @ có sẵn.',OV+' CALC = < SHIFT . '+AT.slice(0,n).map(a=>'SHIFT '+a).join(' ')+' '+doi(n)+' < 1 2 3 4 5 6 7 8 9 > '+N.slice(0,n).map(a=>'ALPHA ∫ > ALPHA CALC ALPHA '+a).join(' ')+' CALC '+rep('=',n+1)+' ^','trước khi bấm CALC: 123456789x'+[...'ABC'].slice(0,n).map(x=>':@='+x).join('')]);
    // con trỏ ở cuối: đi ngược về đầu, giữ thì ◀, thừa thì DEL (như cách cũ)
    const tok=[];v.forEach((q,i)=>{if(i)tok.push(1,1);q.b.forEach(x=>{if(!x.n)tok.push(x.f?1:0)})});
    S.push(['Xoá phần thừa','Bấm ngay sau phím ▲ ở bước trước. Đếm kỹ số lần bấm ◀ và DEL.',tok.reverse().map(x=>x?'DEL':'<').join(' ')]);
  }
  const go=s.map(c=>HX[c]?'>':KY[c]),so=[];
  let o=txt;for(const x of v[n-1].b)if(x.d){so.push('>');o++}
  const san=o-txt;for(;o<LEN;o++)so.push(num(o));
  S.push([`Gõ chữ “${t.trim()}”`,'Phím ▶ là đi qua chữ có sẵn. SHIFT 8 3 4 là dấu cách.',go.join(' ')],
    ['Chữ số lấp và kết thúc',`Gõ đúng ${LEN-txt-san} chữ số theo thứ tự này`+(san?`, sau khi đi qua ${san} chữ số có sẵn.`:'.'),so.join(' ')+' SHIFT ( > 2 0 '+rep('ALPHA ∫',4)+' DEL DEL DEL =',s.join('').trim()]);
  return{t,s,v,steps:S.map(([title,note,k,see])=>({title,note,keys:k.split(' '),see}))};
}
/*END*/
{
const $=i=>document.getElementById(i),esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const AR={'<':'◀','>':'▶','^':'▲',v:'▼'};
const cls=k=>k==='SHIFT'?'s w':k==='ALPHA'?'a w':AR[k]?'r':k==='DEL'?'d w':k.length>2&&k!=='INV'&&k!=='DMS'?'w':'';
const face=k=>AR[k]||({X:'<i>x</i>',INV:'<i>x</i><sup>-1</sup>',SQ:'<i>x</i><sup>2</sup>',E10:'×10<sup>x</sup>',DMS:'° ′ ″'})[k]||esc(k);
const chunk=a=>{const r=[];for(let i=0;i<a.length;i+=10)r.push(a.slice(i,i+10));return r};
let cur,done={},pdfOK=true,dl=null;
const store=()=>{try{localStorage.setItem('spell',JSON.stringify({t:$('txt').value,cu:$('cu').checked,m:2,done}))}catch{}};
function draw(){
  const t=$('txt').value,n=[...t.normalize('NFC')].length;cur=($('cu').checked?gen:genNgan)(t);
  $('cnt').textContent=n+'/17';$('lcd').textContent=t||' ';
  $('msg').className=cur.err?'bad':'';$('pdf').disabled=!!cur.err||!pdfOK;
  if(cur.err){$('msg').textContent=cur.err;$('out').innerHTML='';return}
  $('msg').textContent=`${cur.steps.reduce((a,s)=>a+s.keys.length,0)} lần bấm, chia ${cur.steps.length} bước.`+(!$('cu').checked&&cur.v.length>2?' Câu này phải dùng cả 3 biến A, B, C. Kiểu 1 và 2 biến đã chạy được trên máy thật, kiểu 3 biến thì chưa thử.':'');
  $('out').innerHTML=cur.steps.map((s,i)=>`<section class="step"><h2>Bước ${i+1}. ${esc(s.title)}</h2><p>${esc(s.note)}</p>${chunk(s.keys).map((r,j)=>{const id=`${i+1}.${j+1}`;return`<div class="row"><label><input type="checkbox" data-id="${id}"${done[id]?' checked':''} aria-label="Đã bấm hàng ${id}">${id}</label><div class="keys">${r.map(k=>`<kbd class="${cls(k)}">${face(k)}</kbd>`).join('')}</div></div>`}).join('')}${s.see?`<p class="see"><b>Màn hình:</b> ${esc(s.see)}</p>`:''}</section>`).join('');
}
// ---- PDF: vẽ từng trang lên canvas rồi nhúng JPEG
const F='"Be Vietnam Pro",Arial,sans-serif';
function pages(d){
  const W=1240,H=1754,M=84,list=[];let c,y;
  const tx=(s,x,yy,f,col='#18222d',al='left')=>{c.font=f;c.fillStyle=col;c.textAlign=al;c.fillText(s,x,yy)};
  const wrap=(s,x,w,f,col,lh)=>{c.font=f;let a='';for(const p of s.split(' ').flatMap(q=>q.length>44?q.match(/.{1,44}/g):q)){if(a&&c.measureText(a+' '+p).width>w){tx(a,x,y,f,col);y+=lh;a=p}else a=a?a+' '+p:p}tx(a,x,y,f,col);y+=lh};
  const page=()=>{const v=document.createElement('canvas');v.width=W;v.height=H;c=v.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,W,H);list.push(v);y=110};
  const key=(k,x,yy)=>{const w=84,h=54,C={SHIFT:['#ffe08a','#b58a00'],ALPHA:['#ffc9c9','#b83a3a'],DEL:['#e3e6ea','#8a94a1']}[k]||(AR[k]?['#dbe9ff','#4a72b0']:['#fff','#8a94a1']);
    c.beginPath();c.moveTo(x+10,yy);c.arcTo(x+w,yy,x+w,yy+h,10);c.arcTo(x+w,yy+h,x,yy+h,10);c.arcTo(x,yy+h,x,yy,10);c.arcTo(x,yy,x+w,yy,10);c.closePath();
    c.fillStyle=C[0];c.fill();c.strokeStyle=C[1];c.lineWidth=2;c.stroke();const m=x+w/2,b=yy+h/2;
    if(AR[k]){const q={'<':[-13,0,11,-13,11,13],'>':[13,0,-11,-13,-11,13],'^':[0,-13,-13,11,13,11],v:[0,13,-13,-11,13,-11]}[k];c.beginPath();c.moveTo(m+q[0],b+q[1]);c.lineTo(m+q[2],b+q[3]);c.lineTo(m+q[4],b+q[5]);c.fillStyle='#18222d';c.fill();return}
    const it='italic 700 34px Georgia,serif',sup={INV:['x','-1',it],SQ:['x','2',it],E10:['×10','x','600 24px '+F]}[k];
    if(sup){c.font=sup[2];const a=c.measureText(sup[0]).width;c.font='600 16px '+F;const e=c.measureText(sup[1]).width,x0=m-(a+e)/2;tx(sup[0],x0,b+10,sup[2]);tx(sup[1],x0+a+1,b-5,'600 16px '+F);return}
    if(k==='X')return tx('x',m,b+10,it,'#18222d','center');
    const z=k.length>2?21:29;tx(k==='DMS'?'° ′ ″':k,m,b+z*.36,`600 ${z}px `+F,'#18222d','center')};
  page();tx('Viết chữ lên Casio fx-580VN X',M,y,'800 44px '+F);y+=62;
  tx('“'+d.t.trim()+'”',M,y,'600 36px '+F,'#3c5068');y+=52;
  ['Mỗi hàng tối đa 10 phím, bấm từ trái sang phải. Xong hàng nào đánh dấu ô vuông đó.','Phím x nghiêng là biến x, phím × là phím nhân.','Bấm nhầm mà không chắc: SHIFT 9 3 = = (xoá dữ liệu) rồi làm lại từ bước 1.','Chuỗi phím dựng theo mẫu cộng đồng, có thể chưa được thử trên máy thật với đúng câu này.'].forEach(s=>{tx(s,M,y,'400 23px '+F);y+=36});y+=44;
  d.steps.forEach((s,i)=>{const R=chunk(s.keys);if(y+100+R.length*66+(s.see?90:0)>H-90&&y>120)page();
    tx(`Bước ${i+1}. ${s.title}`,M,y,'800 31px '+F,'#2c4663');y+=36;tx(s.note,M,y,'400 22px '+F,'#546170');y+=18;
    R.forEach((r,j)=>{if(y+66>H-90)page();c.strokeStyle='#546170';c.lineWidth=2;c.strokeRect(M,y+16,24,24);tx(`${i+1}.${j+1}`,M+36,y+36,'400 21px '+F,'#546170');r.forEach((k,q)=>key(k,M+108+q*97,y));y+=66});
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
$('cu').onchange=$('txt').oninput=()=>{done={};draw();store()};
$('out').onchange=e=>{const i=e.target.dataset.id;if(e.target.checked)done[i]=1;else delete done[i];store()};
$('clr').onclick=()=>{done={};draw();store()};
try{const o=JSON.parse(localStorage.getItem('spell'));if(o&&o.t){$('txt').value=o.t;$('cu').checked=!!o.cu;done=o.m===2&&o.done||{}}}catch{}
draw();
// Trên claude.ai việc tải file đi qua quyền riêng; mở file .html trực tiếp thì tải thẳng
if(window.claude?.use){pdfOK=false;draw();$('pdf').textContent='Đang chuẩn bị…';claude.use('downloads').then(d=>{dl=d;pdfOK=!!d;$('pdf').textContent=d?'Tải PDF các bước':'Không tải được PDF ở đây';draw()}).catch(()=>{$('pdf').textContent='Không tải được PDF ở đây'})}
}
