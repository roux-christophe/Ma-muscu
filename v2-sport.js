'use strict';
/* ===================== V2 — SPORT (nov. 2026) =====================
   Cibles par serie, palier par exercice, machine au maximum, echauffement,
   ressenti de fin de seance, stagnation, series par muscle, historique. */
function v2Reglage(nom){
  const r = (app.db.settings.exoReglages || {})[nom] || {};
  return {palier: r.palier>0 ? r.palier : 2.5, max: !!r.max};
}
// Fourchette de reps de CHAQUE serie : "2x8-10, 2x15" -> [8-10, 8-10, 15, 15].
function v2SetRanges(str, n){
  const out = [];
  [...String(str||'').matchAll(/(\d+)\s*x\s*(\d+)(?:\s*[-–]\s*(\d+))?/gi)].forEach(m=>{
    const c = parseInt(m[1],10), lo = parseInt(m[2],10), hi = m[3] ? parseInt(m[3],10) : lo;
    for(let i=0;i<c && out.length<30;i++) out.push({lo, hi});
  });
  if(!out.length) return null;
  while(out.length<n) out.push(out[out.length-1]);
  return out;
}
// Double progression serie par serie : +1 rep tant que le haut de la
// fourchette n'est pas atteint, puis +1 palier de charge et retour en bas.
// ressenti de la seance de reference : 'dur' = on repete, 'facile' = on
// monte en charge une rep plus tot. Machine au maximum = progression en reps.
function v2Cibles(exState, def, ref, regl, ressenti){
  if(!ref || !ref.series || (def && def.mode)) return null;
  const rs = ref.series.filter(s=>s && s.poids!=null && s.reps!=null);
  if(!rs.length) return null;
  const n = exState.series.length, ranges = v2SetRanges(def && def.series_reps, n);
  const base = []; for(let j=0;j<n;j++) base.push(rs[Math.min(j, rs.length-1)]);
  const out = base.map(b=>({poids:b.poids, reps:b.reps}));
  if(ressenti==='dur') return out;                       // seance jugee dure : on repete
  // Les series de meme fourchette et de meme charge progressent ENSEMBLE : la
  // charge ne monte que lorsque toutes ont atteint le haut de la fourchette.
  const cle = j => (ranges ? ranges[j].lo+'-'+ranges[j].hi : 'x')+'@'+base[j].poids;
  const groupes = {};
  for(let j=0;j<n;j++){ (groupes[cle(j)] = groupes[cle(j)] || []).push(j); }
  Object.values(groupes).forEach(idx=>{
    const r = ranges ? ranges[idx[0]] : null;
    const seuil = r ? r.hi - (ressenti==='facile' ? 1 : 0) : null;
    const tousEnHaut = r && idx.every(j=> base[j].reps>=seuil);
    idx.forEach(j=>{
      if(tousEnHaut){
        if(regl.max) out[j].reps = base[j].reps+1;
        else { out[j].poids = Math.round((base[j].poids+regl.palier)*100)/100; out[j].reps = r.lo; }
      } else if(!r || base[j].reps<r.hi) out[j].reps = base[j].reps+1;
    });
  });
  return out;
}
function v2E1RM(series){
  let m = 0; (series||[]).forEach(s=>{ if(s && s.poids!=null && s.reps!=null){ const e = s.poids*(1+s.reps/30); if(e>m) m = e; } }); return m;
}
// Les 3 dernieres seances de l'exercice n'ont apporte aucun progres (1RM estime).
function v2Stagne(nom, L){
  const logs = app.db.seances.filter(s=> s.id!==L.id && s.date<=L.date && s.exercices && s.exercices.some(e=>e.exercice===nom))
    .sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0)).slice(0,3);
  if(logs.length<3) return false;
  const v = logs.map(s=> v2E1RM(s.exercices.find(e=>e.exercice===nom).series));
  if(v.some(x=>!x)) return false;
  return Math.max(v[0], v[1]) <= v[2]*1.005;      // v[2] = la plus ancienne des trois
}
function v2CiblesTxt(c){
  const meme = c.every(x=>x.poids===c[0].poids);
  return meme ? `${v2n(c[0].poids)} kg × ${c.map(x=>x.reps).join(' · ')}` : c.map(x=>`${v2n(x.poids)} kg × ${x.reps}`).join(' · ');
}
function v2SerieFaite(s){ return !!s && (s.poids!=null || s.reps!=null); }

const _v2Sport = { renderLog: app.renderLog, saveSeance: app.saveSeance, renderStats: app.renderStats, renderHomeHero: app.renderHomeHero };
Object.assign(app, {
  renderLog(){
    _v2Sport.renderLog.call(this);
    const L = this.currentLog, body = document.getElementById('log-body');
    this._v2C = {};
    if(!L || !body || this._editingProgramSeance) return;
    const prog = PROGRAMS.find(p=>p.id===L.programmeId);
    const seanceDef = prog && prog.seances.find(s=>s.numero===L.seanceNumero);
    if(!seanceDef || seanceDef.type==='cardio'){ v2frText(body); return; }
    const blocks = body.querySelectorAll('.exo-block');
    L.exercices.forEach((ex, idx)=>{
      const block = blocks[idx]; if(!block) return;
      const grid = block.querySelector('.series-grid');
      const def = seanceDef.exercices.find(e=>e.exercice===ex.exercice) || ex.def || {};
      const regl = v2Reglage(ex.exercice);
      const btnAdd = block.querySelector('.series-actions-row .btn'); if(btnAdd){ btnAdd.textContent = '＋ Série'; btnAdd.classList.add('v2-nowrap'); }
      if(!grid) return;                                   // EMOM / AMRAP / drop-set : pas de cibles
      const pctx = getProgramContext(ex.exercice, L, prog);
      const std = !pctx.mode || pctx.mode==='progression';
      const cible = block.querySelector('.em.target[style*="inline-block"]');
      let c = null;
      if(std && pctx.ref){
        const refS = this.db.seances.find(s=> s.date===pctx.ref.date && s.id!==L.id && s.exercices && s.exercices.some(e=>e.exercice===ex.exercice));
        c = v2Cibles(ex, def, pctx.ref, regl, refS && refS.ressenti);
        if(c){
          this._v2C[idx] = c;
          const note = (refS && refS.ressenti==='dur') ? ' · on consolide' : (regl.max ? ' · machine au maximum' : '');
          const htmlC = `🎯 Cibles : ${v2CiblesTxt(c)}${note}`;
          if(cible) cible.textContent = htmlC;
          else grid.parentNode.insertBefore(Object.assign(document.createElement('div'), {className:'em target v2-cibles', textContent:htmlC}), block.querySelector('.series-head'));
        }
      }
      // Reglages de l'exercice + alerte de stagnation.
      const outils = document.createElement('div'); outils.className = 'v2-tools';
      const stagne = !regl.max && std && v2Stagne(ex.exercice, L);
      outils.innerHTML = `${stagne?`<button type="button" class="v2-chip warn" onclick="app.v2StagnationInfo(${idx})">⚠ Stagne depuis 3 séances</button>`:''}
        <button type="button" class="v2-chip ghost" onclick="app.v2ExoReglages(${idx})">⚙ Palier ${v2n(regl.palier)} kg${regl.max?' · au max':''}</button>`;
      block.insertBefore(outils, block.querySelector('.series-head'));
      // ✓ : valide la serie avec sa cible (ne remplace jamais une valeur saisie).
      if(c) grid.querySelectorAll('.series-row').forEach((row, j)=>{
        const chk = row.querySelector('.s-check'); if(!chk || !c[j]) return;
        chk.classList.add('v2-tap'); chk.setAttribute('role','button'); chk.setAttribute('aria-label', `Valider la série ${j+1} : ${v2n(c[j].poids)} kg × ${c[j].reps}`);
        chk.onclick = ()=>app.v2ValiderSerie(idx, j);
      });
      // Echauffement.
      const actions = block.querySelector('.series-actions-row');
      if(actions && def.mode!=='reps_only'){
        const b = document.createElement('button'); b.className = 'icon-btn'; b.title = 'Séries d’échauffement'; b.setAttribute('aria-label','Séries d’échauffement'); b.textContent = '🔥';
        b.onclick = ()=>app.v2Echauffement(idx); actions.insertBefore(b, actions.lastElementChild);
      }
    });
    // Check-in du jour defavorable : proposer d'alleger (jamais automatique).
    const ck = this.todayCheckin && this.todayCheckin();
    const rien = !L.exercices.some(e=>e.series.some(v2SerieFaite));
    if(ck && L.date===todayISO() && !L.isEdit && rien && !L.allegee && !L.allegeeRefus && this.checkinRecommendation(ck).tone==='low' && L.exercices.some(e=>e.series.length>2)){
      body.insertAdjacentHTML('afterbegin', `<div class="card v2-banner"><b>Récupération basse ce matin</b><p>Ton check-in conseille une séance allégée. Retirer une série par exercice ?</p>
        <div class="v2-banner-btns"><button type="button" class="btn btn-primary btn-sm" onclick="app.v2Alleger(true)">Alléger</button><button type="button" class="btn btn-secondary btn-sm" onclick="app.v2Alleger(false)">Garder la séance</button></div></div>`);
    }
    v2frText(body);
    this.refreshActiveSets();
  },
  v2ValiderSerie(idx, j){
    const L = this.currentLog, c = (this._v2C||{})[idx]; if(!L || !c || !c[j]) return;
    const row = document.querySelectorAll('#log-body .exo-block')[idx].querySelectorAll('.series-row')[j];
    if(!row || row.classList.contains('done')) return;
    const inputs = row.querySelectorAll('input'), vals = [c[j].poids, c[j].reps], champs = ['poids','reps'];
    inputs.forEach((inp, k)=>{ if(inp.value===''){ inp.value = vals[k]; this.updateSerie(idx, j, champs[k], String(vals[k]), inp); } });
  },
  v2Alleger(oui){
    const L = this.currentLog; if(!L) return;
    if(oui){ L.exercices.forEach(e=>{ if(e.series.length>2 && !v2SerieFaite(e.series[e.series.length-1])) e.series.pop(); }); L.allegee = true; toast('Séance allégée : une série de moins par exercice'); }
    else L.allegeeRefus = true;
    this.autosaveLog(); this.renderLog();
  },
  v2ExoReglages(idx){
    const nom = this.currentLog.exercices[idx].exercice, r = v2Reglage(nom);
    const P = [1, 1.25, 2.5, 5, 10];
    v2Sheet(nom, `<div class="v2-h" style="margin-top:4px;">Palier de charge de ta machine ou de tes disques</div>
      <div class="v2-seg" style="margin-top:8px;">${P.map(p=>`<button type="button" class="${p===r.palier?'active':''}" onclick="app.v2SetReglage(${idx},'palier',${p})">${v2n(p)} kg</button>`).join('')}</div>
      <div class="v2-switch-row" style="margin-top:16px;"><div><b>Machine au maximum</b><small>Plus de charge disponible : la progression se fait sur les répétitions</small></div>
        <label class="switch"><input type="checkbox" aria-label="Machine au maximum" ${r.max?'checked':''} onchange="app.v2SetReglage(${idx},'max',this.checked)"></label></div>
      <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Fermer</span></button>`);
  },
  v2SetReglage(idx, k, val){
    const nom = this.currentLog.exercices[idx].exercice, s = this.db.settings;
    s.exoReglages = s.exoReglages || {};
    s.exoReglages[nom] = Object.assign({}, s.exoReglages[nom], {[k]: val});
    saveDBOrWarn(this.db);
    this.renderLog();
    this.v2ExoReglages(idx);
  },
  v2StagnationInfo(idx){
    const nom = this.currentLog.exercices[idx].exercice;
    v2Sheet('Stagnation', `<p class="v2-p">Sur <b>${escapeHtml(nom)}</b>, tes 3 dernières séances n’ont apporté aucun progrès. Trois pistes :</p>
      <ul class="v2-ul"><li>Vise une répétition de plus à la même charge, sans monter le poids.</li><li>Allège une semaine (−10 % de charge), puis repars.</li><li>Si la machine est au maximum de charge, indique-le : la progression passera sur les répétitions.</li></ul>
      <button type="button" class="v2-act" onclick="app.v2SetReglage(${idx},'max',true)"><span>Cette machine est au maximum</span></button>
      <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Fermer</span></button>`);
  },
  v2Echauffement(idx){
    const ex = this.currentLog.exercices[idx], c = (this._v2C||{})[idx], regl = v2Reglage(ex.exercice);
    const saisis = ex.series.filter(s=>s && s.poids!=null).map(s=>s.poids);
    const last = getLastPerformance(ex.exercice, this.currentLog.id);
    const prec = last && last.series ? last.series.filter(s=>s && s.poids!=null).map(s=>s.poids) : [];
    const W = saisis.length ? Math.max(...saisis) : (c ? Math.max(...c.map(x=>x.poids)) : (prec.length ? Math.max(...prec) : null));
    if(!W){ toast('Saisis d’abord ta charge de travail'); return; }
    const arr = x => Math.max(regl.palier, Math.round(x/regl.palier)*regl.palier);
    const sets = [[0.4,8],[0.6,5],[0.8,3]].map(([f,r])=>({p:arr(W*f), r})).filter((s,i,a)=> s.p<W && (i===0 || s.p>a[i-1].p));
    v2Sheet('Échauffement', `<p class="v2-p">Pour ${v2n(W)} kg de travail sur <b>${escapeHtml(ex.exercice)}</b> :</p>
      <div class="v2-list" style="margin-top:6px;">${sets.map((s,i)=>`<div class="v2-row"><div class="v2-row-main"><div class="t1">Série ${i+1}</div><div class="t2">${[40,60,80][i]} % de la charge</div></div><b class="v2-kcal">${v2n(s.p)} kg × ${s.r}</b></div>`).join('') || '<p class="small-note">Charge trop légère pour un échauffement spécifique.</p>'}</div>
      <p class="small-note" style="margin-top:10px;">Ces séries ne sont pas à noter : elles ne comptent pas dans ton volume.</p>
      <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Fermer</span></button>`);
  },
  /* ---------- Ressenti de fin de seance (une seule question) ---------- */
  saveSeance(){
    const L = this.currentLog;
    const muscu = L && !L.cardio && L.exercices && L.exercices.some(e=>e.series && e.series.some(v2SerieFaite));
    if(this._editingProgramSeance || !muscu || L.ressenti || L.date!==todayISO() || this._v2RessentiPose){ this._v2RessentiPose = false; return _v2Sport.saveSeance.call(this); }
    v2Sheet('Comment était la séance ?', `<p class="v2-p">Ta réponse règle les cibles de la prochaine fois.</p>
      <div class="v2-feel"><button type="button" onclick="app.v2Ressenti('facile')"><i>😌</i>Trop facile</button><button type="button" onclick="app.v2Ressenti('bien')"><i>💪</i>Bien</button><button type="button" onclick="app.v2Ressenti('dur')"><i>🥵</i>Trop dur</button></div>
      <button type="button" class="v2-act faint" onclick="app.v2Ressenti(null)"><span>Passer</span></button>`);
  },
  v2Ressenti(r){
    v2SheetClose();
    if(r && this.currentLog) this.currentLog.ressenti = r;
    this._v2RessentiPose = true;
    this.saveSeance();
  },

  /* ---------- Statistiques : series par muscle ---------- */
  renderStats(){
    _v2Sport.renderStats.call(this);
    const v = document.getElementById('view-stats');
    const chart = document.getElementById('stats-volume-chart');
    const surf = chart && chart.closest('.surface'), tAct = surf && surf.previousElementSibling;
    if(tAct && tAct.classList.contains('section-title')) tAct.textContent = 'Volume par séance (kg)';
    let m = document.getElementById('v2-muscles');
    if(!m && surf){
      surf.insertAdjacentHTML('afterend', `<div class="section-title">Séries par muscle · 7 derniers jours<button type="button" class="info-btn" title="En savoir plus" onclick="app.openInfo(this)" data-info="Nombre de séries faites par groupe musculaire sur les 7 derniers jours, tous programmes confondus (séance express comprise).&#10;&#10;Le chiffre à droite compare aux 7 jours précédents. Sert à repérer un muscle oublié ou surchargé.">i</button></div><div class="surface" id="v2-muscles"></div>`);
      m = document.getElementById('v2-muscles');
    }
    if(m){
      const today = todayISO(), d7 = addDaysISO(today,-6), d14 = addDaysISO(today,-13);
      const cur = {}, prev = {};
      this.db.seances.forEach(s=>{
        if(!s.exercices || s.date>today || s.date<d14) return;
        const cible = s.date>=d7 ? cur : prev;
        s.exercices.forEach(e=>{ const g = muscleGroupOf(e.exercice) || 'Autre'; const n = (e.series||[]).filter(v2SerieFaite).length; if(n) cible[g] = (cible[g]||0)+n; });
      });
      const groupes = Array.from(new Set(Object.keys(cur).concat(Object.keys(prev)))).sort((a,b)=> (cur[b]||0)-(cur[a]||0) || a.localeCompare(b,'fr'));
      const max = Math.max(1, ...groupes.map(g=>Math.max(cur[g]||0, prev[g]||0)));
      m.innerHTML = groupes.length ? groupes.map(g=>{
        const a = cur[g]||0, b = prev[g]||0, d = a-b;
        return `<div class="v2-mrow"><span class="n">${escapeHtml(EXERCICE_MUSCLE_GROUP_LABELS[g] || (g.charAt(0).toUpperCase()+g.slice(1)))}</span><div class="v2-track big"><i class="acc" style="width:${(a/max*100).toFixed(1)}%"></i><u style="left:${(b/max*100).toFixed(1)}%" title="7 jours précédents"></u></div><b>${a}</b><small class="${d>0?'up':(d<0?'down':'')}">${d>0?'+'+d:(d<0?'−'+(-d):'=')}</small></div>`;
      }).join('') + `<p class="small-note" style="margin-top:10px;">Barre : séries faites cette semaine. Trait : les 7 jours précédents.</p>` : '<p class="empty">Aucune série sur les 14 derniers jours</p>';
    }
    v2frText(document.getElementById('stats-records'));
  },

  /* ---------- Historique ---------- */
  renderHistory(){
    const el = document.getElementById('history-list');
    const asc = this.db.seances.slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0));
    if(!asc.length){ el.innerHTML = '<p class="empty">Aucune séance enregistrée pour l\'instant.</p>'; return; }
    // Records : exercices dont le 1RM estime depasse tout ce qui precede.
    const best = {}, rec = {};
    asc.forEach(l=>{ let n = 0; (l.exercices||[]).forEach(e=>{ const v = v2E1RM(e.series); if(!v) return; if(best[e.exercice]!=null && v>best[e.exercice]*1.001) n++; if(best[e.exercice]==null || v>best[e.exercice]) best[e.exercice] = v; }); rec[l.id] = n; });
    const MONTHS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
    const JOURS = ['DIM','LUN','MAR','MER','JEU','VEN','SAM'];
    const now = new Date(), groupes = [];
    asc.slice().reverse().forEach(l=>{
      const d = new Date(l.date+'T00:00:00'), key = d.getFullYear()+'-'+d.getMonth();
      let g = groupes[groupes.length-1];
      if(!g || g.key!==key){ g = {key, label: d.getFullYear()===now.getFullYear() ? MONTHS[d.getMonth()] : MONTHS[d.getMonth()]+' '+d.getFullYear(), rows:[], n:0, min:0, vol:0}; groupes.push(g); }
      const p = PROGRAMS.find(pp=>pp.id===l.programmeId), s = p && p.seances.find(ss=>ss.numero===l.seanceNumero);
      if(!p || !s) return;
      const isCardio = s.type==='cardio';
      const libre = l.programmeId===FREE_CARDIO_PROGRAM_ID || l.programmeId===FREE_MUSCU_PROGRAM_ID;
      const titre = l.programmeId===FREE_CARDIO_PROGRAM_ID ? (l.course ? 'Course à pied · niveau '+l.course.niveau : 'Cardio libre') : (l.programmeId===FREE_MUSCU_PROGRAM_ID ? (l.seanceNumero===2 ? 'Test de max' : 'Musculation libre') : escapeHtml(s.nom));
      const vol = computeTotalPoidsSouleve(l, s);
      const duree = Number(l.dureeMin) || Number(l.cardio && l.cardio.duree) || 0;
      const parts = [];
      if(duree) parts.push(duree+' min');
      if(vol>0) parts.push(v2n(Math.round(vol))+' kg');
      if(l.ressenti) parts.push({facile:'😌', bien:'💪', dur:'🥵'}[l.ressenti]);
      if(l.notes) parts.push('📝');
      g.n++; g.min += duree; g.vol += vol;
      g.rows.push(`<div class="v2-hrow" onclick="app.openLog('${l.programmeId}',${l.seanceNumero},'${l.date}')">
        <div class="v2-date ${isCardio?'cardio':''}"><span>${JOURS[d.getDay()]}</span><b>${d.getDate()}</b></div>
        <div class="v2-hmain"><div class="t1">${titre}${libre?'':` <small>· ${escapeHtml(p.nom)}</small>`}</div><div class="t2">${parts.join(' · ') || '—'}</div></div>
        ${rec[l.id]?`<span class="v2-chip warn">🏆 ${rec[l.id]} record${rec[l.id]>1?'s':''}</span>`:''}<span class="chev">›</span>
      </div>`);
    });
    const hm = m => m>=60 ? Math.floor(m/60)+' h '+String(m%60).padStart(2,'0') : m+' min';
    el.innerHTML = groupes.map(g=>`<div class="v2-hhead"><span class="timeline-group-title">${g.label}</span><span><b>${g.n} séance${g.n>1?'s':''}</b>${g.min?' · '+hm(g.min):''}${g.vol?' · '+v2n(g.vol/1000,1)+' t':''}</span></div><div class="activity-card v2-hcard">${g.rows.join('')}</div>`).join('');
  },
  renderHomeHero(){
    _v2Sport.renderHomeHero.call(this);
    document.querySelectorAll('#home-hero button[onclick*="setHeroProgram"]').forEach(b=>{ b.textContent = b.textContent.replace(/\s*\([^)]*\)\s*$/, ''); });
    v2frText(document.getElementById('view-home'));
  },
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['v2-sport.js']='f4b6121e35';
