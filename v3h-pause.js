'use strict';
/* ===================== V3h — SEMAINES SANS SEANCE NON COMPTEES (dec. 2026) =====================
   Demande de Christophe (21/12) : cycle 2 de Powerlifting lance le 7/12, aucune
   seance du programme la semaine du 14/12 (deplacement, 2 seances en
   musculation libre) -> l'appli annoncait « semaine 3 » au lieu de 2.
   Regle : pour un plan a semaines (Powerlifting, Force & Cardio), une semaine
   passee sans AUCUNE seance de CE programme ne fait pas avancer le plan.
   Les seances libres, cardio libre et tests de max ne comptent pas.
   La regle ne s'applique qu'aux semaines commencant a partir du 7/12/2026 :
   avant, l'appli comptait les semaines au calendrier et les charges affichees
   (donc faites) suivaient ce calendrier ; les recompter changerait l'historique. */
const V3H_DEPUIS = '2026-12-07';
const _v3h = { semaineAtDate, computeSemaine };
function v3hPlan(id){ const p = PROGRAMS.find(x=>x.id===id); return p && Array.isArray(p.semaines) ? p : null; }
function v3hDebut(id, iso){ const c = plCycles(id); return c.length ? plCycleDebutA(id, iso) : programDateDebut(id); }
function v3hBloc(debut, iso){ return Math.floor(Math.round((new Date(iso+'T00:00:00') - new Date(debut+'T00:00:00'))/86400000)/7); }
function v3hSeanceFaite(s){
  return !!s && !s.testMax && (!!s.endedAt || (s.dureeMin>0 && !(s.exercices||[]).length) || (s.exercices||[]).some(e=>(e.series||[]).some(v2SerieFaite)));
}
// Y a-t-il une seance de ce programme entre lundi (inclus) et lundi + 7 j ?
function v3hSemaineFaite(id, lundi){
  const fin = addDaysISO(lundi, 7);
  return (app.db.seances||[]).some(s=>s.programmeId===id && s.date>=lundi && s.date<fin && v3hSeanceFaite(s));
}
// Debuts (ISO) des semaines sautees du cycle qui contient iso, avant la semaine de iso.
function v3hSautees(id, iso){
  if(!v3hPlan(id) || !iso) return [];
  const debut = v3hDebut(id, iso); if(!debut || iso<debut) return [];
  const b = v3hBloc(debut, iso), out = [];
  for(let k=0;k<b;k++){
    const l = addDaysISO(debut, 7*k);
    if(l>=V3H_DEPUIS && !v3hSemaineFaite(id, l)) out.push(l);
  }
  return out;
}
semaineAtDate = function(id, iso){
  const w = _v3h.semaineAtDate(id, iso);
  if(w==null || !v3hPlan(id)) return w;
  return w - v3hSautees(id, iso).length;
};
computeSemaine = function(id){
  if(!v3hPlan(id)) return _v3h.computeSemaine(id);
  return semaineAtDate(id, todayISO());
};

const _v3hM = { renderProgramWeek: app.renderProgramWeek };
Object.assign(app, {
  renderProgramWeek(id){
    _v3hM.renderProgramWeek.call(this, id);
    const s = v3hSautees(id, todayISO()); if(!s.length) return;
    const card = document.querySelector('.wk-card'); if(!card || card.querySelector('.v3h-pause')) return;
    const txt = s.length===1 ? `La semaine du ${v3gDateCourte(s[0])} n’a aucune séance du programme : elle n’est pas comptée, le plan reprend où tu l’avais laissé.`
      : `${s.length} semaines sans séance du programme (${s.map(v3gDateCourte).join(', ')}) : elles ne sont pas comptées, le plan reprend où tu l’avais laissé.`;
    const ancre = card.querySelector('.wk-consigne') || card.querySelector('.wk-title');
    if(ancre) ancre.insertAdjacentHTML('afterend', `<div class="v3h-pause">${escapeHtml(txt)}</div>`);
  },
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3h-pause.js']='9a58df7be1';
