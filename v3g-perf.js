'use strict';
/* ===================== V3g — PERFORMANCE ET EXEMPLE (dec. 2026) =====================
   Idees retenues apres l'etude de PowCircle (18/12), validees par Christophe :
   1. Carte « Mon total » (Stats) : total SBD, points GL de l'IPF, rapport au
      poids de corps, progression d'un test de max a l'autre.
   2. Frise des cycles (carte du plan) : semaines normales / allegees / tests.
   3. « Forme et charges » (Stats) : check-ins sur 4 semaines a cote du volume,
      alerte quand les courbatures restent fortes 3 jours de suite.
   4. « Essayer avec un exemple » : appli remplie d'un sportif fictif, sans
      jamais toucher aux vraies donnees (bouton absent des qu'il y en a). */

/* ---------- 1. Mon total ---------- */
// Points GL de l'IPF (bareme de mars 2020), categorie sans equipement (classic),
// total des 3 mouvements : GL = total x 100 / (A - B.e^(-C.poids)).
// Coefficients : document IPF « The IPF GL coefficients for relative scoring »
// (mars 2020), recoupes avec coachway.io et vcalc.com le 18/12/2026.
const V3G_GL = {homme:[1199.72839, 1025.18162, 0.00921], femme:[610.32796, 1045.59282, 0.03048]};
const V3G_SBD = ['Squat','Développé couché','Soulevé de terre'];
const V3G_COURT = {'Squat':'Squat','Développé couché':'Développé couché','Soulevé de terre':'Soulevé de terre'};
function v3gGL(total, poids, sexe){
  const c = V3G_GL[sexe==='femme' ? 'femme' : 'homme'];
  if(!(total>0) || !(poids>=(sexe==='femme'?35:40))) return null;
  return total*100/(c[0] - c[1]*Math.exp(-c[2]*poids));
}
function v3gPoids(){
  const p = (app.db.pesees||[]).filter(x=>x && x.poids>0).sort((a,b)=>a.date<b.date?-1:1);
  return p.length ? p[p.length-1] : null;
}
// Maxs tests (seances « Test de max ») : meilleur essai reussi par mouvement et par date.
function v3gTests(){
  const out = [];
  (app.db.seances||[]).filter(l=>l.testMax).forEach(l=>{
    (l.exercices||[]).forEach(e=>{
      if(!V3G_SBD.includes(e.exercice)) return;
      const ok = (e.series||[]).filter(s=>s && !s.rate && !s.echauffement && Number(s.reps)>=1 && Number(s.poids)>0).map(s=>Number(s.poids));
      if(ok.length) out.push({date:l.date, lift:e.exercice, kg:Math.max(...ok)});
    });
  });
  return out.sort((a,b)=>a.date<b.date?-1:(a.date>b.date?1:0));
}
// Total a chaque date de test, quand les 3 mouvements sont connus. Deux tests
// separes de moins de 10 jours (squat + couche un jour, terre l'autre) = un seul.
function v3gHistorique(){
  const t = v3gTests(), cur = {}, pts = [];
  t.forEach(x=>{
    cur[x.lift] = x.kg;
    if(!V3G_SBD.every(n=>cur[n]>0)) return;
    const tot = V3G_SBD.reduce((s,n)=>s+cur[n], 0), last = pts[pts.length-1];
    if(last && (new Date(x.date) - new Date(last.date))/86400000 < 10) { last.date = x.date; last.total = tot; }
    else pts.push({date:x.date, total:tot});
  });
  return pts;
}
function v3gMiniCourbe(pts){
  if(pts.length<2) return '';
  const W = 300, H = 54, lo = Math.min(...pts.map(p=>p.total)), hi = Math.max(...pts.map(p=>p.total)), r = Math.max(10, hi-lo);
  const xy = pts.map((p,i)=>[8 + i*(W-16)/(pts.length-1), H-10 - (p.total-lo)/r*(H-22)]);
  return `<svg class="v3g-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <polyline points="${xy.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    ${xy.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--accent)"/>`).join('')}</svg>
    <div class="v3g-spark-l">${pts.map(p=>`<span>${escapeHtml(v3gDateCourte(p.date))}<b>${v2n(p.total)}</b></span>`).join('')}</div>`;
}
function v3gDateCourte(iso){ const d = new Date(iso+'T00:00:00'); return d.toLocaleDateString('fr-FR', {day:'numeric', month:'short'}).replace('.', ''); }
function v3gCarteTotal(){
  const maxs = V3G_SBD.map(n=>latestMaxKg(n));
  if(!maxs.some(v=>v>0)) return '';
  const st = app.db.settings, pw = v3gPoids(), bw = pw ? pw.poids : null;
  if(!maxs.every(v=>v>0)) return `<div class="surface v3g-tot"><p class="v2-p" style="margin:0;">Renseigne tes 3 maxs (squat, développé couché, soulevé de terre) pour voir ton total et tes points.</p>
    <button type="button" class="v2-act" onclick="nav.tab('settings')"><span>Ouvrir Réglages › Mes maxs</span></button></div>`;
  const total = maxs.reduce((s,v)=>s+v, 0), gl = bw ? v3gGL(total, bw, st.sexe) : null;
  const h = v3gHistorique(), prog = h.length>=2 ? h[h.length-1].total - h[0].total : null;
  return `<div class="surface v3g-tot">
    <div class="v3g-tot-top">
      <div><div class="v3g-big">${v2n(total)}<small> kg</small></div><div class="v3g-lab">Total des 3 mouvements</div></div>
      <div class="v3g-gl"><div class="v3g-big">${gl!=null ? v2n(gl,1) : '—'}</div><div class="v3g-lab">${gl!=null ? 'Points GL' : 'Pèse-toi pour les points'}</div></div>
    </div>
    <div class="v3g-lifts">${V3G_SBD.map((n,i)=>`<div><span>${escapeHtml(V3G_COURT[n])}</span><b>${v2n(maxs[i])} kg</b><small>${bw ? v2n(maxs[i]/bw, 2)+' × ton poids' : ''}</small></div>`).join('')}</div>
    ${prog!=null ? `<div class="v3g-prog"><b class="${prog>=0?'up':'down'}">${prog>=0?'+':'−'}${v2n(Math.abs(prog))} kg</b> sur le total depuis ton test du ${escapeHtml(v3gDateCourte(h[0].date))}</div>${v3gMiniCourbe(h)}`
      : `<div class="v3g-prog faint">Ta progression s’affichera après ton prochain test de max.</div>`}
    ${bw ? `<p class="small-note" style="margin:10px 0 0;">Calculé à ${v2n(bw)} kg (pesée du ${escapeHtml(v3gDateCourte(pw.date))}).</p>` : ''}
  </div>`;
}

/* ---------- 3. Forme et charges ---------- */
// Alerte : courbatures « Fortes » aux 3 derniers check-ins, sur 3 jours qui se suivent.
const V3G_COURB_JOURS = 3;
function v3gCourbaturesDurent(finISO){
  const fin = finISO || todayISO();
  for(let i=0;i<V3G_COURB_JOURS;i++){
    const c = (app.db.checkins||[]).find(x=>x.date===addDaysISO(fin, -i));
    if(!c || c.courbatures!==1) return false;
  }
  return true;
}
const V3G_NIV = {sommeil:['Mauvais','Moyen','Bon'], energie:['Faible','Moyenne','Haute'], courbatures:['Fortes','Légères','Aucune']};
function v3gCarteForme(){
  const fin = todayISO(), jours = v2Fenetre(28, addDaysISO(fin, 1));
  const ck = {}; (app.db.checkins||[]).forEach(c=>{ ck[c.date] = c; });
  const vol = {}; (app.db.seances||[]).forEach(s=>{ (s.exercices||[]).forEach(e=>(e.series||[]).forEach(x=>{ if(x && !x.echauffement && !x.rate && x.poids>0 && x.reps>0) vol[s.date] = (vol[s.date]||0) + x.poids*x.reps; })); });
  const nCk = jours.filter(d=>ck[d]).length;
  if(!nCk && !jours.some(d=>vol[d])) return '';
  const vmax = Math.max(1, ...jours.map(d=>vol[d]||0));
  const ligne = (champ, lib)=>`<div class="v3g-fr"><span class="v3g-fl">${lib}</span><div class="v3g-cells">${jours.map(d=>{ const c = ck[d], v = c && c[champ]; return `<i class="${v ? 'n'+v : ''}" title="${escapeHtml(v3gDateCourte(d))}${v ? ' : '+V3G_NIV[champ][v-1] : ''}"></i>`; }).join('')}</div></div>`;
  const alertes = [];
  const finCk = ck[fin] ? fin : addDaysISO(fin, -1);
  if(v3gCourbaturesDurent(finCk)) alertes.push(`<button type="button" class="v3g-alerte" onclick="app.v3gCourbInfo()"><b>Courbatures fortes ${V3G_COURB_JOURS} jours de suite.</b> Ta prochaine séance te proposera de l’alléger. Pourquoi ?</button>`);
  else if(typeof v3Fatigue==='function'){ const f = v3Fatigue(); if(f.dure) alertes.push(`<button type="button" class="v3g-alerte" onclick="app.v3FatigueInfo()"><b>Récupération difficile ${f.bas} jours sur 7.</b> Que faire ?</button>`); }
  return `<div class="surface v3g-forme">
    ${ligne('sommeil','Sommeil')}${ligne('energie','Énergie')}${ligne('courbatures','Courbatures')}
    <div class="v3g-fr vol"><span class="v3g-fl">Volume</span><div class="v3g-cells bars">${jours.map(d=>`<i style="height:${vol[d] ? Math.max(8, vol[d]/vmax*100).toFixed(0) : 0}%" title="${escapeHtml(v3gDateCourte(d))}${vol[d] ? ' : '+v2n(vol[d]/1000,1)+' t' : ''}"></i>`).join('')}</div></div>
    <div class="v3g-fr axe"><span class="v3g-fl"></span><div class="v3g-axe"><span>${escapeHtml(v3gDateCourte(jours[0]))}</span><span>aujourd’hui</span></div></div>
    <div class="v2-legend v3g-leg"><span><i class="n1"></i>mauvais / fortes</span><span><i class="n2"></i>moyen</span><span><i class="n3"></i>bon / aucune</span><span><i class="vide"></i>pas de check-in</span></div>
    ${alertes.join('')}
    ${nCk<8 ? `<p class="small-note" style="margin:8px 0 0;">${nCk} check-in${nCk>1?'s':''} sur 4 semaines : fais-le chaque matin (10 s, écran Sport) pour que la courbe serve à quelque chose.</p>` : ''}
  </div>`;
}

/* ---------- 2. Frise des cycles ---------- */
function v3gFrise(id){
  const prog = PROGRAMS.find(p=>p.id===id); if(!prog || !Array.isArray(prog.semaines)) return '';
  const n = prog.semaines.length, today = todayISO(), lundi = mondayOfISO(today);
  let debuts = plCycles(id); if(!debuts.length){ const d = programDateDebut(id); if(d) debuts = [d]; }
  debuts = debuts.map(mondayOfISO); if(!debuts.length) return '';
  const k0 = Math.max(0, debuts.length-2);           // les 2 derniers cycles
  const tests = (app.db.seances||[]).filter(l=>l.testMax).map(l=>mondayOfISO(l.date));
  const segs = [];
  const saute = (l)=> typeof v3hSemaineFaite==='function' && l>=V3H_DEPUIS && l<lundi && !v3hSemaineFaite(id, l);
  for(let k=k0;k<debuts.length;k++){
    const s = debuts[k], next = debuts[k+1], sem = [];
    let d = s, w = 0;
    // semaines du plan, en intercalant les semaines passees sans seance (non comptees)
    while(w<n && (!next || d<next)){
      if(saute(d)) sem.push({lundi:d, w:null, pause:true}); else sem.push({lundi:d, w:++w});
      d = addDaysISO(d, 7);
    }
    segs.push({lab:`Cycle ${k+1}`, sem});
    const stop = next || (lundi>=d ? addDaysISO(lundi, 7) : d);
    const trans = []; for(; d<stop; d=addDaysISO(d,7)) trans.push({lundi:d, w:null});
    if(trans.length) segs.push({lab: trans.length>1 ? 'Entre-deux' : '', sem:trans});
  }
  const cell = x=>{
    const cls = [], w = x.w, def = w ? prog.semaines[w-1] : null;
    if(x.pause) cls.push('pause'); else if(!w) cls.push('hors'); else if(def && def.allegee) cls.push('all');
    if(tests.includes(x.lundi)) cls.push('test');
    if(x.lundi===lundi) cls.push('now');
    if(x.lundi>lundi) cls.push('fut');
    return `<i class="${cls.join(' ')}" title="${w ? 'Semaine '+w : (x.pause ? 'Sans séance, non comptée' : 'Hors cycle')} · ${escapeHtml(v3gDateCourte(x.lundi))}">${w||(x.pause?'–':'')}</i>`;
  };
  const all = segs.flatMap(s=>s.sem), ici = all.some(x=>x.lundi===lundi), pz = all.some(x=>x.pause);
  return `<div class="v3g-frise">
    <div class="v3g-seg">${segs.map(s=>`<div style="flex:${s.sem.length}"><span>${escapeHtml(s.lab)}</span><div class="v3g-wk">${s.sem.map(cell).join('')}</div></div>`).join('')}</div>
    <div class="v2-legend v3g-leg"><span><i class="c-n"></i>normale</span><span><i class="c-all"></i>allégée</span><span><i class="c-test"></i>test de max</span>${pz?'<span><i class="c-pause"></i>sans séance</span>':''}${ici?'<span><i class="c-now"></i>cette semaine</span>':''}</div>
  </div>`;
}

/* ---------- 4. Essayer avec un exemple ---------- */
const V3G_AVANT = 'ironnutra_avant_exemple';
function v3gVide(){ const d = app.db; return !(d.seances||[]).length && !(d.pesees||[]).length && !(d.journalAlimentaire||[]).length && !(d.checkins||[]).length; }
function v3gExemple(){
  const today = todayISO(), lun = mondayOfISO(today), r = (a,b)=>a+Math.random()*(b-a), ar = (x,p)=>Math.round(x/p)*p;
  const c2 = addDaysISO(lun, -7), c1 = addDaysISO(c2, -7*9);     // cycle 1 : 8 semaines + 1 semaine de test
  const prog = PROGRAMS.find(p=>p.id==='powerlifting-mateo');
  const max0 = {'Squat':140, 'Développé couché':100, 'Soulevé de terre':175}, max1 = {'Squat':150, 'Développé couché':105, 'Soulevé de terre':185};
  const acc = {'Presse à cuisses':140, 'Leg curl':45, 'Crunch à la poulie haute':35, 'Rowing poitrine appuyée':60, 'Développé incliné haltères':28, 'Tirage vertical':60, 'Élévations latérales':10, 'Extension triceps à la poulie':30, 'Squat avec pause':95, 'Soulevé de terre roumain':100, 'Mollets à la machine':80, 'Développé couché prise serrée':75, 'Tirage vertical prise neutre':60, 'Presse à pectoraux':60, 'Rowing assis à la poulie':60, 'Oiseau à la machine':35, 'Curl biceps':14};
  const pct = [.72,.75,.78,.65,.78,.81,.84,.65], jours = [0,1,3,4];
  const seances = [];
  const test = (date, m)=>seances.push({id:uid(), programmeId:FREE_MUSCU_PROGRAM_ID, seanceNumero:2, date, notes:'', isEdit:false, testMax:true, intensite:8, dureeMin:85,
    exercices: V3G_SBD.map(n=>({exercice:n, series:[{poids:ar(m[n]*.5,2.5), reps:5, echauffement:true}, {poids:ar(m[n]*.8,2.5), reps:2, echauffement:true}, {poids:ar(m[n]*.92,2.5), reps:1, essaiMax:true}, {poids:m[n], reps:1, essaiMax:true}, {poids:m[n]+5, reps:0, essaiMax:true, rate:true}]}))});
  test(addDaysISO(c1, -3), max0);
  [[c1, max0, 8], [c2, max1, 2]].forEach(([deb, m, nbSem])=>{
    for(let w=1; w<=nbSem; w++) prog.seances.forEach((sd, j)=>{
      const date = addDaysISO(deb, 7*(w-1)+jours[j]); if(date>today) return;
      const all = prog.semaines[w-1] && prog.semaines[w-1].allegee;
      const ex = sd.exercices.map(e=>{
        const mm = /^(\d+)x(\d+)/.exec(e.series_reps||''); if(!mm) return null;
        let ns = +mm[1], reps = +mm[2]; if(all) ns = Math.max(2, Math.round(ns*.55));
        const kg = m[e.exercice] ? ar(m[e.exercice]*pct[w-1], 2.5) : (acc[e.exercice] ? ar(acc[e.exercice]*(all?.9:1)*(1+w*.01), 2.5) : null);
        return kg ? {exercice:e.exercice, series:Array.from({length:ns}, ()=>({poids:kg, reps}))} : null;
      }).filter(Boolean);
      seances.push({id:uid(), programmeId:'powerlifting-mateo', seanceNumero:sd.numero, date, notes:'', isEdit:false, intensite:7, dureeMin:Math.round(r(60,80)), exercices:ex});
    });
  });
  test(addDaysISO(c2, -4), max1);
  const pesees = []; for(let i=70; i>=0; i-=3) pesees.push({date:addDaysISO(today, -i), poids: Math.round((83.5 - (70-i)*0.03 + r(-0.3,0.3))*10)/10});
  const checkins = []; for(let i=27; i>=0; i--){ if(Math.random()<.2 && i>3) continue; const fin = i<3; checkins.push({date:addDaysISO(today,-i), sommeil: fin?2:(Math.random()<.25?1:(Math.random()<.5?2:3)), energie: fin?1:(Math.random()<.3?2:3), courbatures: fin?1:(Math.random()<.4?2:3)}); }
  const repas = [['petit-dej','Flocons d’avoine et lait',380,18,52,9,80],['dejeuner','Poulet, riz et haricots verts',620,48,70,12,450],['diner','Omelette 3 œufs et pommes de terre',540,30,45,24,400],['collation','Fromage blanc et banane',260,18,38,3,250]];
  const journal = []; for(let i=2; i>=0; i--) repas.forEach(([m,nom,cal,prot,gluc,lip,q])=>journal.push({id:uid(), date:addDaysISO(today,-i), mealId:m, nom, cal, prot, gluc, lip, quantite:q}));
  const db = defaultDB();
  Object.assign(db.settings, {onboardingVu:true, prenom:'Alex', sexe:'homme', taille:178, dateNaissance:'1994-05-10', niveauActivite:2, objectifPoids:78, objectifDate:addDaysISO(today, 90),
    maxs:Object.assign({}, max1), programmesVisibles:['powerlifting-mateo'], heroProgramId:'powerlifting-mateo', powerliftingMigre:true,
    programmesDateDebut:{'powerlifting-mateo':c2}, programmesCycles:{'powerlifting-mateo':[c1, c2]}, derniereSauvegarde:today, v3Exemple:true});
  Object.assign(db, {seances, pesees, checkins, journalAlimentaire:journal});
  return db;
}

/* ---------- Branchements ---------- */
const _v3g = { renderLog: app.renderLog, renderStats: app.renderStats, renderProgramWeek: app.renderProgramWeek, checkinRecommendation: app.checkinRecommendation, renderOnboardingTrack: app.renderOnboardingTrack };
Object.assign(app, {
  renderStats(){
    _v3g.renderStats.call(this);
    const v = document.getElementById('view-stats'); if(!v) return;
    const reg = document.getElementById('stats-regularity');
    let t = document.getElementById('v3g-total');
    if(!t && reg){
      const titre = reg.previousElementSibling;
      (titre && titre.classList.contains('section-title') ? titre : reg).insertAdjacentHTML('beforebegin', `<div id="v3g-total-w"><div class="section-title" style="margin-top:0;">Mon total ${infoBtnHTML('Total = squat + développé couché + soulevé de terre, avec les maxs de Réglages › Mes maxs.\n\nPoints GL : barème officiel de la Fédération internationale de powerlifting (IPF, version de mars 2020), catégorie sans équipement. Il compare des athlètes de poids différents : à total égal, le plus léger a plus de points. Repères grossiers : 60 points, bon pratiquant de salle ; 100 points et plus, niveau international.\n\nLa progression vient de tes séances « Test de max ».')}</div><div id="v3g-total"></div></div>`);
      if(titre && titre.classList.contains('section-title')) titre.style.marginTop = '';
      t = document.getElementById('v3g-total');
    }
    if(t){ const h = v3gCarteTotal(); t.innerHTML = h; t.parentElement.style.display = h ? '' : 'none'; }
    let f = document.getElementById('v3g-forme');
    if(!f){
      const cal = document.getElementById('v2-cal');
      const ancre = cal || reg; if(!ancre) return;
      ancre.insertAdjacentHTML('afterend', `<div id="v3g-forme-w"><div class="section-title">Forme et charges · 4 semaines ${infoBtnHTML('Tes check-ins du matin (écran Sport) jour par jour, à côté du volume soulevé (kg × répétitions).\n\nRouge : mauvais sommeil, énergie faible ou courbatures fortes. Si tes courbatures sont fortes 3 jours de suite, l’appli te propose d’alléger la séance suivante (une série de moins, charges −5 %). C’est toujours toi qui décides.')}</div><div id="v3g-forme"></div></div>`);
      f = document.getElementById('v3g-forme');
    }
    if(f){ const h = v3gCarteForme(); f.innerHTML = h; f.parentElement.style.display = h ? '' : 'none'; }
  },
  renderLog(){
    _v3g.renderLog.apply(this, arguments);
    const L = this.currentLog; if(!L || L.date!==todayISO() || !v3gCourbaturesDurent(L.date)) return;
    const b = document.querySelector('#view-log .v2-banner > b');
    if(b) b.textContent = `Courbatures fortes ${V3G_COURB_JOURS} jours de suite`;
  },
  renderProgramWeek(id){
    _v3g.renderProgramWeek.call(this, id);
    const card = document.querySelector('.wk-card'); if(!card || card.querySelector('.v3g-frise')) return;
    const h = v3gFrise(id); if(h) card.insertAdjacentHTML('beforeend', h);
  },
  checkinRecommendation(c){
    const r = _v3g.checkinRecommendation.call(this, c);
    if(c && c.courbatures===1 && c.date && v3gCourbaturesDurent(c.date) && r.tone!=='low')
      return {label:'Séance allégée conseillée', detail:`Courbatures fortes ${V3G_COURB_JOURS} jours de suite : tes muscles n’ont pas récupéré. Allège aujourd’hui (une série de moins, charges −5 % proposées en séance).`, tone:'low'};
    return r;
  },
  v3gCourbInfo(){
    v2Sheet('Courbatures qui durent', `<p class="v2-p">Tu as noté des <b>courbatures fortes ${V3G_COURB_JOURS} jours de suite</b>. Des courbatures après une séance nouvelle ou plus dure sont normales ; quand elles ne passent pas, la récupération ne suit pas la charge d’entraînement.</p>
      <ul class="v2-ul"><li>À ta prochaine séance, l’appli te propose <b>une série de moins</b> et <b>−5 % sur les charges</b>. Tu peux refuser.</li>
      <li>Regarde ton <b>sommeil</b> et ton <b>déficit calorique</b> : ce sont les deux freins les plus fréquents.</li>
      <li>Une douleur localisée et vive (articulation, tendon) n’est pas une courbature : arrête l’exercice concerné et, si elle persiste, consulte.</li></ul>
      <button type="button" class="v2-act" onclick="v2SheetClose(); nav.tab('nutrition')"><span>Voir ma nutrition</span></button>
      <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Fermer</span></button>`);
  },
  renderOnboardingTrack(){
    _v3g.renderOnboardingTrack.call(this);
    if(!v3gVide()) return;
    const s1 = document.querySelector('#ob-track .ob-slide');
    if(s1 && !s1.querySelector('.v3g-ex')) s1.insertAdjacentHTML('beforeend', `<button type="button" class="v3g-ex" onclick="app.v3gEssayer()">Essayer avec un exemple<small>Une appli déjà remplie, pour voir. Rien n’est gardé.</small></button>`);
  },
  v3gEssayer(){
    if(!v3gVide()){ toast('Tes données sont déjà là : pas d’exemple'); return; }
    try{ localStorage.setItem(V3G_AVANT, JSON.stringify(this.db)); }catch(e){ toast('Impossible de lancer l’exemple ici'); return; }
    this.db = v3gExemple();
    if(!saveDB(this.db)){ toast('Impossible de lancer l’exemple ici'); return; }
    location.reload();
  },
  v3gQuitter(){
    let avant = null; try{ avant = JSON.parse(localStorage.getItem(V3G_AVANT)); }catch(e){}
    const db = (avant && avant.settings && !avant.settings.v3Exemple) ? avant : defaultDB();
    this.db = db; saveDB(db);
    try{ localStorage.setItem(DB_BACKUP_KEY, JSON.stringify(db)); localStorage.removeItem(V3G_AVANT); }catch(e){}
    location.reload();
  },
});
function v3gBandeau(){
  if(!(app.db && app.db.settings && app.db.settings.v3Exemple) || document.getElementById('v3g-band')) return;
  document.body.insertAdjacentHTML('afterbegin', `<div id="v3g-band"><span><b>Exemple</b> · Alex, sportif fictif</span><button type="button" onclick="app.v3gQuitter()">Quitter l’exemple</button></div>`);
  document.documentElement.classList.add('v3g-exemple');
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ()=>setTimeout(v3gBandeau, 0)); else setTimeout(v3gBandeau, 0);
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3g-perf.js']='3166ee277b';
