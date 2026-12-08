/* ---------- v1.15: 3-day free trial, then one-time unlock through Google Play ---------- */
const PRODUCT_ID="stickwork_full";          /* must match the one-time product id in Play Console */
const TRIAL_MS=3*24*60*60*1000;
const PLAY_BILLING="https://play.google.com/billing";
let unlocked=false,priceText="";
function trialInfo(){
  let t=jget("sw_trial",null);const now=Date.now();
  if(!t||!t.start){t={start:now,seen:now};jset("sw_trial",t)}
  if(now>t.seen){t.seen=now;jset("sw_trial",t)}           /* winding the clock back does not add time */
  const left=t.start+TRIAL_MS-Math.max(now,t.seen);
  return {left,on:left>0};
}
const OWNER_HASH="9f60faeaabed1900654af686ee7163d361c0cf87924ff64478b487a2f2bba1ae";            /* SHA-256 of the owner code; the code itself is never stored in the app */
const isOwner=()=>jget("sw_owner",false)===true;
const hasFull=()=>isOwner()||unlocked||jget("sw_full",false)===true||trialInfo().on;
async function ownerUnlock(){
  const c=prompt("Owner code");if(!c)return;
  const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(c.trim()));
  const hx=[...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,"0")).join("");
  if(hx===OWNER_HASH){jset("sw_owner",true);payBadge();renderHome(homeTab);say("Owner unlock on for this device.")}else say("That code is not right.");
}
{let n=0,t=0;$("ver").addEventListener("click",()=>{const now=Date.now();n=now-t<1500?n+1:1;t=now;if(n>=7){n=0;isOwner()?(jset("sw_owner",false),payBadge(),say("Owner unlock off for this device.")):ownerUnlock()}})}
async function dgs(){
  if(!("getDigitalGoodsService" in window))return null;
  try{return await window.getDigitalGoodsService(PLAY_BILLING)}catch(e){return null}
}
async function checkPurchase(){
  const s=await dgs();if(!s)return;
  try{
    const p=await s.listPurchases();
    unlocked=p.some(x=>x.itemId===PRODUCT_ID);
    jset("sw_full",unlocked);                               /* Play is the source of truth, refunds relock */
    const d=await s.getDetails([PRODUCT_ID]);
    if(d&&d[0])priceText=new Intl.NumberFormat(undefined,{style:"currency",currency:d[0].price.currency}).format(d[0].price.value);
  }catch(e){}
  payBadge();
}
async function buyFull(){
  const s=await dgs();
  if(!s){say("Buying works in the Stickwork app from Google Play.");return}
  try{
    const req=new PaymentRequest([{supportedMethods:PLAY_BILLING,data:{sku:PRODUCT_ID}}],{total:{label:"Total",amount:{currency:"INR",value:"0"}}});
    const res=await req.show();
    await res.complete("success");
    unlocked=true;jset("sw_full",true);closePanel();payBadge();renderHome(homeTab);
    say("Thank you! Everything in Stickwork is now unlocked.");
  }catch(e){say("Purchase not completed.")}
}
const FULL_LIST=["All 5 levels of lessons (Elementary to Expert)","Rudiments and the Drills track","Daily workout","Perform mode with star ratings","Open MIDI, MuseScore, Guitar Pro and audio files","Write and edit notation, MIDI export","Chords and sargam to drums","Practice calendar and review list"];
function showPaywall(what){
  const inApp="getDigitalGoodsService" in window;
  panel(`<h2>Unlock Stickwork</h2><p>${what?esc(what)+" is part of the full app. ":""}Your 3-day free trial has ended. One payment unlocks everything, for good. No subscription.</p>
  <ul style="margin:8px 0 14px 18px;line-height:1.7">${FULL_LIST.map(x=>`<li>${x}</li>`).join("")}</ul>
  <p class="mutey">Still free: Beginner lessons, free play, Listen, Learn and Play modes, progress and settings.</p>
  <div class="btns">${inApp?`<button class="btn main" id="payBuy">Unlock${priceText?" for "+priceText:""}</button><button class="btn" id="payRestore">Restore purchase</button>`:`<span class="mutey">Install Stickwork from Google Play to unlock.</span>`}<button class="btn" id="payClose">Not now</button></div>`);
  $("payClose").onclick=closePanel;
  if(inApp){$("payBuy").onclick=buyFull;$("payRestore").onclick=async()=>{await checkPurchase();if(unlocked){closePanel();renderHome(homeTab);say("Purchase restored.")}else say("No purchase found on this Google account.")}}
}
const gate=(fn,what,need=()=>true)=>function(...a){if(need(...a)&&!hasFull()){showPaywall(typeof what==="function"?what(...a):what);return}return fn.apply(this,a)};
const lockedLesson=les=>!!les&&(les.lv>0||RUD.includes(les)||DRL.includes(les));
showCoach=gate(showCoach,les=>RUD.includes(les)?"Rudiments":DRL.includes(les)?"Drills":"This level",lockedLesson);
openLesson=gate(openLesson,"This lesson",les=>lockedLesson(LES.find(x=>x.id===les.id)||RUD.find(x=>x.id===les.id)||DRL.find(x=>x.id===les.id)||les));
showWorkout=gate(showWorkout,"The daily workout");
showWrite=gate(showWrite,"The notation editor");
openEditor=gate(openEditor,"The notation editor");
showChords=gate(showChords,"Chords to drums");
openChart=gate(openChart,"Chord charts");
loadScore=gate(loadScore,"Your saved scores");
downloadMidi=gate(downloadMidi,"MIDI export");
showOverview=gate(showOverview,"The practice calendar");
setPerf=gate(setPerf,"Perform mode",on=>!!on);
{const oc=$("mid").onchange;$("mid").onchange=e=>{if(!hasFull()){showPaywall("Opening files");if(e.target)e.target.value="";return}return oc(e)};
 $("mid").addEventListener("click",e=>{if(!hasFull()){e.preventDefault();showPaywall("Opening files")}},true);}
function payBadge(){
  let b=$("payBadge");
  if(!b){b=document.createElement("button");b.id="payBadge";b.className="btn";b.style.cssText="margin-right:6px;font-size:13px";b.onclick=()=>showPaywall("");document.querySelector(".topR").prepend(b)}
  if(isOwner()||unlocked||jget("sw_full",false)===true){b.hidden=true;return}
  const t=trialInfo();b.hidden=false;
  b.textContent=t.on?`Free trial: ${Math.max(1,Math.ceil(t.left/36e5))}h left`:"Unlock full app";
}
payBadge();setInterval(payBadge,60000);checkPurchase();
