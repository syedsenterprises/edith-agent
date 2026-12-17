const fs=require('fs'), vm=require('vm'), assert=require('assert');
const htmlPath=process.argv[2]||(__dirname+'/edith-os.html');
const html=fs.readFileSync(htmlPath,'utf8');
// id cross-check
const ids=new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
const used=new Set([...html.matchAll(/\$\("([^"]+)"\)/g)].map(m=>m[1]));
const missing=[...used].filter(i=>!ids.has(i));
assert.deepStrictEqual(missing,[],'missing element ids: '+missing);
// no external resources / personal data
assert(!/<script[^>]+src=|<link[^>]+href="http|<img[^>]+src="http/i.test(html),'external resource found');
assert(!/syed|12892|gmail|hyderabad|shahed/i.test(html),'personal data found');
assert(html.includes('not live market rates, not financial advice'),'currency disclaimer missing');
const script=html.match(/<script>([\s\S]*)<\/script>/)[1];
new vm.Script(script); // syntax check
class El{constructor(id){this.id=id||'';this.value='';this.textContent='';this.innerHTML='';this.style={};
 this.dataset={};this.className='';this.hidden=false;this.disabled=false;this.tagName='DIV';this.placeholder='';this.title=''}
 focus(){}select(){}blur(){}click(){if(this.onclick)this.onclick()}
 addEventListener(){}setAttribute(){} }
const els={};
const store=new Map();
const sandbox={console,btoa,atob,setTimeout,clearTimeout,setInterval:()=>0,clearInterval,URL,Blob,TextEncoder,TextDecoder,
 crypto:require('crypto').webcrypto, navigator:{onLine:true,language:'en',clipboard:null},
 localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
 document:{getElementById:id=>els[id]||(els[id]=new El(id)),querySelectorAll:()=>[],
  createElement:()=>new El(),addEventListener(){},body:new El('body'),documentElement:new El('html'),
  activeElement:Object.assign(new El(),{tagName:'BODY'})},
 confirm:()=>true, fetch:async()=>{throw new Error('offline in test')}};
sandbox.window=sandbox; sandbox.window.addEventListener=()=>{};
sandbox.speechSynthesis={cancel(){},speak(){}}; sandbox.SpeechSynthesisUtterance=class{};
vm.createContext(sandbox);
vm.runInContext(script+`;globalThis.__t={calc,convert,regexText,diffLines,cronText,parseCron,cronNext,
 addJournal,journalStreak,addBookmark,globalSearch,sanitizeImport,runCmd,statsText,addIncome,financeTotals,financeText,heatmapData,weeklyReview,fuzzyScore,paletteSearch,setLang,I18N,encryptBackup,decryptBackup,addCard,gradeCard,dueCards,getS:()=>S};`,sandbox);
(async()=>{
 const t=sandbox.__t; let n=0; const ok=(c,m)=>{assert(c,m);n++;console.log('ok',n,m)};
 ok(t.calc('18% of 45000')===8100,'calc percent');
 ok(Math.abs(t.calc('(1200+300)/5')-300)<1e-9,'calc parens');
 ok(t.convert('5 km to mile').startsWith('3.106856'),'convert km->mile '+t.convert('5 km to mile'));
 ok(t.convert('100 usd to inr').startsWith('8300 inr'),'convert usd->inr reference');
 ok(t.convert('32 f to c').startsWith('0 c'),'convert temp');
 ok(t.convert('1 gib to byte').startsWith('1073741824'),'convert data');
 let threw=false; try{t.convert('5 km to kg')}catch(e){threw=true} ok(threw,'convert cross-family rejected');
 ok(t.regexText('(\\d{4})-(\\d{2})','','date 2026-12 end').includes('groups: "2026", "12"'),'regex groups');
 threw=false; try{t.regexText('(a+)+$','','aaaa')}catch(e){threw=/nested/.test(e.message)} ok(threw,'regex nested quantifier guard');
 const d=t.diffLines('a\nb\nc','a\nx\nc\nd'); ok(d.add===2&&d.del===1,'diff +2 -1');
 const next=t.cronNext(t.parseCron('0 9 * * 1-5'),new Date('2026-12-18T10:00:00'),1)[0]; // Fri -> Mon 21st 09:00 local
 ok(next.getDay()===1&&next.getHours()===9&&next.getDate()===21,'cron weekday next = Mon 21 09:00, got '+next);
 ok(t.cronText('*/15 * * * *').includes('every 15 minutes'),'cron explainer step');
 threw=false; try{t.cronText('99 * * * *')}catch(e){threw=true} ok(threw,'cron range rejected');
 ok(t.addJournal(new Date().toISOString().slice(0,10),'🙂 ok','shipped v4'),'journal add');
 ok(t.journalStreak()>=1,'journal streak');
 ok(t.addBookmark('Docs','example.com/docs','ref')==='','bookmark adds https');
 ok(/Already/.test(t.addBookmark('Docs2','https://example.com/docs','')),'bookmark dedupe');
 ok(/Only http/.test(t.addBookmark('X','javascript:alert(1)','')),'bookmark javascript: rejected');
 ok(/Only http/.test(t.addBookmark('Y','ftp://x.com','')),'bookmark ftp: rejected');
 ok(t.globalSearch('shipped').some(r=>r.type==='Journal'),'global search journal');
 ok(t.globalSearch('example.com').some(r=>r.type==='Bookmark'),'global search bookmark');
 const imp=t.sanitizeImport({journal:[{date:'2026-12-17',body:'hi',mood:'ok'},{date:'bad',body:'x'}],
   bookmarks:[{title:'A',url:'https://a.com'},{title:'B',url:'javascript:alert(1)'}],rates:{INR:90,XX:1,USD:-1}});
 ok(imp.journal.length===1&&imp.bookmarks.length===1&&imp.rates.INR===90&&!('USD' in imp.rates),'import sanitise v4 fields');
 await t.runCmd('journal second entry via command');
 ok(els.out.textContent.includes('Journal saved'),'cmd journal');
 await t.runCmd('bookmark Example | https://example.org | test');
 ok(els.out.textContent.includes('Bookmarked'),'cmd bookmark');
 await t.runCmd('regex \\d+ in order 42 and 7');
 ok(els.out.textContent.includes('2 matches'),'cmd regex: '+els.out.textContent);
 await t.runCmd('cron 30 2 1 * *');
 ok(els.out.textContent.includes('Next runs'),'cmd cron');
 await t.runCmd('stats');
 ok(els.out.textContent.includes('Journal'),'cmd stats includes journal');
 ok(store.has('edithos:journal')&&store.has('edithos:bookmarks'),'persisted to localStorage');

 // ---- v5 ----
 const S=t.getS();
 ok(t.addIncome(5000,'salary')===true,'income add');
 ok(t.addIncome(-5,'x')===false&&t.addIncome(0,'x')===false,'income rejects non-positive');
 await t.runCmd('spend 1000 food lunch');
 const f=t.financeTotals();
 ok(f.inMonth===5000&&f.outMonth===1000&&f.netMonth===4000&&f.balance===4000&&f.rate===80,'finance totals net/rate '+JSON.stringify(f));
 await t.runCmd('earn 500 bonus');
 ok(t.financeTotals().balance===4500,'cmd earn updates balance');
 await t.runCmd('finance');
 ok(els.out.textContent.includes('savings rate'),'cmd finance');
 ok(t.globalSearch('salary').some(r=>r.type==='Income'),'global search income');
 // habit heatmap
 S.habits.push({id:'h1',name:'read',streak:3,last:new Date().toDateString(),
   days:[new Date().toISOString().slice(0,10),new Date(Date.now()-864e5).toISOString().slice(0,10)]});
 S.habits.push({id:'h2',name:'walk',streak:1,last:'',days:[new Date().toISOString().slice(0,10)]});
 const heat=t.heatmapData(12);
 ok(heat.length===84,'heatmap 84 days');
 ok(heat[83].count===2&&heat[82].count===1,'heatmap counts today=2 yesterday=1 '+JSON.stringify(heat.slice(-2)));
 // weekly review
 S.sessions.push({id:'s1',date:new Date().toISOString(),min:50});
 const w=t.weeklyReview();
 ok(w.includes('Weekly review')&&w.includes('Focus: 50 min')&&w.includes('Habits: 3 check-in'),'weekly review numbers');
 ok(w.includes('top spend: food'),'weekly top spend');
 ok(w.includes('Reflect'),'weekly reflect prompts');
 await t.runCmd('weekly');
 ok(els.out.textContent.includes('Weekly review'),'cmd weekly');
 // fuzzy palette
 ok(t.fuzzyScore('wkly','Weekly review')>0,'fuzzy subsequence wkly');
 ok(t.fuzzyScore('zzz','Weekly review')===-1,'fuzzy no-match -1');
 ok(t.fuzzyScore('fin','Finance totals')>t.fuzzyScore('fin','Log income finance hint'),'fuzzy prefix ranks higher');
 ok(t.paletteSearch('weekly')[0].label==='Weekly review','palette top hit weekly');
 ok(t.paletteSearch('hindi').some(i=>i.cmd==='lang hi'),'palette finds Hindi');
 ok(t.paletteSearch('agent guard').some(i=>i.cmd.startsWith('agent guard')),'palette agent action');
 // i18n
 for(const l of ['en','hi','ur','te']){
   ok(Object.keys(t.I18N[l]).length===Object.keys(t.I18N.en).length,'i18n keys complete '+l);
   ok(Object.values(t.I18N[l]).every(v=>typeof v==='string'&&v.length>0),'i18n values non-empty '+l);
 }
 ok(t.setLang('hi')===true&&S.lang==='hi','setLang hi');
 ok(t.setLang('xx')===false&&S.lang==='hi','setLang rejects unknown');
 await t.runCmd('lang te'); ok(S.lang==='te','cmd lang te');
 ok(store.has('edithos:income')&&store.has('edithos:lang'),'income+lang persisted');
 // import sanitise v5
 const imp2=t.sanitizeImport({income:[{amt:100,src:'a',date:'2026-12-01'},{amt:-1,src:'b',date:'2026-12-01'},{amt:5,src:'c',date:'bad'}],
   lang:'ur',habits:[{name:'x',days:['2026-12-01','2026-12-01','junk','2026-12-02']}]});
 ok(imp2.income.length===1&&imp2.lang==='ur'&&imp2.habits[0].days.length===2,'import sanitise v5 fields');
 ok(t.sanitizeImport({lang:'zz'}).lang==='en','import lang fallback en');
 // flashcards SR still (spec)
 t.addCard('Capital of France?','Paris','geo');
 const card=S.cards[S.cards.length-1];
 ok(t.dueCards().includes(card),'new card due immediately');
 t.gradeCard(card,'good');
 ok(card.interval>=1&&card.due>Date.now(),'grade good schedules future');
 t.gradeCard(card,'again');
 ok(card.reps===0&&card.due-Date.now()<11*60e3,'grade again requeues ~10min');
 // encrypted export round-trip incl income/lang (AES-GCM)
 const enc=await t.encryptBackup('correct horse battery');
 ok(enc.enc==='AES-GCM-256'&&!JSON.stringify(enc).includes('salary'),'encrypted backup hides plaintext');
 const dec=await t.decryptBackup(enc,'correct horse battery');
 ok(dec.v===5&&dec.income.length>=2&&dec.lang==='te','decrypt round-trip v5 fields');
 let wrong=false; try{await t.decryptBackup(enc,'wrong password here')}catch(e){wrong=/wrong password/.test(e.message)}
 ok(wrong,'wrong passphrase rejected');
 // hygiene
 ok(!/https?:\/\//.test(html.replace(/https?:\/\/localhost[^"']*/g,'').replace(/127\.0\.0\.1/g,'').replace(/http:\/\/www\.w3\.org\/2000\/svg(%27)?/g,'').replace(/https:\/\/example\.com/g,'').replace('https://\u2026','').replace(/https?:\/\/(?=["' ])/g,'')),'no external URLs besides examples/localhost/svg-namespace');
 ok(html.includes('rel="manifest"')&&html.includes('data:application/manifest+json'),'PWA manifest inline');
 ok(html.includes('data-i18n="finance"')&&html.includes('id="habitHeat"')&&html.includes('id="palette"')&&html.includes('id="weeklyOut"'),'v5 UI blocks present');
 console.log('ALL',n,'TESTS PASSED');
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
