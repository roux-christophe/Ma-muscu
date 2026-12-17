'use strict';
/* ===================== V2j — TEST DE MAX GUIDE (dec. 2026) =====================
   Bouton « Tester mes maxs » (Reglages > Mes maxs, et carte du plan en fin de
   cycle). Estime le max a partir des dernieres series (table RPE de
   Tuchscherer / RTS), propose l'echauffement puis 3 essais adaptes au
   ressenti, et enregistre le resultat dans Mes maxs + l'historique. */
// % du max pour N repetitions a l'echec (table RTS, 1 a 10) ; au-dela : Epley.
const V2J_PCT = [0, 100, 95.5, 92.2, 89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9];
function v2jPct(repsEquiv){
  const n = Math.max(1, Math.round(repsEquiv));
  return n<=10 ? V2J_PCT[n] : 100/(1+n/30);
}
function v2jRpeSemaine(s){
  const prog = PROGRAMS.find(p=>p.id===s.programmeId);
  if(!prog || !prog.semaines) return null;
  const w = semaineAtDate(prog.id, s.date), sem = w && prog.semaines[w-1];
  if(!sem || !sem.rpe) return null;
  const nums = (String(sem.rpe).match(/\d+(?:[.,]\d+)?/g)||[]).map(x=>Number(x.replace(',','.')));
  return nums.length ? Math.max(...nums) : null;
}
// Meilleur max estime sur les 8 dernieres semaines (series de 1 a 10 reps).
function v2jEstimation(lift){
  const cible = normalize(lift), depuis = addDaysISO(todayISO(), -56);
  let best = null;
  app.db.seances.forEach(s=>{
    if(!s.exercices || s.date<depuis) return;
    const rpeSem = v2jRpeSemaine(s);
    s.exercices.forEach(e=>{
      if(normalize(e.exercice)!==cible) return;
      (e.series||[]).forEach(se=>{
        const kg = Number(se && se.poids), r = Number(se && se.reps);
        if(!(kg>20) || !(r>=1 && r<=10)) return;
        const rpe = rpeSem!=null ? Math.min(10, Math.max(6, rpeSem)) : 10;   // hors plan : suppose a l'echec (prudent)
        const est = kg / (v2jPct(r + (10-rpe))/100);
        if(!best || est>best.kg) best = {kg:est, poids:kg, reps:r, rpe, date:s.date, rpeConnu: rpeSem!=null};
      });
    });
  });
  return best;
}
// Palier de la barre (Reglages de l'exercice, partage avec les seances) : sans disques de 1,25 kg, 5 kg.
function v2jPas(lift){ return lift ? v2Reglage(lift).palier : 2.5; }
function v2jArrondi(kg, lift){ const p = v2jPas(lift); return Math.max(20, Math.round(kg/p)*p); }
function v2jPlan(lift, E){
  const barre = lift!=='Soulevé de terre';
  const ech = [];
  if(barre) ech.push({kg:20, reps:10, repos:'1 min', note:'barre à vide'});
  [[0.40,5,'1 min'],[0.55,3,'1–2 min'],[0.70,2,'2 min'],[0.80,1,'2–3 min'],[0.87,1,'3 min']].forEach(([p,r,rep])=>{
    const kg = v2jArrondi(E*p, lift);
    if(!ech.length || kg>ech[ech.length-1].kg) ech.push({kg, reps:r, repos:rep});
  });
  return ech;
}
// Seance dediee : Musculation libre n°2, intitulee « Test de max » (une par jour).
(function(){ const fp = PROGRAMS.find(p=>p.id===FREE_MUSCU_PROGRAM_ID); if(fp && !fp.seances.some(x=>x.numero===2)) fp.seances.push({numero:2, nom:'Test de max', type:'muscu', exercices:[]}); })();
function v2jSeance(creer){
  const today = todayISO();
  let L = app.db.seances.find(s=>s.programmeId===FREE_MUSCU_PROGRAM_ID && s.seanceNumero===2 && s.date===today);
  if(!L && creer){ L = {id:uid(), programmeId:FREE_MUSCU_PROGRAM_ID, seanceNumero:2, date:today, notes:'', isEdit:false, testMax:true, startedAt:null, intensite:8, dureeMin:null, circuitAbdosDureeMin:null, exercices:[]}; app.db.seances.push(L); }
  return L;
}
function v2jAjouterSerie(lift, serie){
  const L = v2jSeance(true);
  if(!L.startedAt && !L.endedAt) L.startedAt = Date.now();
  let ex = L.exercices.find(e=>e.exercice===lift);
  if(!ex){ ex = {exercice:lift, series:[]}; L.exercices.push(ex); }
  ex.series.push(serie);
  if(app.currentLog && app.currentLog.id===L.id) app.currentLog = JSON.parse(JSON.stringify(L));
  saveDBOrWarn(app.db);
}
const V2J_SECU = {
  'Squat':'Barres de sécurité réglées juste sous la profondeur du squat.',
  'Développé couché':'Pareur obligatoire. Sans pareur, arrête-toi après l’essai 2.',
  'Soulevé de terre':'Dos gainé du début à la fin : s’il s’arrondit, l’essai ne compte pas.',
  'Développé militaire':'Gainage et fessiers serrés : pas de cambrure excessive pour finir la répétition.',
};
Object.assign(app, {
  v2jOuvrir(){
    clearInterval(this._v2jTimer);
    const maxs = this.db.settings.maxs || {};
    const rows = MAX_LIFTS.map(l=>{
      const est = v2jEstimation(l.nom), cur = maxs[l.nom];
      const info = est ? `Estimé ≈ ${v2n(v2jArrondi(est.kg, l.nom))} kg <small>(${v2n(est.poids)} × ${est.reps}${est.rpeConnu?' à RPE '+v2n(est.rpe):''}, ${new Date(est.date+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'})})</small>` : '<small>Pas de série récente : saisis ton max actuel pour démarrer.</small>';
      return `<button type="button" class="v2j-lift" onclick="app.v2jChoisir('${l.slug}')"><span><b>${escapeHtml(l.nom)}</b><span class="v2j-sub">Max enregistré : ${cur?v2n(cur)+' kg':'—'}</span><span class="v2j-sub">${info}</span></span><i>›</i></button>`;
    }).join('');
    const Ls = v2jSeance(false), fait = Ls ? Ls.exercices.map(e=>e.exercice) : [];
    const enCours = (Ls && !Ls.endedAt && fait.length) ? `<div class="v2-note good"><b>Séance Test de max en cours</b> : ${fait.map(escapeHtml).join(', ')}.<button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;width:100%;" onclick="app.v2jTerminer()">Terminer la séance</button></div>` : '';
    v2Sheet('Tester mes maxs', `${enCours}<p class="v2-p">Choisis le mouvement. L’appli te donne l’échauffement et les charges à tenter, puis s’adapte à ton ressenti après chaque essai.</p>
      <div class="v2j-list">${rows}</div>
      <p class="small-note" style="margin-top:10px;">À faire reposé (fin de semaine allégée ou début de cycle). Un mouvement lourd par séance, ou développé couché puis soulevé de terre en dernier.</p>`);
  },
  v2jChoisir(slug){
    const l = MAX_LIFTS.find(x=>x.slug===slug); if(!l) return;
    const est = v2jEstimation(l.nom), cur = (this.db.settings.maxs||{})[l.nom];
    const E = est ? est.kg : (cur || null);
    if(!E){ toast('Saisis d’abord ton max actuel dans Mes maxs'); return; }
    this._v2j = {lift:l.nom, E, essais:[], prochain: v2jArrondi(E*0.92, l.nom), fini:false, echKg:{}, conseil:''};
    this.v2jRendre();
  },
  // Palier choisi dans le test : enregistre pour l'exercice (seances et % du plan compris).
  v2jSetPas(p){
    const T = this._v2j; if(!T) return;
    const s = this.db.settings; s.exoReglages = s.exoReglages || {};
    s.exoReglages[T.lift] = Object.assign({}, s.exoReglages[T.lift], {palier:p});
    saveDBOrWarn(this.db);
    T.prochain = Math.max(20, Math.round(T.prochain/p)*p);
    this.v2jRendre();
  },
  v2jKg(v){ const T = this._v2j; const n = Number(String(v).replace(',', '.')); if(T && n>0) T.prochain = n; },
  v2jPlus(sens){ const T = this._v2j; if(!T) return; T.prochain = Math.max(20, T.prochain + sens*v2jPas(T.lift)); this.v2jRendre(); },
  v2jEchKg(i, v){ const T = this._v2j; const n = Number(String(v).replace(',', '.')); if(T && n>0) T.echKg[i] = n; },
  v2jRendre(){
    const T = this._v2j; if(!T) return;
    const ech = v2jPlan(T.lift, T.E), cur = (this.db.settings.maxs||{})[T.lift], pas = v2jPas(T.lift);
    const reussis = T.essais.filter(a=>a.ok);
    const max = reussis.length ? Math.max(...reussis.map(a=>a.kg)) : null;
    const histo = T.essais.map((a,i)=>`<div class="v2j-row ${a.ok?'ok':'ko'}"><span>Essai ${i+1}</span><b>${v2n(a.kg)} kg × 1</b><em>${a.ok?(a.facile?'Réussi, facile':'Réussi, dur'):'Raté'}</em></div>`).join('');
    let bas;
    if(!T.fini){
      const n = T.essais.length+1;
      const note = T.conseil || 'Charge sûre, environ 92 % de ton estimation : elle doit passer proprement.';
      bas = `<div class="v2j-essai"><div class="v2j-h">Essai ${n} · charge proposée</div>
        <div class="v2j-kgedit"><button type="button" class="v2j-pm" aria-label="Moins ${v2n(pas)} kg" onclick="app.v2jPlus(-1)">−</button><input type="number" inputmode="decimal" class="v2j-kgin" aria-label="Charge de l’essai ${n} en kg" value="${T.prochain}" onchange="app.v2jKg(this.value)"><span>kg</span><button type="button" class="v2j-pm" aria-label="Plus ${v2n(pas)} kg" onclick="app.v2jPlus(1)">+</button></div>
        <div class="small-note">${note} Modifie la charge si besoin. Repos 3 à 5 min avant.</div>
        <button type="button" class="btn btn-secondary v2j-repos" onclick="app.v2jRepos(240)">⏱ Lancer 4 min de repos</button><div id="v2j-chrono" class="v2j-chrono"></div>
        <div class="v2j-btns"><button type="button" class="btn btn-primary" onclick="app.v2jResultat(true,true)">Réussi, facile<small>vitesse correcte, RPE 8–9</small></button>
        <button type="button" class="btn btn-secondary" onclick="app.v2jResultat(true,false)">Réussi, dur<small>lent ou à la limite, RPE 9,5–10</small></button>
        <button type="button" class="btn btn-secondary v2j-rate" onclick="app.v2jResultat(false)">Raté ou technique cassée</button></div>
        ${T.essais.length?`<button type="button" class="btn ${T.stopConseille?'btn-primary':'btn-secondary'}" style="margin-top:10px;width:100%;" onclick="app.v2jStop()">Terminer ce mouvement${max?' · max '+v2n(max)+' kg':''}</button>`:''}</div>`;
    } else {
      bas = max ? `<div class="v2j-fin"><div class="v2j-h">Ton nouveau max</div><div class="v2j-kg">${v2n(max)} kg</div>
        <div class="small-note">${cur!=null && T.ancien!=null?(max>T.ancien?`+${v2n(max-T.ancien)} kg par rapport à ton ancien max (${v2n(T.ancien)} kg).`:(max<T.ancien?`En dessous de ton ancien max (${v2n(T.ancien)} kg) : fatigue ou déficit calorique, garde la valeur réussie aujourd’hui pour programmer juste.`:'Identique à ton ancien max.')):''}</div>
        <div class="v2j-ok">${T.annule ? 'Max non enregistré : ton ancien max est conservé.' : `✓ Enregistré dans Mes maxs${T.ancien?' (avant : '+v2n(T.ancien)+' kg)':''}`}${T.annule?'':` <a href="#" onclick="event.preventDefault(); app.v2jAnnulerMax()">Annuler</a>`}</div>
        <button type="button" class="btn btn-secondary" style="margin-top:12px;" onclick="app.v2jReprendre()">Reprendre les essais</button>
        <button type="button" class="btn btn-secondary" style="margin-top:8px;" onclick="app.v2jOuvrir()">Tester un autre mouvement</button>
        <button type="button" class="btn btn-primary" style="margin-top:8px;" onclick="app.v2jTerminer()">Terminer la séance</button></div>`
        : `<div class="v2j-fin"><div class="v2j-h">Aucun essai réussi</div><div class="small-note">Ce n’est pas le jour : garde ton max actuel et reteste après quelques jours de repos.</div><button type="button" class="btn btn-secondary" style="margin-top:12px;" onclick="app.v2jReprendre()">Reprendre les essais</button><button type="button" class="btn btn-secondary" style="margin-top:8px;" onclick="app.v2jOuvrir()">Tester un autre mouvement</button><button type="button" class="btn btn-primary" style="margin-top:8px;" onclick="app.v2jTerminer()">Terminer la séance</button></div>`;
    }
    const seg = [2.5, 5].map(p=>`<button type="button" class="${p===pas?'active':''}" onclick="app.v2jSetPas(${p})">${p===2.5?'2,5 kg':'5 kg'}<small>${p===2.5?'disques de 1,25':'pas de 1,25'}</small></button>`).join('');
    v2Sheet('Test de max · '+T.lift, `<div class="v2j-cible">Objectif : <b>${v2n(v2jArrondi(T.E, T.lift))}–${v2n(v2jArrondi(T.E*1.025, T.lift))} kg</b><small>Estimation d’après tes dernières séries${cur?' · max enregistré : '+v2n(T.ancien!=null?T.ancien:cur)+' kg':''}. Le max retenu est la répétition la plus lourde réussie proprement.</small></div>
      <div class="v2j-sec">Plus petit écart de charge sur la barre</div><div class="v2-seg v2j-seg">${seg}</div>
      <div class="v2-note warn" style="margin-top:10px;">⚠ ${V2J_SECU[T.lift]||''}</div>
      <div class="v2j-sec">Échauffement <small>· charges modifiables</small></div>
      <div class="v2j-ech">${ech.map((s,i)=>{ const kg = T.echKg[i]!=null ? T.echKg[i] : s.kg, fait = T.ech && T.ech[i];
        return `<label class="v2j-row"><input type="checkbox" ${fait?'checked disabled':''} aria-label="Échauffement ${i+1} fait" onchange="app.v2jEch(${i}, this)"><span class="v2j-echkg"><input type="number" inputmode="decimal" class="v2j-in" value="${kg}" ${fait?'disabled':''} aria-label="Charge de l’échauffement ${i+1} en kg" onchange="app.v2jEchKg(${i}, this.value)"> kg × ${s.reps}</span><em>${s.note?s.note+' · ':''}repos ${s.repos}</em></label>`; }).join('')}</div>
      <div class="small-note">Séries d’échauffement rapides et propres, jamais difficiles : elles préparent, elles ne fatiguent pas.</div>
      <div class="v2j-sec">Essais</div>${histo}${bas}`);
  },
  v2jEch(i, el){
    const T = this._v2j; if(!T || !el.checked) return;
    const s = v2jPlan(T.lift, T.E)[i]; if(!s) return;
    T.ech = T.ech || {}; if(T.ech[i]) return;
    T.ech[i] = true; el.disabled = true;
    const kg = T.echKg[i]!=null ? T.echKg[i] : s.kg;
    const inp = el.closest('.v2j-row') && el.closest('.v2j-row').querySelector('.v2j-in'); if(inp) inp.disabled = true;
    v2jAjouterSerie(T.lift, {poids:kg, reps:s.reps, echauffement:true});
  },
  // Plus d'arret automatique : l'appli conseille, c'est l'utilisateur qui termine le mouvement.
  v2jResultat(ok, facile){
    const T = this._v2j; if(!T) return;
    clearInterval(this._v2jTimer);
    const kg = T.prochain, n = T.essais.length+1, p = v2jPas(T.lift);
    T.essais.push({kg, ok, facile:!!facile});
    v2jAjouterSerie(T.lift, ok ? {poids:kg, reps:1, essaiMax:true} : {poids:kg, reps:0, essaiMax:true, rate:true});
    const haut = (T.lift==='Développé couché' || T.lift==='Développé militaire');
    const arr = x => Math.round(x/p)*p;
    T.stopConseille = false;
    if(ok){
      if(n===1 && facile){ T.prochain = Math.max(kg+p, v2jArrondi(T.E*0.98, T.lift)); T.conseil = 'Réussi facilement : charge proche de ton max estimé.'; }
      else if(facile){ const cap = haut ? Math.max(p,5) : Math.max(2*p,7.5); const step = Math.min(arr(cap), Math.max(p, arr(kg*0.03))); T.prochain = kg+step; T.conseil = `Réussi facilement : +${v2n(step)} kg.`; }
      else { T.prochain = kg+p; T.conseil = `Réussi mais dur : tu es proche de ta limite. Tente +${v2n(p)} kg seulement, ou termine le mouvement.`; T.stopConseille = n>=3; }
    } else {
      const echecs = T.essais.filter(a=>!a.ok && a.kg===kg).length;
      T.prochain = kg;
      if(echecs>=2){ T.conseil = 'Deux échecs à cette charge : c’est ton max du jour. Termine le mouvement.'; T.stopConseille = true; }
      else { T.conseil = 'Raté : après 5 min de repos, tu peux retenter la même charge une fois (ou baisser), ou terminer le mouvement.'; }
    }
    if(T.essais.length>=5) T.conseil += ' Au-delà de 5 essais, la fatigue fausse le résultat.';
    this.v2jRendre();
  },
  v2jStop(){ const T = this._v2j; if(T){ T.fini = true; clearInterval(this._v2jTimer); this.v2jMaxAuto(); this.v2jRendre(); } },
  // Max enregistre trop tot : on revient aux essais, le max sera mis a jour a la fin.
  v2jReprendre(){
    const T = this._v2j; if(!T) return;
    if(T.enregistre){ this.db.settings.maxs[T.lift] = T.ancien; saveDBOrWarn(this.db); if(this.renderMaxs) this.renderMaxs(); }
    T.fini = false; T.enregistre = null; T.annule = false;
    this.v2jRendre();
  },
  v2jMaxAuto(){
    const T = this._v2j; if(!T || T.enregistre) return;
    const reussis = T.essais.filter(a=>a.ok); if(!reussis.length) return;
    const max = Math.max(...reussis.map(a=>a.kg));
    if(!this.db.settings.maxs) this.db.settings.maxs = {};
    if(T.ancien===undefined) T.ancien = this.db.settings.maxs[T.lift] || null;
    this.db.settings.maxs[T.lift] = max; T.enregistre = max;
    const L = v2jSeance(true); L.notes = ((L.notes||'').replace(new RegExp(T.lift+' : [^.]*\\. ?'),'')+' '+T.lift+' : '+v2n(max)+' kg.').trim();
    saveDBOrWarn(this.db);
    if(this.renderMaxs) this.renderMaxs();
  },
  v2jAnnulerMax(){
    const T = this._v2j; if(!T || !T.enregistre) return;
    this.db.settings.maxs[T.lift] = T.ancien; T.enregistre = null; T.annule = true; saveDBOrWarn(this.db);
    if(this.renderMaxs) this.renderMaxs(); this.v2jRendre();
  },
  v2jTerminer(){
    clearInterval(this._v2jTimer);
    const L = v2jSeance(false); this._v2j = null; v2SheetClose();
    if(!L){ return; }
    this.openLog(FREE_MUSCU_PROGRAM_ID, 2);
    toast('Vérifie ta séance, ajoute les calories de ta montre, puis Enregistrer');
  },
  v2jRepos(sec){
    clearInterval(this._v2jTimer);
    const fin = Date.now()+sec*1000;
    const tick = ()=>{
      const el = document.getElementById('v2j-chrono'); if(!el){ clearInterval(this._v2jTimer); return; }
      const r = Math.max(0, Math.round((fin-Date.now())/1000));
      el.textContent = r>0 ? 'Repos : '+Math.floor(r/60)+':'+String(r%60).padStart(2,'0') : 'Repos terminé : c’est à toi !';
      if(r<=0){ clearInterval(this._v2jTimer); if(navigator.vibrate) try{ navigator.vibrate([200,100,200]); }catch(e){} }
    };
    tick(); this._v2jTimer = setInterval(tick, 1000);
  },

});
// Points d'entree : Reglages > Mes maxs, et carte du plan en semaine allegee finale / plan termine.
(function(){
  const legacyMaxs = app.renderMaxs;
  app.renderMaxs = function(){
    legacyMaxs.call(this);
    const g = document.querySelector('.set-group.set-maxs');
    if(g && !document.getElementById('v2j-btn')) g.insertAdjacentHTML('beforeend', '<button type="button" id="v2j-btn" class="btn btn-secondary" style="margin-top:10px;" onclick="app.v2jOuvrir()">🏋️ Tester mes maxs (échauffement + essais guidés)</button>');
  };
  const legacyWeek = app.renderProgramWeek;
  app.renderProgramWeek = function(programmeId){
    legacyWeek.call(this, programmeId);
    const prog = PROGRAMS.find(p=>p.id===programmeId); if(!prog || !prog.semaines) return;
    const sem = computeSemaine(programmeId), n = prog.semaines.length;
    if(sem==null || sem<n || !(prog.semaines.some(w=>w.mode==='depart') || /max/i.test(prog.notes||''))) return;
    const card = document.querySelector('.wk-card'); if(!card || card.querySelector('.v2j-wk')) return;
    card.insertAdjacentHTML('beforeend', `<div class="v2j-wk"><b>${sem>n?'Cycle terminé':'Fin de cycle'}</b> : teste tes maxs avant de relancer un cycle, les charges de départ en dépendent.<button type="button" class="btn btn-primary btn-sm" onclick="app.v2jOuvrir()">Tester mes maxs</button></div>`);
  };
})();
;(window.IRON_LOADED=window.IRON_LOADED||{})['v2j-testmax.js']='152615c5ce';
