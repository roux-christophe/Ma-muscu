'use strict';
/* ===================== V2l — CYCLES SUCCESSIFS DU PLAN (dec. 2026) =====================
   Signale par Christophe le 7/12 : en relancant Powerlifting apres le test de
   max, l'appli comptait « Semaine 9 / 8 » (date de debut toujours au 12/10) :
   plus de RPE, pas de %, et des cibles qui prolongeaient l'ancien cycle.
   Chaque relance ajoute une date de debut (settings.programmesCycles) : la
   semaine d'une seance se compte depuis le debut de SON cycle, l'historique
   du cycle 1 garde donc ses semaines 1 a 8. */
const _v2L = { programDateDebut, semaineAtDate };
function plCycles(id){ const c = ((app.db && app.db.settings.programmesCycles)||{})[id]; return Array.isArray(c) ? [...new Set(c.filter(Boolean))].sort() : []; }
function plCycleDebutA(id, iso){ let d = null; plCycles(id).forEach(x=>{ if(x<=iso) d = x; }); return d; }
function plCycleNum(id, iso){ const c = plCycles(id); if(!c.length) return 1; const d = plCycleDebutA(id, iso); return d ? c.indexOf(d)+1 : null; }
programDateDebut = function(id){
  const c = plCycles(id); if(!c.length) return _v2L.programDateDebut(id);
  return plCycleDebutA(id, todayISO()) || c[0];
};
semaineAtDate = function(id, iso){
  const c = plCycles(id); if(!c.length) return _v2L.semaineAtDate(id, iso);
  const d = iso && plCycleDebutA(id, iso); if(!d) return null;
  return Math.floor(Math.round((new Date(iso+'T00:00:00') - new Date(d+'T00:00:00'))/86400000)/7)+1;
};
const V2L_MAXS = {'powerlifting-mateo': ['Squat','Développé couché','Soulevé de terre']};
function v2lMaxsTxt(id){
  const l = V2L_MAXS[id]; if(!l) return '';
  return l.map(n=>{ const v = latestMaxKg(n); return `${n==='Développé couché'?'Développé couché':n} ${v!=null?v2n(v)+' kg':'—'}`; }).join(' · ');
}
function v2lTestRecent(){ const lim = addDaysISO(todayISO(), -21); return (app.db.seances||[]).some(l=>l.testMax && l.date>=lim); }
const _v2Lm = { renderProgramWeek: app.renderProgramWeek, renderLog: app.renderLog, setProgramDateDebut: app.setProgramDateDebut };
Object.assign(app, {
  plNouveauCycle(id){
    const s = this.db.settings, debut = mondayOfISO(todayISO());
    let c = plCycles(id);
    if(!c.length){ const ancien = _v2L.programDateDebut(id); if(ancien) c = [ancien]; }
    c = c.filter(x=>x<debut); c.push(debut);
    s.programmesCycles = Object.assign({}, s.programmesCycles||{}, {[id]: c});
    s.programmesDateDebut = Object.assign({}, s.programmesDateDebut||{}, {[id]: debut});
    if(!saveDBOrWarn(this.db)) return;
    toast(`Cycle ${c.length} lancé : semaine 1`);
    const v = document.querySelector('.view.active');
    if(v && v.id==='view-log' && this.currentLog) this.renderLog();
    else this.renderProgramWeek(id);
  },
  setProgramDateDebut(id, v){
    const c = plCycles(id);
    if(c.length){
      const s = this.db.settings, cur = programDateDebut(id);
      let n = v ? c.map(x=>x===cur ? v : x) : [];
      s.programmesCycles = Object.assign({}, s.programmesCycles||{}, {[id]: [...new Set(n)].sort()});
      if(!n.length) delete s.programmesCycles[id];
    }
    return _v2Lm.setProgramDateDebut.call(this, id, v);
  },
  renderProgramWeek(id){
    _v2Lm.renderProgramWeek.call(this, id);
    const prog = PROGRAMS.find(p=>p.id===id); if(!prog || !prog.semaines) return;
    const card = document.querySelector('.wk-card'); if(!card) return;
    const n = prog.semaines.length, sem = computeSemaine(id), c = plCycles(id), k = Math.max(1, plCycleNum(id, todayISO())||1);
    const title = card.querySelector('.wk-title'), lab = card.querySelector('.wk-date span');
    if(lab) lab.textContent = c.length>1 ? `Début du cycle ${k}` : 'Date de début';
    if(sem!=null && sem<=n && c.length>1 && title) title.textContent = `Cycle ${k} · Semaine ${sem} / ${n}`;
    if(sem==null || sem<=n) return;
    if(title) title.textContent = `Cycle ${k} terminé (${n} semaines)`;
    const cons = card.querySelector('.wk-consigne');
    if(cons) cons.textContent = `Semaine ${sem} depuis le début du cycle : relance un cycle pour retrouver les semaines 1 à ${n} et les charges du plan.`;
    const old = card.querySelector('.v2j-wk');
    if(old && v2lTestRecent()) old.remove();
    const mx = v2lMaxsTxt(id);
    const html = `<div class="v2l-go">${mx?`<div class="v2l-mx">${v2lTestRecent()?'✓ Maxs testés récemment':'Maxs utilisés'} : <b>${escapeHtml(mx)}</b></div><div class="v2l-sub">Les charges du nouveau cycle seront calculées en % de ces maxs.</div>`:''}
      <button type="button" class="btn btn-primary" onclick="app.plNouveauCycle('${id}')">▶ Lancer le cycle ${k+1} : semaine 1 dès le ${escapeHtml(fmtDateHuman(mondayOfISO(todayISO())))}</button></div>`;
    (cons || title).insertAdjacentHTML('afterend', html);
  },
  renderLog(){
    _v2Lm.renderLog.call(this);
    const L = this.currentLog; if(!L || this._editingProgramSeance) return;
    const prog = PROGRAMS.find(p=>p.id===L.programmeId); if(!prog || !prog.semaines) return;
    const n = prog.semaines.length, w = semaineAtDate(prog.id, L.date), c = plCycles(prog.id);
    const chip = document.querySelector('#view-log .week-chip');
    const k = plCycleNum(prog.id, L.date) || 1;
    if(chip && w!=null && w<=n && c.length>1) chip.textContent = `Cycle ${k} · Semaine ${w} / ${n}`;
    if(w==null || w<=n) return;
    if(chip) chip.textContent = `Cycle ${k} terminé`;
    if(L.date!==todayISO()) return;
    const meta = document.getElementById('log-meta'); if(!meta || meta.querySelector('.v2l-go')) return;
    const mx = v2lMaxsTxt(prog.id);
    meta.insertAdjacentHTML('beforeend', `<div class="v2l-go v2l-log"><b>Ton cycle de ${n} semaines est terminé.</b> Sans relance, l’appli continue l’ancien cycle (« semaine ${w} ») : pas de % et des cibles qui prolongent tes dernières charges.${mx?`<div class="v2l-mx">Nouveau cycle calculé sur : <b>${escapeHtml(mx)}</b></div>`:''}
      <button type="button" class="btn btn-primary" onclick="app.plNouveauCycle('${prog.id}')">▶ Lancer le cycle ${k+1} (semaine 1)</button></div>`);
  },
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['v2l-cycles.js']='9f2fe594c3';
