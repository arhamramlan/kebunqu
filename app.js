const $=s=>document.querySelector(s),rnd=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>[...a].sort(()=>Math.random()-.5),p3=n=>String(n).padStart(3,'0');
const DB=(()=>{const o=indexedDB.open('kebunqu',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');const p=new Promise(r=>o.onsuccess=()=>r(o.result));
const tx=async(m,f)=>{const d=await p;return new Promise(r=>{const q=f(d.transaction('kv',m).objectStore('kv'));q.onsuccess=()=>r(q.result)})};
return{get:k=>tx('readonly',s=>s.get(k)),set:(k,v)=>tx('readwrite',s=>s.put(v,k))}})();
let S={profiles:[],cur:null},view='garden',cur=null,loop=false,rate=1,lv='mudah',cg=1,nx=0,av='👧',aud=new Audio();
const save=()=>DB.set('state',S),P=()=>S.profiles.find(p=>p.id===S.cur),sur=n=>SURAH.find(s=>s[0]===+n);
const pr=n=>P().prog[n]||(P().prog[n]={v:{},last:null,done:null});
const pct=n=>Object.values(pr(n).v).filter(x=>x==='lancar').length/sur(n)[2];
const days=d=>(Date.now()-new Date(d))/864e5;
const haus=n=>{const r=pr(n);return pct(n)===1&&r.last&&days(r.last)>(days(r.done)<=14?3:7)};
const pool=()=>SURAH.filter(s=>lv==='mudah'?s[0]>=100:lv==='sedang'?s[0]>=87&&s[0]<100:s[0]<87);
async function ayat(n){let t=await DB.get('t'+n);if(t)return t;const r=await fetch(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`);t=(await r.json()).data.ayahs.map(a=>a.text);
if(n!==1&&t[0].replace(/[\u064B-\u065F\u0670]/g,'').startsWith('بسم'))t[0]=t[0].split(' ').slice(4).join(' ');await DB.set('t'+n,t);return t}
function play(n,i,all){aud.pause();aud.onended=null;aud.onerror=()=>{aud.onerror=null;aud.src=`https://everyayah.com/data/Alafasy_128kbps/${p3(n)}${p3(i)}.mp3`;aud.playbackRate=rate;aud.play().catch(()=>{})};
aud.src=`audio/${p3(n)}_${p3(i)}.mp3`;aud.loop=loop;aud.preservesPitch=true;aud.defaultPlaybackRate=rate;aud.playbackRate=rate;aud.play().catch(()=>{});
if(all)aud.onended=()=>{if(i<sur(n)[2])play(n,i+1,1)}}
const go=v=>{view=v;render()},night=()=>document.body.classList.toggle('night');
function nextP(){const a=S.profiles,i=a.findIndex(p=>p.id===S.cur);S.cur=a[(i+1)%a.length].id;save();render()}
const V={};
const tod=()=>{const h=new Date().getHours();return h<11?'pagi':h<15?'siang':h<18?'sore':'malam'},dk=d=>d.toLocaleDateString('sv');
function touch(){const p=P(),t=dk(new Date());p.days=p.days||[];if(!p.days.includes(t)){p.days.push(t);save()}}
const streak=()=>{const d=new Set(P().days||[]);let n=0,x=new Date();if(!d.has(dk(x)))x.setDate(x.getDate()-1);while(d.has(dk(x))){n++;x.setDate(x.getDate()-1)}return n};
const old=(a,b)=>new Date(pr(a[0]).last)-new Date(pr(b[0]).last);
const focus=()=>{const a=SURAH.filter(s=>haus(s[0])).sort(old)[0];if(a)return['Siram '+a[1],'Tanamanmu haus, murajaah dulu ya',a[0]];const b=SURAH.filter(s=>{const c=pct(s[0]);return c>0&&c<1}).sort((x,y)=>old(y,x))[0];if(b)return['Lanjutkan '+b[1],'Teruskan hafalanmu hari ini',b[0]];return['Mulai dari An-Nas','Surah pendek yang mudah dihafal',114]};
const tile=s=>{const i=SURAH.indexOf(s),c=pct(s[0]),h=haus(s[0]);return c===1?`<button class="tile ${h?'wilt':''}" onclick="openS(${s[0]})">${PLANT[i]}<small>${s[1]}${h?' haus!':''}</small></button>`:`<button class="tile soil" onclick="openS(${s[0]})">🟤<small>${s[1]} ${Math.round(c*100)}%</small></button>`};
function render(){const p=P();if(!p){$('#top').innerHTML='';return form()}
$('#top').innerHTML=`<button onclick="nextP()">${p.av} ${p.name} ⇄</button><button onclick="night()">🌙</button>`;
$('#nav').innerHTML=[['garden','🌱','Kebun'],['main','🎮','Bermain'],['hafal','▶️','Belajar'],['kisah','📖','Cerita'],['set','🤍','Ayah Bunda']].map(([v,i,t])=>`<button class="${view===v?'on':''}" onclick="go('${v}')">${i}<small>${t}</small></button>`).join('');V[view]()}
function form(){$('#nav').innerHTML='';$('#app').innerHTML=`<h2>Selamat datang 🌱</h2><input id="nm" placeholder="Nama panggilan"><div class="row">${['👧','👦','🧒','👶'].map((a,i)=>`<button class="av ${i?'':'on'}" onclick="av=this.textContent;document.querySelectorAll('.av').forEach(x=>x.classList.toggle('on',x===this))">${a}</button>`).join('')}</div><button class="big" onclick="addP()">Mulai</button>`}
async function addP(){const id=Date.now()+'';S.profiles.push({id,name:($('#nm').value||'Adik').trim(),av,prog:{}});S.cur=id;view='garden';await save();render()}
V.garden=()=>{const p=P(),f=focus(),n=SURAH.filter(s=>pct(s[0])===1).length,st=SURAH.reduce((a,s)=>a+Object.values(pr(s[0]).v).filter(x=>x==='lancar').length,0),lvl=n<1?'Benih':n<5?'Tunas Kecil':n<15?'Tanaman Muda':n<30?'Pohon Kecil':'Kebun Raya',k=Object.keys(STORIES),sn=k[new Date().getDate()%k.length];
$('#app').innerHTML=`<h1>Selamat ${tod()},<b>${p.name}, kamu hebat 🌱</b></h1><div class="quick">${[['🪴','Belajar','hafal','#dcebd9'],['🚿','Murajaah','mur','#f9ddd8'],['🪁','Bermain','main','#e1ddf5'],['📖','Cerita','kisah','#fbe9cc']].map(([e,t,v,c])=>`<div><button style="background:${c}" onclick="go('${v}')">${e}</button><small>${t}</small></div>`).join('')}</div><div class="focus" onclick="openS(${f[2]})"><small>Fokus hari ini</small><h2>${f[0]}</h2><p>${f[1]}</p><button>›</button><span>🌿</span></div><div class="stats">${[['⭐',st,'bintang'],['🔥',streak(),'hari beruntun'],['🌱',`${n}<i>/37</i>`,'surah ditanam'],['🪴',lvl,'pangkat']].map(([e,v,l])=>`<div>${e}<b>${v}</b><small>${l}</small></div>`).join('')}</div><h3>Untukmu</h3><div class="foryou" onclick="story(${sn})">${STORIES[sn].e}<div><b>Kisah ${sur(sn)[1]}</b><br><small>Cerita</small></div></div><h3>Kebunku</h3><div class="grid">${SURAH.map(tile).join('')}</div>`};
V.mur=()=>{const a=SURAH.filter(s=>haus(s[0])).sort(old);$('#app').innerHTML=`<h2>🚿 Murajaah</h2>${a.length?`<div class="grid">${a.map(tile).join('')}</div>`:'<p>Semua tanaman segar 🌿 Masya Allah!</p>'}`};
V.hafal=()=>$('#app').innerHTML=`<h2>Pilih surah</h2><div class="grid">${SURAH.map(s=>`<button class="tile" onclick="openS(${s[0]})">${s[0]}<small>${s[1]}<br>${Math.round(pct(s[0])*100)}%${haus(s[0])?' 💧':''}</small></button>`).join('')}</div>`;
V.surah=()=>openS(cur,1);
async function openS(n,keep){cur=n;view='surah';const y=scrollY,s=sur(n),r=pr(n);let t;try{t=await ayat(n)}catch(e){$('#app').innerHTML='<p>Perlu internet sekali untuk memuat teks surah 🌐</p><button onclick="go(\'hafal\')">⬅️</button>';return}
$('#app').innerHTML=`<button onclick="go('hafal')">⬅️</button><b>${s[1]} · ${Math.round(pct(n)*100)}%</b><div class="row"><button onclick="play(${n},1,1)">▶ Semua</button><button class="${loop?'on':''}" onclick="loop=!loop;aud.loop=loop;openS(${n})">🔁 Ulang</button><button class="${rate<1?'on':''}" onclick="rate=rate<1?1:.75;aud.playbackRate=rate;openS(${n})">🐢 ${rate}x</button><button onclick="rev(${n})">💧 Murajaah selesai</button></div>`+t.map((x,i)=>{const v=r.v[i+1];return`<div class="card"><p class="ar">${x} ﴿${i+1}﴾</p><button onclick="play(${n},${i+1})">▶️</button>${[['lancar','🟢','l'],['dibantu','🟡','d'],['belum','⚪','b']].map(([k,e,c])=>`<button class="${c} ${v===k?'on':''}" onclick="setS(${n},${i+1},'${k}')">${e} ${k}</button>`).join('')}</div>`}).join('');scrollTo(0,keep?y:0)}
async function setS(n,i,v){touch();const r=pr(n);r.v[i]=v;r.last=new Date().toISOString();if(pct(n)===1&&!r.done)r.done=r.last;if(pct(n)<1)r.done=null;await save();openS(n,1)}
async function rev(n){touch();pr(n).last=new Date().toISOString();await save();openS(n,1)}
const G=[['🔊','Sambung Ayat'],['❓','Tebak Surah'],['🧩','Susun Ayat'],['✏️','Lengkapi Kata'],['🔢','Jumlah Ayat']];
V.main=()=>$('#app').innerHTML=`<h2>🎮 Main (tanpa waktu, tanpa kalah)</h2><div class="row">${['mudah','sedang','sulit'].map(l=>`<button class="${l===lv?'on':''}" onclick="lv='${l}';render()">${l}</button>`).join('')}</div><div class="grid">${G.map((g,i)=>`<button class="big" onclick="game(${i+1})">${g[0]}<br><small>${g[1]}</small></button>`).join('')}</div>`;
async function game(g){cg=g;const s=rnd(pool());let t;try{t=await ayat(s[0])}catch(e){$('#app').innerHTML='<p>Perlu internet sekali untuk memuat teks surah 🌐</p>';return}
const i=Math.floor(Math.random()*(t.length-1));let q;
if(g==1)q={h:'Dengarkan, lalu pilih ayat lanjutannya',r:1,a:[s[0],i+1],o:[[t[i+1],1],...shuf(t.filter((_,j)=>j!==i+1)).slice(0,2).map(x=>[x,0])]};
if(g==2){const j=Math.floor(Math.random()*t.length);q={h:'Ayat ini dari surah apa?',a:[s[0],j+1],o:[[s[1],1],...shuf(SURAH.filter(x=>x!==s)).slice(0,2).map(x=>[x[1],0])]}}
if(g==3){const k=Math.min(4,t.length),j=Math.floor(Math.random()*(t.length-k+1));nx=0;$('#app').innerHTML=`<h2>Ketuk ayat dari yang pertama</h2>${shuf(t.slice(j,j+k).map((x,m)=>[x,m])).map(([x,m])=>`<button class="opt ar" onclick="pick(this,${m},${k})">${x}</button>`).join('')}<p id="fb"></p>`;return}
if(g==4){const w=t[i].split(' '),l=w.pop(),d=[...new Set(shuf(t.map(x=>x.split(' ').pop())).filter(x=>x!==l))].slice(0,2);if(!d.length)d.push('ٱللَّهِ');q={h:'Lengkapi kata terakhir',r:1,x:w.join(' ')+' ＿＿＿',a:[s[0],i+1],o:[[l,1],...d.map(x=>[x,0])]}}
if(g==5){const n=t.length;q={h:`Surah ${s[1]} ada berapa ayat?`,o:[[n,1],...shuf([n+1,n+2,n+3,n-1,n-2].filter(x=>x>0)).slice(0,2).map(x=>[x,0])]}}
$('#app').innerHTML=`<h2>${q.h}</h2>${q.x?`<p class="ar">${q.x}</p>`:''}${q.a?`<button class="big" onclick="play(${q.a})">🔊</button>`:''}${shuf(q.o).map(([x,ok])=>`<button class="opt ${q.r?'ar':''}" onclick="ans(this,${ok})">${x}</button>`).join('')}<p id="fb"></p>`;if(q.a)play(...q.a)}
const win=()=>$('#fb').innerHTML=`Masya Allah, pintar! 🎉 <button onclick="game(${cg})">Lanjut ➡️</button>`,oops=()=>$('#fb').textContent='Coba lagi ya, kamu pasti bisa 🌈';
function ans(b,ok){if(ok){touch();b.classList.add('ok');win()}else{b.classList.add('no');oops()}}
function pick(b,m,k){if(m===nx){b.classList.add('ok');b.disabled=true;if(++nx===k){touch();win()}}else oops()}
V.kisah=()=>$('#app').innerHTML=`<h2>📚 Kisah Surah</h2><div class="grid">${Object.keys(STORIES).map(n=>`<button class="big" onclick="story(${n})">${STORIES[n].e}<br><small>${sur(n)[1]}</small></button>`).join('')}</div>`;
function story(n){const s=STORIES[n];$('#app').innerHTML=`<div class="book"><div class="pic">${s.e}</div><h2>${sur(n)[1]}</h2><p>${s.t}</p></div><button onclick="go('kisah')">⬅️</button><button onclick="night()">🌙 Mode malam</button>`}
V.set=()=>$('#app').innerHTML=`<h2>⚙️ Pengaturan</h2><div class="card">${S.profiles.map(p=>`<div>${p.av} ${p.name} ${p.id===S.cur?'✔':''}</div>`).join('')}<button onclick="form()">➕ Tambah profil</button></div><div class="card"><button onclick="dl()">⬇️ Unduh Aset Offline</button><progress id="bar" value="0" max="564"></progress><p id="st"></p></div><div class="card"><button onclick="reset()">🗑️ Hapus profil ini</button></div>`;
async function dl(){const b=$('#bar'),c=await caches.open('kebunqu-audio');let k=0,ok=0,tx=0;
for(const s of SURAH){try{await ayat(s[0]);tx++}catch(e){}for(let i=1;i<=s[2];i++){const u=`audio/${p3(s[0])}_${p3(i)}.mp3`;try{if(await c.match(u))ok++;else{const r=await fetch(u);if(r.ok&&!(r.headers.get('content-type')||'').includes('html')){await c.put(u,r);ok++}}}catch(e){}b.value=++k;$('#st').textContent=`Teks ${tx}/37 surah · audio ${ok}/564`}}
$('#st').textContent+=ok<564?' — sebagian audio belum ada di folder audio/ (lihat README)':' ✅ Lengkap'}
async function reset(){const a=2+Math.floor(Math.random()*8),b=2+Math.floor(Math.random()*8);if(prompt(`Khusus orang tua: ${a} + ${b} = ?`)!=a+b)return;S.profiles=S.profiles.filter(p=>p.id!==S.cur);S.cur=S.profiles[0]?.id||null;await save();view='garden';render()}
(async()=>{S=(await DB.get('state'))||S;render();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js')})();
