'use strict';
/* ===================== V3b — SPORT : ressenti, sangles, disques, max estime, poigne (dec. 2026) =====================
   S1 « Comment tu te sens » agit sur la seance : heures de sommeil, fatigue qui dure,
      proposition de -5 % sur les series lourdes (c'est l'utilisateur qui l'applique).
   S2 Ressenti en un geste par exercice (Facile / OK / Dur) : sert a estimer le max.
   S3 Case « Sangles » (tirages) et « avec sangles » sur les essais du test de max.
   S4 Disques disponibles a la salle : palier des barres et disques a mettre de chaque cote.
   S5 Max estime d'apres les series, sur la carte du plan.
   S6 Travail de poigne ajoute aux seances 2 et 3 de Powerlifting. */

/* ---------- S6 : poigne ---------- */
(function(){
  const pl = PROGRAMS.find(p=>p.id==='powerlifting-mateo'); if(!pl) return;
  const s2 = pl.seances.find(s=>s.numero===2), s3 = pl.seances.find(s=>s.numero===3);
  if(s2 && !s2.exercices.some(e=>e.exercice==='Suspension à la barre fixe'))
    s2.exercices.push({exercice:'Suspension à la barre fixe', series_reps:'2x20-60s', recup:'90 s', mode:'reps_only',
      commentaire:'Poigne (ajout IronNutra, hors programme du coach) : tiens le plus longtemps possible, note les secondes dans REPS.'});
  if(s3 && !s3.exercices.some(e=>e.exercice==='Farmer walk'))
    s3.exercices.push({exercice:'Farmer walk', series_reps:'3x30s', recup:'90 s', mode:'poids_only',
      commentaire:'Poigne (ajout IronNutra, hors programme du coach) : haltères lourds tenus 30 s en marchant, sans sangles. Note le poids d’un haltère.'});
  EXERCICE_MUSCLE_GROUPS['Suspension à la barre fixe'] = 'avant-bras';
  if(typeof EXO_MUSCLES!=='undefined') EXO_MUSCLES['Suspension à la barre fixe'] = ['avant_bras', ['dorsaux']];
})();

/* ---------- S4 : disques de la salle ---------- */
const V3_DISQUES = [25, 20, 15, 10, 5, 2.5, 1.25];
function v3Disques(){
  const d = app.db && app.db.settings.disques;
  return (Array.isArray(d) && d.length) ? d.slice().sort((a,b)=>b-a) : V3_DISQUES.slice();
}
function v3AppliquerDisques(){
  const d = v3Disques();
  PLATE_SET_KG.length = 0; d.forEach(x=>PLATE_SET_KG.push(x));
}
// Exercices a la barre olympique (palier = 2 x le plus petit disque si l'utilisateur n'a rien regle)
function v3EstBarre(nom){ return /^(Squat|Squat avec pause|Développé couché|Développé couché prise serrée|Soulevé de terre|Soulevé de terre roumain|Développé militaire)$/.test(nom) || /\bbarre\b/i.test(nom); }
const _v3Reglage = v2Reglage;
v2Reglage = function(nom){
  const r = _v3Reglage(nom), brut = ((app.db.settings.exoReglages||{})[nom]||{});
  if(!(brut.palier>0) && v3EstBarre(nom)) r.palier = 2*Math.min(...v3Disques());
  return r;
};
function v3ParCote(kg, barre){
  barre = barre==null ? 20 : barre;
  if(!(kg>barre)) return '';
  const r = computePlateLoad(kg, barre);
  const grp = []; r.plates.forEach(p=>{ const g = grp[grp.length-1]; if(g && g.p===p) g.n++; else grp.push({p, n:1}); });
  const txt = grp.map(g=> (g.n>1? g.n+' × ' : '') + v2n(g.p)).join(' + ');
  return `Par côté : <b>${txt}</b> <span>(barre ${barre} kg${r.exact?'':' · '+v2n(r.achievedTotal)+' kg possible'})</span>`;
}

/* ---------- S2 : ressenti -> estimation du max ---------- */
const V3_RESS = {facile:{rpe:7, lib:'Facile'}, ok:{rpe:8, lib:'OK'}, dur:{rpe:9.5, lib:'Dur'}};
v2jEstimation = function(lift){
  const cible = normalize(lift), depuis = addDaysISO(todayISO(), -56);
  let best = null;
  app.db.seances.forEach(s=>{
    if(!s.exercices || s.date<depuis) return;
    const rpeSem = v2jRpeSemaine(s);
    s.exercices.forEach(e=>{
      if(normalize(e.exercice)!==cible) return;
      const ress = e.ressenti && V3_RESS[e.ressenti];
      (e.series||[]).forEach(se=>{
        if(!se || se.echauffement || se.rate) return;
        const kg = Number(se.poids), r = Number(se.reps);
        if(!(kg>20) || !(r>=1 && r<=10)) return;
        const rpe = ress ? ress.rpe : (rpeSem!=null ? Math.min(10, Math.max(6, rpeSem)) : 10);
        const est = kg / (v2jPct(r + (10-rpe))/100);
        if(!best || est>best.kg) best = {kg:est, poids:kg, reps:r, rpe, date:s.date, rpeConnu: !!ress || rpeSem!=null, source: ress ? 'ressenti' : (rpeSem!=null ? 'plan' : 'aucun')};
      });
    });
  });
  return best;
};

/* ---------- S1 : ressenti du jour ---------- */
function v3ScoreJour(iso){ const c = (app.db.checkins||[]).find(x=>x.date===iso); return c ? app.checkinScore(c) + ((c.heures!=null && c.heures<6) ? -1 : 0) : null; }
function v3Fatigue(){
  const jours = v2Fenetre(7, addDaysISO(todayISO(), 1));   // les 7 derniers jours, aujourd'hui compris
  const notes = jours.map(v3ScoreJour).filter(x=>x!=null);
  const bas = notes.filter(x=>x<=5).length;
  return {n:notes.length, bas, dure: bas>=4};
}
const _v3CkForm = app.renderCheckinForm, _v3CkCard = app.renderCheckin, _v3CkReco = app.checkinRecommendation;
Object.assign(app, {
  checkinRecommendation(c){
    const r = _v3CkReco.call(this, c);
    if(c && c.heures!=null && c.heures<6 && r.tone!=='low') return {label:'Séance allégée conseillée', detail:'Moins de 6 h de sommeil : baisse un peu les charges aujourd’hui (−5 % proposé en séance).', tone:'low'};
    return r;
  },
  renderCheckinForm(){
    _v3CkForm.call(this);
    const d = this._checkinDraft, body = document.getElementById('checkin-form-body'); if(!d || !body) return;
    const opts = [[5.5,'< 6 h'],[6.5,'6–7 h'],[7.5,'7–8 h'],[8.5,'≥ 8 h']];
    const first = body.querySelector('.field');
    if(first) first.insertAdjacentHTML('afterend', `<div class="field"><label>🛏 Heures de sommeil</label><div class="pill-row">${opts.map(([v,l])=>`<button type="button" class="pill ${d.heures===v?'active':''}" onclick="app.setCheckinField('heures',${v})">${l}</button>`).join('')}</div></div>`);
  },
  renderCheckin(){
    _v3CkCard.call(this);
    const el = document.getElementById('sport-checkin'); if(!el) return;
    const f = v3Fatigue(); if(!f.dure) return;
    el.insertAdjacentHTML('beforeend', `<button type="button" class="v3-fatigue" onclick="app.v3FatigueInfo()">🪫 Récupération difficile ${f.bas} jours sur 7 · que faire ?</button>`);
  },
  v3FatigueInfo(){
    const f = v3Fatigue();
    v2Sheet('Fatigue qui dure', `<p class="v2-p">Ton check-in est bas <b>${f.bas} jours sur les 7 derniers</b>. Une séance ratée n’est pas grave, une fatigue qui dure, si.</p>
      <ul class="v2-ul">
        <li><b>Mange un peu plus</b> : un déficit trop grand freine la récupération. Regarde le bilan dans Nutrition.</li>
        <li><b>Allège la semaine</b> : applique le −5 % proposé en séance, ou passe les accessoires de 3 à 2 séries.</li>
        <li><b>Dors</b> : vise 7 h ou plus.</li>
        <li>Si ça ne s’améliore pas en 2 à 3 semaines, ou en cas d’essoufflement inhabituel, de palpitations ou de douleur dans la poitrine : <b>consulte ton médecin</b>.</li>
      </ul>
      <button type="button" class="v2-act" onclick="v2SheetClose(); nav.tab('nutrition')"><span>Voir ma nutrition</span></button>
      <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Fermer</span></button>`);
  },
});

// -5 % sur les charges en % du max quand l'utilisateur l'applique
const _v3PlCible = plCible;
plCible = function(prog, L, nom){
  const c = _v3PlCible(prog, L, nom);
  if(c && L && L.v3Allege && c.maxKg!=null){
    const p = plPas(nom, c.max);
    // une charge montable : on retire 5 % arrondis au palier, et au moins un palier
    if(c.kg!=null) c.kg = c.kg - Math.max(p, Math.round(c.kg*0.05/p)*p); c.allege = true;
  }
  return c;
};

/* ---------- Seance : bandeau -5 %, ressenti, sangles, disques ---------- */
const V3_SANGLES = /Soulevé de terre|Rowing|Tirage|Shrug|Farmer|Rack pull|Pull/i;
const _v3RenderLog = app.renderLog;
Object.assign(app, {
  renderLog(){
    _v3RenderLog.call(this);
    const L = this.currentLog, body = document.getElementById('log-body');
    if(!L || !body || this._editingProgramSeance) return;
    const prog = PROGRAMS.find(p=>p.id===L.programmeId);
    const seanceDef = prog && prog.seances.find(s=>s.numero===L.seanceNumero);
    if(!seanceDef || seanceDef.type==='cardio' || L.testMax) return;
    const meta = document.getElementById('log-meta');
    // S1 : -5 % propose dans la carte « Récupération basse ce matin » (V2), jamais applique seul
    if(prog.id==='powerlifting-mateo' && L.date===todayISO() && meta){
      const ban = body.querySelector('.v2-banner .v2-banner-btns');
      if(L.v3Allege){ if(!meta.querySelector('.v3-allege')) meta.insertAdjacentHTML('beforeend', `<div class="v3-allege on">✓ Charges allégées de 5 % aujourd’hui <button type="button" onclick="app.v3Allege(false)">Annuler</button></div>`); }
      else if(ban && !ban.querySelector('.v3-moins5')){
        ban.insertAdjacentHTML('afterbegin', `<button type="button" class="btn btn-primary btn-sm v3-moins5" onclick="app.v3Allege(true)">Charges −5 %</button>`);
        const txt = ban.parentElement.querySelector('p'); if(txt) txt.textContent = 'Ton check-in conseille une séance allégée : baisse les charges de 5 % ou retire une série par exercice.';
        const al = ban.querySelector('[onclick="app.v2Alleger(true)"]'); if(al){ al.textContent = '−1 série'; al.classList.replace('btn-primary','btn-secondary'); }
      }
    }
    const blocks = body.querySelectorAll('.exo-block');
    L.exercices.forEach((ex, idx)=>{
      const block = blocks[idx]; if(!block || block.querySelector('.v3-ress')) return;
      const def = seanceDef.exercices.find(e=>e.exercice===ex.exercice) || ex.def || {};
      // S4 : disques par cote sous la cible en %
      const c = (prog.id==='powerlifting-mateo') ? plCible(prog, L, ex.exercice) : null;
      const cib = block.querySelector('.pl-cible');
      if(c && c.kg!=null && cib){
        if(c.allege) cib.innerHTML = cib.innerHTML.replace(/(\d+) % de/, '$1 % −5 % de').replace(/<b>[^<]*kg × /, `<b>${v2n(c.kg)} kg × `);
        const pc = v3ParCote(c.kg); if(pc) cib.insertAdjacentHTML('afterend', `<div class="v3-disq">${pc}</div>`);
      }
      if(def.mode==='reps_only' || def.mode==='poids_only') return;
      const act = block.querySelector('.series-actions-row'); if(!act) return;
      const r = ex.ressenti, sg = V3_SANGLES.test(ex.exercice);
      act.insertAdjacentHTML('beforebegin', `<div class="v3-ress" role="group" aria-label="Ressenti sur ${escapeHtml(ex.exercice)}"><span>Ressenti</span>
        ${Object.entries(V3_RESS).map(([k,o])=>`<button type="button" class="${r===k?'on':''}" data-r="${k}" onclick="app.v3Ressenti(${idx},'${k}',this)">${o.lib}</button>`).join('')}
        ${sg?`<button type="button" class="v3-sg ${ex.sangles?'on':''}" onclick="app.v3Sangles(${idx},this)">Sangles</button>`:''}</div>`);
    });
  },
  v3Allege(on){ const L = this.currentLog; if(!L) return; L.v3Allege = !!on; this._v2C = {}; this.autosaveLog(); this.renderLog(); },
  v3Ressenti(idx, k, btn){
    const ex = this.currentLog && this.currentLog.exercices[idx]; if(!ex) return;
    ex.ressenti = ex.ressenti===k ? null : k;
    const g = btn.closest('.v3-ress'); g.querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on', b.dataset.r===ex.ressenti));
    this.autosaveLog();
  },
  v3Sangles(idx, btn){
    const ex = this.currentLog && this.currentLog.exercices[idx]; if(!ex) return;
    ex.sangles = !ex.sangles; btn.classList.toggle('on', ex.sangles);
    this.autosaveLog();
  },
});

/* ---------- Test de max : sangles et disques par cote ---------- */
const _v3JRendre = app.v2jRendre, _v3JRes = app.v2jResultat, _v3JMax = app.v2jMaxAuto, _v3JKg = app.v2jKg;
Object.assign(app, {
  v2jKg(v){ _v3JKg.call(this, v); this.v2jRendre(); },
  v2jRendre(){
    _v3JRendre.call(this);
    const T = this._v2j; if(!T) return;
    const sheet = document.getElementById('v2-sheet'); if(!sheet) return;
    // marque des essais faits avec sangles
    sheet.querySelectorAll('.v2j-row.ok em, .v2j-row.ko em').forEach((em, i)=>{ const a = T.essais[i]; if(a && a.sangles) em.textContent += ' · sangles'; });
    const ed = sheet.querySelector('.v2j-kgedit');
    if(ed){
      const barre = 20, pc = v3ParCote(T.prochain, barre);
      ed.insertAdjacentHTML('afterend', `${pc?`<div class="v3-disq c">${pc}</div>`:''}
        <label class="v3-sg-essai"><input type="checkbox" ${T.sangles?'checked':''} onchange="app._v2j.sangles=this.checked"> Avec sangles</label>`);
    }
    const fin = sheet.querySelector('.v2j-fin .v2j-kg');
    const reussis = T.essais.filter(a=>a.ok), max = reussis.length ? Math.max(...reussis.map(a=>a.kg)) : null;
    const best = reussis.find(a=>a.kg===max);
    if(fin && best && best.sangles) fin.insertAdjacentHTML('afterend', '<div class="v3-sg-note">avec sangles</div>');
  },
  v2jResultat(ok, facile){
    const T = this._v2j; if(!T) return;
    const sangles = !!T.sangles;
    _v3JRes.call(this, ok, facile);
    const a = T.essais[T.essais.length-1]; if(a) a.sangles = sangles;
    const L = v2jSeance(false), ex = L && L.exercices.find(e=>e.exercice===T.lift);
    const s = ex && ex.series[ex.series.length-1]; if(s && sangles){ s.sangles = true; saveDBOrWarn(this.db); }
    this.v2jRendre();
  },
  v2jMaxAuto(){
    _v3JMax.call(this);
    const T = this._v2j; if(!T || !T.enregistre) return;
    const best = T.essais.filter(a=>a.ok && a.kg===T.enregistre)[0];
    const s = this.db.settings; s.maxsSangles = Object.assign({}, s.maxsSangles, {[T.lift]: !!(best && best.sangles)});
    saveDBOrWarn(this.db);
  },
});

/* ---------- Reglages : disques de la salle, sangles des maxs ---------- */
const _v3Maxs = app.renderMaxs;
app.renderMaxs = function(){
  _v3Maxs.call(this);
  const g = document.querySelector('.set-group.set-maxs'); if(!g) return;
  const sg = this.db.settings.maxsSangles || {};
  g.querySelectorAll('input').forEach(inp=>{
    const row = inp.closest('.set-row'); const lab = row && row.querySelector('.set-l');
    if(lab && MAX_LIFTS.some(l=>sg[l.nom] && lab.textContent.trim().startsWith(l.nom)) && !row.querySelector('.v3-sg-tag')) lab.insertAdjacentHTML('beforeend', ' <span class="v3-sg-tag">sangles</span>');
  });
  if(!document.getElementById('v3-disques')){
    const d = v3Disques();
    g.insertAdjacentHTML('afterend', `<div class="section-title">Disques de ta salle</div><div class="set-group" id="v3-disques"><div class="set-row last"><div class="set-l" style="flex:1;"><div style="width:100%;">
      <div class="v3-chips">${V3_DISQUES.map(p=>`<button type="button" class="${d.includes(p)?'on':''}" onclick="app.v3Disque(${p})">${v2n(p)} kg</button>`).join('')}</div>
      <div class="set-sub">Les charges des barres sont arrondies au plus petit écart possible (2 × le plus petit disque) et l’appli t’indique les disques à mettre de chaque côté.</div></div></div></div></div>`);
  }
};
app.v3Disque = function(p){
  let d = v3Disques();
  d = d.includes(p) ? d.filter(x=>x!==p) : d.concat(p);
  if(!d.length){ toast('Garde au moins un disque'); return; }
  this.db.settings.disques = d.sort((a,b)=>b-a); saveDBOrWarn(this.db); v3AppliquerDisques();
  const el = document.getElementById('v3-disques'); if(el){ el.previousElementSibling.remove(); el.remove(); }
  this.renderMaxs();
};

/* ---------- S5 : max estime sur la carte du plan ---------- */
const _v3Week = app.renderProgramWeek;
app.renderProgramWeek = function(id){
  _v3Week.call(this, id);
  if(id!=='powerlifting-mateo') return;
  const card = document.querySelector('.wk-card'); if(!card || card.querySelector('.v3-est')) return;
  const lignes = ['Squat','Développé couché','Soulevé de terre'].map(n=>{
    const e = v2jEstimation(n), m = latestMaxKg(n);
    if(!e) return '';
    const kg = Math.round(e.kg), d = m ? kg - m : null;
    return `<div class="pl-row"><span>${escapeHtml(n)}</span><b>≈ ${kg} kg${d!=null?` <small class="${d>=0?'v3-up':'v3-down'}">${d>=0?'+':''}${d} vs max</small>`:''}</b></div>`;
  }).join('');
  if(!lignes) return;
  const tab = card.querySelector('.pl-tab') || card.querySelector('.wk-consigne');
  if(tab) tab.insertAdjacentHTML('afterend', `<div class="v3-est"><div class="v3-est-h">Max estimé d’après tes séries (8 sem.)</div>${lignes}<div class="v3-est-n">Plus fiable si tu notes ton ressenti (Facile / OK / Dur) sur chaque exercice.</div></div>`);
};

document.addEventListener('DOMContentLoaded', ()=> setTimeout(()=>{ try{ v3AppliquerDisques(); }catch(e){} }, 0));
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3b-sport.js']='5d90184850';
