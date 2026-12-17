'use strict';
/* ===================== V2k — POWERLIFTING EN % DU MAX (dec. 2026) =====================
   Demande de Christophe : remplacer le RPE par un % du max sur le programme
   Powerlifting (Matéo). Les % sont la conversion des RPE du coach par la table
   RTS (Tuchscherer) : semaine 1 RPE 6,5 ; 2 RPE 7 ; 3 RPE 7,5 ; 5 RPE 7 ;
   6 RPE 7,5 ; 7 RPE 8 ; semaines allegees 4 et 8 = -7,5 % / -10 %.
   Le squat avec pause est a 82 % du squat (ratio du coach au depart). */
const PL_PCT = {
  1: {'Squat': {max:'Squat', pct:[77,79,80,74,79,80,81,73]},
      'Développé couché': {max:'Développé couché', pct:[75,76,77,72,76,77,79,71]}},
  2: {'Développé couché': {max:'Développé couché', pct:[80,81,82,76,81,82,84,75]}},
  3: {'Soulevé de terre': {max:'Soulevé de terre', pct:[80,81,82,76,81,82,84,75]},
      'Squat avec pause': {max:'Squat', pct:[63,64,65,61,64,65,67,60]}},
};
const PL_CONSIGNES = ['Départ : charges du tableau, technique propre.', 'Légère hausse des charges.', 'Hausse : séries propres, sans échec.', 'Semaine allégée : moins de séries, charges plus basses.', 'Reprise après l’allègement.', 'Hausse des charges.', 'Semaine la plus lourde : aucune série à l’échec.', 'Semaine allégée, puis test de tes maxs.'];
// Palier de l'exercice, sinon celui du mouvement de reference (squat avec pause = disques du squat).
function plPas(nom, ref){ const r = app.db.settings.exoReglages || {}; return (r[nom] && r[nom].palier>0) ? r[nom].palier : v2Reglage(ref).palier; }
function plReps(sr){ const m = String(sr||'').match(/x\s*(\d+)/i); return m ? Number(m[1]) : null; }
function plCible(prog, L, nom){
  if(!prog || prog.id!=='powerlifting-mateo') return null;
  const t = PL_PCT[L.seanceNumero] && PL_PCT[L.seanceNumero][nom]; if(!t) return null;
  const w = semaineAtDate(prog.id, L.date); if(!w || w<1 || w>8) return null;
  const maxKg = latestMaxKg(t.max), pct = t.pct[w-1];
  const pp = plPas(nom, t.max);
  return {w, pct, max:t.max, maxKg, kg: maxKg!=null ? Math.round(maxKg*pct/100/pp)*pp : null};
}
const _v2K = { renderLog: app.renderLog, renderProgramWeek: app.renderProgramWeek };
Object.assign(app, {
  renderLog(){
    _v2K.renderLog.call(this);
    const L = this.currentLog, body = document.getElementById('log-body');
    if(!L || !body || this._editingProgramSeance) return;
    const prog = PROGRAMS.find(p=>p.id===L.programmeId); if(!prog || prog.id!=='powerlifting-mateo') return;
    const seanceDef = prog.seances.find(s=>s.numero===L.seanceNumero); if(!seanceDef) return;
    const w = semaineAtDate(prog.id, L.date);
    // Bandeau de la semaine : % au lieu du RPE
    const note = document.querySelector('#view-log .wk-note');
    if(note && w>=1 && w<=8) note.innerHTML = `<b>Charges en % de tes maxs</b> · ${escapeHtml(PL_CONSIGNES[w-1])}`;
    if(!this._v2C) this._v2C = {};
    const blocks = body.querySelectorAll('.exo-block');
    L.exercices.forEach((ex, idx)=>{
      const block = blocks[idx]; if(!block) return;
      const c = plCible(prog, L, ex.exercice);
      const def = seanceDef.exercices.find(e=>e.exercice===ex.exercice) || {};
      // Pastille « RPE cible » du coach : remplacee par le % (ou la reserve pour les accessoires)
      block.querySelectorAll('.em.target').forEach(el=>{ if(/^RPE cible/.test(el.textContent.trim())){ el.textContent = c ? c.pct+' % du max' : '1–3 reps en réserve'; el.classList.add('pl-chip'); } });
      if(!c) return;
      block.querySelectorAll('.em.target:not(.pl-chip), .v2-cibles').forEach(el=>{ el.style.display = 'none'; });
      const reps = plReps(def.series_reps) || 5;
      const head = block.querySelector('.series-head');
      const txt = c.kg!=null
        ? `🎯 Semaine ${c.w} : ${c.pct} % de ${v2n(c.maxKg)} kg → <b>${v2n(c.kg)} kg × ${reps}</b>`
        : `🎯 Semaine ${c.w} : ${c.pct} % de ton max ${escapeHtml(c.max)} — <a href="#" onclick="event.preventDefault(); nav.tab('settings')">renseigne-le dans Mes maxs</a>`;
      if(head) head.insertAdjacentHTML('beforebegin', `<div class="em target pl-cible" style="display:inline-block">${txt}</div><div class="pl-aide">Si la barre ralentit nettement avant la dernière répétition, baisse de 5 % pour la série suivante.</div>`);
      if(c.kg==null) return;
      const cc = ex.series.map(()=>({poids:c.kg, reps}));
      this._v2C[idx] = cc;
      const grid = block.querySelector('.series-grid');
      if(grid) grid.querySelectorAll('.series-row').forEach((row, j)=>{
        const chk = row.querySelector('.s-check'); if(!chk) return;
        chk.classList.add('v2-tap'); chk.setAttribute('role','button'); chk.setAttribute('aria-label', `Valider la série ${j+1} : ${v2n(c.kg)} kg × ${reps}`);
        chk.onclick = ()=>app.v2ValiderSerie(idx, j);
      });
    });
  },
  renderProgramWeek(programmeId){
    _v2K.renderProgramWeek.call(this, programmeId);
    if(programmeId!=='powerlifting-mateo') return;
    const prog = PROGRAMS.find(p=>p.id===programmeId), w = computeSemaine(programmeId);
    const card = document.querySelector('.wk-card'); if(!card || !w || w>8) return;
    const rpe = card.querySelector('.wk-rpe'); if(rpe) rpe.textContent = '% du max';
    const cons = card.querySelector('.wk-consigne'); if(cons) cons.textContent = PL_CONSIGNES[w-1];
    const lignes = [];
    [1,2,3].forEach(n=>{ Object.entries(PL_PCT[n]).forEach(([nom,t])=>{
      const def = prog.seances.find(s=>s.numero===n).exercices.find(e=>e.exercice===nom);
      const sr = def ? def.series_reps : '', mk = latestMaxKg(t.max), pct = t.pct[w-1];
      lignes.push(`<div class="pl-row"><span>S${n} · ${escapeHtml(nom)} <small>${escapeHtml(sr)}</small></span><b>${pct} %${mk!=null?' → '+v2n(Math.round(mk*pct/100/plPas(nom, t.max))*plPas(nom, t.max))+' kg':''}</b></div>`);
    }); });
    if(!card.querySelector('.pl-tab')) cons && cons.insertAdjacentHTML('afterend', `<div class="pl-tab">${lignes.join('')}</div>`);
  },
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['v2k-pourcent.js']='36f453cd87';
