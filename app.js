{
const $=i=>document.getElementById(i),app=$('app'),KEY='deftera-v1',framed=self!==top||!!window.claude;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const MS=864e5,D0=Date.UTC(2026,11,28),WD=['Κυριακή','Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή','Σάββατο'],
MG=['Ιανουαρίου','Φεβρουαρίου','Μαρτίου','Απριλίου','Μαΐου','Ιουνίου','Ιουλίου','Αυγούστου','Σεπτεμβρίου','Οκτωβρίου','Νοεμβρίου','Δεκεμβρίου'],
MN=['Ιανουάριος','Φεβρουάριος','Μάρτιος','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος','Νοέμβριος','Δεκέμβριος'];
// Οι μέρες μετριούνται από Δευτέρα 28/12/2026. Κάθε εβδομάδα αρχίζει Δευτέρα: μενού, ψώνια, μαγείρεμα.
const today=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-D0)/MS)};
const dt=i=>new Date(D0+i*MS),dm=i=>dt(i).getUTCDate()+' '+MG[dt(i).getUTCMonth()],mday=n=>7*n,curN=()=>Math.max(0,Math.floor(today()/7)),nextN=()=>Math.max(0,Math.ceil(today()/7));
const blank=()=>({v:1,p:4,menu:{},ck:{},ex:{},mine:{},batch:[],log:[],done:{},hr:20});
let st=blank();
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
function load(o){if(!obj(o)||o.v!==1)return false;if(o.menu)for(const i in o.menu)if(typeof o.menu[i]!=='string')return false;const b=blank();for(const k in b)if(Array.isArray(b[k])?Array.isArray(o[k]):obj(b[k])?obj(o[k]):typeof o[k]===typeof b[k])b[k]=o[k];
 if(![4,6,8].includes(b.p))b.p=4;if(!(b.hr>=17&&b.hr<=23))b.hr=20;for(const n in b.done)if(!obj(b.done[n]))delete b.done[n];st=b;return true}
try{load(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
let warned=false;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){if(!warned){warned=true;toast('Η συσκευή δεν αποθηκεύει τις αλλαγές.')}}};
const R=k=>D[k]||st.mine[k],all=()=>({...D,...st.mine}),live=()=>Object.keys(all()).filter(k=>!R(k).del);
// Μενού: st.menu[μέρα] = κωδικός συνταγής ή 't:κείμενο'
const pick=i=>{const v=st.menu[i];return v&&R(v)?v:null},label=i=>{const v=st.menu[i]||'';return v.startsWith('t:')?v.slice(2):R(v)?.n||''};
const eaten=i=>st.log.filter(l=>l.d===i);
const week=n=>[0,1,2,3,4,5,6].map(j=>7*n+j);
// Πόσες μερίδες θα υπάρχουν στην αρχή της εβδομάδας n, αν τηρηθεί το μενού ως τότε
function ahead(n){const a={};st.batch.forEach(b=>a[b.k]=(a[b.k]||0)+b.n);const c=curN(),T=today();
 for(let w=c;w<n;w++){if(!st.done[w]){const p=batches(w,a);for(const k in p)a[k]=(a[k]||0)+p[k]*st.p}week(w).forEach(i=>{const k=pick(i);if(k&&i>=T&&!eaten(i).length)a[k]=Math.max(0,(a[k]||0)-1)})}return a}
// Ό,τι ζητά το μενού και δεν φτάνει από την κατάψυξη μαγειρεύεται, σε δόσεις των st.p μερίδων
function batches(n,a){const u={},r={},T=today();week(n).forEach(i=>{const k=pick(i);if(k&&!(i<T&&eaten(i).length))u[k]=(u[k]||0)+1});for(const k in u)if(u[k]>(a[k]||0))r[k]=Math.ceil((u[k]-(a[k]||0))/st.p);return r}
const plan=n=>obj(st.done[n])?st.done[n]:n<curN()?{}:batches(n,ahead(n));
const cookOf=n=>Object.keys(plan(n)).filter(R),portions=n=>{const p=plan(n);return cookOf(n).reduce((s,k)=>s+p[k]*st.p,0)};
const stock=k=>st.batch.reduce((s,b)=>s+(b.k===k?b.n:0),0),total=()=>st.batch.reduce((s,b)=>s+b.n,0);
const por=n=>n+(n===1?' μερίδα':' μερίδες');
const gr=(k,n)=>{const u=I[k][1];if(u==='g'||u==='ml'){n=Math.ceil(n/10-1e-6)*10;return n>=1000?(n/1000).toLocaleString('el-GR')+(u==='ml'?' λίτρα':n===1000?' κιλό':' κιλά'):n+' '+u}
 n=Math.ceil(n*2-1e-6)/2;if(k!=='main'&&k!=='can')n=Math.ceil(n);const t=n.toLocaleString('el-GR');return u==='ματσάκι'?t+(n>1?' ματσάκια':' ματσάκι'):u==='σκελίδες'&&n===1?'1 σκελίδα':t+' '+u};
const sideQ=r=>{const o={},q=S[r.s||'no'][1];for(const k in q)o[k]=q[k]*(r.sm||1);return o};
function need(n){const o={},p=plan(n);for(const k of cookOf(n)){const r=R(k);for(const q of[r.q||{},sideQ(r)])for(const x in q)o[x]=(o[x]||0)+q[x]*st.p*p[k]/4}return o}
function rows(n){const o=need(n),l=Object.keys(I).filter(k=>o[k]).map(k=>{let v=o[k];if(['can','main'].includes(k))v=Math.ceil(v-1e-6);if(I[k][1]==='g')v=Math.ceil(v/50-1e-6)*50;return{id:k,n:I[k][0],q:gr(k,v),c:I[k][2]}});
 const pl=plan(n);cookOf(n).forEach(k=>(R(k).x||[]).forEach((x,j)=>l.push({id:k+'_'+j,n:x[0],q:x[1]?(Math.ceil(x[1]*st.p*pl[k]/4*10-1e-6)/10).toLocaleString('el-GR')+' '+x[2]:'',c:'Άλλα'})));
 (st.ex[n]||[]).forEach(x=>l.push({id:'e'+x[0],n:x[1],q:'',c:'Άλλα',e:x[0]}));return l}
function easter(y){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,m=Math.floor((d+e+114)/31),q=(d+e+114)%31+1;return Math.round((Date.UTC(y,m-1,q)+13*MS-D0)/MS)}
const HF={'1/1':'Πρωτοχρονιά','6/1':'Θεοφάνεια','25/3':'25η Μαρτίου','1/5':'Πρωτομαγιά','15/8':'Δεκαπενταύγουστος','28/10':'28η Οκτωβρίου','25/12':'Χριστούγεννα','26/12':'Σύναξη Θεοτόκου'},HM={'-48':'Καθαρά Δευτέρα','-2':'Μεγάλη Παρασκευή',0:'Πάσχα',1:'Δευτέρα του Πάσχα',50:'Αγίου Πνεύματος'};
const holiday=i=>{const d=dt(i);return HM[i-easter(d.getUTCFullYear())]||HF[d.getUTCDate()+'/'+(d.getUTCMonth()+1)]||''};
const heat=r=>r.r?['Ξεπάγωσε το κρέας στο ψυγείο από το προηγούμενο βράδυ. Αν βιάζεσαι, βάλε το κλειστό σακουλάκι σε κρύο νερό για 30–60 λεπτά.',r.h,'Ζέστανε το συνοδευτικό στα μικροκύματα 5–6 λεπτά, μέχρι να αχνίζει.']:[r.n.includes('σούπα')?'Βάλε τη σούπα κατεψυγμένη σε κατσαρόλα με λίγο νερό και ζέστανέ την μέχρι να βράσει, 10–12 λεπτά.':'Χαλάρωσε το καπάκι, πρόσθεσε 1–2 κουταλιές νερό και βάλε απόψυξη στα μικροκύματα 5–6 λεπτά.',...(r.n.includes('σούπα')?[]:['Ανακάτεψε και ζέστανε στο δυνατό 3–4 λεπτά, μέχρι να αχνίζει παντού και στο κέντρο.','Άσε το 1 λεπτό και φάε. Αν ήταν στο ψυγείο από χθες, παράλειψε την απόψυξη.'])];
// Τι πρέπει να είναι στο ψυγείο από το προηγούμενο βράδυ για τη μέρα i (όχι ό,τι μαγειρεύεται την ίδια Δευτέρα)
const thaw=i=>{const k=pick(i);return k&&!(i%7===0&&plan(Math.floor(i/7))[k])?k:null};
const tonight=()=>{const i=today()+1,k=i>0&&thaw(i);return k&&stock(k)&&!eaten(i).length?`<div class="card" style="margin-bottom:14px"><h3>Απόψε, για αύριο</h3><p style="margin-top:6px">Βάλε στο ψυγείο: <b>${esc(R(k).n)}</b>${R(k).r?' (το ωμό κρέας, σε πιάτο, και το τάπερ με το συνοδευτικό)':''}</p></div>`:''};
const remDays=()=>{const d=new Date(),T=today();return week(wn).filter(i=>thaw(i)&&(i-1>T||i-1===T&&d.getHours()<st.hr))};
function ics(){const z=n=>String(n).padStart(2,'0'),e=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n'),day=i=>{const d=dt(i);return d.getUTCFullYear()+z(d.getUTCMonth()+1)+z(d.getUTCDate())},now=new Date().toISOString().replace(/[-:]|\.\d+/g,''),fd=l=>{const o=[];const c=[...l];while(c.length)o.push(c.splice(0,34).join(''));return o.join('\r\n ')};
 return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Deftera//Menu//EL','CALSCALE:GREGORIAN','METHOD:PUBLISH',...remDays().flatMap(i=>{const r=R(thaw(i)),t='Στο ψυγείο για αύριο: '+r.n;return['BEGIN:VEVENT','UID:deftera-'+i+'@3dfmgr.github.io','DTSTAMP:'+now,'SEQUENCE:'+Math.floor(Date.now()/6e4)%1e8,`DTSTART:${day(i-1)}T${z(st.hr)}0000`,`DTEND:${day(i-1)}T${z(st.hr)}1000`,'SUMMARY:'+e(t),'DESCRIPTION:'+e(r.r?'Βγάλε από την κατάψυξη το ωμό κρέας, σε πιάτο, και το τάπερ με το συνοδευτικό.':'Βγάλε 1 τάπερ από την κατάψυξη.'),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e(t),'TRIGGER:PT0M','END:VALARM','END:VEVENT']}),'END:VCALENDAR',''].map(fd).join('\r\n')}
const remV=()=>week(wn).some(thaw)&&wn>=curN()?`<div style="border-top:1px solid #cddbd1;margin-top:16px;padding-top:14px"><h3>Υπενθύμιση για ξεπάγωμα</h3><p class="sm" style="margin:6px 0 10px">Μία ειδοποίηση από το ημερολόγιο του κινητού, το προηγούμενο βράδυ. Πάτησέ το αφού τελειώσεις το μενού.</p><div class="row"><select id="hr" aria-label="Ώρα υπενθύμισης">${[17,18,19,20,21,22,23].map(h=>`<option value="${h}" ${h===st.hr?'selected':''}>${h}:00</option>`).join('')}</select><button data-a="rem">Βάλε υπενθυμίσεις</button></div></div>`:'';
let undoF=null,tm;function toast(t,u){$('tt').textContent=t;undoF=u||null;$('tu').hidden=!u;$('toast').hidden=false;clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,7000)}
$('tu').onclick=()=>{undoF?.();$('toast').hidden=true};
const undoable=(t,f)=>{const b=JSON.stringify(st);f();save();draw();toast(t,()=>{st=JSON.parse(b);save();draw()})};
let mon=null,wn=null,edit=null;
const wkRow=()=>`<div class="row np"><button data-a="pw" ${wn<1?'disabled':''} aria-label="Προηγούμενη εβδομάδα">‹</button><button data-a="nw" aria-label="Επόμενη εβδομάδα">›</button></div>`;
const V={
freezer(){const t=total(),ks=Object.keys(all()).filter(k=>stock(k)).sort((a,b)=>Math.min(...st.batch.filter(x=>x.k===a&&x.n).map(x=>x.d))-Math.min(...st.batch.filter(x=>x.k===b&&x.n).map(x=>x.d))),n=nextN();
 const others=live().filter(k=>!stock(k));
 return`<div class="hd"><div><h1>Τι θα φας τώρα;</h1><p>${t?`${por(t)} ${t===1?'έτοιμη':'έτοιμες'} στην κατάψυξη`:`Η κατάψυξη είναι άδεια. Επόμενο μαγείρεμα: Δευτέρα ${dm(mday(n))}.`}</p></div></div>
 ${t?'':`<div class="card"><h2>Ξεκίνα από εδώ</h2><ol><li>Διάλεξε φαγητά στο <a href="#menu">Μενού</a> της εβδομάδας.</li><li>Πάρε όσα γράφει η λίστα στα <a href="#shop">Ψώνια</a>. Βγαίνει αυτόματα.</li><li>Δευτέρα: ακολούθησε τη σειρά στο <a href="#cook">Μαγείρεμα</a>.</li><li>Πάτησε «Μπήκαν στην κατάψυξη» και οι μερίδες εμφανίζονται εδώ.</li></ol></div>`}
 ${tonight()}<div class="grid">${ks.map(k=>{const d=Math.min(...st.batch.filter(x=>x.k===k&&x.n).map(x=>x.d)),old=today()-d>75;return`<article class="card box"><div class="row" style="flex-wrap:nowrap;align-items:flex-start;justify-content:space-between"><h3>${esc(R(k).n)}</h3><span class="n">${stock(k)}</span></div><p class="sm">${R(k).r?'Ετοιμάστηκε':'Μαγειρεύτηκε'} ${dm(d)}${old?'. Φάε το πρώτο.':''}${R(k).r?'<br>Ωμό. Βγάλ’ το στο ψυγείο από το προηγούμενο βράδυ.':''}</p><div class="row"><button class="pri" data-a="eat" data-k="${k}">Το τρώω τώρα</button><button data-a="less" data-k="${k}" aria-label="Μία λιγότερη">−</button><button data-a="more" data-k="${k}" aria-label="Μία περισσότερη">+</button></div></article>`}).join('')}</div>
 <details class="card" style="margin-top:14px"><summary>Πρόσθεσε μερίδες που έχεις ήδη</summary><div class="row"><select id="addk" style="flex:1" aria-label="Πιάτο">${others.map(k=>`<option value="${k}">${esc(R(k).n)}</option>`).join('')}</select><button data-a="addk">Πρόσθεσε 1</button></div></details>
 ${st.log.length?`<div class="card"><h3>Τι έφαγες τελευταία</h3><ul>${st.log.slice(-7).reverse().map(l=>`<li>${WD[dt(l.d).getUTCDay()]} ${dm(l.d)}: ${esc(R(l.k)?.n||'')}</li>`).join('')}</ul></div>`:''}`},
menu(){return`<div class="hd"><div><h1>${view==='m'?MN[mon%12]:'Μενού εβδομάδας'}</h1><p>${view==='m'?2026+Math.floor(mon/12):`Δευτέρα ${dm(mday(wn))} έως Κυριακή ${dm(mday(wn)+6)}`}</p></div><div class="row np"><button data-a="vw" aria-pressed="${view==='w'}">Εβδομάδα</button><button data-a="vm" aria-pressed="${view==='m'}">Μήνας</button>${view==='m'?'<button data-a="pm" '+(mon<12?'disabled':'')+' aria-label="Προηγούμενος μήνας">‹</button><button data-a="nm" aria-label="Επόμενος μήνας">›</button>'+(framed?'':'<button data-a="print">PDF</button>'):wkRow()}</div></div>${view==='m'?month():weekV()}`},
shop(){const l=rows(wn),s=mday(wn);return`<div class="hd"><div><h1>Λίστα για ψώνια</h1><p>Για το μαγείρεμα της Δευτέρας ${dm(s)}. Βγαίνει μόνη της από το μενού.</p></div>${wkRow()}</div>
 <div class="card"><div class="row np"><button class="pri" data-a="share">${navigator.share&&!framed?'Στείλε τη λίστα':'Αντιγραφή λίστας'}</button>${framed?'':'<button data-a="print">PDF</button>'}</div>
 <div id="list">${CATS.map(c=>{const r=l.filter(x=>x.c===c);return r.length?`<h4>${c}</h4>`+r.map(x=>`<label class="li"><input type="checkbox" data-c="${wn}|${x.id}" ${st.ck[wn+'|'+x.id]?'checked':''}><span>${esc(x.n)}</span><em>${esc(x.q)}</em>${x.e?`<button class="np" data-a="rmx" data-e="${x.e}" aria-label="Αφαίρεση">×</button>`:''}</label>`).join(''):''}).join('')||`<p style="margin-top:14px">${week(wn).some(pick)?'Δεν χρειάζονται ψώνια. Το μενού βγαίνει από την κατάψυξη.':'Διάλεξε πρώτα φαγητά στο <a href="#menu">Μενού</a>. Η λίστα γεμίζει αμέσως.'}</p>`}</div>
 <form id="exf" class="row np" style="margin-top:18px;flex-wrap:nowrap"><input id="exi" placeholder="Κάτι ακόμα" aria-label="Κάτι ακόμα για τη λίστα" maxlength="80"><button>Πρόσθεσε</button></form>
 <p class="sm" style="margin-top:16px"><b>Να υπάρχουν στο ντουλάπι:</b> ελαιόλαδο, αλάτι, πιπέρι, ρίγανη, δάφνη, κύμινο, πάπρικα, κάρυ, μουστάρδα, ξίδι.</p></div>`},
cook(){const r=cookOf(wn),pl=plan(wn),s=mday(wn),N=portions(wn),done=!!st.done[wn],mk=pick(s),fresh=mk&&r.includes(mk)&&!eaten(s).length?1:0;
 const sd={};r.forEach(k=>{const q=sideQ(R(k));for(const x in q)if(x!=='gal'&&x!=='vou')sd[x]=(sd[x]||0)+q[x]*st.p*pl[k]/4});
 const txt={ryzi:'ρύζι',pat:'πατάτες για πουρέ',kous:'κουσκούς',mak:'πέννες, 2 λεπτά λιγότερο από το πακέτο'},fz=r.some(k=>R(k).f);
 const f=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0'),tl=[['0:00','Πλύνε και κόψε μαζί όλα τα λαχανικά.']];let m=20,end=20;
 [...r].sort((a,b)=>R(b).c-R(a).c).forEach(k=>{tl.push([f(m),R(k).r?`Ετοίμασε ωμό: ${R(k).n}. Μαρινάρισμα και σακουλάκια, περίπου ${R(k).c} λεπτά. Μπαίνει αμέσως στην κατάψυξη.`:`Ξεκίνα: ${R(k).n}. ${R(k).o?'Στον φούρνο':'Στην κατσαρόλα'}, περίπου ${R(k).c} λεπτά.`]);end=Math.max(end,m+R(k).c);m+=20});
 if(Object.keys(sd).length){m=Math.max(m,end-25);tl.push([f(m),'Ετοίμασε τα συνοδευτικά: '+Object.keys(sd).map(x=>gr(x,sd[x])+' '+txt[x]).join(', ')+'.']);end=Math.max(end,m+25)}
 tl.push([f(end),'Άπλωσε τα φαγητά σε ρηχά σκεύη να κρυώσουν και πλύνε τα υπόλοιπα.'],[f(end+25),`${fresh?'Κράτα 1 μερίδα για σήμερα. ':''}Μοίρασε ${N-fresh} σε τάπερ, φαγητό και συνοδευτικό μαζί.${r.some(k=>R(k).r)?' Για όσα έχουν ωμό κρέας, στο τάπερ μπαίνει μόνο το συνοδευτικό. Πλύνε καλά χέρια και επιφάνειες.':''}${fz?' Το κατεψυγμένο λαχανικό μπαίνει όπως είναι, χωρίς βράσιμο.':''} Γράψε ετικέτα και βάλ’ τα στην κατάψυξη.`]);
 return`<div class="hd"><div><h1>Δευτέρα ${dm(s)}</h1><p>${r.length?`${r.length===1?'1 φαγητό':r.length+' φαγητά'}, ${por(N)} μαζί`:week(wn).some(pick)?'Δεν χρειάζεται μαγείρεμα. Όλα βγαίνουν από την κατάψυξη.':'Διάλεξε πρώτα φαγητά στο <a href="#menu">Μενού</a>'}</p></div>${wkRow()}</div>
 ${r.length?`<div class="card"><h3>Η σειρά</h3><ol class="time">${tl.map(([a,b])=>`<li><b>${a}</b><span>${esc(b)}</span></li>`).join('')}</ol><button class="pri np" style="width:100%;margin-top:12px" data-a="done" ${done||today()<s-2?'disabled':''}>${done?'Μπήκαν στην κατάψυξη':today()<s-2?'Μαγειρεύεις Δευτέρα '+dm(s):`Τα μαγείρεψα: ${N-fresh} στην κατάψυξη${fresh?', 1 για σήμερα':''}`}</button></div>
 <div class="grid" style="margin-top:14px">${r.map(k=>card(k,st.p*pl[k])).join('')}</div>`:''}
 <div class="card np" style="margin-top:14px"><h3>Μερίδες κάθε φορά που μαγειρεύεις ένα φαγητό</h3><div class="row" style="margin-top:10px" role="group" aria-label="Μερίδες">${[4,6,8].map(n=>`<button data-a="p" data-n="${n}" aria-pressed="${n===st.p}">${n}</button>`).join('')}</div></div>
 <div class="card"><h3>Για να μείνει ασφαλές και νόστιμο</h3><ul><li>Βάλε το φαγητό στην κατάψυξη μέσα σε 2 ώρες από το μαγείρεμα, το ρύζι μέσα σε 1 ώρα.</li><li>Μία μερίδα ανά τάπερ, απλωμένη χαμηλά. Παγώνει και ξεπαγώνει πιο γρήγορα.</li><li>Για καλύτερη γεύση, φάε το μέσα σε 2–3 μήνες.</li><li>Μην ξεπαγώνεις στον πάγκο και μην ξαναπαγώνεις ό,τι ζέστανες.</li></ul></div>`},
recipes(){const e=edit&&st.mine[edit];return`<div class="hd"><div><h1>Συνταγές</h1><p>Όλες μπαίνουν στην κατάψυξη. Όσες γράφουν «της ώρας» και τα σουβλάκια ψήνονται την ίδια μέρα.</p></div></div>
 <details class="card" ${e||newN?'open':''}><summary>${e?'Αλλαγή συνταγής':'Πρόσθεσε δική σου συνταγή'}</summary><form id="rf"><label>Όνομα<input id="rn" required maxlength="80" value="${e?esc(e.n):esc(newN)}"></label><label>Υλικά για 4 μερίδες, ένα σε κάθε γραμμή<textarea id="ri" rows="5" placeholder="Κοτόπουλο 800 g&#10;Κρεμμύδια 2 τεμ.">${e?esc(e.x.map(x=>x[0]+(x[1]?' '+String(x[1]).replace('.',',')+' '+x[2]:'')).join('\n')):''}</textarea></label><label>Βήματα, ένα σε κάθε γραμμή<textarea id="rt" rows="4">${e?esc(e.t.join('\n')):''}</textarea></label><label>Λεπτά μαγειρέματος<input id="rc" type="number" min="5" max="300" value="${e?e.c:45}"></label><label>Συνοδευτικό<select id="rs">${Object.keys(S).map(k=>`<option value="${k}" ${e&&e.s===k?'selected':''}>${S[k][0]}</option>`).join('')}</select></label><button class="pri" style="margin-top:14px">Αποθήκευση</button></form></details>
 <div class="grid" style="margin-top:14px">${live().reverse().sort((a,b)=>!!st.mine[b]-!!st.mine[a]||a.localeCompare(b)).map(k=>card(k,4)).join('')}</div>
 ${framed?'':`<div class="card" style="margin-top:14px"><h3>Αντίγραφο ασφαλείας</h3><p class="sm">Όλα μένουν μόνο σε αυτή τη συσκευή. Με το αντίγραφο τα μεταφέρεις και σε άλλη.</p><div class="row" style="margin-top:10px"><button data-a="exp">Κατέβασε αντίγραφο</button><button data-a="imp">Φόρτωσε αντίγραφο</button><input type="file" id="fi" accept=".json,application/json" hidden></div></div>`}`}};
function card(k,p){const r=R(k),l=[];for(const q of[r.q||{},sideQ(r)])for(const x in q)l.push(I[x][0]+': '+gr(x,q[x]*p/4));(r.x||[]).forEach(x=>l.push(x[0]+(x[1]?': '+(x[1]*p/4).toLocaleString('el-GR')+' '+x[2]:'')));
 return`<article class="card"><h3>${esc(r.n)}</h3><p class="sm">${p} μερίδες, περίπου ${r.c} λεπτά</p><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><ol>${r.t.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${r.a?`<p class="sm"><b>Αλλιώς:</b> με ${esc(r.a)}.</p>`:''}${st.mine[k]?`<div class="row np"><button data-a="ed" data-k="${k}">Αλλαγή</button><button data-a="del" data-k="${k}">Διαγραφή</button></div>`:''}</article>`}
function hint(i){const v=st.menu[i],k=pick(i),n=Math.floor(i/7);if(!v)return'';if(!k)return'Δεν έχει υλικά, οπότε δεν μπαίνει στη λίστα. <button class="lnk" data-a="mk" data-i="'+i+'">Βάλε υλικά</button>'.replace("'+i+'",i);
 if(eaten(i).some(l=>l.k===k))return'Το έφαγες';if(!plan(n)[k])return n<curN()?'':R(k).r?'Υπάρχει ωμό στην κατάψυξη. Βγάλ’ το στο ψυγείο από το προηγούμενο βράδυ.':'Υπάρχει στην κατάψυξη';const first=week(n).find(j=>pick(j)===k)===i;if(R(k).r&&i%7)return'Ψήνεται την ίδια μέρα. Βγάλ’ το στο ψυγείο από το προηγούμενο βράδυ.';return st.done[n]?'Έτοιμο, στην κατάψυξη':i%7===0?'Το τρως φρέσκο':first?'Μαγειρεύεται τη Δευτέρα':'Από την ίδια παρτίδα'}
function sum(){const r=cookOf(wn),a=ahead(wn),used=week(wn).map(pick).filter(k=>k),N=portions(wn),left=N+Object.values(a).reduce((s,x)=>s+x,0)-used.length;
 if(!used.length)return'<p>Διάλεξε φαγητά ή πάτησε «Πρότεινέ μου». Η λίστα για ψώνια βγαίνει μόνη της.</p>';
 return`<h3>${r.length?'Τη Δευτέρα μαγειρεύεις '+(r.length===1?'1 φαγητό':r.length+' φαγητά'):'Δεν χρειάζεται μαγείρεμα'}</h3>${r.length?`<ul>${r.map(k=>`<li>${esc(R(k).n)}: ${por(plan(wn)[k]*st.p)}</li>`).join('')}</ul>`:'<p>Όλα βγαίνουν από την κατάψυξη.</p>'}${wn>=curN()&&!st.done[wn]&&left>0?`<p>Στο τέλος της εβδομάδας περισσεύουν ${por(left)} στην κατάψυξη.</p>`:''}${r.length>4?'<p><b>Είναι πολλά για μία μέρα.</b> Βάλε το ίδιο φαγητό σε 2 μέρες για να μειωθούν.</p>':''}<div class="row" style="margin-top:12px"><a class="btn" href="#shop">Λίστα για ψώνια</a><a class="btn" href="#cook">Σειρά μαγειρέματος</a></div>${remV()}`}
const weekV=()=>`${tonight()}<div class="card"><div class="row np"><button class="pri" data-a="sug">Πρότεινέ μου</button><button data-a="clr" ${week(wn).some(i=>st.menu[i])?'':'disabled'}>Καθάρισε</button></div><p class="sm np" style="margin-top:6px">Γεμίζει μόνο τα κενά, με πιάτα που καταψύχονται καλά.</p>
 ${week(wn).map(i=>`<div class="dy ${holiday(i)?'hol':''}"><label for="d${i}"><b>${WD[dt(i).getUTCDay()]}</b> ${dm(i)}${holiday(i)?`<br><span class="sm">Αργία: ${holiday(i)}</span>`:''}</label><div class="cb"><input id="d${i}" data-i="${i}" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="lb" autocomplete="off" maxlength="80" placeholder="Γράψε ή διάλεξε φαγητό" value="${esc(label(i))}"><button class="tg" data-a="tg" data-i="${i}" tabindex="-1" aria-label="Άνοιγμα λίστας">▾</button></div><p class="sm" id="h${i}">${hint(i)}</p></div>`).join('')}</div><div class="card" id="sum">${sum()}</div>`;
function month(){const y=2026+Math.floor(mon/12),m=mon%12,f=Math.round((Date.UTC(y,m,1)-D0)/MS),len=new Date(Date.UTC(y,m+1,0)).getUTCDate(),lead=(dt(f).getUTCDay()+6)%7;let h='';
 for(let i=f;i<f+len;i++){const w=dt(i).getUTCDay(),e=eaten(i);h+=`<button data-a="go" data-i="${i}" class="${holiday(i)?'r':w===1?'g':''} ${w===1?'s':''} ${i===today()?'now':''}"><b>${dt(i).getUTCDate()} <i>${WD[w].slice(0,3)}</i></b><span>${esc(e.length?[...new Set(e.map(l=>R(l.k)?.n||''))].join(' και '):label(i))}</span>${e.length?'<small>Το έφαγες</small>':w===1&&i>=0?'<small>Μαγείρεμα</small>':''}</button>`}
 return`<div id="cal">${['Δ','Τ','Τ','Π','Π','Σ','Κ'].map(x=>`<div class="wd">${x}</div>`).join('')}${'<div class="pad"></div>'.repeat(lead)}${h}</div><div class="row key"><span style="--c:var(--leaf)">Μέρα μαγειρέματος</span><span style="--c:var(--rose)">Αργία</span></div>`}
// Γεμίζει τα κενά: πρώτα όσα υπάρχουν στην κατάψυξη, μαζί με 2–3 νέα φαγητά
function suggest(n){const T=today(),days=week(n).filter(i=>!st.menu[i]&&i>=T);if(!days.length)return 0;const a=ahead(n),use={},b=batches(n,a);for(const k in b)a[k]=(a[k]||0)+b[k]*st.p;
 week(n).forEach(i=>{const k=pick(i);if(k){a[k]--;use[k]=(use[k]||0)+1}});
 const last={};for(const i in st.menu)if(+i<7*n&&R(st.menu[i]))last[st.menu[i]]=Math.max(last[st.menu[i]]??-999,+i);
 const have=Object.keys(a).filter(k=>a[k]>0&&R(k)&&!R(k).del).reduce((s,k)=>s+a[k],0);let nw=Math.max(0,(have>=9?1:have>=4?2:3)-Object.keys(b).length);if(!st.done[n]&&have<days.length)nw=Math.max(nw,Math.ceil((days.length-have)/st.p));if(st.done[n])nw=0;
 const pool=live().filter(k=>!R(k).r&&!(a[k]>0)&&!use[k]).map(k=>[k,(last[k]??-60)-7*n+Math.random()*14]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]),ms=Object.keys(a).filter(k=>a[k]>0).map(k=>R(k)?.m),nk=[];
 while(nw-->0&&pool.length){let j=pool.findIndex(k=>R(k).m!=='n'&&!nk.some(x=>R(x).m===R(k).m)&&(nk.length||!ms.includes(R(k).m)));if(j<0)j=pool.findIndex(k=>!nk.some(x=>R(x).m===R(k).m));if(j<0)j=0;const k=pool.splice(j,1)[0];nk.push(k);a[k]=st.p}
 let c=0;for(const i of days){const near=[pick(i-1),pick(i+1)],o=Object.keys(a).filter(k=>a[k]>0&&R(k)&&!R(k).del).sort((x,y)=>near.includes(x)-near.includes(y)||(use[x]||0)-(use[y]||0)||(i%7===0?nk.includes(y)-nk.includes(x):0)||a[y]-a[x]);if(!o.length)break;const k=o[0];st.menu[i]=k;a[k]--;use[k]=(use[k]||0)+1;c++}return c}
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ς/g,'σ').trim();
let box=null,hi=-1;
function shut(){box?.remove();box=null;hi=-1;document.querySelectorAll('[role=combobox]').forEach(x=>{x.setAttribute('aria-expanded','false');x.removeAttribute('aria-activedescendant')})}
function open(inp,q){shut();const t=fold(q).split(/\s+/).filter(Boolean),a=ahead(wn),ok=live().filter(k=>t.every(w=>fold(R(k).n).includes(w))),L=[['Υπάρχουν στην κατάψυξη',ok.filter(k=>a[k]>0)],['Οι δικές σου',ok.filter(k=>!(a[k]>0)&&st.mine[k])],['Μπριζόλες, σουβλάκια και ψητά',ok.filter(k=>!(a[k]>0)&&R(k).z)],...[['Κοτόπουλο','k'],['Μοσχάρι και κιμάς','b'],['Χοιρινό','p'],['Χωρίς κρέας','n']].map(([h,m])=>[h,ok.filter(k=>!(a[k]>0)&&!R(k).z&&R(k).m===m)])];
 box=document.createElement('div');box.id='lb';box.setAttribute('role','listbox');box.setAttribute('aria-label','Προτάσεις');let j=0;
 box.innerHTML=L.filter(x=>x[1].length).map(([h,ks])=>`<h4>${h}</h4>`+ks.map(k=>`<div role="option" id="o${j++}" data-k="${k}">${esc(R(k).n)}${a[k]>0?`<em>${a[k]}</em>`:''}</div>`).join('')).join('')||'<p class="sm" style="padding:12px">Δεν υπάρχει στη λίστα. Θα μείνει όπως το έγραψες.</p>';
 inp.parentNode.append(box);inp.setAttribute('aria-expanded','true')}
function setDay(i,v){v=v.trim();if(!v)delete st.menu[i];else if(R(v))st.menu[i]=v;else{const k=live().find(k=>fold(R(k).n)===fold(v));st.menu[i]=k||'t:'+v}save();refresh()}
function refresh(){week(wn).forEach(i=>{const h=$('h'+i);if(h)h.innerHTML=hint(i)});if($('sum'))$('sum').innerHTML=sum();const c=document.querySelector('[data-a=clr]');if(c)c.disabled=!week(wn).some(i=>st.menu[i])}
document.addEventListener('focusin',e=>{if(e.target.role==='combobox'||e.target.getAttribute?.('role')==='combobox'){e.target.select();open(e.target,'')}});
document.addEventListener('focusout',e=>{if(e.target.getAttribute?.('role')==='combobox')shut()});
document.addEventListener('input',e=>{const x=e.target;if(x.getAttribute('role')==='combobox'){open(x,x.value);setDay(+x.dataset.i,x.value)}});
document.addEventListener('mousedown',e=>{if(e.target.closest('#lb,.tg'))e.preventDefault()});
const choose=o=>{const x=o.closest('.cb').querySelector('input');x.value=R(o.dataset.k).n;setDay(+x.dataset.i,o.dataset.k);shut();x.blur()};
document.addEventListener('keydown',e=>{const x=e.target;if(x.getAttribute?.('role')!=='combobox')return;if(e.key==='Escape')return shut();if(e.key==='Enter'){e.preventDefault();const o=box?.querySelectorAll('[role=option]')[hi];if(o)choose(o);else x.blur();return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!box)open(x,'');const o=box.querySelectorAll('[role=option]');if(!o.length)return;o[hi]?.removeAttribute('aria-selected');hi=(hi+(e.key==='ArrowDown'?1:-1)+o.length)%o.length;o[hi].setAttribute('aria-selected','true');o[hi].scrollIntoView({block:'nearest'});x.setAttribute('aria-activedescendant',o[hi].id)}});
let view='w',newN='';
const tab=()=>V[location.hash.slice(1)]?location.hash.slice(1):total()?'freezer':'menu';
function draw(){shut();const t=tab();if(mon===null){const d=dt(Math.max(0,mday(nextN())));mon=(d.getUTCFullYear()-2026)*12+d.getUTCMonth()}if(wn===null)wn=nextN();app.innerHTML=V[t]();document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+t?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
addEventListener('hashchange',()=>{if($('dlg').open)$('dlg').close();if(tab()!=='recipes'){edit=null;newN=''}draw();scrollTo(0,0)});
const take=(k,log)=>{const b=st.batch.filter(x=>x.k===k&&x.n>0).sort((a,b)=>a.d-b.d)[0];if(!b)return;b.n--;st.batch=st.batch.filter(x=>x.n>0);if(log)st.log=[...st.log,{k,d:today()}].slice(-400)};
const put=(k,n)=>{const b=st.batch.find(x=>x.k===k);if(b&&n===1)b.n++;else st.batch.push({k,d:today(),n})};
function pop(h){$('dlg').innerHTML=h+'<button class="pri" data-a="x" style="width:100%;margin-top:18px">Κλείσιμο</button>';if(!$('dlg').open)$('dlg').showModal()}
const steps=k=>`<ol>${heat(R(k)).map(x=>`<li>${x}</li>`).join('')}</ol>`;
const A={
eat(b){const k=b.dataset.k;undoable('Βγήκε 1 μερίδα από την κατάψυξη.',()=>take(k,true));pop(`<h3>${esc(R(k).n)}</h3><p style="margin-top:6px">${R(k).r?'Ψήνεται τώρα, σε περίπου 15 λεπτά αφού ξεπαγώσει:':'Κατευθείαν από την κατάψυξη, σε περίπου 10 λεπτά:'}</p>${steps(k)}<p class="sm">Οι χρόνοι αλλάζουν ανάλογα με τη συσκευή. Αν είναι κρύο στο κέντρο, δώσε του 1 λεπτό ακόμα. ${stock(k)?'Μένουν '+stock(k)+'.':'Ήταν η τελευταία.'}</p>`)},
less(b){undoable('Αφαιρέθηκε 1 μερίδα.',()=>take(b.dataset.k))},more(b){undoable('Προστέθηκε 1 μερίδα.',()=>put(b.dataset.k,1))},
addk(){const k=$('addk').value;if(k)undoable('Προστέθηκε 1 μερίδα.',()=>put(k,1))},
pm(){mon--;draw()},nm(){mon++;draw()},pw(){wn--;draw()},nw(){wn++;draw()},vw(){view='w';draw()},vm(){view='m';const d=dt(mday(wn)+3);mon=(d.getUTCFullYear()-2026)*12+d.getUTCMonth();draw()},go(b){const n=Math.floor(+b.dataset.i/7);if(n<0)return;wn=n;view='w';draw()},
tg(b){const x=$('d'+b.dataset.i);if(box&&b.parentNode.contains(box))return shut();document.activeElement===x?open(x,''):x.focus()},
sug(){const b=JSON.stringify(st),c=suggest(wn);save();draw();toast(c?'Συμπληρώθηκαν '+c+(c===1?' μέρα.':' μέρες.'):'Δεν υπάρχουν κενές μέρες για συμπλήρωση.',c?()=>{st=JSON.parse(b);save();draw()}:null)},
clr(){undoable('Το μενού της εβδομάδας καθαρίστηκε.',()=>week(wn).forEach(i=>delete st.menu[i]))},
mk(b){newN=label(+b.dataset.i);location.hash='recipes'},x(){$('dlg').close()},
p(b){st.p=+b.dataset.n;save();draw()},print(){print()},
done(){const n=wn,p={...plan(n)},s=mday(n),k=pick(s),f=k&&p[k]&&!eaten(s).length;undoable('Οι μερίδες μπήκαν στην κατάψυξη.',()=>{for(const x in p)if(R(x))put(x,p[x]*st.p-(f&&x===k?1:0));if(f)st.log.push({k,d:s});st.done[n]=p})},
rmx(b){undoable('Αφαιρέθηκε από τη λίστα.',()=>st.ex[wn]=st.ex[wn].filter(x=>x[0]!==+b.dataset.e))},
rem(){const n=remDays().length;if(!n)return toast('Δεν υπάρχει άλλη υπενθύμιση για αυτή την εβδομάδα.');if(framed)return toast('Οι υπενθυμίσεις μπαίνουν από την εφαρμογή στο κινητό.');
 const u=URL.createObjectURL(new Blob([ics()],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=u;if(!/iPhone|iPad|iPod/.test(navigator.userAgent))a.download='ypenthymiseis-'+dt(mday(wn)).toISOString().slice(0,10)+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);toast(n===1?'1 υπενθύμιση. Άνοιξε το αρχείο και πρόσθεσέ τη στο ημερολόγιο.':n+' υπενθυμίσεις. Άνοιξε το αρχείο και πρόσθεσέ τες στο ημερολόγιο.')},
async share(){const l=rows(wn),t='Ψώνια για Δευτέρα '+dm(mday(wn))+'\n'+CATS.map(c=>{const r=l.filter(x=>x.c===c);return r.length?'\n'+c+'\n'+r.map(x=>'- '+x.n+(x.q?': '+x.q:'')).join('\n')+'\n':''}).join('');
 try{if(navigator.share&&!framed)return await navigator.share({text:t})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(t);toast('Η λίστα αντιγράφηκε.')}catch(e){toast('Δεν έγινε αντιγραφή.')}},
ed(b){edit=b.dataset.k;draw();scrollTo(0,0)},del(b){undoable('Η συνταγή διαγράφηκε.',()=>st.mine[b.dataset.k].del=1)},
exp(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(st)],{type:'application/json'}));a.download='magirevo-deftera-antigrafo.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},imp(){$('fi').click()}};
document.addEventListener('click',e=>{const o=e.target.closest('#lb [role=option]');if(o)return choose(o);const b=e.target.closest('[data-a]');if(b){e.preventDefault();A[b.dataset.a](b)}else if(e.target===$('dlg'))$('dlg').close()});
document.addEventListener('change',async e=>{const x=e.target;
 if(x.dataset.c){st.ck[x.dataset.c]=x.checked?1:0;save()}
 else if(x.id==='hr'){st.hr=+x.value;save()}
 else if(x.id==='fi'&&x.files[0]){try{const o=JSON.parse(await x.files[0].text()),b=JSON.stringify(st);if(!load(o))throw 0;save();draw();toast('Το αντίγραφο φορτώθηκε.',()=>{st=JSON.parse(b);save();draw()})}catch(_){toast('Το αρχείο δεν είναι αντίγραφο της εφαρμογής.')}}});
document.addEventListener('submit',e=>{e.preventDefault();
 if(e.target.id==='exf'){const v=$('exi').value.trim();if(v){(st.ex[wn]=st.ex[wn]||[]).push([Date.now(),v]);save();draw();$('exi').focus()}}
 if(e.target.id==='rf'){const L=i=>$(i).value.split('\n').map(x=>x.trim()).filter(Boolean),n=$('rn').value.trim();if(!n)return;
  const id=edit||'u'+Date.now();st.mine[id]={n,c:+$('rc').value||45,s:$('rs').value,t:L('rt'),x:L('ri').map(l=>{const m=l.match(/^(.+?)[\s:]+(\d+(?:[.,]\d+)?)\s*(\S.*)?$/);return m?[m[1],+m[2].replace(',','.'),m[3]||'τεμ.']:[l,0,'']})};for(const i in st.menu)if(st.menu[i].startsWith('t:')&&fold(st.menu[i].slice(2))===fold(n))st.menu[i]=id;edit=null;newN='';save();draw();toast('Η συνταγή αποθηκεύτηκε. Τη βρίσκεις στη λίστα του μενού.')}});
let seen=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==seen){seen=today();mon=wn=null;draw()}});
draw();
if(!framed&&'serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
if(!framed)navigator.storage?.persist?.().catch(()=>{});
}
