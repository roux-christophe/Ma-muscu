'use strict';
/* ===================== V2g — correctifs seance (nov. 2026) =====================
   1. Clavier : apres une saisie qui redessine la seance (ex. calories de la
      montre), le champ actif est detruit pendant qu'il a le focus : l'evenement
      focusout n'atteint plus le document et l'appli restait en mode « clavier
      ouvert » (barre du bas masquee -> bouton Enregistrer invisible).
   2. Chrono : ouvrir une seance ne le lance plus. Il demarre avec le bouton
      « Démarrer », a la premiere serie saisie, ou directement depuis le bouton
      COMMENCER de l'accueil. On peut donc consulter la seance du soir le matin. */
(function(){
  const saisie = el => !!(el && el.closest && el.closest('#view-log') && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(checkbox|radio|button|submit)$/.test(el.type||''));
  let t;
  const verif = ()=>{ clearTimeout(t); t = setTimeout(()=>{ if(!saisie(document.activeElement)) document.body.classList.remove('kb-open'); }, 250); };
  document.addEventListener('change', verif, true);
  document.addEventListener('blur', verif, true);
  window.v2gVerifClavier = verif;
})();
function v2gADonnees(L){
  if((L.exercices||[]).some(e=>(e.series||[]).some(v2SerieFaite) || (e.dropset||[]).some(v2SerieFaite))) return true;
  return !!(L.cardio && (L.cardio.blocs||[]).some(b=>b && (b.duree!=null || b.distance!=null)));
}
function v2gPeutDemarrer(L, app){ return !!(L && !app._editingProgramSeance && L.date===todayISO() && !L.startedAt && !L.endedAt); }
const _v2G = { saveSeance: app.saveSeance, openLog: app.openLog, renderLog: app.renderLog, autosaveLog: app.autosaveLog, _logChronoSetup: app._logChronoSetup };
Object.assign(app, {
  openLog(programmeId, seanceNumero, dateISO){
    _v2G.openLog.call(this, programmeId, seanceNumero, dateISO);
    const L = this.currentLog;
    // Nouvelle seance : pas de depart automatique (consultation possible)
    if(L && !L.isEdit && !this._v2gGo && !v2gADonnees(L)){ L.startedAt = null; this._logChronoSetup(L, false); }
    this._v2gGo = false;
  },
  // Seance enregistree sans chrono : elle est terminee, plus de bouton Demarrer a la reouverture
  saveSeance(){
    const L = this.currentLog;
    if(L && !this._editingProgramSeance && !L.startedAt && !L.endedAt && L.date===todayISO()) L.endedAt = Date.now();
    return _v2G.saveSeance.call(this);
  },
  v2gCommencer(programmeId, seanceNumero){
    this._v2gGo = true;
    this.openLog(programmeId, seanceNumero);
  },
  v2gDemarrer(){
    const L = this.currentLog; if(!v2gPeutDemarrer(L, this)) return;
    L.startedAt = Date.now();
    this._logChronoSetup(L, false);
    if(v2gADonnees(L) || L.isEdit) _v2G.autosaveLog.call(this);
    toast('Chrono lancé');
  },
  autosaveLog(){
    const L = this.currentLog;
    let lance = false;
    if(v2gPeutDemarrer(L, this) && v2gADonnees(L)){ L.startedAt = Date.now(); lance = true; }
    const r = _v2G.autosaveLog.call(this);
    if(lance) this._logChronoSetup(L, false);
    return r;
  },
  renderLog(){
    _v2G.renderLog.call(this);
    if(window.v2gVerifClavier) window.v2gVerifClavier();
  },
  _logChronoSetup(L, editingSeance){
    _v2G._logChronoSetup.call(this, L, editingSeance);
    const el = document.getElementById('log-chrono'); if(!el) return;
    el.classList.toggle('v2g-off', false);
    if(!editingSeance && v2gPeutDemarrer(L, this)){
      clearInterval(this._chronoTimer);
      el.hidden = false; el.classList.add('v2g-off');
      el.innerHTML = '<button type="button" class="v2g-start" onclick="app.v2gDemarrer()">▶ Démarrer</button>';
    }
  },
});

/* ---------- Rythme de l'objectif : sans signe moins (clavier iPhone) ----------
   Le clavier decimal de l'iPhone n'a pas de touche « - » : saisir 0,5 donnait
   une PRISE de 0,5 kg/semaine (budget + 550 kcal). Le sens est maintenant deduit
   du poids cible : cible sous le poids actuel = perte, au-dessus = prise. */
function v2iSens(){
  const s = app.db.settings, o = Number(s.objectifPoids), p = latestPoidsKg();
  if(!o || !p) return 0;
  return o < p - 0.05 ? -1 : (o > p + 0.05 ? 1 : 0);
}
const _v2I = { setNutriField: app.setNutriField, renderNutriProfil: app.renderNutriProfil };
Object.assign(app, {
  setNutriField(field, value){
    if(field==='objectifRythme' && value!==''){
      const v = Math.abs(Number(String(value).replace(',', '.')));
      const sens = v2iSens();
      value = isFinite(v) ? String(sens===0 ? Number(String(value).replace(',', '.')) : sens*v) : '';
    }
    _v2I.setNutriField.call(this, field, value);
    if(field==='objectifPoids'){
      const s = this.db.settings, sens = v2iSens();
      if(sens && s.objectifRythme!=null && s.objectifRythme!=='' && Math.sign(Number(s.objectifRythme))!==sens){
        s.objectifRythme = sens*Math.abs(Number(s.objectifRythme)); saveDBOrWarn(this.db); this.renderNutriProfil();
      }
    }
    if(field==='objectifRythme' || field==='objectifPoids') this.v2iLibelle();
  },
  renderNutriProfil(){
    _v2I.renderNutriProfil.call(this);
    this.v2iLibelle();
  },
  v2iLibelle(){
    const inp = document.getElementById('nutri-objectif-rythme'); if(!inp) return;
    const s = this.db.settings, sens = v2iSens(), lab = inp.closest('.field') && inp.closest('.field').querySelector('label');
    if(lab) lab.textContent = sens<0 ? 'Perte par semaine (kg)' : (sens>0 ? 'Prise par semaine (kg)' : 'Rythme (kg/semaine)');
    inp.placeholder = sens ? '0,5' : '-0.5';
    if(sens && s.objectifRythme!=null && s.objectifRythme!=='') inp.value = Math.abs(Number(s.objectifRythme));
  },
});
// Rythme deja saisi dans le mauvais sens (ex. 0,5 positif avec un poids cible plus bas) : remis dans le sens du poids cible.
document.addEventListener('DOMContentLoaded', ()=> setTimeout(()=>{ try{
  const s = app.db && app.db.settings, sens = v2iSens();
  if(s && sens && s.objectifRythme!=null && s.objectifRythme!=='' && Number(s.objectifRythme)!==0 && Math.sign(Number(s.objectifRythme))!==sens){
    s.objectifRythme = sens*Math.abs(Number(s.objectifRythme)); saveDBOrWarn(app.db);
    const v = document.querySelector('.view.active'); if(v && /nutri/.test(v.id) && app.renderNutrition) app.renderNutrition();
  }
}catch(e){} }, 0));
;(window.IRON_LOADED=window.IRON_LOADED||{})['v2g-seance.js']='32c1298cc7';
