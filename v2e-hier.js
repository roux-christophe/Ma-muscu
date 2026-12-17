'use strict';
/* ===================== V2e — question "As-tu tout noté hier ?" (nov. 2026) =====================
   A la premiere ouverture de la journee (accueil ou nutrition), si la veille
   contient des aliments et n'a pas encore ete qualifiee, l'appli demande si la
   journee etait complete. Oui -> jour complet (bilan). Non -> jour exclu du
   bilan, meme s'il semble assez rempli. "Plus tard" -> redemande demain. */
function v2Hier(){ return addDaysISO(todayISO(), -1); }
const _v2E = { v2ToggleComplet: app.v2ToggleComplet };
// Les jours declares incomplets ne comptent jamais dans le bilan.
const _v2JcLegacy = v2JoursComplets;
v2JoursComplets = function(dates, bmr){
  const inc = (app.db.joursIncomplets || []);
  const r = _v2JcLegacy(dates.filter(d=>!inc.includes(d)), bmr);
  return r;
};
Object.assign(app, {
  v2QuestionHier(force){
    const s = this.db.settings, d = v2Hier(), auj = todayISO();
    if(!s.onboardingVu) return;
    const vue = document.querySelector('.view.active');
    if(!force && (!vue || !/^view-(home|nutrition)$/.test(vue.id))) return;
    if(!force && s.questionHierPosee===auj) return;
    if((this.db.joursComplets||[]).includes(d) || (this.db.joursIncomplets||[]).includes(d)) return;
    const entrees = this.db.journalAlimentaire.filter(e=>e.date===d);
    if(!entrees.length) return;                 // jour vide : le rappel existant s'en charge
    if(document.getElementById('v2-sheet') && document.getElementById('v2-sheet').classList.contains('open')) return;
    s.questionHierPosee = auj; saveDBOrWarn(this.db);
    const tot = Math.round(entrees.reduce((a,e)=>a+(Number(e.cal)||0),0));
    const lignes = MEALS.map(m=>{
      const k = Math.round(entrees.filter(e=>e.mealId===m.id).reduce((a,e)=>a+(Number(e.cal)||0),0));
      return `<div class="v2-row"><div class="v2-row-main"><div class="t1">${escapeHtml(m.label)}</div></div><b class="v2-kcal ${k?'':'vide'}">${k?v2n(k)+' kcal':'rien noté'}</b></div>`;
    }).join('');
    const jour = new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long', day:'numeric', month:'long'});
    v2Sheet('As-tu tout noté hier ?', `<p class="v2-p">${jour.charAt(0).toUpperCase()+jour.slice(1)} : <b style="color:var(--text)">${v2n(tot)} kcal</b> notées.</p>
      <div class="v2-list" style="margin-top:8px;">${lignes}</div>
      <p class="small-note" style="margin-top:8px;">Ta réponse sert au bilan réel : seuls les jours complets comptent pour calculer ta dépense.</p>
      <button type="button" class="btn btn-primary" style="margin-top:12px;" onclick="app.v2RepondreHier(true)">Oui, tout est noté</button>
      <button type="button" class="btn btn-secondary" style="margin-top:8px;" onclick="app.v2RepondreHier(false)">Non, il manque des choses</button>
      <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Plus tard</span></button>`);
  },
  v2RepondreHier(oui){
    const d = v2Hier(), prev = {c:(this.db.joursComplets||[]).slice(), i:(this.db.joursIncomplets||[]).slice()};
    this.db.joursComplets = prev.c.filter(x=>x!==d); this.db.joursIncomplets = prev.i.filter(x=>x!==d);
    (oui ? this.db.joursComplets : this.db.joursIncomplets).push(d);
    if(!saveDBOrWarn(this.db)){ this.db.joursComplets = prev.c; this.db.joursIncomplets = prev.i; return; }
    if(oui){ v2SheetClose(); toast('Journée d’hier marquée complète ✅'); this.v2Rafraichir(); return; }
    v2Sheet('Journée d’hier incomplète', `<p class="v2-p">Elle ne comptera pas dans ton bilan. Tu peux la compléter maintenant, ou la laisser telle quelle.</p>
      <button type="button" class="btn btn-primary" style="margin-top:12px;" onclick="v2SheetClose(); nav.tab('nutrition'); app.changeNutriDate(v2Hier());">Compléter hier</button>
      <button type="button" class="v2-act faint" onclick="v2SheetClose(); app.v2Rafraichir();"><span>Laisser</span></button>`);
  },
  v2Rafraichir(){ const v = document.querySelector('.view.active'); if(v && v.id==='view-nutrition') this.renderNutrition(); },
  // L'interrupteur du journal reste disponible pour corriger une reponse.
  v2ToggleComplet(date, on){
    this.db.joursIncomplets = (this.db.joursIncomplets||[]).filter(d=>d!==date);
    _v2E.v2ToggleComplet.call(this, date, on);
  },
});
// Rappel existant "journee incomplete ?" : inutile une fois la veille qualifiee.
(function(){
  const legacy = app.renderNutriNudge;
  app.renderNutriNudge = function(date){
    legacy.call(this, date);
    const cible = (date===todayISO()) ? v2Hier() : date;
    if((this.db.joursComplets||[]).includes(cible)){ const el = document.getElementById('nutri-nudge'); if(el) el.innerHTML = ''; }
  };
})();
document.addEventListener('DOMContentLoaded', ()=> setTimeout(()=>app.v2QuestionHier(), 900));
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible') setTimeout(()=>app.v2QuestionHier(), 600); });
;(window.IRON_LOADED=window.IRON_LOADED||{})['v2e-hier.js']='9f7e6c6cb3';
