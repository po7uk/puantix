'use strict';
const APP_VERSION='1.8.6';
let amountsVisible=false; // Privacy is deliberately session-only; every new launch starts hidden.
const KEY='mesaitakip-v2',OLD='mesaitakip-v1',MONTHS=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],DAYS=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
let settingsSection="salary",pickerTarget="",pickerHours=0,pickerMinutes=0;
let today=new Date(),view=new Date(today.getFullYear(),today.getMonth(),1),tab='home',entryDay=null,reportYear=today.getFullYear(),reportOpen='',notice='',calendarRecordsOpen=false;
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0'),n=v=>{let x=Number(v);return Number.isFinite(x)?Math.max(0,x):0},esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function iso(d){return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`}
function parse(s){let [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)}
function validDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&iso(parse(s))===s}
function add(d,k){let x=new Date(d);x.setDate(x.getDate()+k);return x}
function mKey(d){return iso(new Date(d.getFullYear(),d.getMonth(),1)).slice(0,7)}
function end(d){return new Date(d.getFullYear(),d.getMonth()+1,0).getDate()}
function formatCurrency(v){return Number(v||0).toLocaleString('tr-TR',{style:'currency',currency:'TRY'})}
function money(v){const text=formatCurrency(v);return `<span class="privateAmount" data-amount="${esc(text)}">${amountsVisible?esc(text):'₺ ••••••'}</span>`}
function eyeIcon(visible){return visible?'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>':'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.6 5.1A11.8 11.8 0 0 1 12 5c6.4 0 10 7 10 7a15.9 15.9 0 0 1-3.2 4"/><path d="M6.4 6.4C3.7 8.1 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4.4-1"/><path d="m3 3 18 18"/></svg>'}
function applyPrivacy(){
 document.querySelectorAll('.privateAmount').forEach(el=>{el.textContent=amountsVisible?el.dataset.amount:'₺ ••••••'});
 document.querySelectorAll('#salary,#fixedAmount,#extraAmount,#actual,input.override').forEach(el=>{
   // Avoid clearing the current entered value when switching visibility.
   const value=el.value; const wasFocused=document.activeElement===el;
   if(el.type!==(amountsVisible?'number':'password')){
      el.type=amountsVisible?'number':'password';el.setAttribute('inputmode','decimal');el.value=value;
      if(wasFocused)el.focus({preventScroll:true});
   }
   el.autocomplete='off';
 });
 const button=$('toggleAmounts');if(button){button.innerHTML=eyeIcon(amountsVisible);button.setAttribute('aria-label',amountsVisible?'Para tutarlarını gizle':'Para tutarlarını göster');button.setAttribute('title',amountsVisible?'Tutarları gizle':'Tutarları göster');button.setAttribute('aria-pressed',String(amountsVisible))}
}

function fmt(v){let t=Math.round(Math.max(0,v||0)*60);return `${Math.floor(t/60)} sa ${pad(t%60)} dk`}
function weekStart(d){let x=parse(d);return add(x,-((x.getDay()+6)%7))}
function dayText(s){let d=parse(s);return `${d.getDate()} ${MONTHS[d.getMonth()]}`}
// Akıllı kayıt: sabit Türkiye resmî tatilleri; 2026–2027 dinî bayramları tarih bazında doğrulanmıştır.
// İdari izinler ve bu yıllar dışındaki hareketli bayramlar otomatik varsayılmaz.
const HOLIDAY_FIXED={'01-01':['Yılbaşı','full'],'04-23':['23 Nisan','full'],'05-01':['1 Mayıs','full'],'05-19':['19 Mayıs','full'],'07-15':['15 Temmuz','full'],'08-30':['30 Ağustos','full'],'10-28':['Cumhuriyet Bayramı arifesi','half'],'10-29':['29 Ekim','full']};
const HOLIDAY_MOVABLE={
 '2026-03-19':['Ramazan Bayramı arifesi','half'],'2026-03-20':['Ramazan Bayramı','full'],'2026-03-21':['Ramazan Bayramı','full'],'2026-03-22':['Ramazan Bayramı','full'],
 '2026-05-26':['Kurban Bayramı arifesi','half'],'2026-05-27':['Kurban Bayramı','full'],'2026-05-28':['Kurban Bayramı','full'],'2026-05-29':['Kurban Bayramı','full'],'2026-05-30':['Kurban Bayramı','full'],
 '2027-03-08':['Ramazan Bayramı arifesi','half'],'2027-03-09':['Ramazan Bayramı','full'],'2027-03-10':['Ramazan Bayramı','full'],'2027-03-11':['Ramazan Bayramı','full'],
 '2027-05-15':['Kurban Bayramı arifesi','half'],'2027-05-16':['Kurban Bayramı','full'],'2027-05-17':['Kurban Bayramı','full'],'2027-05-18':['Kurban Bayramı','full'],'2027-05-19':['Kurban Bayramı','full']
};
function holidayInfo(date){return HOLIDAY_MOVABLE[date]||HOLIDAY_FIXED[date.slice(5)]||null}
function suggestedDay(date){const holiday=holidayInfo(date),dow=parse(date).getDay();return {work:holiday?.[1]==='full'?0:holiday?.[1]==='half'?(dow>=1&&dow<=5?4:0):(dow>=1&&dow<=5?8:0),holidayType:holiday?.[1]||'none'};}
function missingWorkDays(days=28){const out=[];const latest=iso(new Date());for(let offset=1;offset<=days;offset++){const date=iso(add(new Date(),-offset)),weekday=parse(date).getDay();if(weekday<1||weekday>5||rec(date)||holidayInfo(date))continue;out.push(date)}return out}
let lastUndo=null,weeklyDraftUndo=null,entryCopyDraft=null,entryDirty=false;
function captureUndo(title){lastUndo={title,records:JSON.parse(JSON.stringify(db.records)),fmUses:JSON.parse(JSON.stringify(db.fmUses||[]))}}
function clearUndo(){lastUndo=null}
function undoBanner(){return lastUndo?`<div class="undoNotice" role="status"><span>${esc(lastUndo.title)}</span><button type="button" class="btn alt mini" id="undoLastSave">Geri al</button></div>`:''}
function timeFieldSet(id,value){const hh=Math.floor(Math.round(value*60)/60),mm=Math.round(value*60)%60;$(id+'H').value=hh;$(id+'M').value=mm;$(id+'Display').textContent=`${hh} saat ${pad(mm)} dakika`;}
function defaultDB(){return {version:2,records:[],salaries:[],cutoffs:{},defaultCutoff:24,rights:{},legacyNotice:false,fixed:[],monthlyAdjustments:{},payrollActuals:{},seniorityHistory:[],hireDate:"",promotionHistory:[],raises:{},doubleMonths:[],fmChoices:{},fmUses:[],excuseRights:{}}}
function migrate(v){let out=defaultDB();out.salaries=v.salaries||[];out.cutoffs=v.cutoffs||{};out.defaultCutoff=v.defaultCutoff||24;out.records=(v.records||[]).map(r=>{let day=parse(r.date).getDay(),holidayType=r.type==='half'?'half':r.type==='full'?'full':'none',base=day>=1&&day<=5?(holidayType==='full'?0:holidayType==='half'?4:8):0;return {date:r.date,work:base+n(r.extra),annual:0,hourly:0,holidayType,holidayWork:n(r.holiday),note:r.note||'',legacy:true}});out.legacyNotice=out.records.length>0;return out}
function load(){try{let v=JSON.parse(localStorage.getItem(KEY));if(v?.version===2&&Array.isArray(v.records))return {...defaultDB(),...v}}catch(e){}try{let v=JSON.parse(localStorage.getItem(OLD));if(v?.version===1){let x=migrate(v);localStorage.setItem(KEY,JSON.stringify(x));return x}}catch(e){}return defaultDB()}
let db=load();function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function rec(date){return db.records.find(r=>r.date===date)}
function holidayFraction(r){return r?.holidayType==='full'?1:r?.holidayType==='half'?.5:0}
function cut(d){return Math.min(end(d),Math.max(1,Math.min(28,n(db.cutoffs[mKey(d)]??db.defaultCutoff))))}
function cutDate(d){return new Date(d.getFullYear(),d.getMonth(),cut(d))}
function payMonth(date){let d=parse(date);return mKey(d.getDate()<=cut(d)?d:new Date(d.getFullYear(),d.getMonth()+1,1))}
function startPeriod(d){return add(cutDate(new Date(d.getFullYear(),d.getMonth()-1,1)),1)}
function salaryAt(s){
 let base=[...db.salaries].filter(x=>x.from<=s).sort((a,b)=>a.from.localeCompare(b.from)).at(-1);
 if(!base)return 0;
 let amount=n(base.amount);
 let years=Object.keys(db.raises||{}).sort();
 for(let y of years){let rec=db.raises[y]||{};for(let period of ['jan','jul']){
   let date=`${y}-${period==='jan'?'01':'07'}-01`,rate=rec[period];
   if(date>base.from&&date<=s&&rate!==null&&rate!==undefined&&Number.isFinite(Number(rate)))amount*=1+Number(rate)/100;
 }}return Math.round(amount*100)/100;
}
function fullYearsBetween(from,to){let d=parse(to),h=parse(from);return Math.max(0,d.getFullYear()-h.getFullYear()-(d.getMonth()<h.getMonth()||(d.getMonth()===h.getMonth()&&d.getDate()<h.getDate())?1:0))}
function seniorityYearsAt(s){
 // Every promotion resets the allowance clock. Keep legacy entries valid for pre-promotion months.
 let promotion=(db.promotionHistory||[]).filter(x=>validDate(x.from)&&x.from<=s).sort((a,b)=>a.from.localeCompare(b.from)).at(-1);
 if(promotion)return fullYearsBetween(promotion.from,s);
 if(db.hireDate&&validDate(db.hireDate)&&db.hireDate<=s)return fullYearsBetween(db.hireDate,s);
 return n([...(db.seniorityHistory||[])].filter(x=>x.from<=s).sort((a,b)=>a.from.localeCompare(b.from)).at(-1)?.years||0)
}
function seniorityAt(s){return salaryAt(s)*0.0125*seniorityYearsAt(s)}
function hourlyAt(s){return (salaryAt(s)+seniorityAt(s))/225}
function isDoubleMonth(key){return (db.doubleMonths||[]).includes(Number(key.split('-')[1])-1)}
function parseRate(v){let raw=String(v).trim();if(!/^\d{1,3}(?:[.,]\d{1,2})?$/.test(raw))throw Error('Zam oranını en fazla iki ondalık basamakla girin (ör. 12,75).');let number=Number(raw.replace(',','.'));if(number>100)throw Error('Zam oranı 0–100 arasında olmalı.');return number}
function fmtRate(v){return Number(v).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})}
function emptySum(){return {a:0,b:0,h:0,p125:0,p150:0,p200:0,total:0,worked:0,annual:0,hourly:0,work:0}}
function sum(items){let s=emptySum();for(let x of items)for(let k of Object.keys(s))s[k]+=n(x[k]);return s}
// A Monday–Sunday calendar week is divided at a calendar-month boundary.
// Normal obligation: 8h per Mon–Fri in the fragment; 1.25 FM capacity: 1h per eligible weekday.
// Holidays reduce both limits proportionally; the two month fragments total 40h / 5h without holidays.
function segmentStart(date){const monday=iso(weekStart(date)),monthStart=`${date.slice(0,7)}-01`;return monday>monthStart?monday:monthStart}
function weekSegments(monday){const dates=Array.from({length:7},(_,i)=>iso(add(parse(monday),i)));return [...new Set(dates.map(segmentStart))].map(s=>weekly(parse(s)))}
function weekly(start){
 const startDate=iso(start),naturalEnd=iso(add(weekStart(startDate),6)),monthLast=iso(new Date(start.getFullYear(),start.getMonth()+1,0));
 const segEnd=naturalEnd<monthLast?naturalEnd:monthLast;
 const dates=[];for(let d=startDate;d<=segEnd;d=iso(add(parse(d),1)))dates.push(d);
 const rs=dates.map(date=>({date,...(rec(date)||{})}));
 let reduction=0,eligibleDays=0,normalDays=0;
 for(const r of rs){const dow=parse(r.date).getDay();if(dow>=1&&dow<=5){const f=holidayFraction(r);normalDays++;reduction+=f*8;eligibleDays+=1-f}}
 const required=normalDays*8-reduction,ms=rs.filter(r=>parse(r.date).getDay()!==0),sun=rs.filter(r=>parse(r.date).getDay()===0);
 const workMS=ms.reduce((a,r)=>a+n(r.work),0),annual=ms.reduce((a,r)=>a+n(r.annual)*8,0),hourly=ms.reduce((a,r)=>a+n(r.hourly),0),holidayMS=ms.reduce((a,r)=>a+n(r.holidayWork),0);
 const sunday=sun.reduce((a,r)=>a+n(r.work),0),sundayHoliday=sun.reduce((a,r)=>a+n(r.holidayWork),0),credited=workMS+annual+hourly+holidayMS,blocked=hourly>0;
 const extra=blocked?0:Math.max(0,Math.min(workMS,credited-required-holidayMS));
 const a=Math.min(extra,eligibleDays),b=Math.max(0,extra-a),alloc={};for(const r of rs)alloc[r.date]={a:0,b:0};
 for(const r of sun)alloc[r.date].b=n(r.work);
 let rem=extra,chunks=[];for(const r of [...ms].reverse()){const h=Math.min(rem,n(r.work));if(h>0)chunks.push({date:r.date,h});rem-=h;if(rem<=1e-8)break}
 chunks.reverse();let left=a;for(const c of chunks){const aa=Math.min(c.h,left);alloc[c.date].a=aa;alloc[c.date].b=c.h-aa;left-=aa}
 return {start:startDate,end:segEnd,dates,required,eligibleDays,workMS,annual,hourly,holidayMS,sunday,sundayHoliday,credited,blocked,a,b:b+sunday,h:holidayMS+sundayHoliday,alloc,worked:workMS+holidayMS+sunday+sundayHoliday}
}
function fmIdForSegment(start,pool){return fmId(pool==='sun'?iso(weekStart(start)):start,pool)}
function fmChoiceForSegment(start,pool){const id=fmIdForSegment(start,pool),saved=db.fmChoices?.[id];if(saved)return saved;
 // Honor historical decisions made before month-end splitting, unless the fragment has its own choice.
 if(pool==='ms'&&start!==iso(weekStart(start))){const legacy=db.fmChoices?.[fmId(iso(weekStart(start)),'ms')];return legacy?.splitPeriod?undefined:legacy;}
 return undefined;
}
function calculate(){
 const starts=[...new Set(db.records.filter(r=>validDate(r.date)).map(r=>segmentStart(r.date)))].sort(),weeks=starts.map(s=>weekly(parse(s))),alloc={};
 for(const w of weeks)Object.assign(alloc,w.alloc);
 const items=db.records.filter(r=>validDate(r.date)).map(r=>{
   const cat=alloc[r.date]||{a:0,b:0},a=cat.a,b=cat.b,h=n(r.holidayWork),rate=hourlyAt(r.date),pool=parse(r.date).getDay()===0?'sun':'ms';
   const mode=fmChoiceForSegment(segmentStart(r.date),pool)?.mode||'pay';
   const grossTotal=(a*1.25+b*1.5+h*2)*rate;
   return {...r,a,b,h,worked:n(r.work)+h,p125:a*rate*1.25,p150:b*rate*1.5,p200:h*rate*2,grossTotal,total:mode==='leave'?0:grossTotal,mode,paymentMonth:payMonth(r.date)};
 }).sort((a,b)=>a.date.localeCompare(b.date));
 return {items,weeks};
}
// FM entitlement: Monday–Saturday and Sunday are two independent weekly lots.
function fmId(week,pool){return `${week}|${pool}`}
function addCalendarMonths(date,count){const d=parse(date),day=d.getDate(),target=new Date(d.getFullYear(),d.getMonth()+count,1);target.setDate(Math.min(day,end(target)));return iso(target)}
function fmLots(){
 const {weeks,items}=calculate();let result=[];
 for(const w of weeks){
   for(const pool of ['ms','sun']){
     const entries=items.filter(r=>w.dates.includes(r.date)&&(pool==='sun'?parse(r.date).getDay()===0:parse(r.date).getDay()!==0));
     const a=entries.reduce((v,r)=>v+r.a,0),b=entries.reduce((v,r)=>v+r.b,0),h=entries.reduce((v,r)=>v+r.h,0);
     const weighted=+(a*1.25+b*1.5+h*2).toFixed(8);if(weighted<1/120)continue;
     const id=fmIdForSegment(w.start,pool),choice=fmChoiceForSegment(w.start,pool);
     if(choice?.mode!=='leave')continue;
     const available=iso(add(parse(w.end),1)),expires=addCalendarMonths(available,6);
     const refDate=choice.referenceDate|| (pool==='sun'?w.end:(w.dates.filter(d=>parse(d).getDay()!==0).at(-1)||w.end));
     const baseRate=Number.isFinite(Number(choice.baseRate))?Number(choice.baseRate):hourlyAt(refDate);
     result.push({id,week:w.start,pool,a,b,h,weighted,baseRate,available,expires,referenceDate:refDate});
   }
 }
 return result.sort((x,y)=>x.expires.localeCompare(y.expires)||x.id.localeCompare(y.id));
}
function fmLedger(){
 const lots=fmLots().map(l=>({...l,used:0}));const uses=[...(db.fmUses||[])].filter(x=>validDate(x.date)).sort((a,b)=>a.date.localeCompare(b.date)||String(a.id).localeCompare(String(b.id)));
 const allocations=[],errors=[];
 for(const use of uses){let remaining=Math.round(n(use.hours)*60);if(!remaining)continue;
   for(const lot of lots){if(lot.available>use.date||lot.expires<=use.date)continue;
     const availableMinutes=Math.max(0,Math.round((lot.weighted-lot.used)*60));
     const applied=Math.min(remaining,availableMinutes);if(applied){lot.used+=applied/60;remaining-=applied;allocations.push({useId:use.id,lotId:lot.id,minutes:applied})}
     if(!remaining)break;
   }
   if(remaining)errors.push({id:use.id,date:use.date,missing:remaining/60});
 }
 for(const lot of lots){lot.remaining=Math.max(0,(Math.round(lot.weighted*60)-Math.round(lot.used*60))/60);lot.paymentMonth=payMonth(lot.expires);lot.payout=lot.remaining*lot.baseRate;}
 return {lots,uses,allocations,errors};
}
// A six-month right can be used until the day BEFORE expires. On expires it becomes a cash entitlement.
function fmLastUseDate(expires){return iso(add(parse(expires),-1))}
// The ledger is recomputed from all records; for historical/as-of displays only count uses up to the requested date.
function fmRemainingAt(ledger,lot,asOf){
 const useDates=new Map(ledger.uses.map(u=>[String(u.id),u.date]));
 const usedMinutes=ledger.allocations.filter(a=>a.lotId===lot.id&&(useDates.get(String(a.useId))||'9999-12-31')<=asOf).reduce((t,a)=>t+a.minutes,0);
 return Math.max(0,(Math.round(lot.weighted*60)-usedMinutes)/60);
}
function fmBalanceOn(date){const ledger=fmLedger();return ledger.lots.filter(l=>l.available<=date&&date<l.expires).reduce((t,l)=>t+fmRemainingAt(ledger,l,date),0)}
function fmUseOn(date){return (db.fmUses||[]).filter(x=>x.date===date).reduce((t,x)=>t+n(x.hours),0)}
function fmBalanceForEdit(date){let prior=db.fmUses;try{db.fmUses=prior.filter(u=>u.date!==date);return fmBalanceOn(date)}finally{db.fmUses=prior}}
function fmPayoutsForMonth(key){return fmLedger().lots.filter(x=>x.paymentMonth===key&&x.remaining>1e-8)}
function fmExpiryAmount(key){return fmPayoutsForMonth(key).reduce((v,x)=>v+x.payout,0)}
function fmWeekData(week,pool){
 const w=weekly(parse(week)),entries=calculate().items.filter(x=>w.dates.includes(x.date)&&(pool==='sun'?parse(x.date).getDay()===0:parse(x.date).getDay()!==0));
 let a=entries.reduce((v,r)=>v+r.a,0),b=entries.reduce((v,r)=>v+r.b,0),h=entries.reduce((v,r)=>v+r.h,0);
 let refDate=pool==='sun'?w.end:(w.dates.filter(d=>parse(d).getDay()!==0).at(-1)||w.end);
 let choice=fmChoiceForSegment(week,pool);
 return {a,b,h,weighted:a*1.25+b*1.5+h*2,rate:choice?.baseRate??hourlyAt(refDate),refDate,mode:choice?.mode||'pay'};
}
function setRecord(r){if(!validDate(r.date))throw Error('Geçerli tarih girin.');for(let k of ['work','annual','hourly','holidayWork'])if(!Number.isFinite(Number(r[k]))||Number(r[k])<0)throw Error('Süre negatif olamaz.');if(n(r.work)+n(r.holidayWork)>24||n(r.annual)>1||n(r.hourly)>24)throw Error('Günlük süre veya izin sınırı aşıldı.');if(parse(r.date).getDay()===0&&(n(r.annual)||n(r.hourly)))throw Error('Pazar günü izin girilemez.');if(parse(r.date).getDay()===0&&r.holidayType!=='none'&&n(r.work)>0)throw Error('Pazar resmî tatil mesaisini resmî tatil alanına girin.');let clean={date:r.date,work:n(r.annual)>0?0:n(r.work),annual:n(r.annual),hourly:n(r.hourly),holidayType:r.holidayType||'none',holidayWork:n(r.annual)>0?0:n(r.holidayWork),note:String(r.note||''),inputMode:n(r.annual)>0?'net':(r.inputMode||'net'),startTime:n(r.annual)>0?'':(r.startTime||''),endTime:n(r.annual)>0?'':(r.endTime||''),dinner:n(r.annual)>0?false:!!r.dinner,legacy:false};db.records=db.records.filter(x=>x.date!==clean.date);if(clean.work||clean.annual||clean.hourly||clean.holidayWork||clean.holidayType!=='none'||clean.note||n(r.fmLeave))db.records.push(clean)}
function rightsYear(y){return {annual:0,carry:0,hourly:27,...(db.rights[y]||{})}} // Başlangıç değeri değiştirilebilir; her yıl bağımsız saklanır.
function leaveBalance(y){let r=rightsYear(y),annualUsed=0,hourlyUsed=0;for(let x of db.records)if(x.date.startsWith(y+'-')){annualUsed+=n(x.annual);hourlyUsed+=n(x.hourly)}return {annualTotal:n(r.annual)+n(r.carry),annualCarry:n(r.carry),annualUsed,hourlyTotal:n(r.hourly),hourlyUsed,annualLeft:n(r.annual)+n(r.carry)-annualUsed,hourlyLeft:n(r.hourly)-hourlyUsed}}
// Saat aralığı: 07:00–08:00 girişleri 08:00; 17:00–18:00 çıkışları 17:00 sayılır.
function fmtSigned(v){return v<0?`−${fmt(-v)}`:fmt(v)}
function toMin(v){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))throw Error('Geçerli HH:MM saati girin.');let [h,m]=v.split(':').map(Number);return h*60+m}
function breakMin(gross,dinner){let b=gross>=660?90:gross>450?60:gross>240?30:15;return b+(dinner&&gross<660?30:0)}
function clockCalc(start,finish,dinner=false,kind='none'){let s=toMin(start),e=toMin(finish);if(s>=420&&s<480)s=480;if(e>=1020&&e<1080)e=1020;if(e<=s)throw Error('Bitiş saati başlangıçtan sonra olmalı (aynı gün).');let gross=e-s;if(kind==='half'){let pivot=750,normalGross=Math.max(0,Math.min(e,pivot)-s),holidayGross=Math.max(0,e-Math.max(s,pivot));let normalBreak=normalGross?breakMin(normalGross,false):0,holidayBreak=holidayGross?breakMin(holidayGross,false):0;let totalBase=Math.min(normalGross,normalBreak)+Math.min(holidayGross,holidayBreak);let extraRest=Math.max(gross>=660?90-totalBase:0,dinner&&gross<660?30:0);let normalNet=Math.max(0,normalGross-normalBreak),holidayNet=Math.max(0,holidayGross-holidayBreak);let takeHoliday=Math.min(holidayNet,extraRest);holidayNet-=takeHoliday;normalNet=Math.max(0,normalNet-(extraRest-takeHoliday));return {gross,breaks:gross-normalNet-holidayNet,work:normalNet/60,holidayWork:holidayNet/60,adjustedStart:s,adjustedEnd:e,parts:true}}
let breaks=Math.min(gross,breakMin(gross,dinner));return {gross,breaks,work:kind==='full'?0:(gross-breaks)/60,holidayWork:kind==='full'?(gross-breaks)/60:0,adjustedStart:s,adjustedEnd:e}}
function navbar(){let tabs=[['home','⌂','Özet'],['entry','⊕','Kayıt'],['calendar','▦','Takvim'],['report','▥','Rapor'],['payroll','₺','Bordro'],['planner','◷','Planla'],['settings','⚙','Ayarlar']];$('tabs').innerHTML=tabs.map(([k,i,t])=>`<button class="tab ${tab===k?'active':''}" data-tab="${k}"><span class="emoji">${i}</span>${t}</button>`).join('')}
function shell(html){$('app').innerHTML=`<header class="top"><div class="brandbar"><img src="icon-192.png" alt="Puantix"><div><div class="brand">Puantix</div><div class="subtitle">Esnek çalışma · Mesai · İzin · Bordro</div></div></div><span class="shield" id="shieldMarker">🔒</span><button type="button" class="privacyToggle" id="toggleAmounts" aria-label="Para tutarlarını göster" title="Tutarları göster">${eyeIcon(amountsVisible)}</button></header>${db.legacyNotice?'<div class="alert">Eski kayıtlar aktarıldı. Önceki ek mesai kayıtlarından tahmini günlük süre üretildi; kontrol edin. <button class="btn alt mini" id="dismisslegacy">Anladım</button></div>':''}${undoBanner()}${html}`;navbar();applyPrivacy()}
function monthNav(){return `<div class="periodnav"><button class="navbtn" data-step="-1">‹</button><strong>${MONTHS[view.getMonth()]} ${view.getFullYear()}</strong><button class="navbtn" data-step="1">›</button></div>`}
function itemLine(r){return `<div class="dailyRecord"><div class="dailyRow"><div><strong>${DAYS[(parse(r.date).getDay()+6)%7]} · ${dayText(r.date)}</strong><div class="muted">Çalışma ${fmt(r.worked)} · Yıllık izin ${n(r.annual)} gün · Saatlik ${fmt(r.hourly)}${fmUseOn(r.date)>0?` · FM izni ${fmt(fmUseOn(r.date))}`:''}</div><div class="tiny">FM 1,25× ${fmt(r.a)} · 1,50× ${fmt(r.b)} · Resmî Tatil 2× ${fmt(r.h)}</div>${r.note?`<div class="tiny">${esc(r.note)}</div>`:''}</div><div class="actions"><button data-date="${r.date}" class="btn alt mini">Düzenle</button><button data-delete-date="${r.date}" class="btn danger mini">Sil</button></div></div></div>`}
function calendarCutoffInfo(){
 const date=cutDate(view),day=cut(view),month=MONTHS[view.getMonth()];
 return `<div class="calendarCutoffInfo" role="note"><div class="calendarCutoffTop"><span class="calendarCutoffIcon" aria-hidden="true">▦</span><span class="calendarCutoffLabel">Ödeme kapanışı</span><strong>${day} ${month} ${view.getFullYear()}</strong></div><div class="calendarCutoffHelp">Takvimde çerçeveli gün kapanış tarihidir. Bu tarihten sonra yapılan ve ücret olarak seçilen FM, sonraki bordro dönemine aktarılır.</div></div>`;
}
function fmSummaryRow(week,pool){
 let x=fmWeekData(week,pool);if(x.weighted<1/120)return '';
 let id=fmIdForSegment(week,pool),mode=x.mode,lot=fmLedger().lots.find(y=>y.id===id),isComplete=iso(add(parse(weekly(parse(week)).end),1))<=iso(today),confirmed=fmChoiceForSegment(week,pool)?.confirmed===true;
 let payAmount=(x.a*1.25+x.b*1.5+x.h*2)*x.rate;
 return `<div class="fmWeekSummary ${pool==='sun'?'sunday':''}"><div class="fmWeekTop"><strong>${pool==='sun'?'Pazar değerlendirmesi':'Pzt–Cmt değerlendirmesi'}</strong><div class="fmToggle"><button data-fm-choice="${esc(id)}" data-mode="pay" ${isComplete?'':'disabled'} class="${mode==='pay'?'picked':''}">Ücret</button><button data-fm-choice="${esc(id)}" data-mode="leave" ${isComplete?'':'disabled'} class="${mode==='leave'?'picked':''}">İzin</button></div></div><div class="tiny">1,25× ${fmt(x.a)} · 1,50× ${fmt(x.b)} · Resmî tatil 2× ${fmt(x.h)}</div><div class="fmWeekBottom"><span class="tiny">${mode==='leave'?`Hak: ${fmt(x.weighted)} · 6 ay geçerli`:'Haftalık toplam FM ücreti'}</span><strong>${mode==='leave'?fmt(lot?.remaining??x.weighted)+' kalan':money(payAmount)}</strong></div>${!isComplete?'<div class="tiny">Seçim, bu hesap dönemi tamamlandıktan sonraki gün açılır.</div>':confirmed?'<div class="tiny fmConfirmed">✓ Karar onaylandı</div>':`<div class="fmConfirmRow"><span class="tiny">${mode==='leave'?'İzin seçildi':'Otomatik Ücret'} · onay bekliyor</span><button type="button" class="btn alt mini" data-fm-confirm="${esc(id)}">Kararı onayla</button></div>`}${mode==='leave'?`<div class="tiny">${lot?`Kullanılabilir: ${dayText(lot.available)} · Son kullanım: ${dayText(fmLastUseDate(lot.expires))} · Ücrete dönüşüm: ${dayText(lot.expires)} · İlk saatlik ücret: ${money(lot.baseRate)}`:'Hak hesaplanıyor'}</div>`:''}</div>`
}
function monthRecords(){
 let {items}=calculate(),list=items.filter(x=>x.date.startsWith(mKey(view))),byDate=new Map(list.map(x=>[x.date,x]));
 let html='';for(let d=1;d<=end(view);d++){
  let date=iso(new Date(view.getFullYear(),view.getMonth(),d)),r=byDate.get(date),weekday=parse(date).getDay();
  if(r)html+=itemLine(r);else if(fmUseOn(date)>0)html+=`<div class="dailyRecord"><div class="dailyRow"><div><strong>${DAYS[(parse(date).getDay()+6)%7]} · ${dayText(date)}</strong><div class="muted">FM izni ${fmt(fmUseOn(date))}</div></div><div class="actions"><button data-date="${date}" class="btn alt mini">Düzenle</button><button data-delete-date="${date}" class="btn danger mini">Sil</button></div></div></div>`;
  if(weekday===5){let week=segmentStart(date),sat=rec(iso(add(parse(date),1)));if(d===end(view)||!sat||n(sat.work)+n(sat.holidayWork)===0)html+=fmSummaryRow(week,'ms')}
  if(weekday===6){let week=segmentStart(date),sat=rec(date);if(sat&&n(sat.work)+n(sat.holidayWork)>0)html+=fmSummaryRow(week,'ms')}
  if(weekday===0){let week=segmentStart(date);html+=fmSummaryRow(week,'sun')}
  if(d===end(view)&&weekday!==5&&weekday!==6&&weekday!==0){html+=fmSummaryRow(segmentStart(date),'ms')}
 }
 return html||'<div class="empty">Bu ay için kayıt yok.</div>';
}
function calendarGrid(){let offset=(view.getDay()+6)%7,days=DAYS.map(x=>`<div class="weekday">${x}</div>`).join('')+Array(offset).fill('<div></div>').join('')+Array.from({length:end(view)},(_,i)=>{let d=i+1,date=iso(new Date(view.getFullYear(),view.getMonth(),d));return `<button class="day ${d<=cut(view)?'cur':'next'} ${d===cut(view)?'cut':''} ${rec(date)||fmUseOn(date)>0?'has':''}" data-date="${date}" aria-label="${d} ${MONTHS[view.getMonth()]} ${rec(date)||fmUseOn(date)>0?'kayıt var':'kayıt yok'}">${d}</button>`}).join('');return `<div class="cal">${days}</div><div class="legend"><span><i class="dot green"></i> Bu ay ödenecek</span><span><i class="dot amber"></i> Sonraki aya</span><span><i class="dot" style="background:#087b6f;border-radius:50%"></i> Kayıt var</span></div>`}
// Monthly summary uses the work date for earned leave, usage date for consumed leave,
// and expiration date for expired entitlement. Historical balances ignore later usage.
function fmMonthlyHome(key){
 const {items}=calculate(),ledger=fmLedger();
 const monthEnd=iso(new Date(Number(key.slice(0,4)),Number(key.slice(5,7)),0));
 // Past months use their month-end balance; the current/future month uses today's actual balance.
 // This prevents a future expiry from removing usable leave before its conversion date.
 const asOf=monthEnd<iso(today)?monthEnd:iso(today);
 const earned=items.filter(r=>r.date.startsWith(key)&&r.mode==='leave').reduce((v,r)=>v+r.a*1.25+r.b*1.5+r.h*2,0);
 const used=(db.fmUses||[]).filter(u=>u.date?.startsWith(key)&&u.date<=asOf).reduce((v,u)=>v+n(u.hours),0);
 const expiring=ledger.lots.filter(l=>l.expires.startsWith(key)&&l.expires>asOf).reduce((v,l)=>v+fmRemainingAt(ledger,l,asOf),0);
 const expired=ledger.lots.filter(l=>l.expires.startsWith(key)&&l.expires<=asOf).reduce((v,l)=>v+fmRemainingAt(ledger,l,l.expires),0);
 const balance=ledger.lots.filter(l=>l.available<=asOf&&l.expires>asOf).reduce((v,l)=>v+fmRemainingAt(ledger,l,asOf),0);
 return {earned,used,expiring,expired,balance,asOf};
}
function home(){
 let {items}=calculate(),key=mKey(view),first=iso(view),last=iso(cutDate(view)),monthEnd=iso(new Date(view.getFullYear(),view.getMonth()+1,0));
 let prev=sum(items.filter(x=>x.mode!=='leave'&&x.paymentMonth===key&&x.date<first)),curr=sum(items.filter(x=>x.mode!=='leave'&&x.paymentMonth===key&&x.date>=first&&x.date<=last)),paid=sum(items.filter(x=>x.mode!=='leave'&&x.paymentMonth===key)),carry=sum(items.filter(x=>x.mode!=='leave'&&x.date>last&&x.date<=monthEnd)),workedPeriod=sum(items.filter(x=>x.date>=first&&x.date<=last));
 let payrollInfo=payrollMonth(key),fmHome=fmMonthlyHome(key),year=view.getFullYear(),leave=leaveBalance(year);
 let monthLeaveRecords=db.records.filter(r=>r.date>=first&&r.date<=monthEnd);
 let monthAnnual=monthLeaveRecords.reduce((v,r)=>v+n(r.annual),0);
 let monthHourly=monthLeaveRecords.reduce((v,r)=>v+n(r.hourly),0);
 shell(`<section class="panel hero"><div class="small">${MONTHS[view.getMonth()]} · FM DAHİL YATACAK TAHMİNİ NET TUTAR</div><div class="price">${money(payrollInfo.estimate)}</div><div class="small">Maaş ${money(payrollInfo.base)} + FM ${money(payrollInfo.directFM)} + süresi dolan FM izni ${money(payrollInfo.expiryFM)} + gelirler ${money(payrollInfo.fixedIncome+payrollInfo.inc)} − gider ve kesintiler ${money(payrollInfo.fixedExpense+payrollInfo.exp)}</div><div class="triplet summary-four"><div><div class="small">Önceki aydan devreden FM</div><strong>${fmt(prev.a+prev.b+prev.h)}</strong><div class="small">${money(prev.total)}</div><div class="summary-mini">${dayText(iso(startPeriod(view)))} – ${dayText(iso(add(view,-1)))}</div></div><div><div class="small">Kapanışa kadar yapılan FM</div><strong>${fmt(workedPeriod.a+workedPeriod.b+workedPeriod.h)}</strong><div class="small">${money(workedPeriod.total)}</div><div class="summary-mini">1–${cut(view)} ${MONTHS[view.getMonth()]}</div></div><div><div class="small">Bu ay ödenecek FM</div><strong>${fmt(paid.a+paid.b+paid.h)}</strong><div class="small">${money(paid.total)}</div><div class="summary-mini">Önceki devir + 1–${cut(view)} ${MONTHS[view.getMonth()]}</div></div><div><div class="small">Sonraki aya devreden FM</div><strong>${fmt(carry.a+carry.b+carry.h)}</strong><div class="small">${money(carry.total)}</div><div class="summary-mini">${cut(view)+1}–${end(view)} ${MONTHS[view.getMonth()]}</div></div></div></section>
 <section class="panel">${monthNav()}<div class="row"><span class="label">Ödeme kapanışı</span><input id="cutoff" style="max-width:80px" type="number" min="1" max="28" value="${cut(view)}"></div><details><summary>Takvimi göster / gizle</summary>${calendarGrid()}</details></section>
 <section class="panel"><h2 class="sectiontitle">Kapanışa kadar yapılan FM · ${MONTHS[view.getMonth()]}</h2><div class="stat"><div class="small">${MONTHS[view.getMonth()]} 1–${cut(view)} · Ödeme kapanışına kadar</div><strong>${fmt(workedPeriod.a+workedPeriod.b+workedPeriod.h)}</strong><div class="muted">${money(workedPeriod.total)}</div><div class="tiny">1,25× ${fmt(workedPeriod.a)} · 1,50× ${fmt(workedPeriod.b)} · Resmî Tatil 2× ${fmt(workedPeriod.h)}</div></div></section>
 <section class="panel"><h2 class="sectiontitle">FM İzin Durumu · ${MONTHS[view.getMonth()]} ${view.getFullYear()}</h2><div class="split fmHomeGrid"><div class="stat"><div class="small">Bu ay izne çevrilen FM</div><strong>${fmt(fmHome.earned)}</strong><div class="tiny">Katsayılar uygulanmış kazanılan izin süresi</div></div><div class="stat"><div class="small">Toplam kalan FM izni</div><strong>${fmt(fmHome.balance)}</strong></div><div class="stat"><div class="small">Bu ay kullanılan FM izni</div><strong>${fmt(fmHome.used)}</strong><div class="tiny">Kayıt ekranından girilen FM izinleri</div></div><div class="stat"><div class="small">Bu ay süresi dolacak FM izni</div><strong>${fmt(fmHome.expiring)}</strong><div class="tiny">Süre dolana kadar kullanılabilir; kullanılmazsa ücrete dönüşür</div></div></div><div class="stat" style="margin-top:10px"><div class="small">Bu ay süresi dolup ücrete dönüşen FM izni</div><strong>${fmt(fmHome.expired)}</strong><div class="tiny">Dönüşüm tarihi geçmiş haklar; bordro kapanışına göre ödenir</div></div><div class="tiny" style="margin-top:10px">İzne çevrilen FM, çalışma tarihinin bulunduğu aya yazılır. Kullanılabilir bakiye geçmiş aylar için ay sonu, bu ay ve gelecek aylar için bugün itibarıyladır. Süresi dolacak haklar ücrete dönüşüm gününe kadar bakiyede kalır.</div></section>
 <section class="panel"><h2 class="sectiontitle">Yıllık ve Saatlik İzin Durumu · ${MONTHS[view.getMonth()]} ${year}</h2><div class="split fmHomeGrid"><div class="stat"><div class="small">Kalan yıllık izin</div><strong style="${leave.annualLeft<0?'color:#c53836':''}">${leave.annualLeft} gün</strong><div class="tiny">Yıl hakkı ve devir dahil</div></div><div class="stat"><div class="small">Kalan saatlik izin</div><strong style="${leave.hourlyLeft<0?'color:#c53836':''}">${fmtSigned(leave.hourlyLeft)}</strong><div class="tiny">${year} hakkı ${fmt(leave.hourlyTotal)}</div></div><div class="stat"><div class="small">Bu ay kullanılan yıllık izin</div><strong>${monthAnnual} gün</strong></div><div class="stat"><div class="small">Bu ay kullanılan saatlik izin</div><strong>${fmt(monthHourly)}</strong></div></div><div class="tiny" style="margin-top:10px">Yıllık ve saatlik kalan bakiyeler seçili yılın kayıtlı toplam kullanımına göredir. Saatlik izin hakkı Ayarlar → İzin hakları bölümünden düzenlenebilir.</div></section>
 <section class="panel"><h2 class="sectiontitle">Ödeme dönemi · ${MONTHS[view.getMonth()]}</h2><div class="split"><div class="stat"><div class="small">Önceki aydan gelen FM</div><strong>${fmt(prev.a+prev.b+prev.h)}</strong><div class="muted">${money(prev.total)}</div></div><div class="stat"><div class="small">Bu ay 1–${cut(view)} FM</div><strong>${fmt(curr.a+curr.b+curr.h)}</strong><div class="muted">${money(curr.total)}</div></div></div><div class="stat" style="margin-top:10px"><div class="small">Bu ay ödenecek toplam FM · ${dayText(iso(startPeriod(view)))} – ${dayText(last)}</div><strong>${fmt(paid.a+paid.b+paid.h)}</strong><div class="muted">${money(paid.total)}</div><div class="tiny">1,25× ${fmt(paid.a)} · 1,50× ${fmt(paid.b)} · Resmî Tatil 2× ${fmt(paid.h)}</div></div><div class="stat wide" style="margin-top:10px"><div class="small">Sonraki aya devreden (${cut(view)+1}–${end(view)})</div><strong>${fmt(carry.a+carry.b+carry.h)}</strong><div class="muted">${money(carry.total)}</div></div></section>
  <section class="panel"><h2 class="sectiontitle">FM kararları ve son tarihler</h2>${(()=>{const pending=pendingFMChoices(),expiring=upcomingFMExpiries();return `<div class="stat"><div class="small">Onay bekleyen FM tercihleri</div><strong>${pending.length} karar</strong>${pending.length?`<div class="tiny">Ücret, kayıtlı bir karar yoksa otomatik seçilidir; kesinleştirmek için onayla. İzin olarak seçtiğin tercihler de korunarak onaylanır.</div>${pending.slice(0,6).map(x=>`<div class="item"><span>${dayText(x.week)} · ${x.pool==='sun'?'Pazar':'Pzt–Cmt'}<div class="tiny">${x.mode==='leave'?'İzin seçildi · onay bekliyor':'Otomatik Ücret · onay bekliyor'} · FM ${fmt(x.raw)}</div></span><button type="button" class="btn alt mini" data-fm-calendar="${x.week}">Takvime git</button></div>`).join('')}${pending.length>6?`<div class="tiny">+ ${pending.length-6} ek karar</div>`:''}<button type="button" class="btn" id="approveAllFM" style="width:100%;margin-top:12px">Tüm Kararları Onayla (${pending.length})</button>`:'<div class="tiny">Tüm tamamlanmış FM tercihleri onaylı.</div>'}</div><div class="stat" style="margin-top:10px"><div class="small">Önümüzdeki 30 günde süresi dolacak FM izni</div><strong>${fmt(expiring.reduce((v,l)=>v+l.remaining,0))}</strong>${expiring.length?expiring.slice(0,5).map(l=>`<div class="tiny">Son kullanım ${dayText(fmLastUseDate(l.expires))} · Ücrete dönüşüm ${dayText(l.expires)} · ${fmt(l.remaining)} · Kullanılmazsa ${money(l.payout)}.</div>`).join(''):'<div class="tiny">Yaklaşan FM izin süresi sonu yok.</div>'}</div><div class="tiny" style="margin-top:8px">Toplu onay yalnızca süresi tamamlanmış haftalardaki bekleyen tercihleri kesinleştirir. İzin kullanımında en yakın sona eren hak önce düşülür.</div>`})()}</section>
 <section class="panel"><h2 class="sectiontitle">Eksik çalışma günü kontrolü</h2>${(()=>{const dates=missingWorkDays();return dates.length?`<div class="tiny">Son 28 gün içinde kaydı bulunmayan ${dates.length} hafta içi gün var. İzinli veya çalışılmayan günlerde kayıt zorunlu değildir.</div><div class="missingLinks">${dates.slice(0,6).map(d=>`<button type="button" class="btn alt mini" data-date="${d}">${dayText(d)}</button>`).join('')}</div>`:'<div class="tiny">Son 28 günde kayıtsız normal iş günü bulunamadı.</div>'})()}</section>
 <section class="panel"><div class="row"><h2 class="sectiontitle">Son kayıtlar</h2><button class="btn alt mini" data-tab="entry">+ Ekle</button></div><details><summary>Son 5 kaydı göster</summary>${items.slice(-5).reverse().map(itemLine).join('')||'<div class="empty">Kayıt bulunmuyor.</div>'}</details></section>`)
}
function calendar(){let {items}=calculate(),list=items.filter(x=>x.date.startsWith(mKey(view))),extraUses=[...new Set((db.fmUses||[]).filter(u=>u.date.startsWith(mKey(view))&&!rec(u.date)).map(u=>u.date))];shell(`<section class="panel">${monthNav()}<h2 class="sectiontitle">Aylık kayıt takvimi</h2>${calendarGrid()}${calendarCutoffInfo()}<details id="calendarRecords" ${calendarRecordsOpen?'open':''}><summary>Günlük kayıtları aç / kapat (${list.length+extraUses.length})</summary>${monthRecords()}</details><button class="btn alt" id="openweekly" style="margin-top:16px">Haftalık toplu giriş</button></section>${fmLeavePanel()}`);updateFmWarning()}
function updateFmWarning(){
 let box=$('entryFmWarning');if(!box)return;
 const date=$('date')?.value;if(!validDate(date))return;
 let balance=fmBalanceForEdit(date),requested=(Number($('entryFmLeaveH')?.value)||0)+(Number($('entryFmLeaveM')?.value)||0)/60,after=balance-requested;
 box.classList.toggle('fmInsufficient',after<-1e-7);
 box.innerHTML=`<div class="small">Kullanılabilir toplam FM izni: <strong>${fmt(balance)}</strong></div><div class="small">Talep: ${fmt(requested)} · Kayıt sonrası: <strong>${after<0?'-':''}${fmt(Math.abs(after))}</strong></div>${after<-1e-7?'<strong>FM izin bakiyesi yetersiz. Bu süre kaydedilemez.</strong>':''}`;
}
function fmLeavePanel(){
 const ledger=fmLedger(),date=iso(today),active=ledger.lots.filter(l=>l.remaining>0&&l.available<=date&&l.expires>date),upcoming=ledger.lots.filter(l=>l.remaining>0&&l.available>date),balance=active.reduce((v,l)=>v+l.remaining,0);
 return `<section class="panel"><h2 class="sectiontitle">FM izin haklarım</h2><div class="stat fmBalanceInfo"><div class="small">Toplam kullanılabilir FM izni</div><strong>${fmt(balance)}</strong><div class="tiny">Pzt–Cmt ve Pazar hakları birlikte gösterilir. İzin kullanımı Kayıt ekranından yapılır.</div></div>
 ${upcoming.length?`<div class="tiny">Henüz kullanım tarihi başlamayan hak: ${fmt(upcoming.reduce((t,l)=>t+l.remaining,0))}</div>`:''}
 <details><summary>Haklar, son kullanım tarihleri ve ücret dönüşümleri (${ledger.lots.length})</summary>${ledger.lots.map(l=>`<div class="fmLot"><strong>${l.pool==='sun'?'Pazar':'Pzt–Cmt'} · ${dayText(l.available)}</strong><div class="tiny">Kazanılan ${fmt(l.weighted)} · Kullanılan ${fmt(l.used)} · Kalan ${fmt(l.remaining)}</div><div class="tiny">Son kullanım ${dayText(fmLastUseDate(l.expires))} · Ücrete dönüşüm ${dayText(l.expires)} · Ödeme dönemi: ${MONTHS[Number(l.paymentMonth.slice(5))-1]} ${l.paymentMonth.slice(0,4)} · İlk saatlik taban ${money(l.baseRate)}</div>${l.expires<=date&&l.remaining>0?`<div class="tiny" style="color:#ad6620">Süresi doldu: ${money(l.payout)} bordroya aktarılır.</div>`:''}</div>`).join('')||'<div class="tiny">Henüz izne dönüştürülen FM yok.</div>'}</details>
 <details><summary>FM izni kullanım geçmişi (${ledger.uses.length})</summary>${ledger.uses.map(u=>`<div class="item"><span>${dayText(u.date)} · ${fmt(u.hours)}</span><button class="btn danger mini" data-rmfmu="${esc(u.id)}">Sil</button></div>`).join('')||'<div class="tiny">Henüz kullanım yok.</div>'}</details>${ledger.errors.length?'<div class="alert">Bazı eski izin kullanımlarında yeterli geçerli hak bulunamadı. Kullanım geçmişini kontrol et.</div>':''}</section>`;
}
function timeFields(id,value,label){let total=Math.round(n(value)*60),hh=Math.floor(total/60),mm=total%60;return `<div class="timegroup"><label>${label}</label><button type="button" class="wheelTrigger" data-wheel="${id}" aria-label="${label} süre seç">◷ &nbsp;<span id="${id}Display">${hh} saat ${pad(mm)} dakika</span> <span>⌄</span></button><input type="hidden" id="${id}H" value="${hh}"><input type="hidden" id="${id}M" value="${mm}"></div>`}
// Döngüsel iOS tarzı süre çarkı: tekrar eden satırlar 00↔59 geçişini sağlar.
const WHEEL_ROW=48,WHEEL_CYCLES=9,WHEEL_MID=4;
function wheelItems(max){return Array.from({length:(max+1)*WHEEL_CYCLES},(_,i)=>`<button type="button" class="wheelOption" data-idx="${i}" data-v="${i%(max+1)}">${pad(i%(max+1))}</button>`).join('')}
function wheelCurrent(host,max){const rows=max+1;return ((Math.round(host.scrollTop/WHEEL_ROW)%rows)+rows)%rows}
function wheelCenter(host,max,val){host.scrollTop=(WHEEL_MID*(max+1)+val)*WHEEL_ROW}
function wheelKeepLoop(host,max){if(!host)return;const rows=max+1,index=Math.round(host.scrollTop/WHEEL_ROW),lower=rows*2,upper=rows*(WHEEL_CYCLES-2);if(index<lower||index>=upper){const value=wheelCurrent(host,max),old=host.style.scrollSnapType;host.style.scrollSnapType='none';wheelCenter(host,max,value);host.style.scrollSnapType=old;}}
function openWheel(id){
 pickerTarget=id;pickerHours=Number($(id+'H').value)||0;pickerMinutes=Number($(id+'M').value)||0;
 let current=$('wheelLayer');if(current)current.remove();
 let layer=document.createElement('div');layer.id='wheelLayer';layer.className='wheelOverlay';
 layer.innerHTML=`<div class="wheelSheet" role="dialog" aria-modal="true" aria-label="Süre seç"><div class="wheelHead"><strong>Süre seç</strong><button type="button" id="wheelDone" class="btn">✓ Tamam</button></div><div class="wheelColumns"><div><div class="wheelCaption">Saat</div><div class="wheelScroll" id="wheelHours" aria-label="Saat seçimi">${wheelItems(24)}</div></div><div><div class="wheelCaption">Dakika</div><div class="wheelScroll" id="wheelMinutes" aria-label="Dakika seçimi">${wheelItems(59)}</div></div></div><div class="tiny" style="text-align:center">Yukarı/aşağı kaydır · 00 ile son değer arasında kesintisiz geçiş</div></div>`;
 document.body.append(layer);
 const h=$('wheelHours'),m=$('wheelMinutes');wheelCenter(h,24,Math.min(24,Math.max(0,pickerHours)));wheelCenter(m,59,Math.min(59,Math.max(0,pickerMinutes)));
 // Uzun kaydırmalarda çarkı orta döngüye taşı; seçili değer değişmez.
 h.addEventListener('scrollend',()=>wheelKeepLoop(h,24));m.addEventListener('scrollend',()=>wheelKeepLoop(m,59));
}
function closeWheel(confirmChoice){
 if(confirmChoice&&pickerTarget){let h=$('wheelHours'),m=$('wheelMinutes'),hh=wheelCurrent(h,24),mm=wheelCurrent(m,59);if(hh===24)mm=0;
 $(pickerTarget+'H').value=hh;$(pickerTarget+'M').value=mm;$(pickerTarget+'Display').textContent=`${hh} saat ${pad(mm)} dakika`;
 workedHoursPicked(pickerTarget);if(tab==='entry')entryDirty=true;if($('entryPreview'))entryPreview();if($('fmUseWarning'))updateFmWarning();}
 let l=$('wheelLayer');if(l)l.remove();pickerTarget='';
}

function timeValue(id){let h=Number($(id+'H')?.value),m=Number($(id+'M')?.value);if(!Number.isInteger(h)||!Number.isInteger(m)||h<0||h>24||m<0||m>59||(h===24&&m))throw Error('Saat 0–24, dakika 0–59 aralığında olmalı.');return (h*60+m)/60}
function entry(){entryDirty=false;let date=entryDay||iso(today),r=rec(date)||(entryCopyDraft?.date===date?entryCopyDraft.record:{...suggestedDay(date),annual:0,hourly:0,holidayWork:0,note:'',inputMode:'net'}),mode=n(r.annual)>0?'net':(r.inputMode==='clock'?'clock':'net');shell(`<section class="panel entrySwipePanel" data-entry-swipe="true"><h2 class="sectiontitle">Günlük çalışma kaydı</h2>${!rec(date)&&!holidayInfo(date)&&parse(date).getDay()>=1&&parse(date).getDay()<=5&&db.records.some(x=>x.date<date&&n(x.work)>0&&x.holidayType==='none')?'<button class="btn alt mini" type="button" id="copyPreviousDay" style="margin-bottom:10px">Önceki çalışma kaydını çoğalt</button>':''}${entryCopyDraft?.date===date?'<div class="tiny">Önceki kayıttan yalnızca çalışma düzeni kopyalandı. Henüz kaydedilmedi; izinler kopyalanmadı.</div>':''}${!rec(date)?`<div class="tiny" style="margin-bottom:10px">${holidayInfo(date)?`Resmî tatil önerisi: ${esc(holidayInfo(date)[0])}. Çalıştıysan süreyi uygun alana gir.`:(parse(date).getDay()===0||parse(date).getDay()===6)?'Hafta sonu için varsayılan çalışma süresi 0 saattir. Çalıştıysan değiştirebilirsin.':'Yeni iş günü için önerilen net süre 8 saattir; değiştirebilirsin.'}</div>`:''}<label>Tarih</label><div class="entryDateNav"><button class="entryDayArrow" type="button" data-entry-day="-1" aria-label="Önceki gün" title="Önceki gün">‹</button><input id="date" type="date" value="${date}" aria-label="Gün seç"><button class="entryDayArrow" type="button" data-entry-day="1" aria-label="Sonraki gün" title="Sonraki gün">›</button></div><div class="entrySwipeHint" aria-label="Günler arasında geçmek için sağa veya sola kaydır">← Önceki gün · Parmağınla kaydır · Sonraki gün →</div><label>Çalışma süresi giriş yöntemi</label><select id="entryMode"><option value="net" ${mode==='net'?'selected':''}>Net süreyi doğrudan gir</option><option value="clock" ${mode==='clock'?'selected':''}>Başlangıç / bitiş saatinden hesapla</option></select><div id="entryNet" ${mode==='clock'?'class="hidden"':''}>${timeFields('work',n(r.annual)>0?0:r.work,'Net normal çalışma')}${timeFields('holidayWork',n(r.annual)>0?0:r.holidayWork,'Net Resmî Tatil çalışması')}<div class="tiny">Girilen süreler dinlenme kesintisi yapılmış NET süre olarak kabul edilir.</div></div><div id="entryClock" ${mode==='net'?'class="hidden"':''}><div class="formgrid"><div><label>Başlangıç</label><input id="startTime" type="time" step="60" value="${r.startTime||'08:00'}"></div><div><label>Bitiş</label><input id="endTime" type="time" step="60" value="${r.endTime||'17:00'}"></div></div><label class="checkrow"><input id="dinner" type="checkbox" ${r.dinner?'checked':''}> Akşam yemeği yendi (+30 dk)</label><div class="stat" id="entryPreview">Saatlerden net süre hesaplanacak.</div></div><div class="formgrid"><div><label>Yıllık izin</label><select id="annual"><option value="0">Yok</option><option value="1" ${n(r.annual)===1?'selected':''}>1 gün (8 sa)</option></select></div><div><label>Resmî Tatil</label><select id="holidayType"><option value="none">Normal gün</option><option value="half" ${r.holidayType==='half'?'selected':''}>Yarım gün</option><option value="full" ${r.holidayType==='full'?'selected':''}>Tam gün</option></select></div></div>${timeFields('hourly',r.hourly,'Saatlik izin')}${timeFields('entryFmLeave',fmUseOn(date),'FM izni') }<div id="entryFmWarning" class="stat fmBalanceInfo" style="margin-top:10px"></div><div class="tiny">FM izni toplam bakiyeden, son kullanım tarihi en yakın olan haktan düşülür. Kullanılan FM izni yeni fazla mesai oluşturmaz.</div><div id="annualWarning" class="alert hidden"></div><div class="tiny">Yıllık izin seçilirse o günün çalışma süresi otomatik sıfırlanır. Yeniden çalışma girersen yıllık izin kaldırılır.</div><label>Not</label><textarea id="note" rows="2">${esc(r.note||'')}</textarea><div class="actions" style="margin-top:16px"><button class="btn" id="saveentry">Kaydet</button>${rec(date)?'<button class="btn danger" id="deleteentry">Sil</button>':''}</div><div class="alert">Başlangıç/bitiş hesaplamasında 07:00–08:00 başlangıcı 08:00, 17:00–18:00 bitişi 17:00 sayılır. Yarım gün tatilde 12:30 sınırı kullanılır. 11 saat ve üzeri çalışmada 90 dk kesilir.</div></section><section class="panel"><button class="btn alt" id="openweekly">Haftalık toplu giriş</button></section>`);entryPreview();updateAnnualWarning();updateFmWarning()}
// Annual leave and worked hours cannot coexist on the same calendar day.
// UI follows the last explicit change; final persistence also validates this invariant.
function annualPicked(id){
 if(id==='annual'){
  if(n($('annual')?.value)<=0)return;
  timeFieldSet('work',0);timeFieldSet('holidayWork',0);
  if($('entryMode')?.value==='clock'){
   $('entryMode').value='net';$('entryNet').classList.remove('hidden');$('entryClock').classList.add('hidden');
  }
  if($('startTime'))$('startTime').value='';
  if($('endTime'))$('endTime').value='';
  if($('dinner'))$('dinner').checked=false;
  entryPreview();
 }else{
  const i=Number(id.slice(1));if(!Number.isInteger(i)||i<0||i>6||n($(id)?.value)<=0)return;
  timeFieldSet('w'+i,0);timeFieldSet('h'+i,0);
 }
}
function workedHoursPicked(id){
 if(id==='work'||id==='holidayWork'){
  if(timeValue(id)>0&&$('annual')?.value==='1'){$('annual').value='0';updateAnnualWarning()}
 }else if(/^[wh][0-6]$/.test(id)){
  const i=id.slice(1);if(timeValue(id)>0&&$('a'+i)?.value==='1')$('a'+i).value='0';
 }
}
function collectEntry(){let mode=$('entryMode').value,holidayType=$('holidayType').value,work,holidayWork,startTime='',endTime='',dinner=false;if(mode==='clock'){startTime=$('startTime').value;endTime=$('endTime').value;dinner=$('dinner').checked;let result=clockCalc(startTime,endTime,dinner,holidayType);work=result.work;holidayWork=result.holidayWork}else{work=timeValue('work');holidayWork=timeValue('holidayWork')};if(n($('annual').value)>0){work=0;holidayWork=0;mode='net';startTime='';endTime='';dinner=false}return {date:$('date').value,work,holidayWork,annual:n($('annual').value),hourly:timeValue('hourly'),holidayType,note:$('note').value.trim(),inputMode:mode,startTime,endTime,dinner}}
function updateAnnualWarning(){let box=$('annualWarning');if(!box)return;let date=$('date')?.value,year=date?.slice(0,4);if(!year)return;let bal=leaveBalance(year),old=rec(date)?.annual||0,requested=Number($('annual')?.value)||0,left=bal.annualLeft+old-requested;box.classList.toggle('hidden',left>=0);if(left<0)box.innerHTML=`Yıllık izin bakiyesi yetersiz. Mevcut: ${bal.annualLeft+old} gün · Kayıt sonrası: <strong>${left} gün</strong>. Yine de kaydedebilirsin.`}
function entryPreview(){if(!$('entryPreview'))return;try{let p=clockCalc($('startTime').value,$('endTime').value,$('dinner').checked,$('holidayType').value);$('entryPreview').innerHTML=`<div class="small">Hesaplanan NET çalışma</div><strong class="netPrimary">${fmt(p.work+p.holidayWork)}</strong><div class="tiny">Normal: ${fmt(p.work)}${p.holidayWork>0?` · Resmî tatil: ${fmt(p.holidayWork)}`:``}</div><div class="muted">Brüt ${fmt(p.gross/60)} · Dinlenme ${fmt(p.breaks/60)}</div>`}catch(e){$('entryPreview').textContent=e.message}}
function weeklyForm(){let monday=weekStart(entryDay||iso(new Date()));let rows=Array.from({length:7},(_,i)=>{let date=iso(add(monday,i)),r=rec(date)||{work:holidayInfo(date)?.[1]==='half'&&i<5?4:0,holidayType:holidayInfo(date)?.[1]||'none'},holiday=holidayInfo(date);return `<div class="weeklyday"><strong>${DAYS[i]} · ${dayText(date)}</strong>${holiday?`<div class="tiny holidayNote">${esc(holiday[0])} · ${holiday[1]==='half'?'Yarım gün':'Tam gün'} resmî tatil. Otomatik 8 saat eklenmez.</div>`:''}${timeFields('w'+i,n(r.annual)>0?0:r.work,'Net normal çalışma')}<label>Yıllık izin</label><select id="a${i}"><option value="0">Yok</option><option value="1" ${n(r.annual)===1?'selected':''}>1 gün</option></select>${timeFields('l'+i,r.hourly,'Saatlik izin')}${timeFields('fml'+i,fmUseOn(date),'FM izni')}${timeFields('h'+i,n(r.annual)>0?0:r.holidayWork,'Net Resmî Tatil çalışması')}<label>Resmî Tatil</label><select id="t${i}"><option value="none">Yok</option><option value="half" ${r.holidayType==='half'?'selected':''}>Yarım gün</option><option value="full" ${r.holidayType==='full'?'selected':''}>Tam gün</option></select></div>`}).join('');shell(`<section class="panel"><h2 class="sectiontitle">Haftalık toplu giriş</h2><label>Hafta başlangıcı</label><input id="monday" type="date" value="${iso(monday)}"><div class="tiny">Tüm süreler NET girilir. Günlük saatten otomatik hesap için Günlük Kayıt sekmesini kullan.</div><button type="button" class="btn alt" id="fillWeekdays8" style="margin:12px 0 4px;width:100%">Pzt–Cum uygun günleri 8 saat doldur</button><button type="button" class="btn alt mini hidden" id="undoDraftFill" style="margin:4px 0 8px">Doldurmayı geri al</button><div class="tiny">Yalnızca kayıtsız, resmî tatil olmayan Pazartesi–Cuma günlerini 8 sa 00 dk yapar. Yarım gün tatiller de atlanır; resmî tatil takvimini ve istisnaları kontrol et. Kayıtlı günlere dokunmaz. Uygulamak için “Haftayı kaydet”e dokun.</div><div id="fillWeekdaysInfo" class="tiny" role="status" aria-live="polite"></div>${rows}<button class="btn" id="saveweek">Haftayı kaydet</button></section>`)}
function leavePanel(y){let r=rightsYear(y),b=leaveBalance(y);return `<div class="split"><div class="stat"><div class="small">Yıllık izin kalan</div><strong>${b.annualLeft} gün</strong><div class="tiny">Hak ${n(r.annual)} · Devir ${n(r.carry)} · Kullanılan ${b.annualUsed}</div></div><div class="stat"><div class="small">Saatlik izin kalan</div><strong style="${b.hourlyLeft<0?'color:#c53836':''}">${fmtSigned(b.hourlyLeft)}</strong><div class="tiny">Yıllık hak ${fmt(b.hourlyTotal)} · Kullanılan ${fmt(b.hourlyUsed)} · Devir yok</div></div></div>${b.annualLeft<0||b.hourlyLeft<0?'<div class="alert">İzin bakiyesi eksiye düştü; kayıtları kontrol edin.</div>':''}`}
function reportFMStatus(year){
 const {items,weeks}=calculate(),ledger=fmLedger(),endOfYear=`${year}-12-31`,asOf=iso(today)<endOfYear?iso(today):endOfYear;
 const yearItems=items.filter(x=>x.date.startsWith(year+'-'));
 const raw=yearItems.reduce((v,x)=>v+n(x.a)+n(x.b)+n(x.h),0);
 const cash=yearItems.filter(x=>x.mode!=='leave');
 const leave=yearItems.filter(x=>x.mode==='leave');
 const cashHours=cash.reduce((v,x)=>v+n(x.a)+n(x.b)+n(x.h),0);
 const cashAmount=cash.reduce((v,x)=>v+n(x.total),0);
 const leaveRawHours=leave.reduce((v,x)=>v+n(x.a)+n(x.b)+n(x.h),0);
 const leaveWeighted=leave.reduce((v,x)=>v+n(x.a)*1.25+n(x.b)*1.5+n(x.h)*2,0);
 const used=(ledger.uses||[]).filter(x=>x.date.startsWith(year+'-')&&x.date<=asOf).reduce((v,x)=>v+n(x.hours),0);
 const available=ledger.lots.reduce((v,l)=>{
   if(l.available>asOf||l.expires<=asOf)return v;
   const usedToDate=ledger.allocations.filter(a=>a.lotId===l.id).reduce((t,a)=>{
      const u=ledger.uses.find(z=>z.id===a.useId);return t+(u&&u.date<=asOf?a.minutes:0)
   },0);
   return v+Math.max(0,Math.round(l.weighted*60)-usedToDate)/60;
 },0);
 const expired=ledger.lots.filter(l=>l.paymentMonth.startsWith(year+'-')&&l.remaining>1e-8);
 const expiredHours=expired.reduce((v,l)=>v+l.remaining,0),expiredAmount=expired.reduce((v,l)=>v+l.payout,0);
 return {raw,cashHours,cashAmount,leaveRawHours,leaveWeighted,used,available,expiredHours,expiredAmount,asOf,yearItems,weeks};
}
// 1.8: Only flag finished weeks with actual FM and no explicit wage/leave decision.
function pendingFMChoices(){
 const now=iso(new Date()),all=calculate().weeks||[],out=[];
 for(const w of all){if(iso(add(parse(w.end),1))>now)continue;
  for(const pool of ['ms','sun']){
   const info=fmWeekData(w.start,pool),id=fmIdForSegment(w.start,pool);
   if(info.weighted>1/120&&fmChoiceForSegment(w.start,pool)?.confirmed!==true)out.push({id,week:w.start,pool,mode:fmChoiceForSegment(w.start,pool)?.mode||'pay',raw:info.a+info.b+info.h,weighted:info.weighted});
  }
 }
 return out.sort((a,b)=>b.week.localeCompare(a.week));
}
function upcomingFMExpiries(days=30){
 const start=iso(new Date()),until=iso(add(new Date(),days));
 return fmLedger().lots.filter(l=>l.remaining>1e-8&&l.available<=start&&l.expires>start&&l.expires<=until).sort((a,b)=>a.expires.localeCompare(b.expires));
}
function fmtSignedMoney(amount){return `${amount<0?'−':amount>0?'+':''}${money(Math.abs(amount))}`}
function payrollDifference(key){const p=payrollMonth(key);return p.actual===undefined?null:p.actual-p.estimate}
function monthlyExportRows(key){
 const {items}=calculate(),records=items.filter(x=>x.date.startsWith(key)),p=payrollMonth(key),head=['Tarih','Ödeme dönemi','Normal çalışma saat','Resmî tatil çalışma saat','Yıllık izin gün','Saatlik izin saat','FM izin kullanımı saat','FM 1,25 saat','FM 1,50 saat','Resmî tatil FM 2,00 saat','FM tercihi','Doğrudan ödenen FM TL'];
 const rows=records.map(r=>[r.date,r.paymentMonth,r.work,r.h,r.annual,r.hourly,fmUseOn(r.date),r.a,r.b,r.h,r.mode==='leave'?'İzin':'Ücret',r.total]);
 const summary=[['ÖZET','', '', '', '', '', '', '', '', '', ''],['Doğrudan FM devreden', '', '', '', '', '', '', '', '', '', '', p.fmFromEarlier.total],['Doğrudan FM bu ay', '', '', '', '', '', '', '', '', '', '', p.fmFromCurrent.total],['Süresi dolan FM izin ödemeleri', '', '', '', '', '', '', '', '', '', '', p.expiryFM],['Tahmini toplam ödeme', '', '', '', '', '', '', '', '', '', '', p.estimate],['Fiilî ödeme', '', '', '', '', '', '', '', '', '', '', p.actual===undefined?'':p.actual]];
 return [head,...rows,...summary];
}
function csvCell(v){let str=typeof v==='number'?v.toFixed(2).replace('.',','):String(v??'');return /[;"\r\n]/.test(str)?'"'+str.replace(/"/g,'""')+'"':str}
function exportMonthlyCSV(key){const content='\ufeff'+monthlyExportRows(key).map(row=>row.map(csvCell).join(';')).join('\r\n');download(content,`Puantix_${key}_aylik_rapor.csv`,'text/csv;charset=utf-8')}
function printMonthlyReport(key){
 const p=payrollMonth(key),rows=monthlyExportRows(key),header=rows[0],body=rows.slice(1),title=`Puantix · ${key} aylık rapor`;
 const html=`<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:12px system-ui,sans-serif;color:#19384b;margin:24px}h1{font-size:19px}table{border-collapse:collapse;width:100%;font-size:9px}th,td{border:1px solid #ccd8df;padding:5px;text-align:left;overflow-wrap:anywhere}th{background:#e7eff2}@page{size:A4 landscape;margin:12mm}p{line-height:1.5}</style></head><body><h1>${esc(title)}</h1><p>Hesaplanan ödeme: ${esc(formatCurrency(p.estimate))} · Gerçekleşen: ${p.actual===undefined?'Girilmemiş':esc(formatCurrency(p.actual))}</p><table><thead><tr>${header.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${body.map(row=>`<tr>${row.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table><p>Bu döküm Puantix kayıtlarından oluşturulmuştur; resmî bordro yerine geçmez.</p><script>window.addEventListener('load',()=>window.print());<\/script></body></html>`;
 const doc=window.open('','_blank');if(!doc){alert('Yazdırma penceresi engellendi. Tarayıcında açılır pencereye izin ver.');return}doc.document.open();doc.document.write(html);doc.document.close();
}
function report(){
 const {items,weeks}=calculate(),y=reportYear,status=reportFMStatus(y),all=sum(items.filter(x=>x.date.startsWith(y+'-')));
 const months=MONTHS.map((name,i)=>{
  const key=`${y}-${pad(i+1)}`,monthItems=items.filter(x=>x.date.startsWith(key)),s=sum(monthItems),chosen=reportOpen===key;
  const paid=monthItems.filter(x=>x.mode!=='leave'),toLeave=monthItems.filter(x=>x.mode==='leave');
  const paidHours=paid.reduce((v,x)=>v+n(x.a)+n(x.b)+n(x.h),0);
  const leaveHours=toLeave.reduce((v,x)=>v+n(x.a)*1.25+n(x.b)*1.5+n(x.h)*2,0);
  const monthExpiry=fmPayoutsForMonth(key),monthExpH=monthExpiry.reduce((v,x)=>v+x.remaining,0);
  const monthUse=(db.fmUses||[]).filter(x=>x.date.startsWith(key)).reduce((v,x)=>v+n(x.hours),0);
  const w=weeks.filter(x=>x.dates.some(d=>d.startsWith(key)&&rec(d)));
  return `<div class="reportmonth"><button class="monthtoggle" data-reportmonth="${key}"><span><strong>${name}</strong><span class="tiny"> ${fmt(s.a+s.b+s.h)} FM · ${money(s.total)} doğrudan ücret</span></span><span>${chosen?'−':'+'}</span></button>${chosen?`<div class="reportdetails"><div class="reportExportButtons"><button type="button" class="btn alt mini" data-export-month="${key}">Bu ay CSV</button><button type="button" class="btn alt mini" data-print-month="${key}">PDF / Yazdır</button></div>
    <div class="tiny">Takvim ayında yapılan: 1,25× ${fmt(s.a)} / 1,50× ${fmt(s.b)} / Resmî Tatil 2× ${fmt(s.h)}</div>
    <div class="reportFMMonth"><div><span>Ücret seçilen FM</span><strong>${fmt(paidHours)}</strong></div><div><span>İzne çevrilen (katsayılı)</span><strong>${fmt(leaveHours)}</strong></div><div><span>Kullanılan FM izni</span><strong>${fmt(monthUse)}</strong></div><div><span>Süresi dolup ödenen</span><strong>${fmt(monthExpH)} · ${money(monthExpiry.reduce((v,x)=>v+x.payout,0))}</strong></div></div>
    <h3 class="weekReportTitle">Haftalık çalışma ve FM tercihleri</h3>
    ${w.map(x=>{const ms=fmWeekData(x.start,'ms'),sun=fmWeekData(x.start,'sun');return `<div class="weekrow"><strong>${dayText(x.start)} – ${dayText(x.end)}</strong><div class="tiny">Fiilî toplam ${fmt(x.worked)} (Pazar ${fmt(x.sunday+x.sundayHoliday)}, Resmî Tatil ${fmt(x.h)})</div><div class="tiny">Yükümlülük ${fmt(x.required)} · Yıllık izin ${fmt(x.annual)} · Saatlik izin ${fmt(x.hourly)} · Hesaba esas ${fmt(x.credited)}</div><div class="tiny">FM 1,25× ${fmt(x.a)} · FM 1,50× ${fmt(x.b)} · Tatil 2× ${fmt(x.h)}${x.blocked?' · Saatlik izin: Pzt–Cmt FM yok':''}</div>
    <div class="weekFMChoices"><div><span>Pzt–Cmt · ${ms.mode==='leave'?'İzin':'Ücret'}</span><strong>${ms.mode==='leave'?`Kazanılan izin ${fmt(ms.weighted)}`:`FM ${fmt(ms.a+ms.b+ms.h)} · ${money((ms.a*1.25+ms.b*1.5+ms.h*2)*ms.rate)}`}</strong></div>${sun.weighted>1/120?`<div><span>Pazar · ${sun.mode==='leave'?'İzin':'Ücret'}</span><strong>${sun.mode==='leave'?`Kazanılan izin ${fmt(sun.weighted)}`:`FM ${fmt(sun.a+sun.b+sun.h)} · ${money((sun.a*1.25+sun.b*1.5+sun.h*2)*sun.rate)}`}</strong></div>`:''}</div></div>`}).join('')||'<div class="empty">Bu ay için haftalık kayıt yok.</div>'}
    </div>`:''}</div>`
 }).join('');
 shell(`<section class="panel"><div class="periodnav"><button class="navbtn" data-year="-1">‹</button><strong>${y} yıllık rapor</strong><button class="navbtn" data-year="1">›</button></div>
 <div class="stat"><div class="small">Yıllık toplam fazla mesai süresi</div><strong>${fmt(all.a+all.b+all.h)}</strong><div class="muted">Tahmini doğrudan FM ücreti ${money(all.total)}</div><div class="tiny">1,25× ${fmt(all.a)} · 1,50× ${fmt(all.b)} · Resmî Tatil 2× ${fmt(all.h)}</div></div>
 <h2 class="sectiontitle" style="margin-top:20px">FM Durumu · ${y}</h2>
 <div class="fmReportHero"><div class="small">BU YIL KAZANILAN TOPLAM FM</div><strong>${fmt(status.raw)}</strong><div class="tiny">Çalışılan FM süresi; izin hakları katsayılı saat üzerinden hesaplanır.</div></div>
 <div class="fmReportGrid"><div class="stat"><div class="small">Ücret seçilen FM</div><strong>${fmt(status.cashHours)}</strong><div class="tiny">Doğrudan ücret: ${money(status.cashAmount)}</div></div><div class="stat"><div class="small">İzne çevrilen FM</div><strong>${fmt(status.leaveWeighted)}</strong><div class="tiny">Katsayılı izin · Ham mesai ${fmt(status.leaveRawHours)}</div></div><div class="stat"><div class="small">Kullanılan FM izni</div><strong>${fmt(status.used)}</strong><div class="tiny">${y} yılı içindeki kullanımlar</div></div><div class="stat"><div class="small">Kalan FM izni</div><strong>${fmt(status.available)}</strong><div class="tiny">${dayText(status.asOf)} tarihindeki aktif haklar, tek toplam bakiye</div></div></div>
 <div class="fmReportExpiry"><span><strong>Süresi dolup ücrete dönüşen FM izni</strong><div class="tiny">${y} yılı bordrolarına dahil edilen (ilk hak kazanılan saatlik ücretle)</div></span><span class="fmExpiryValue">${fmt(status.expiredHours)}<small>${money(status.expiredAmount)}</small></span></div>
 <div class="tiny" style="margin-top:10px">FM, kazanıldığı takvim yılında; süresi dolan izin ödemesi ise aktarıldığı bordro yılında gösterilir. Kalan izin bakiyesi yıl sonu veya bugün itibarıyladır.</div>
 <h2 class="sectiontitle" style="margin-top:20px">İzin durumu · ${y}</h2>${leavePanel(y)}<button class="btn alt" data-tab="calendar" style="margin-top:12px">FM izin hakları ve geçmişi →</button>
 <div class="row" style="margin-top:18px"><h2 class="sectiontitle">Aylık döküm</h2><button class="btn alt mini" id="exportcsv">CSV indir</button></div><div class="tiny">Aya dokunduğunda haftalık ayrıntılar, Ücret/İzin tercihleri ve aylık CSV / PDF yazdırma seçenekleri açılır.</div>${months}</section>`);
}
function fixedActive(key){return (db.fixed||[]).filter(x=>x.from<=key&&(!x.until||key<=x.until))}
function payrollMonth(key){let date=`${key}-${pad(end(parse(`${key}-01`)))}`,regular=salaryAt(date),seniority=seniorityAt(date),double=isDoubleMonth(key),base=(regular+seniority)*(double?2:1),fmPaidItems=calculate().items.filter(x=>x.paymentMonth===key&&x.mode!=='leave'),fmFromEarlier=sum(fmPaidItems.filter(x=>x.date.slice(0,7)<key)),fmFromCurrent=sum(fmPaidItems.filter(x=>x.date.slice(0,7)===key)),directFM=fmFromEarlier.total+fmFromCurrent.total,expiryFM=fmExpiryAmount(key),o=directFM+expiryFM,fixedIncome=0,fixedExpense=0,inc=0,exp=0;for(let x of fixedActive(key)){let a=db.monthlyAdjustments?.[key]?.overrides?.[x.id];let amount=a===undefined?n(x.amount):n(a);if(x.type==='income')fixedIncome+=amount*(double&&x.double?2:1);else fixedExpense+=amount}for(let x of db.monthlyAdjustments?.[key]?.extras||[]){if(x.type==='income')inc+=n(x.amount);else exp+=n(x.amount)}return {base,regular,seniority,double,ot:o,directFM,fmFromEarlier,fmFromCurrent,expiryFM,fixedIncome,fixedExpense,inc,exp,estimate:base+o+fixedIncome+inc-fixedExpense-exp,actual:db.payrollActuals?.[key]}}
function payroll(){
 let y=view.getFullYear(),key=mKey(view),p=payrollMonth(key),o=db.monthlyAdjustments[key]||{},fixed=fixedActive(key),income=fixed.filter(x=>x.type==='income'),expense=fixed.filter(x=>x.type==='expense'),extras=o.extras||[];
 const fixedRows=xs=>xs.map(x=>`<div class="formgrid"><div><label>${esc(x.name)} ${x.type==='income'&&x.double?'· çift maaşa dahil':''}</label><input class="override" data-fixed="${x.id}" type="number" min="0" step="0.01" value="${o.overrides?.[x.id]??n(x.amount)}"></div><div class="tiny" style="align-self:end">Varsayılan: ${money(x.amount)}</div></div>`).join('');
 const extraRows=type=>extras.map((x,i)=>({...x,i})).filter(x=>x.type===type).map(x=>`<div class="item"><span>${esc(x.name)}</span><span>${money(x.amount)} <button class="btn danger mini" data-rmextra="${x.i}">Sil</button></span></div>`).join('');
 shell(`<section class="panel">${monthNav()}<h2 class="sectiontitle">${MONTHS[view.getMonth()]} bordrosu</h2><div class="stat"><div class="small">Tahmini ele geçecek tutar (FM dahil)</div><strong>${money(p.estimate)}</strong><div class="tiny">Net maaş ${money(p.base)} · FM ${money(p.ot)} · Diğer gelir ${money(p.fixedIncome+p.inc)} · Kesinti ${money(p.fixedExpense+p.exp)}</div></div>
 <details class="paydetails"><summary>Gelirler · ${money(p.base+p.ot+p.fixedIncome+p.inc)}</summary><div class="item"><span>Net maaş ${p.double?'· çift maaş':''}</span><strong>${money(p.regular*(p.double?2:1))}</strong></div><div class="item"><span>Kıdem ücreti ${p.double?'· çift maaş':''}</span><strong>${money(p.seniority*(p.double?2:1))}</strong></div><div class="item"><span><strong>Doğrudan ödenen FM (toplam)</strong><div class="tiny">Ödeme dönemindeki ücret olarak seçilmiş FM</div></span><strong>${money(p.directFM)}</strong></div><div class="item"><span>Önceki dönemden devreden FM<div class="tiny">${fmt(p.fmFromEarlier.a+p.fmFromEarlier.b+p.fmFromEarlier.h)} karşılığı</div></span><strong>${money(p.fmFromEarlier.total)}</strong></div><div class="item"><span>Bu ayın doğrudan ödenen FM'si<div class="tiny">${fmt(p.fmFromCurrent.a+p.fmFromCurrent.b+p.fmFromCurrent.h)} karşılığı</div></span><strong>${money(p.fmFromCurrent.total)}</strong></div><div class="item"><span>Süresi dolan FM izni ödemeleri</span><strong>${money(p.expiryFM)}</strong></div>${fixedRows(income)}${extraRows('income')}<div class="tiny">Bu aya ait sabit gelir tutarlarını buradan düzenleyebilirsin.</div></details>
 <details class="paydetails"><summary>Gider ve Kesintiler · ${money(p.fixedExpense+p.exp)}</summary>${fixedRows(expense)}${extraRows('expense')||'<div class="tiny">Bu ay gider/kesinti kalemi yok.</div>'}</details>
 <button class="btn alt" id="saveoverrides" style="margin-top:12px">Bu ayın sabit tutarlarını kaydet</button><div class="hr"></div>
 <details><summary>Bu aya özel gelir veya gider ekle</summary><div class="formgrid"><div><label>Tür</label><select id="extraType"><option value="income">Gelir</option><option value="expense">Gider</option></select></div><div><label>Tutar (₺)</label><input id="extraAmount" type="number" step="0.01" min="0"></div></div><label>Açıklama</label><input id="extraName" placeholder="Örn. prim / özel kesinti"><button class="btn" id="addextra" style="margin-top:10px">Kalem ekle</button></details>
 <div class="stat payrollCompare" style="margin-top:14px"><div class="small">Tahmini / gerçekleşen ödeme kontrolü</div><div class="item"><span>Hesaplanan net tutar</span><strong>${money(p.estimate)}</strong></div><div class="item"><span>Gerçekleşen net tutar</span><strong>${p.actual===undefined?'Henüz girilmedi':money(p.actual)}</strong></div><div class="item"><span><strong>Ödeme farkı</strong><div class="tiny">Gerçekleşen − hesaplanan</div></span><strong class="${p.actual===undefined?'':p.actual<p.estimate?'diffNegative':'diffPositive'}">${p.actual===undefined?'—':fmtSignedMoney(p.actual-p.estimate)}</strong></div><div class="tiny">Fark, girilen fiilî toplam tutar ile Puantix tahmininin karşılaştırmasıdır; farkın nedenini tek başına belirlemez.</div><div class="reportExportButtons"><button type="button" class="btn alt mini" data-export-month="${key}">Bu ay CSV</button><button type="button" class="btn alt mini" data-print-month="${key}">PDF / Yazdır</button></div></div>
 <label>Gerçekte ele geçen tutar (isteğe bağlı)</label><input id="actual" type="number" step="0.01" inputmode="decimal" value="${p.actual===undefined?'':p.actual}" placeholder="Bordro yattığında gir"><button class="btn" id="saveactual" style="margin-top:9px">Gerçek tutarı kaydet</button></section>
 <section class="panel"><h2 class="sectiontitle">${y} bordro geçmişi</h2>${MONTHS.map((m,i)=>{let k=`${y}-${pad(i+1)}`,q=payrollMonth(k);return `<div class="item"><div><strong>${m}</strong><div class="tiny">Beklenen: ${money(q.estimate)}</div></div><div class="amount">${q.actual===undefined?'Henüz girilmedi':money(q.actual)}<div class="tiny">Gerçek tutar${q.actual===undefined?'':' · Fark: '+(q.actual-q.estimate<0?'−':'+')+money(Math.abs(q.actual-q.estimate))}</div></div></div>`}).join('')}</section>`)
}
function planner(){shell(`<section class="panel"><h2 class="sectiontitle">Günlük çalışma planlayıcı</h2><div class="tiny">Kaydetmeden başlangıç ve planlanan çıkış saatini deneyebilirsin.</div><div class="formgrid"><div><label>Başlangıç</label><input id="planStart" type="time" step="60" value="08:00"></div><div><label>Planlanan bitiş</label><input id="planEnd" type="time" step="60" value="17:00"></div></div><label>Resmî Tatil</label><select id="planHoliday"><option value="none">Normal gün</option><option value="half">Yarım Gün Resmî Tatil</option><option value="full">Tam Gün Resmî Tatil</option></select><label class="checkrow"><input id="planDinner" type="checkbox"> Akşam yemeği yendi (+30 dk)</label><div class="stat" id="planResult" style="margin-top:14px"></div><div class="alert">Planlama verileri kaydedilmez. Günlük kayıt için Kayıt sekmesini kullan.</div></section>`);planPreview()}
function planPreview(){if(!$('planResult'))return;try{let isHalf=$('planHoliday').value==='half',p=clockCalc($('planStart').value,$('planEnd').value,$('planDinner').checked,$('planHoliday').value);$('planResult').innerHTML=isHalf?`<div class="small">Yarım gün Resmî Tatil · 12:30 ayrımı</div><div class="split" style="margin-top:10px"><div class="stat"><div class="small">Normal çalışma (net)</div><strong>${fmt(p.work)}</strong><div class="tiny">12:30 öncesi çalışma</div></div><div class="stat"><div class="small">Resmî Tatil FM · 2,00×</div><strong>${fmt(p.holidayWork)}</strong><div class="tiny">12:30 sonrası çalışma</div></div></div><div class="hr"></div><div class="small">Toplam NET çalışma</div><strong>${fmt(p.work+p.holidayWork)}</strong><div class="tiny">Brüt ${fmt(p.gross/60)} · Toplam dinlenme ${fmt(p.breaks/60)}. İki bölümün dinlenmesi ayrı hesaplanır.</div>`:`<div class="small">Planlanan NET çalışma</div><strong>${fmt(p.work+p.holidayWork)}</strong><div class="tiny">Normal ${fmt(p.work)} · Resmî Tatil ${fmt(p.holidayWork)} · Brüt ${fmt(p.gross/60)} · Dinlenme ${fmt(p.breaks/60)}</div>`}catch(e){$('planResult').textContent=e.message}}
function helpFAQ(){
 const y=reportYear,hr=fmt(n(rightsYear(y).hourly));
 const groups=[
  ['Başlarken',[
   ['Puantix’i kullanmaya nasıl başlarım?','Ayarlar bölümünden tarihli net maaş, terfi geçmişi, izin hakları ve ödeme kapanış gününü tanımla. Kayıt ekranından çalışmalarını gir; Özet, Takvim, Rapor ve Bordro ekranlarında sonuçları takip et.'],
   ['Günlük kayıt nasıl eklenir?','Kayıt ekranında tarihi seçip net çalışma süresi yazabilir ya da başlangıç ve bitiş saatini girerek dinlenme kesintisinden sonra kalan net süreyi hesaplatabilirsin. Yıllık izin, Saatlik izin ve FM izni aynı ekrandadır.']]],
  ['Kullanım kolaylıkları',[[ 'Günlük kayıtta günler arasında nasıl geçerim?', 'Tarih alanına dokunarak takvimden gün seçebilirsin. Tarihin yanındaki oklarla veya Günlük Kayıt kartında sağa/sola kaydırarak gün değiştirebilirsin. Kaydedilmemiş değişiklik varsa onay sorulur.' ],['Bekleyen FM kararlarını nereden görürüm?', 'Özet ekranında tamamlanmış haftaların onay bekleyen FM kararları ve yaklaşan FM izin bitişleri gösterilir. Ücret varsayılan olarak otomatik seçilir, İzin tercihi yapılmışsa korunur. Tüm Kararları Onayla ile hem Ücret hem İzin tercihlerini toplu onaylayabilir veya Takvim’de tek tek onaylayabilirsin.'],['Gerçek bordroyla tahmini tutarı nasıl karşılaştırırım?', 'Bordro ekranına gerçek ele geçen net ödemeyi kaydet. Tahmini ile gerçekleşen tutar ve fark aynı bölümde gösterilir.'],['Aylık raporu nasıl dışa aktarırım?', 'Raporlar ekranında bir ayı açıp Bu ay CSV ya da PDF / Yazdır seçeneğini kullan. PDF / Yazdır, cihazın yazdırma / PDF kaydetme arayüzünü kullanır. Bordro ekranından da seçili ay için erişebilirsin.']]],
  ['Fazla mesai',[
   ['FM katsayıları nasıl uygulanır?','Pazartesi–Cumartesi haftasında 40 saati aşan ve 45 saate kadar olan çalışma 1,25; 45 saati aşan bölüm 1,50 katsayıyla değerlendirilir. Pazar mesaisi 1,50; resmî tatil mesaisi 2,00 katsayılıdır. İzin ve resmî tatil etkileri haftalık hesapta dikkate alınır. Hafta iki aya bölünürse her ayın normal iş günleri için yükümlülük 8 saat/gün, 1,25 katsayılı bölüm 1 saat/gün olarak ayrı hesaplanır (örneğin 30 Kasım 2026 için 8 saat + 1 saatlik 1,25 aralığı).'],
   ['Haftalık toplu girişte güncel haftaya nasıl dönerim?','Haftalık toplu giriş her açıldığında içinde bulunduğumuz Pazartesi–Pazar haftasını gösterir. Hafta başlangıcı alanından başka haftayı da seçebilirsin.'],
   ['Pazartesi–Cuma günlerini topluca 8 saat nasıl doldururum?','Haftalık toplu girişte Pzt–Cum uygun günleri 8 saat doldur düğmesine dokun. Kayıtlı veya önceden doldurulmuş günler ve tanınan resmî tatiller atlanır. Gerekirse “Doldurmayı geri al” ile kaydetmeden vazgeçebilirsin. Ardından Haftayı kaydet düğmesine dokun.'],
   ['Akıllı kayıt ne yapar?','Günlük kayıtta yeni hafta içi normal iş günleri için 8 saat; hafta sonu ve tam gün resmî tatillerde 0 saat önerir. Yarım günlerde 4 saat önerilir. Eski kayıtlar değiştirilmez. Özet ekranında son 28 gündeki kayıtsız iş günleri listelenir.'],
   ['Önceki çalışma gününü nasıl çoğaltırım?','Yeni ve normal bir iş günü için Günlük Kayıt → Önceki çalışma kaydını çoğalt düğmesine dokun. Son uygun kaydın çalışma süresi ve saat düzeni gelir; izinler, not ve resmî tatil bilgileri kopyalanmaz. Kaydetmeden değiştirebilirsin.'],
   ['Toplu kaydı nasıl geri alırım?','Toplu doldurmadan sonra Doldurmayı geri al düğmesi kaydedilmemiş değişiklikleri geri çevirir. Haftayı kaydet veya günlük Kaydet sonrasında görünen Son kayıt işlemi → Geri al düğmesi çalışma ve FM izni kayıtlarını eski haline döndürür.'],
   ['Resmî tatil önerileri her yıl geçerli mi?','Sabit Türkiye resmî tatilleri her yıl; dinî bayramlar 2026 ve 2027 için tanımlıdır. Diğer yıllardaki hareketli bayramlar ve idari izinler otomatik algılanmaz. Uygulamadan seçilen tatil bilgilerini ve kurum düzenlemelerini kontrol et.'],
   ['FM’yi ücret veya izin nasıl seçerim?','Takvimde ilgili haftanın Pzt–Cmt değerlendirmesi ve Pazar değerlendirmesinde Ücret ya da İzin seçilir. Seçimler hafta tamamlandıktan sonraki pazartesiden itibaren açılır.'],
   ['FM izin hakkı nasıl hesaplanır?','İzin seçilen FM süreleri 1,25 / 1,50 / 2,00 katsayılarıyla çarpılır. Kullanılabilir izinler tek toplam bakiyede gösterilir.'],
   ['FM iznini nereden kullanırım?','Kayıt → Günlük çalışma kaydı veya Haftalık toplu giriş bölümünde FM izni saat ve dakika olarak girilir. Süresi en önce dolacak haktan düşülür; yetersiz bakiyede kaydetme engellenir.'],
   ['FM izni ne zaman sona erer?','Hak, çalışılan haftanın ardından gelen pazartesi başlar ve altı takvim ayı sonra sona erer. Kullanılmayan hak, ilk hak kazanıldığı dönemin saatlik ücretine göre uygun bordro döneminde ödemeye dönüşür.']]],
  ['Yıllık ve saatlik izin',[
   ['Saatlik izin hakkını nasıl değiştiririm?',`${y} yılı için Ayarlar → İzin hakları alanındaki Saatlik izin hakkı değerini değiştir ve kaydet. Şu anda ${y} yılına tanımlı hak ${hr}. Bu değer sabit bir program kuralı değildir.`],
   ['Saatlik izin ne zamana kadar geçerlidir?','Tanımladığın yıllık saatlik izin hakkı 1 Ocak–31 Aralık döneminde geçerlidir ve sonraki yıla devretmez. Her yılın saati Ayarlar’dan ayrıca düzenlenebilir.'],
   ['Yıllık izin ile çalışma süresi aynı güne girilebilir mi?','Hayır. Yıllık izin seçildiğinde o günün normal ve resmî tatil çalışma süreleri otomatik olarak sıfırlanır. Daha sonra çalışma süresi girersen yıllık izin seçimi kaldırılır. Günlük ve haftalık girişlerde aynı kural geçerlidir.'],
   ['Yıllık izin bakiyesi eksiye düşerse ne olur?','Uygulama kırmızı uyarı gösterir ancak yıllık izin kaydını engellemez.'],
   ['Özet ekranındaki izin bilgileri nelerdir?','Özet ekranında izne çevrilen FM, kullanılan FM izni, toplam kullanılabilir bakiye, seçili ay süresi dolacak ve süresi dolup ücrete dönüşen FM izinleri ayrı gösterilir. Güncel/gelecek aylarda toplam kullanılabilir FM izni bugünkü bakiyedir; henüz süresi dolmamış haklar bakiyeden çıkmaz. Yıllık ve saatlik izinler de gösterilir.']]],
  ['Bordro ve maaş',[
   ['Ödeme kapanış günü neyi değiştirir?','Kapanış gününü aşan fazla mesai ödemeleri sonraki bordro dönemine geçer. Her ayın kapanış gününü ayrıca değiştirebilirsin.'],
   ['Saatlik FM ücret tabanı nasıl hesaplanır?','Net taban maaş ile kıdem ücreti toplamı 225’e bölünür. Terfide kıdem yeniden sıfırdan başlar.'],
   ['Çift maaş FM ücretine uygulanır mı?','Çift maaş aylarında maaş ve kıdem ödemesi iki katına çıkar; FM için kullanılan saatlik ücret tabanı iki katına çıkarılmaz.'],
   ['Ücretleri nasıl gizler ve gösteririm?','Ekranların sağ üstündeki göz simgesine dokun. Özet, Bordro, Raporlar, Takvim ve Ayarlar bölümündeki parasal tutarlar tek seferde gizlenir veya gösterilir. Saat ve izin süreleri açık kalır. Puantix her yeni açıldığında tutarlar yeniden gizli başlar.'],
   ['Uygulamayı güvenli biçimde nasıl güncellerim?','Puantix bağlantı olduğunda yeni sürümleri kontrol eder. Yeni sürüm bulunduğunda çıkan Güncelle düğmesiyle uygulama yeniden yüklenir. Maaş, mesai ve izin kayıtları silinmez. Her ihtimale karşı JSON yedeğini düzenli indir.'],
   ['Bordroda doğrudan ödenen FM nasıl ayrılır?','Bordro ekranında Doğrudan ödenen FM toplamının altında, önceki dönemden devreden çalışma saatleri ve TL karşılığı ile bu ay yapılan çalışma saatleri ve TL karşılığı ayrı ayrı yer alır. Bu iki satır toplamın dökümüdür, ücrete ikinci kez eklenmez.'],
   ['FM izninin son kullanım ve ücrete dönüşüm tarihleri nedir?','FM izni, kazanılan haftayı takip eden pazartesiden itibaren altı ay kullanılabilir. Örneğin son kullanım 21 Aralık ise 22 Aralık günü kullanılmayan hak FM izin bakiyesinden düşülür ve ücrete dönüşür. Ödeme, kapanış gününe göre uygun bordroda doğrudan FM tutarından ayrı gösterilir.']]],
  ['Veri ve güvenlik',[
   ['Verilerim nerede saklanıyor?','Kayıtlar bu cihazın tarayıcı depolamasında saklanır. Ayarlar → Veri ve yedekleme bölümünden düzenli JSON yedeği al. Site verilerini silersen kayıtlarını kaybedebilirsin.'],
   ['Yedek nasıl geri yüklenir?','Ayarlar → Veri ve yedekleme → Yedekten yükle seçeneğini kullan. Geri yükleme mevcut kayıtların üzerine yazabilir; işlem öncesi yedek al.'],
   ['Tüm kayıtları silip yeniden nasıl başlayabilirim?','Önce Ayarlar → Veri ve yedekleme → JSON yedeği indir ile bir yedek al. Ardından Tüm verileri sil ve sıfırla düğmesine dokun, SIFIRLA yaz ve son onayı ver. İşlem bu Puantix kurulumundaki çalışma, izin, bordro, maaş ve ayarları kalıcı olarak sıfırlar. Geri almak için önceden alınmış JSON yedeğini yüklemelisin.'],
   ['Ana ekrandaki uygulama neden geç güncelleniyor?','iPhone ana ekranındaki Puantix bazen eski sürümü önbellekten açabilir. İnternete bağlıyken uygulamayı kapatıp yeniden açmayı dene. Veri kaybı yaşamamak için JSON yedeği almadan uygulamayı kaldırma veya Safari site verilerini silme.']]]
 ];
 return `<section class="panel"><h2 class="sectiontitle">Yardım ve Sık Sorulan Sorular</h2><div class="tiny">Kullanım adımları ve hesaplama kuralları. Bir soruya dokunarak yanıtını aç.</div><label for="faqSearch">Yardım konularında ara</label><input id="faqSearch" type="search" placeholder="Örn. saatlik izin, FM, bordro">${groups.map(([category,items])=>`<div class="faqGroup"><h3>${esc(category)}</h3>${items.map(([q,a])=>`<details class="settingsDetails faqItem" data-search="${esc((category+' '+q+' '+a).toLocaleLowerCase('tr-TR'))}"><summary>${esc(q)}</summary><div class="settingsBody">${esc(a)}</div></details>`).join('')}</div>`).join('')}<div class="tiny" id="faqEmpty" style="display:none">Aramanla eşleşen bir soru bulunamadı.</div><div class="stat" style="margin-top:14px"><strong>Puantix 1.8</strong><div class="tiny">Kayıtlar cihazında tutulur. Hesaplamalar girilen bilgilere dayanır; resmi bordronun yerine geçmez.</div></div></section>`;
}
function settings(){
 let y=view.getFullYear(),rates=db.raises?.[reportYear]||{},salaries=[...db.salaries].sort((a,b)=>b.from.localeCompare(a.from)),basis=iso(view),pay=salaryAt(basis),sen=seniorityAt(basis),yrs=seniorityYearsAt(basis);
 const sect=(key,title,body)=>`<details class="settingsDetails" ${settingsSection===key?'open':''}><summary data-sec="${key}">${title}</summary><div class="settingsBody">${body}</div></details>`;
 shell(`<section class="panel"><h2 class="sectiontitle">Ayarlar</h2><div class="stat"><div class="small">FM hesabına esas saatlik ücret · ${MONTHS[view.getMonth()]} ${y}</div><strong>${money((pay+sen)/225)}</strong><div class="tiny">Net maaş ${money(pay)} + kıdem ${money(sen)} (${yrs} yıl) / 225</div></div></section>
 <section class="panel settingsList">
 ${sect('salary','💼 Maaş ve kıdem',`<label>Net aylık maaş (₺)</label><input id="salary" type="number" inputmode="decimal" min="1" step="0.01" value="${salaryAt(basis)||''}"><label>Yeni net maaşın geçerlilik tarihi</label><input id="salarydate" type="date" value="${iso(view)}"><button class="btn" id="savesalary" style="margin-top:10px">Tarihli maaş kaydet</button><div class="hr"></div><label>Son terfi tarihi (kıdem bu tarihte sıfırlanır)</label><input id="promotionDate" type="date" value="${esc((db.promotionHistory||[]).slice().sort((a,b)=>b.from.localeCompare(a.from))[0]?.from||'')}"><button id="savePromotion" class="btn alt mini" style="margin-top:8px">Terfi tarihini kaydet</button><div class="tiny">Her terfide kıdem 0 olur; terfi tarihinden itibaren tamamlanan her yıl için net maaşın %1,25'i kadar aylık kıdem ücreti hesaplanır. Yeni bir terfide tekrar tarih ekle.</div><div class="stat" style="margin-top:10px"><div class="small">Seçili ayda tamamlanan kıdem</div><strong>${yrs} yıl</strong><div class="tiny">Kıdem ücreti: ${money(sen)}</div></div>${(!(db.promotionHistory||[]).length&&(db.hireDate||(db.seniorityHistory||[]).length))?'<div class="alert">Eski sürümde kıdem kaydı bulunuyor. Yeni terfi tarihini kaydedene kadar önceki kayıtlar kullanılır. Terfi tarihini doğruladıktan sonra kaydedebilirsin.</div>':''}<div class="hr"></div><strong>Terfi geçmişi</strong>${(db.promotionHistory||[]).slice().sort((a,b)=>b.from.localeCompare(a.from)).map(x=>`<div class="item"><span>${x.from} · sıfırdan başlar</span><button class="btn danger mini" data-rmpromotion="${x.from}">Sil</button></div>`).join('')||'<div class="tiny">Terfi tarihi henüz eklenmedi.</div>'}<div class="hr"></div><strong>Maaş geçmişi</strong>${salaries.map(x=>`<div class="item"><span>${money(x.amount)} <span class="tiny">(${x.from} itibarıyla)</span></span><button class="btn danger mini" data-rmsalary="${x.from}">Sil</button></div>`).join('')||'<div class="tiny">Maaş geçmişi boş.</div>'}<strong>Önceki sürümden kıdem kayıtları</strong>${(db.seniorityHistory||[]).map(x=>`<div class="item"><span>${x.years} yıl · ${x.from}</span></div>`).join('')}`)}
 ${sect('raise','📈 Ocak ve Temmuz zamları',`<div class="row"><strong>${reportYear} zam oranları</strong><div class="actions"><button class="navbtn" data-year="-1">‹</button><button class="navbtn" data-year="1">›</button></div></div><label>Ocak zammı (%)</label><input id="janRaise" type="text" inputmode="decimal" placeholder="Örn. 12,75" value="${rates.jan===undefined?'':fmtRate(rates.jan)}"><label class="checkrow"><input id="julyEnabled" type="checkbox" ${rates.jul!==undefined?'checked':''}> Temmuz zammı uygulanacak</label><label>Temmuz zammı (%)</label><input id="julRaise" type="text" inputmode="decimal" placeholder="Örn. 8,50" value="${rates.jul===undefined?'':fmtRate(rates.jul)}"><button id="saveRaises" class="btn" style="margin-top:10px">${reportYear} zamlarını kaydet</button><div class="tiny">Her oran iki ondalık basamağı destekler. Ocak ve Temmuz zamları bir önceki geçerli maaş üzerine bileşik uygulanır. Tarihli manuel maaş kaydı, o tarihten itibaren yeni bazdır.</div>`)}
 ${sect('double','✦ Çift maaş ayları',`<div class="tiny">Seçtiğin aylar her yıl çift maaş ayı olur. Net maaş ve kıdem birlikte ikiyle çarpılır; FM saatlik tabanı ikiyle çarpılmaz.</div><div class="monthChoices">${MONTHS.map((m,i)=>`<label class="checkrow"><input type="checkbox" class="doubleChoice" value="${i}" ${(db.doubleMonths||[]).includes(i)?'checked':''}> ${m}</label>`).join('')}</div><button class="btn" id="saveDoubleMonths">Çift maaş aylarını kaydet</button>`)}
 ${sect('fixed','⊕ Sabit gelir ve giderler',`<div class="formgrid"><div><label>Tür</label><select id="fixedType"><option value="income">Sabit gelir</option><option value="expense">Sabit gider</option></select></div><div><label>Tutar (₺)</label><input id="fixedAmount" type="number" min="0" step="0.01"></div></div><label>Kalem adı</label><input id="fixedName" placeholder="Örn. ek ödeme / kesinti"><label>Başlangıç ayı</label><input id="fixedFrom" type="month" value="${mKey(view)}"><label class="checkrow"><input id="fixedDouble" type="checkbox"> Çift maaşa dahil (yalnızca sabit gelir)</label><button id="addfixed" class="btn" style="margin-top:10px">Sabit kalem ekle</button>${(db.fixed||[]).map(x=>`<div class="item"><div><strong>${esc(x.name)}</strong><div class="tiny">${x.type==='income'?'Gelir':'Gider'} · ${money(x.amount)} · ${esc(x.from)} ${x.double&&x.type==='income'?'· çift maaşa dahil':''}</div></div><button data-rmfixed="${esc(x.id)}" class="btn danger mini">Sil</button></div>`).join('')}`)}
 ${sect('leave','☑ İzin hakları',`<div class="row"><strong>${reportYear} izin hakları</strong><div class="actions"><button class="navbtn" data-year="-1">‹</button><button class="navbtn" data-year="1">›</button></div></div><div class="formgrid"><div><label>Yıllık izin hakkı (gün)</label><input id="annualRights" type="number" min="0" step="0.5" value="${n(rightsYear(reportYear).annual)}"></div><div><label>Devreden yıllık izin (gün)</label><input id="annualCarry" type="number" min="0" step="0.5" value="${n(rightsYear(reportYear).carry)}"></div></div><div class="stat"><label for="hourlyRights">Saatlik izin hakkı (saat / yıl)</label><input id="hourlyRights" type="number" min="0" step="0.25" inputmode="decimal" value="${n(rightsYear(reportYear).hourly)}"><div class="tiny">Bu yılın hakkını sen belirlersin. 1 Ocak–31 Aralık arasında geçerlidir, sonraki yıla devretmez. Diğer yılların hakları ayrı saklanır.</div></div><button id="saverights" class="btn" style="margin-top:10px">İzin haklarını kaydet</button>`)}
 ${sect('period','▦ Ödeme dönemi',`<label>Varsayılan kapanış günü (1–28)</label><input id="defaultcutoff" type="number" min="1" max="28" value="${db.defaultCutoff}"><button id="savecutoff" class="btn" style="margin-top:10px">Kaydet</button><div class="tiny">Her ayın kapanışını Özet ekranından ayrıca değiştirebilirsin.</div>`)}
 ${sect('data','🔒 Veri ve yedekleme',`<div class="tiny">Çalışma ve bordro kayıtları iPhone üzerinde bu sitenin yerel depolamasında tutulur. Safari site verilerini temizleme durumuna karşı düzenli yedek al.</div><div class="actions wrap" style="margin-top:12px"><button class="btn" id="backup">JSON yedeği indir</button><label for="restore" class="btn alt" style="margin:0">Yedekten yükle</label><input id="restore" class="hidden" type="file" accept=".json,application/json"></div><div class="hr"></div><strong>Uygulamayı sıfırla</strong><div class="tiny" style="margin:8px 0 12px">Tüm mesai ve izin kayıtlarını, maaş ve kıdem geçmişini, bordroları, ayarları ve FM tercihlerini bu cihazdaki Puantix uygulamasından kalıcı olarak siler. Bu işlem geri alınamaz. Önce JSON yedeği indirmeni öneririz. Başka bir cihaz veya Safari'deki ayrı verileri silmez.</div><button class="btn danger" id="resetAllData" type="button">Tüm verileri sil ve sıfırla</button>`)}
 </section><div class="updateControls"><button class="btn alt mini" id="checkUpdate" type="button">Güncellemeleri denetle</button></div><div class="tiny" style="text-align:center;margin:10px 0 16px">Puantix · Sürüm 1.8.6</div>${helpFAQ()}`)
}

function render(){if(tab==='home')home();else if(tab==='entry')entry();else if(tab==='calendar')calendar();else if(tab==='weekly')weeklyForm();else if(tab==='report')report();else if(tab==='payroll')payroll();else if(tab==='planner')planner();else settings()}
let updateURL='';
async function checkAppUpdate(manual=false){
 try{
  if(!navigator.onLine){if(manual)alert('Güncelleme kontrolü için internet bağlantısı gerekli.');return}
  const response=await fetch('./version.json?ts='+Date.now(),{cache:'no-store'});
  if(!response.ok)throw Error('Sürüm bilgisi alınamadı.');
  const info=await response.json();
  if(!/^\d+\.\d+(?:\.\d+)?$/.test(String(info.version)))throw Error('Sürüm bilgisi geçersiz.');
  const compare=(a,b)=>{let aa=a.split('.').map(Number),bb=b.split('.').map(Number);for(let i=0;i<Math.max(aa.length,bb.length);i++){if((aa[i]||0)!==(bb[i]||0))return (aa[i]||0)-(bb[i]||0)}return 0};
  if(compare(info.version,APP_VERSION)>0){
    updateURL='./?v='+encodeURIComponent(info.version);
    const existing=$('updateNotice');if(existing)existing.remove();
    $('app').insertAdjacentHTML('afterbegin',`<div class="updateNotice" id="updateNotice"><div><strong>Yeni Puantix ${esc(info.version)} hazır</strong><div class="tiny">Güncellemeyi yükle. Kayıtların korunur.</div></div><button class="btn mini" id="applyUpdate">Güncelle</button></div>`);
    const reg=await navigator.serviceWorker?.getRegistration();if(reg)reg.update().catch(()=>{});
  } else if(manual)alert('Puantix '+APP_VERSION+' güncel.');
 }catch(err){if(manual)alert('Güncelleme kontrol edilemedi: '+err.message)}
}
function notify(msg){render();$('app').insertAdjacentHTML('afterbegin',`<div class="alert success">${esc(msg)}</div>`)}
function val(id){return n($(id)?.value)}
function download(data,name,type){let url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function monthObj(key){return db.monthlyAdjustments[key]||(db.monthlyAdjustments[key]={overrides:{},extras:[]})}
// Remember the currently expanded settings section when a year change causes a redraw.
document.addEventListener('toggle',e=>{if(e.target.id==='calendarRecords'&&e.target.isConnected)calendarRecordsOpen=e.target.open;},true);
document.addEventListener('click',e=>{const summary=e.target.closest('summary[data-sec]');if(summary&&tab==='settings')settingsSection=summary.parentElement.open?'':summary.dataset.sec;});
document.addEventListener('click',e=>{let x=e.target.closest('button');if(!x)return;try{
if(x.dataset.exportMonth){exportMonthlyCSV(x.dataset.exportMonth);return}if(x.dataset.printMonth){printMonthlyReport(x.dataset.printMonth);return}if(x.dataset.fmCalendar){view=new Date(parse(x.dataset.fmCalendar).getFullYear(),parse(x.dataset.fmCalendar).getMonth(),1);tab='calendar';render();return}
if(x.id==='toggleAmounts'){amountsVisible=!amountsVisible;applyPrivacy();return}
if(x.id==='applyUpdate'){location.replace(updateURL||('./?v='+APP_VERSION));return}
if(x.id==='checkUpdate'){checkAppUpdate(true);return}
if(x.dataset.wheel){openWheel(x.dataset.wheel);return}if(x.id==='wheelDone'){closeWheel(true);return}if(x.classList.contains('wheelOption')){let host=x.closest('.wheelScroll');host.scrollTop=Number(x.dataset.idx)*WHEEL_ROW;return}
if(x.id==='approveAllFM'){
 const pending=pendingFMChoices();if(!pending.length){alert('Onay bekleyen FM kararı bulunmuyor.');return}
 const payCount=pending.filter(x=>x.mode==='pay').length,leaveCount=pending.length-payCount;
 if(!confirm(`${pending.length} FM kararı onaylanacak: ${payCount} Ücret, ${leaveCount} İzin. Seçili tercihler değiştirilmeyecek. Onaylıyor musun?`))return;
 db.fmChoices=db.fmChoices||{};
 for(const item of pending){const info=fmWeekData(item.week,item.pool),old=fmChoiceForSegment(item.week,item.pool);db.fmChoices[item.id]={...old,mode:item.mode,confirmed:true,referenceDate:old?.referenceDate||info.refDate,baseRate:old?.baseRate??hourlyAt(info.refDate),splitPeriod:true};}
 save();notify(`${pending.length} FM kararı onaylandı (${payCount} Ücret, ${leaveCount} İzin).`);return;
}
if(x.dataset.fmConfirm){
 const id=x.dataset.fmConfirm,parts=id.split('|'),week=parts[0],pool=parts[1];
 if(!validDate(week)||!['ms','sun'].includes(pool)||iso(add(parse(week),7))>iso(today))throw Error('FM kararının haftası henüz tamamlanmadı.');
 const partStart=pool==='sun'?segmentStart(iso(add(parse(week),6))):week;const info=fmWeekData(partStart,pool);if(info.weighted<=1/120)throw Error('Onaylanacak fazla mesai bulunmuyor.');
 db.fmChoices=db.fmChoices||{};const old=fmChoiceForSegment(partStart,pool);db.fmChoices[id]={...old,mode:old?.mode||'pay',confirmed:true,referenceDate:old?.referenceDate||info.refDate,baseRate:old?.baseRate??hourlyAt(info.refDate),splitPeriod:true};
 save();notify('FM kararı onaylandı.');return;
}
if(x.dataset.fmChoice){let id=x.dataset.fmChoice,mode=x.dataset.mode,parts=id.split('|'),week=parts[0],pool=parts[1];if(!validDate(week)||!['ms','sun'].includes(pool)||!['pay','leave'].includes(mode))throw Error('FM seçimi geçersiz.');const partStart=pool==='sun'?segmentStart(iso(add(parse(week),6))):week;if(iso(add(parse(weekly(parse(partStart)).end),1))>iso(today))throw Error('FM değerlendirmesi hesap dönemi tamamlandıktan sonraki gün yapılabilir.');if(mode==='pay'&&fmLedger().allocations.some(a=>a.lotId===id))throw Error('Bu FM hakkından izin kullanılmış. Önce ilgili izin kullanımını silmelisin.');let info=fmWeekData(partStart,pool);if(info.weighted<=0)throw Error('Bu grupta FM bulunmuyor.');db.fmChoices=db.fmChoices||{};let old=fmChoiceForSegment(partStart,pool);db.fmChoices[id]={mode,confirmed:old?.mode===mode&&old.confirmed===true,referenceDate:old?.referenceDate||info.refDate,baseRate:old?.baseRate??hourlyAt(info.refDate),splitPeriod:true};save();notify(`${pool==='sun'?'Pazar':'Pzt–Cmt'} fazla mesaisi ${mode==='leave'?'izin':'ücret'} olarak işaretlendi.`);return}
if(x.dataset.rmfmu){if(confirm('Bu FM izni kullanımını silmek istiyor musun?')){let gone=(db.fmUses||[]).find(u=>u.id===x.dataset.rmfmu);db.fmUses=(db.fmUses||[]).filter(u=>u.id!==x.dataset.rmfmu);if(gone){let r=rec(gone.date);if(r&&!r.work&&!r.annual&&!r.hourly&&!r.holidayWork&&!r.note&&r.holidayType==='none')db.records=db.records.filter(x=>x.date!==gone.date)}save();notify('FM izni kullanımı silindi.')}return}
if(x.dataset.entryDay){if(entryDirty&&!confirm('Kaydedilmemiş değişiklikler var. Bu günden çıkılsın mı?'))return;const current=entryDay||iso(new Date());entryDay=iso(add(parse(current),Number(x.dataset.entryDay)));entryCopyDraft=null;entryDirty=false;render();return}if(x.dataset.tab){tab=x.dataset.tab;entryDay=null;entryCopyDraft=null;render();return}if(x.dataset.step){view=new Date(view.getFullYear(),view.getMonth()+Number(x.dataset.step),1);render();return}if(x.dataset.year){if(tab==='settings'){const active=x.closest('details.settingsDetails')?.querySelector('summary[data-sec]')?.dataset.sec;if(active)settingsSection=active;}reportYear+=Number(x.dataset.year);render();return}if(x.dataset.reportmonth){reportOpen=reportOpen===x.dataset.reportmonth?'':x.dataset.reportmonth;render();return}if(x.dataset.date){entryDay=x.dataset.date;tab='entry';render();return}if(x.dataset.deleteDate){if(confirm('Bu tarihteki kaydı silmek istiyor musun?')){db.records=db.records.filter(r=>r.date!==x.dataset.deleteDate);db.fmUses=(db.fmUses||[]).filter(u=>u.date!==x.dataset.deleteDate);save();notify('Kayıt silindi.')}return}
if(x.id==='dismisslegacy'){db.legacyNotice=false;save();render();return}if(x.id==='openweekly'){tab='weekly';entryDay=iso(new Date());render();return}
if(x.id==='fillWeekdays8'){
 const start=weekStart($('monday').value);let filled=0,skipped=0,holidays=0;
 weeklyDraftUndo=[];
 for(let i=0;i<5;i++){
  const date=iso(add(start,i));if(rec(date)){skipped++;continue}if(holidayInfo(date)){holidays++;continue}
  const hh=$('w'+i+'H'),mm=$('w'+i+'M');if(!hh||!mm)continue;
  const old=(Number(hh.value)*60+Number(mm.value))/60;
  // Kullanıcının kaydetmeden önce elle girdiği bir süreyi de koru.
  if(old>0){skipped++;continue}
  weeklyDraftUndo.push({id:'w'+i,value:old});timeFieldSet('w'+i,8);filled++;
 }
 const undo=$('undoDraftFill');if(undo)undo.classList.toggle('hidden',!filled);
 const info=$('fillWeekdaysInfo');if(info)info.textContent=`${filled} gün 8 saat olarak dolduruldu; ${skipped} kayıtlı/dolu gün ve ${holidays} resmî tatil atlandı. Kaydetmek için “Haftayı kaydet”e dokun.`;
 return;
}
if(x.id==='copyPreviousDay'){
 const date=$('date')?.value;if(!validDate(date)||rec(date)||holidayInfo(date))throw Error('Bu güne kopyalama yapılamaz.');
 const prev=[...db.records].filter(r=>r.date<date&&n(r.work)>0&&r.holidayType==='none').sort((a,b)=>b.date.localeCompare(a.date))[0];
 if(!prev)throw Error('Kopyalanabilecek çalışma kaydı bulunamadı.');
 entryCopyDraft={date,record:{...suggestedDay(date),work:n(prev.work),holidayWork:0,annual:0,hourly:0,note:'',inputMode:prev.inputMode||'net',startTime:prev.startTime||'',endTime:prev.endTime||'',dinner:!!prev.dinner}};
 entryDay=date;entry();return;
}
if(x.id==='undoDraftFill'){
 for(const item of weeklyDraftUndo||[])timeFieldSet(item.id,item.value);
 weeklyDraftUndo=null;x.classList.add('hidden');const info=$('fillWeekdaysInfo');if(info)info.textContent='Toplu doldurma geri alındı; hiçbir kayıt kaydedilmedi.';return;
}
if(x.id==='undoLastSave'){
 if(!lastUndo)return;
 const undo=lastUndo;db.records=undo.records;db.fmUses=undo.fmUses;clearUndo();save();notify('Son kayıt işlemi geri alındı.');return;
}
if(x.id==='saveentry'){
 let r=collectEntry(),fmHours=timeValue('entryFmLeave'),old=entryDay;
 if(!validDate(r.date))throw Error('Geçerli tarih seçin.');
 const priorUses=[...(db.fmUses||[])],priorRecords=[...db.records];
 try{
   // Preserve legacy records, but replace the FM-use event for the edited date.
   db.fmUses=priorUses.filter(u=>u.date!==r.date&&(!old||u.date!==old));
   const balance=fmBalanceOn(r.date);
   if(Math.round(fmHours*60)>Math.round(balance*60))throw Error(`FM izni bakiyesi yetersiz. Kullanılabilir: ${fmt(balance)}. Kayıt yapılmadı.`);
   if(fmHours>0)db.fmUses.push({id:'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),date:r.date,hours:fmHours});
   r.fmLeave=fmHours;
   if(old&&old!==r.date)db.records=db.records.filter(a=>a.date!==old);
   setRecord(r);
   if(fmLedger().errors.length)throw Error('Bu değişiklik başka tarihlerdeki FM izinlerini geçersiz kılıyor. Önce diğer izin kayıtlarını kontrol et.');
   lastUndo={title:'Günlük kayıt kaydedildi.',records:JSON.parse(JSON.stringify(priorRecords)),fmUses:JSON.parse(JSON.stringify(priorUses))};save();entryCopyDraft=null;entryDay=r.date;view=new Date(parse(r.date).getFullYear(),parse(r.date).getMonth(),1);tab='entry';notify('Kayıt kaydedildi. Bu gün açık; başka bir gün için üstteki okları veya yatay kaydırmayı kullanabilirsin.');return;
 }catch(err){db.fmUses=priorUses;db.records=priorRecords;throw err}
}
if(x.id==='deleteentry'){if(confirm('Bu tarihteki kaydı silmek istiyor musun?')){db.records=db.records.filter(r=>r.date!==entryDay);db.fmUses=(db.fmUses||[]).filter(u=>u.date!==entryDay);save();tab='calendar';entryDay=null;notify('Kayıt silindi.')}return}
if(x.id==='saveweek'){
 let start=weekStart($('monday').value),draft=[];
 for(let i=0;i<7;i++){
   let date=iso(add(start,i)),prior=rec(date);
   draft.push({date,work:val('a'+i)>0?0:timeValue('w'+i),annual:val('a'+i),hourly:timeValue('l'+i),fmLeave:timeValue('fml'+i),holidayWork:val('a'+i)>0?0:timeValue('h'+i),holidayType:$('t'+i).value,note:prior?.note||'',inputMode:'net'});
 }
 let prevRecords=[...db.records],prevUses=[...(db.fmUses||[])];
 try{
   const dates=new Set(draft.map(r=>r.date));
   db.fmUses=prevUses.filter(u=>!dates.has(u.date));
   for(let r of draft){
     if(r.fmLeave>0){const balance=fmBalanceOn(r.date);if(Math.round(r.fmLeave*60)>Math.round(balance*60))throw Error(`${dayText(r.date)}: FM izni yetersiz. Kullanılabilir: ${fmt(balance)}.`);db.fmUses.push({id:'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),date:r.date,hours:r.fmLeave})}
     const prev=rec(r.date);if(!prev||n(prev.work)!==r.work||n(prev.annual)!==r.annual||n(prev.hourly)!==r.hourly||n(prev.holidayWork)!==r.holidayWork||(prev.holidayType||'none')!==r.holidayType)setRecord(r);
   }
   if(fmLedger().errors.length)throw Error('Bu değişiklik başka bir FM izni kaydını geçersiz kılıyor.');
   lastUndo={title:'Haftalık kayıt kaydedildi.',records:JSON.parse(JSON.stringify(prevRecords)),fmUses:JSON.parse(JSON.stringify(prevUses))};weeklyDraftUndo=null;save();tab='calendar';view=new Date(start.getFullYear(),start.getMonth(),1);notify('Hafta ve FM izinleri kaydedildi.');return;
 }catch(err){db.records=prevRecords;db.fmUses=prevUses;throw err}
}
if(x.id==='saverights'){let hr=Number($('hourlyRights').value);if(!Number.isFinite(hr)||hr<0||hr>8760)throw Error('Saatlik izin hakkını geçerli bir saat olarak girin.');db.rights[String(reportYear)]={...(db.rights[String(reportYear)]||{}),annual:val('annualRights'),carry:val('annualCarry'),hourly:hr,hourlyCarry:0};save();notify(`${reportYear} yılı izin hakları kaydedildi.`);return}
if(x.id==='savePromotion'){let d=$('promotionDate').value;if(!validDate(d))throw Error('Geçerli terfi tarihi seçin.');db.promotionHistory=(db.promotionHistory||[]).filter(x=>x.from!==d);db.promotionHistory.push({from:d});save();notify('Terfi tarihi kaydedildi; kıdem bu tarihte sıfırlandı.');return}
if(x.dataset.rmpromotion){if(confirm('Bu terfi kaydını silmek istiyor musun? Geçmiş hesaplar etkilenebilir.')){db.promotionHistory=(db.promotionHistory||[]).filter(p=>p.from!==x.dataset.rmpromotion);save();notify('Terfi kaydı silindi.')}return}
if(x.id==='saveRaises'){let jan=$('janRaise').value.trim(),july=$('julyEnabled').checked,jul=$('julRaise').value.trim();if(!jan)throw Error('Ocak zam oranını girin (zam yoksa 0,00).');let result={jan:parseRate(jan)};if(july){if(!jul)throw Error('Temmuz zam oranını girin.');result.jul=parseRate(jul)}db.raises[reportYear]=result;save();notify('Zam oranları kaydedildi.');return}
if(x.id==='saveDoubleMonths'){db.doubleMonths=[...document.querySelectorAll('.doubleChoice:checked')].map(x=>Number(x.value));save();notify('Çift maaş ayları kaydedildi.');return}
if(x.id==='savesalary'){let amount=Number($('salary').value),from=$('salarydate').value;if(!Number.isFinite(amount)||amount<=0||!validDate(from))throw Error('Maaş ve tarihi kontrol edin.');db.salaries=db.salaries.filter(s=>s.from!==from);db.salaries.push({amount,from});save();notify('Maaş kaydedildi.');return}
if(x.dataset.rmsalary){if(confirm('Maaş kaydını sil?')){db.salaries=db.salaries.filter(s=>s.from!==x.dataset.rmsalary);save();render()}return}
if(x.id==='savecutoff'){let v=Number($('defaultcutoff').value);if(!Number.isInteger(v)||v<1||v>28)throw Error('Kapanış günü 1–28 olmalı.');db.defaultCutoff=v;save();notify('Kapanış günü kaydedildi.');return}
if(x.id==='addfixed'){let amount=Number($('fixedAmount').value),name=$('fixedName').value.trim(),from=$('fixedFrom').value;if(!name||!Number.isFinite(amount)||amount<0||!/^\d{4}-\d{2}$/.test(from))throw Error('Kalem adını, tutarını ve ayını kontrol edin.');db.fixed.push({id:`f${Date.now()}${Math.floor(Math.random()*1000)}`,name,amount,type:$('fixedType').value,from,double:$('fixedType').value==='income'&&$('fixedDouble').checked});save();notify('Sabit kalem eklendi.');return}
if(x.dataset.rmfixed){if(confirm('Bu sabit kalemi sil?')){db.fixed=db.fixed.filter(f=>f.id!==x.dataset.rmfixed);save();render()}return}
if(x.id==='saveoverrides'){let o=monthObj(mKey(view));for(let field of document.querySelectorAll('.override')){let v=Number(field.value);if(!Number.isFinite(v)||v<0)throw Error('Geçerli pozitif tutar girin.');o.overrides[field.dataset.fixed]=v}save();notify('Bu aya özel sabit tutarlar kaydedildi.');return}
if(x.id==='addextra'){let name=$('extraName').value.trim(),amount=Number($('extraAmount').value);if(!name||!Number.isFinite(amount)||amount<0)throw Error('Ad ve tutar girin.');monthObj(mKey(view)).extras.push({name,amount,type:$('extraType').value});save();notify('Bu aya özel kalem eklendi.');return}
if(x.dataset.rmextra!==undefined){monthObj(mKey(view)).extras.splice(Number(x.dataset.rmextra),1);save();render();return}
if(x.id==='saveactual'){let v=$('actual').value.trim(),key=mKey(view);if(v==='')delete db.payrollActuals[key];else{let z=Number(v);if(!Number.isFinite(z)||z<0)throw Error('Geçerli tutar girin.');db.payrollActuals[key]=z}save();notify('Bordro tutarı kaydedildi.');return}
if(x.id==='resetAllData'){
 const typed=prompt('DİKKAT: Bu cihazdaki tüm Puantix verileri kalıcı olarak silinecek. Önce JSON yedeğini aldığından emin ol. Devam etmek için SIFIRLA yaz:');
 if(typed===null)return;
 if(typed.trim().toLocaleUpperCase('tr-TR')!=='SIFIRLA'){alert('İşlem iptal edildi. Veriler silinmedi.');return}
 if(!confirm('SON ONAY: Tüm çalışma, izin, maaş, bordro ve ayar kayıtlarını kalıcı olarak silmek istediğine emin misin?'))return;
 // Sadece Puantix'e ait veri anahtarlarını sil; tarayıcının diğer site verilerine dokunma.
 localStorage.removeItem(KEY);
 localStorage.removeItem(OLD);
 db=defaultDB();
 save(); // Boş veri şeması, eski kayıtların yeniden içe aktarılmasını önler.
 today=new Date();view=new Date(today.getFullYear(),today.getMonth(),1);reportYear=today.getFullYear();reportOpen='';entryDay=null;settingsSection='salary';tab='home';
 notify('Puantix verileri sıfırlandı. Yeni kayıt oluşturarak başlayabilirsin.');
 return;
}
if(x.id==='backup'){download(JSON.stringify({...db,exportedAt:new Date().toISOString()},null,2),`Puantix_yedek_${iso(today)}.json`,'application/json');return}
if(x.id==='exportcsv'){let head=['Tarih','OdemeAyi','NormalCalisma','ResmiTatil','YillikIzinGun','SaatlikIzin','FM125','FM150','FM200','FMUcret'];let lines=calculate().items.map(r=>[r.date,r.paymentMonth,r.work,r.h,r.annual,r.hourly,r.a,r.b,r.h,r.total].map(v=>typeof v==='number'?v.toFixed(2).replace('.',','):v).join(';'));download('\ufeff'+[head.join(';'),...lines].join('\r\n'),'Puantix_rapor.csv','text/csv;charset=utf-8');return}
}catch(err){alert(err.message)}});
document.addEventListener('input',e=>{if(e.target.id==='faqSearch'){let q=e.target.value.toLocaleLowerCase('tr-TR').trim(),count=0;document.querySelectorAll('.faqItem').forEach(el=>{let show=!q||el.dataset.search.includes(q);el.style.display=show?'':'none';if(show)count++});document.querySelectorAll('.faqGroup').forEach(el=>{el.style.display=[...el.querySelectorAll('.faqItem')].some(x=>x.style.display!=='none')?'':'none'});let empty=$('faqEmpty');if(empty)empty.style.display=count?'none':'';}if(['startTime','endTime','dinner','holidayType'].includes(e.target.id))entryPreview();if(e.target.id==='annual')updateAnnualWarning();if(e.target.id==='date')updateFmWarning();if(['planStart','planEnd','planDinner','planHoliday'].includes(e.target.id))planPreview()});
document.addEventListener('change',e=>{let x=e.target;try{if(x.id==='date')updateFmWarning();if(x.id==='annual'){annualPicked('annual');updateAnnualWarning()}if(/^a[0-6]$/.test(x.id))annualPicked(x.id);if(['startTime','endTime','dinner'].includes(x.id)&&$('annual')?.value==='1'){$('annual').value='0';updateAnnualWarning()}if(x.id==='entryMode'){let mode=x.value;if(mode==='clock'&&$('annual')?.value==='1'){$('annual').value='0';updateAnnualWarning()}$('entryNet').classList.toggle('hidden',mode!=='net');$('entryClock').classList.toggle('hidden',mode!=='clock');entryPreview()}if(x.id==='cutoff'){let k=Number(x.value);if(!Number.isInteger(k)||k<1||k>28)throw Error('1–28 arasında kapanış günü girin.');db.cutoffs[mKey(view)]=k;save();render()}if(x.id==='date'){entryCopyDraft=null;entryDay=x.value;entryDirty=false;render()}if(x.id==='monday'){weeklyDraftUndo=null;entryDay=iso(weekStart(x.value));weeklyForm()}if(x.id==='restore'){let file=x.files?.[0];if(!file)return;file.text().then(raw=>{let v=JSON.parse(raw);if(v.version===1)v=migrate(v);if(v.version!==2||!Array.isArray(v.records)||!Array.isArray(v.salaries)||typeof v.rights!=='object')throw Error('Yedek biçimi geçersiz.');if(!confirm('Mevcut verilerin üzerine yedek yüklensin mi?'))return;db={...defaultDB(),...v,fixed:v.fixed||[],monthlyAdjustments:v.monthlyAdjustments||{},payrollActuals:v.payrollActuals||{},seniorityHistory:v.seniorityHistory||[],hireDate:v.hireDate||'',promotionHistory:v.promotionHistory||[],raises:v.raises||{},doubleMonths:v.doubleMonths||[],fmChoices:v.fmChoices||{},fmUses:v.fmUses||[],excuseRights:v.excuseRights||{}};save();tab='home';notify('Yedek yüklendi.');}).catch(err=>alert(err.message))}}catch(err){alert(err.message)}});
// Günlük kayıt: dokununca tarih seçici aynen çalışır; yatay parmak hareketi gün değiştirir.
let entryTouch=null;
document.addEventListener('touchstart',e=>{
 const panel=e.target.closest?.('.entrySwipePanel');if(tab!=='entry'||!panel||e.touches.length!==1){entryTouch=null;return}
 if(e.target.closest('input,select,textarea,button,.wheelLayer,[contenteditable]')){entryTouch=null;return}
 const t=e.touches[0];entryTouch={x:t.clientX,y:t.clientY};
},{passive:true});
document.addEventListener('touchend',e=>{
 if(!entryTouch||tab!=='entry'){entryTouch=null;return}
 const t=e.changedTouches[0],dx=t.clientX-entryTouch.x,dy=t.clientY-entryTouch.y;entryTouch=null;
 if(Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.5)return;
 if(entryDirty&&!confirm('Kaydedilmemiş değişiklikler var. Bu günden çıkılsın mı?'))return;
 const current=entryDay||iso(new Date());entryDay=iso(add(parse(current),dx<0?1:-1));entryCopyDraft=null;entryDirty=false;render();
},{passive:true});
document.addEventListener('input',e=>{if(tab==='entry'&&e.target.closest?.('.entrySwipePanel')&&e.target.id!=='date')entryDirty=true});
document.addEventListener('change',e=>{if(tab==='entry'&&e.target.closest?.('.entrySwipePanel')&&e.target.id!=='date')entryDirty=true});
// Açılış sırasında bir hata olursa kayıtları silmeden anlaşılır bir uyarı göster.
try{render()}catch(err){console.error('Puantix başlangıç hatası:',err);const root=$('app');if(root)root.innerHTML='<section class="panel"><h2>Puantix açılamadı</h2><p>Uygulama açılırken bir hata oluştu. Verilerini korumak için Safari site verilerini temizleme veya uygulamayı silme.</p><p>İnternet bağlantını kontrol ederek sayfayı yeniden aç. Sorun sürerse hata mesajıyla destek iste.</p></section>'}
if('serviceWorker' in navigator){
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=1.8.6',{updateViaCache:'none'}).then(reg=>reg.update()).catch(err=>console.warn('Puantix önbellek güncellenemedi:',err)));
}

window.addEventListener('load',()=>checkAppUpdate(false));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkAppUpdate(false)});
