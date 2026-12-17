'use strict';
/* ===================== V3c — NUTRITION : garde-fou du deficit, proteines par repas, scanner, montre, export IA (dec. 2026) =====================
   N1 Garde-fou : perte > 1 % du poids par semaine, ou fatigue qui dure avec un deficit
      de perte de poids -> carte qui propose de reduire le deficit (l'utilisateur choisit).
      Reperes : Helms, Aragon, Fitschen, JISSN 2014 (0,5 a 1 %/sem, deficit modere).
   N2 Proteines par repas : repere 0,4 g/kg de poids par prise (Helms 2014 : 0,4-0,5 g/kg).
   N3 Scanner : la bibliotheque est deposee avec l'appli et chargee a la demande
      (avant : telechargee depuis internet a chaque ouverture, 375 Ko).
   N4 Calories de la montre : bouton « Coller » (raccourci iPhone qui copie le chiffre).
   N5 Export IA : section recuperation (check-in, sommeil) + ressenti et sangles. */

/* ---------- N1 ---------- */
function v3Garde(){
  const s = app.db.settings, p = calculNutritionProfil(); if(!p) return null;
  const rythme = Number(s.objectifRythme);
  const perte = (s.objectifRythme!=null && s.objectifRythme!=='' && rythme<0) || (Number(s.objectifPoids) && Number(s.objectifPoids) < p.poids);
  if(!perte) return null;
  const ps = (app.db.pesees||[]).slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0));
  const rate = weightRatePerWeek(ps);                 // kg/sem (negatif = perte)
  const pctSem = (rate!=null && p.poids) ? -rate/p.poids*100 : null;
  const f = v3Fatigue();
  const raisons = [];
  if(pctSem!=null && pctSem>1) raisons.push(`tu perds ${v2n(Math.round(-rate*10)/10)} kg par semaine, soit ${v2n(Math.round(pctSem*10)/10)} % de ton poids (repère : 0,5 à 1 %)`);
  if(f.dure) raisons.push(`ton check-in est bas ${f.bas} jours sur 7`);
  if(!raisons.length) return null;
  const vu = s.v3GardeVu; if(vu && daysBetweenISO(vu, todayISO())<7) return null;
  return {raisons, sport: !!s.ajouterCaloriesSport, rythme: (s.objectifRythme!=null && s.objectifRythme!=='') ? Math.abs(rythme) : null};
}
Object.assign(app, {
  renderV3Garde(){
    const anc = document.getElementById('nutri-nudge'); if(!anc) return;
    const old = document.getElementById('v3-garde'); if(old) old.remove();
    if((this._nutriDate||todayISO())!==todayISO()) return;
    const g = v3Garde(); if(!g) return;
    const btns = [];
    if(g.rythme!=null && g.rythme>0.4) btns.push(`<button type="button" class="btn btn-primary btn-sm" onclick="app.v3Rythme(0.4)">Passer à 0,4 kg / semaine</button>`);
    if(!g.sport) btns.push(`<button type="button" class="btn btn-secondary btn-sm" onclick="app.toggleSportBudget(true); app.v3GardeVu()">Ajouter le sport au budget</button>`);
    anc.insertAdjacentHTML('beforebegin', `<div class="card v3-garde" id="v3-garde"><b>⚠ Déficit à revoir</b>
      <p>${(x=>x.charAt(0).toUpperCase()+x.slice(1))(g.raisons.map(escapeHtml).join(' et '))}. Un déficit trop grand fait perdre du muscle et freine la récupération.</p>
      <div class="v3-garde-b">${btns.join('')}<button type="button" class="v2-act faint" onclick="app.v3GardeVu()"><span>Plus tard</span></button></div></div>`);
  },
  v3Rythme(v){
    this.setNutriField('objectifRythme', String(v));
    this.v3GardeVu(); toast('Rythme : '+v2n(v)+' kg par semaine');
  },
  v3GardeVu(){ this.db.settings.v3GardeVu = todayISO(); saveDBOrWarn(this.db); this.renderNutrition(); },
});

/* ---------- N2 ---------- */
function v3ProtRepas(){ const p = latestPoidsKg ? latestPoidsKg() : null; return p ? Math.round(p*0.4) : null; }
const _v3Meals = app.renderNutriMeals, _v3Nutri = app.renderNutrition;
Object.assign(app, {
  renderNutrition(){ const r = _v3Nutri.apply(this, arguments); try{ this.renderV3Garde(); }catch(e){} return r; },
  renderNutriMeals(date){
    const r = _v3Meals.apply(this, arguments);
    const cible = v3ProtRepas(); if(!cible) return r;
    date = date || this._nutriDate || todayISO();
    document.querySelectorAll('#nutri-meals .v2-meal').forEach(card=>{
      const b = card.querySelector('.v2-dots'); const m = b && (b.getAttribute('onclick')||'').match(/v2MealMenu\('([^']+)'\)/); if(!m) return;
      const e = this.db.journalAlimentaire.filter(x=>x.date===date && x.mealId===m[1]); if(!e.length) return;
      const prot = Math.round(e.reduce((s,x)=> s+(Number(x.prot)||0), 0));
      const badge = card.querySelector('.prog-badge');
      if(badge && !card.querySelector('.v3-prot')) badge.insertAdjacentHTML('afterend', `<span class="v3-prot ${prot>=cible?'ok':''}" title="Repère : ${cible} g de protéines par repas">P ${prot} g</span>`);
    });
    return r;
  },
});

/* ---------- N3 : scanner charge a la demande ---------- */
function v3ChargerScanner(){
  if(typeof Html5Qrcode!=='undefined') return Promise.resolve();
  if(window._v3ScanP) return window._v3ScanP;
  const v = (typeof IRON_LIB!=='undefined' && IRON_LIB['html5-qrcode.min.js']) || '1';
  return (window._v3ScanP = new Promise((ok, ko)=>{
    const s = document.createElement('script'); s.src = 'html5-qrcode.min.js?v='+v;
    s.onload = ()=>ok(); s.onerror = ()=>{ window._v3ScanP = null; ko(new Error('scanner')); };
    document.head.appendChild(s);
  }));
}
const _v3Scan = app.startBarcodeScan;
app.startBarcodeScan = function(target){
  v3ChargerScanner().then(()=>_v3Scan.call(this, target)).catch(()=>toast('Scanner indisponible : vérifie ta connexion'));
};

/* ---------- N4 : coller les calories de la montre ---------- */
const _v3LogN = app.renderLog;
app.renderLog = function(){
  _v3LogN.call(this);
  const inp = document.querySelector('#log-body input[onchange^="app.updateCaloriesMontre"]');
  if(!inp || inp.parentElement.querySelector('.v3-coller') || !(navigator.clipboard && navigator.clipboard.readText)) return;
  inp.insertAdjacentHTML('afterend', '<button type="button" class="btn btn-secondary btn-sm v3-coller" onclick="app.v3CollerKcal()">📋 Coller depuis le raccourci</button>');
};
app.v3CollerKcal = async function(){
  try{
    const t = await navigator.clipboard.readText();
    const m = String(t).replace(/\s/g,'').replace(',', '.').match(/\d+(\.\d+)?/);
    const n = m ? Math.round(Number(m[0])) : NaN;
    if(!(n>0 && n<5000)){ toast('Aucun nombre de calories dans le presse-papiers'); return; }
    this.updateCaloriesMontre(String(n)); this.renderLog(); toast(n+' kcal collées');
  }catch(e){ toast('Collage refusé par l’iPhone : touche « Autoriser le collage »'); }
};

/* ---------- N5 : export IA ---------- */
function v3IaRecup(L, since, today){
  const cs = (app.db.checkins||[]).filter(c=>c.date>=since && c.date<=today);
  L.push('', 'RÉCUPÉRATION (check-in quotidien : sommeil, énergie, courbatures notés de 1 = mauvais à 3 = bon ; courbatures 1 = fortes)');
  if(!cs.length){ L.push('- (aucun check-in sur la période)'); return; }
  const moy = k => (cs.reduce((s,c)=>s+(Number(c[k])||0),0)/cs.length).toFixed(1).replace('.', ',');
  const bas = cs.filter(c=>app.checkinScore(c)<=5).length;
  const h = cs.filter(c=>c.heures!=null);
  L.push(`- ${cs.length} check-ins ; moyennes : sommeil ${moy('sommeil')}, énergie ${moy('energie')}, courbatures ${moy('courbatures')} ; ${bas} jours avec récupération basse`);
  if(h.length) L.push(`- Sommeil déclaré : ${(h.reduce((s,c)=>s+c.heures,0)/h.length).toFixed(1).replace('.', ',')} h par nuit en moyenne (${h.length} nuits)`);
}
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3c-nutrition.js']='4f0100a0f5';
