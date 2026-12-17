'use strict';
/* ===================== V2h — message de fin de seance (nov. 2026) =====================
   Pop-up a l'enregistrement d'une seance du jour : resume + phrase de motivation
   qui se termine toujours par « Tu es un monstre, <prenom> ». */
const V2H_PHRASES = ['Séance bouclée, rien lâché.', 'Encore une brique de posée.', 'Le plus dur, c’était d’y aller. C’est fait.', 'Ton futur toi te dit merci.', 'Pendant que d’autres hésitaient, toi tu l’as fait.', 'Régulier, c’est comme ça qu’on avance.'];
const _v2H = { saveSeance: app.saveSeance };
Object.assign(app, {
  saveSeance(){
    const L = this.currentLog;
    const eligible = !!(L && !this._editingProgramSeance && L.date===todayISO() && !L.endedAt);
    const r = _v2H.saveSeance.call(this);
    const v = document.getElementById('view-log');
    if(eligible && v && !v.classList.contains('active') && this.db.seances.some(s=>s.id===L.id)) setTimeout(()=>this.v2hBravo(L), 350);
    return r;
  },
  v2hBravo(L){
    const muscu = (L.exercices||[]).length>0;
    const series = muscu ? L.exercices.reduce((a,e)=>a+(e.series||[]).filter(v2SerieFaite).length,0) : 0;
    if(muscu && !series && !L.cardio) return;
    const prog = PROGRAMS.find(p=>p.id===L.programmeId), def = prog && prog.seances.find(s=>s.numero===L.seanceNumero);
    let vol = 0; try{ vol = def ? computeTotalPoidsSouleve(L, def) : 0; }catch(e){}
    // Records : 1RM estime au-dessus de toutes les seances precedentes
    let rec = 0;
    (L.exercices||[]).forEach(e=>{
      const v = v2E1RM(e.series); if(!v) return;
      let best = 0; this.db.seances.forEach(s=>{ if(s.id===L.id || s.date>L.date) return; (s.exercices||[]).forEach(x=>{ if(x.exercice===e.exercice){ const b = v2E1RM(x.series); if(b>best) best = b; } }); });
      if(best && v>best*1.001) rec++;
    });
    const chips = [];
    if(L.dureeMin) chips.push(L.dureeMin+' min');
    if(series) chips.push(series+' série'+(series>1?'s':''));
    if(vol>0) chips.push(v2n(vol)+' kg');
    if(L.cardio && L.cardio.blocs) { const d = L.cardio.blocs.reduce((a,b)=>a+(Number(b.duree)||0),0); if(d && !L.dureeMin) chips.push(d+' min de cardio'); }
    const prenom = (this.db.settings.prenom||'').trim();
    const k = String(L.id||'').split('').reduce((a,c)=>a+c.charCodeAt(0),0);
    const phrase = rec ? (rec>1 ? rec+' records battus aujourd’hui.' : 'Un record battu aujourd’hui.') : V2H_PHRASES[k % V2H_PHRASES.length];
    let o = document.getElementById('v2h-bravo');
    if(!o){ o = document.createElement('div'); o.id = 'v2h-bravo'; o.addEventListener('click', ev=>{ if(ev.target===o || ev.target.closest('[data-close]')) app.v2hFermer(); }); document.body.appendChild(o); }
    o.innerHTML = `<div class="v2h-card" role="dialog" aria-label="Séance terminée">
      <div class="v2h-burst" aria-hidden="true">${Array.from({length:14},(_,i)=>`<i style="--a:${i*360/14}deg;--d:${(i%3)*60}ms"></i>`).join('')}</div>
      <div class="v2h-ic">${rec?'🏆':'🔥'}</div>
      <div class="v2h-t">Séance terminée !</div>
      ${chips.length?`<div class="v2h-chips">${chips.map(c=>`<span>${escapeHtml(c)}</span>`).join('')}</div>`:''}
      <p class="v2h-msg">${escapeHtml(phrase)}<br><b>Tu es un monstre${prenom?', '+escapeHtml(prenom):''} 💪</b></p>
      <button type="button" class="btn btn-primary" data-close>Merci !</button></div>`;
    o.classList.add('open');
    const tst = document.getElementById('toast'); if(tst) tst.classList.remove('show');
    if(navigator.vibrate) try{ navigator.vibrate(30); }catch(e){}
  },
  v2hFermer(){ const o = document.getElementById('v2h-bravo'); if(o){ o.classList.remove('open'); setTimeout(()=>{ if(!o.classList.contains('open')) o.innerHTML=''; }, 250); } },
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['v2h-bravo.js']='1aa98dc538';
