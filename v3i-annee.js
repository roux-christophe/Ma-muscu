'use strict';
/* ===================== V3i — BILANS : SEMAINE, MOIS, TRIMESTRE, ANNEE (dec. 2026) =====================
   Demandes du 27/12 : bilan tres graphique (style epure facon app Forme d'Apple),
   puis choix de la periode : semaine, mois, trimestre ou annee, avec fleches pour
   remonter dans le temps et comparaison avec la periode precedente.
   Ce fichier est AUTONOME : il ne lit que l'objet db passe en parametre, pour
   servir a la fois dans IronNutra (ecran plein) et dans la page claude.ai qui
   lit une sauvegarde. Silhouettes musculaires : seulement si v2fFig/SIL3 existent. */
const V3Y = (()=>{
  const MOIS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  const MOISL = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const JOURS = ['L','M','M','J','V','S','D'];
  const SBD = ['Squat','Développé couché','Soulevé de terre'];
  const GL = {homme:[1199.72839, 1025.18162, 0.00921], femme:[610.32796, 1045.59282, 0.03048]};
  const OBJ_HEBDO = {'powerlifting-mateo':4, 'yes-baby':4, 'force-cardio':6};
  const R1 = '#FF375F', R2 = '#FF9F0A', R3 = '#64D2FF', R4 = '#BF5AF2', GRIS = '#8E8E93';
  const n = (x, d)=>{ if(x==null || isNaN(x)) return '—'; const r = d!=null ? Number(x).toFixed(d) : String(Math.round(Number(x)*100)/100); const p = r.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); return p[1] ? p[0]+','+p[1] : p[0]; };
  const esc = s=>String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iso = d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const jours = (a,b)=>Math.round((new Date(b+'T00:00:00') - new Date(a+'T00:00:00'))/86400000);
  const plus = (a,k)=>{ const d = new Date(a+'T00:00:00'); d.setDate(d.getDate()+k); return iso(d); };
  const lundi = a=>{ const d = new Date(a+'T00:00:00'); d.setDate(d.getDate()-((d.getDay()+6)%7)); return iso(d); };
  const dateC = s=>{ const d = new Date(s+'T00:00:00'); return d.getDate()+' '+MOIS[d.getMonth()]; };
  const maj = s=>s.charAt(0).toUpperCase()+s.slice(1);
  const faite = s=>!!s && !s.echauffement && !s.rate && s.poids!=null && s.reps!=null && Number(s.reps)>0;
  const e1rm = ss=>{ let m = 0; (ss||[]).forEach(s=>{ if(faite(s) && s.poids>0 && s.reps<=12){ const e = s.poids*(1+s.reps/30); if(e>m) m = e; } }); return m; };
  const cardioMin = s=>{ let t = 0; ((s.cardio&&s.cardio.blocs)||[]).forEach(b=>{ t += Number(b.duree)||0; }); if(s.finisherCardio && s.finisherCardio.duree) t += Number(s.finisherCardio.duree)||0; return t; };
  const auj = ()=>iso(new Date());

  /* ---------- Periodes ---------- */
  function periode(type, ref){
    ref = ref || auj();
    const d = new Date(ref+'T00:00:00'), y = d.getFullYear(), m = d.getMonth();
    if(type==='semaine'){ const l = lundi(ref); return {type, debut:l, fin:plus(l,6), titre:'Semaine du '+dateC(l), prec:'à la semaine précédente'}; }
    if(type==='mois') return {type, debut:iso(new Date(y,m,1)), fin:iso(new Date(y,m+1,0)), titre:maj(MOISL[m])+' '+y, prec:'au mois précédent'};
    if(type==='trimestre'){ const q = Math.floor(m/3); return {type, debut:iso(new Date(y,q*3,1)), fin:iso(new Date(y,q*3+3,0)), titre:(q+1)+(q?'e':'er')+' trimestre '+y, prec:'au trimestre précédent'}; }
    return {type:'annee', debut:y+'-01-01', fin:y+'-12-31', titre:String(y), prec:'à l’année précédente'};
  }
  const precedente = p=>periode(p.type, plus(p.debut, -1));
  const suivante = p=>periode(p.type, plus(p.fin, 1));

  /* ---------- Calculs ---------- */
  function donnees(db, per){
    const A = auj(), debut = per.debut, jusqua = per.fin<A ? per.fin : A, dans = x=>x && x>=debut && x<=jusqua;
    const S = (db.seances||[]).filter(s=>s && dans(s.date));
    const jour = {}; let ton = 0, series = 0, minutes = 0, nbSeances = 0, cardioN = 0, cardioM = 0;
    S.forEach(s=>{
      let t = 0, k = 0;
      (s.exercices||[]).forEach(e=>(e.series||[]).forEach(x=>{ if(faite(x)){ k++; t += (Number(x.poids)||0)*Number(x.reps); } }));
      const cm = cardioMin(s); if(!(k>0 || cm>0 || s.endedAt)) return;
      nbSeances++; ton += t; series += k; minutes += (Number(s.dureeMin)||0) || cm;
      if(cm>0){ cardioN++; cardioM += cm; }
      const j = jour[s.date] = jour[s.date] || {t:0, c:0, n:0}; j.t += t; j.c += cm; j.n++;
    });
    const st = db.settings||{}, maxs = st.maxs||{};
    const P = (db.pesees||[]).filter(p=>p && p.poids>0 && dans(p.date)).sort((a,b)=>a.date<b.date?-1:1);
    const toutesP = (db.pesees||[]).filter(p=>p && p.poids>0 && p.date<=jusqua).sort((a,b)=>a.date<b.date?-1:1);
    const bw = toutesP.length ? toutesP[toutesP.length-1].poids : null;
    const C = (db.checkins||[]).filter(c=>c && dans(c.date));
    const moy = k=>{ const v = C.map(c=>c[k]).filter(x=>x>0); return v.length ? v.reduce((a,b)=>a+b,0)/v.length : null; };
    const J = new Set((db.journalAlimentaire||[]).filter(j=>j && dans(j.date)).map(j=>j.date));
    // debut utile : pour une annee commencee en cours de route, on part de la 1re donnee
    const premiers = [Object.keys(jour).sort()[0], P[0]&&P[0].date, C.map(c=>c.date).sort()[0]].filter(Boolean).sort();
    const axe = per.type==='annee' && premiers.length && premiers[0].slice(5,7)!=='01' ? premiers[0].slice(0,8)+'01' : debut;
    const since = per.type==='annee' ? (premiers[0] || debut) : debut, span = Math.max(1, jours(since, jusqua)+1);
    // regularite
    const semaines = new Set(Object.keys(jour).map(lundi));
    const nbSem = Math.max(1, Math.ceil((jours(lundi(since), jusqua)+1)/7)), semActives = semaines.size;
    const obj = OBJ_HEBDO[st.heroProgramId] || 3;
    const reg = per.type==='semaine' ? {v:Math.min(1, nbSeances/obj), det:`${nbSeances} séance${nbSeances>1?'s':''} sur ${obj}`} : {v:Math.min(1, semActives/nbSem), det:`${semActives} sem. sur ${nbSem}`};
    // decoupage pour les mini-histogrammes
    let cases = [], lib = [];
    if(per.type==='annee'){ const m0 = +axe.slice(5,7)-1; for(let m=m0; m<12; m++){ cases.push([axe.slice(0,4)+'-'+String(m+1).padStart(2,'0')+'-01', iso(new Date(+axe.slice(0,4), m+1, 0))]); lib.push(MOIS[m][0].toUpperCase()); } }
    else if(per.type==='semaine'){ for(let k=0;k<7;k++){ const x = plus(debut,k); cases.push([x,x]); lib.push(JOURS[k]); } }
    else { for(let l=lundi(debut); l<=per.fin; l=plus(l,7)){ cases.push([l, plus(l,6)]); lib.push(String(new Date(l+'T00:00:00').getDate())); } }
    const somme = (f)=>cases.map(([a,b])=>Object.entries(jour).reduce((t,[k,o])=>t+(k>=a&&k<=b?f(o):0),0));
    const parCase = somme(o=>o.n), tonCase = somme(o=>o.t);
    // force : maxs actuels, gains des tests de max de la periode
    const total = SBD.reduce((t,l)=>t+(Number(maxs[l])||0), 0), gain = {};
    (db.seances||[]).filter(s=>s.testMax).sort((a,b)=>a.date<b.date?-1:1).forEach(s=>(s.exercices||[]).forEach(e=>{
      if(!SBD.includes(e.exercice)) return; const ok = (e.series||[]).filter(x=>faite(x) && x.poids>0).map(x=>+x.poids); if(!ok.length) return;
      const g = gain[e.exercice] = gain[e.exercice] || {avant:null, dans:null}; const v = Math.max(...ok);
      if(s.date<debut) g.avant = v; else if(s.date<=jusqua) g.dans = Math.max(g.dans||0, v);
    }));
    let totGain = 0, aGain = false;
    SBD.forEach(l=>{ const g = gain[l]; if(g && g.avant!=null && g.dans!=null){ g.d = g.dans - g.avant; totGain += g.d; aGain = true; } });
    const gg = GL[st.sexe==='femme'?'femme':'homme'], gl = (total>0 && bw>=40) ? total*100/(gg[0]-gg[1]*Math.exp(-gg[2]*bw)) : null;
    // progressions (1RM estime) : premiere seance de la periode -> meilleure
    const ex = {};
    S.filter(s=>!s.testMax).sort((a,b)=>a.date<b.date?-1:1).forEach(s=>(s.exercices||[]).forEach(e=>{
      const v = e1rm(e.series); if(!v) return; const o = ex[e.exercice] = ex[e.exercice] || {d0:s.date, v0:0, best:0, nb:0};
      if(per.type==='annee' ? jours(o.d0, s.date)<=28 : s.date===o.d0) o.v0 = Math.max(o.v0, v);
      o.best = Math.max(o.best, v); o.nb++;
    }));
    const prog = per.type==='semaine' ? [] : Object.entries(ex).map(([k,o])=>({nom:k, gain:o.best-o.v0, nb:o.nb})).filter(x=>x.nb>1 && x.gain>0.5).sort((a,b)=>b.gain-a.gain).slice(0,5);
    return {per, debut, jusqua, axe, since, span, prenom:(st.prenom||'').trim(), S, jour, ton, series, minutes, nbSeances, cardioN, cardioM,
      cases, lib, parCase, tonCase, reg, taux:{ck:Math.min(1, C.length/span), nut:Math.min(1, J.size/span)}, nbCk:C.length, jNut:J.size,
      total, gain, totGain:aGain?totGain:null, gl, bw, P, C, forme:{sommeil:moy('sommeil'), energie:moy('energie'), courbatures:moy('courbatures')}, prog,
      objPoids:Number(st.objectifPoids)||null, maxs, muscles: typeof v2fCompteSeances==='function' ? v2fCompteSeances(S).tot : null};
  }

  /* ---------- Morceaux graphiques ---------- */
  function anneaux(d){
    const L = [[d.reg.v, R1, 'Régularité', d.reg.det], [d.taux.ck, R2, 'Check-in', `${d.nbCk} jour${d.nbCk>1?'s':''}`], [d.taux.nut, R3, 'Nutrition', `${d.jNut} jour${d.jNut>1?'s':''} noté${d.jNut>1?'s':''}`]];
    const c = L.map(([v,col],i)=>{ const r = 52-i*15, C = 2*Math.PI*r; return `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${col}" stroke-opacity=".22" stroke-width="12"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C*Math.max(.001,v)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/>`; }).join('');
    return `<div class="v3y-rings"><svg viewBox="0 0 120 120" aria-hidden="true">${c}</svg><ul>${L.map(([v,col,lib,det])=>`<li><span>${lib}</span><b style="color:${col}">${Math.round(v*100)} %</b><small>${esc(det)}</small></li>`).join('')}</ul></div>`;
  }
  function miniBarres(vals, col){
    const mx = Math.max(1, ...vals), hi = vals.indexOf(Math.max(...vals));
    return `<div class="v3y-mb">${vals.map((v,i)=>`<i style="height:${Math.max(v?6:2, v/mx*100).toFixed(0)}%;background:${i===hi&&v?col:col+'73'}"></i>`).join('')}</div>`;
  }
  const delta = (a, b, unit, dec)=>{ if(b==null) return ''; const x = a-b; if(Math.abs(x)<(dec?0.05:0.5)) return `<em>=</em>`; return `<em class="${x>0?'up':'dn'}">${x>0?'▲ +':'▼ −'}${n(Math.abs(x),dec)}</em>`; };
  // Calendrier : grille semaines (annee, trimestre), mois facon calendrier, semaine en barres
  function jourParJour(d){
    const max = Math.max(1, ...Object.values(d.jour).map(x=>x.t||1)), A = auj(), p = d.per;
    const couleur = o=>!o ? null : (o.t>0 ? R1 : R3), op = o=>o.t>0 ? (.4+.6*Math.sqrt(o.t/max)) : .85;
    if(p.type==='semaine'){
      return `<div class="v3y-wk">${d.cases.map(([x],k)=>{ const o = d.jour[x]; const h = o ? Math.max(14, (o.t||max*.4)/max*100) : 0;
        return `<div><div class="v3y-wkb"><i style="height:${h.toFixed(0)}%;background:${o?couleur(o):'transparent'}"></i></div><span class="${x===A?'auj':''}">${JOURS[k]}</span><small>${o&&o.t?n(o.t/1000,1)+' t':(o&&o.c?o.c+' min':'')}</small></div>`; }).join('')}</div>`;
    }
    if(p.type==='mois'){
      const j0 = (new Date(p.debut+'T00:00:00').getDay()+6)%7, nb = jours(p.debut, p.fin)+1;
      let cells = JOURS.map(j=>`<b>${j}</b>`).join('') + '<i></i>'.repeat(j0);
      for(let k=0;k<nb;k++){ const x = plus(p.debut,k), o = d.jour[x], c = couleur(o);
        cells += `<span class="${x===A?'auj':''}${x>A?' fut':''}" style="${c?`background:${c};opacity:${op(o).toFixed(2)};color:#fff`:''}">${k+1}</span>`; }
      return `<div class="v3y-mo">${cells}</div>`;
    }
    const debut = d.axe, j0 = (new Date(debut+'T00:00:00').getDay()+6)%7, nbJ = jours(debut, p.fin)+1;
    const W = Math.ceil((nbJ+j0)/7), cs = Math.min(22, 340/W), s = cs*.8, out = [];
    for(let k=0; k<nbJ; k++){
      const x = plus(debut, k), i = k+j0, o = d.jour[x], c = couleur(o);
      out.push(`<rect x="${(Math.floor(i/7)*cs).toFixed(1)}" y="${((i%7)*cs).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" rx="${(s*.28).toFixed(1)}" fill="${c||(x>A?'rgba(255,255,255,.03)':'rgba(255,255,255,.09)')}" fill-opacity="${c?op(o).toFixed(2):1}">${o?`<title>${esc(dateC(x))}${o.t?' · '+n(o.t/1000,1)+' t':''}</title>`:''}</rect>`);
    }
    const yA = 7*cs+12; let mois = '';
    for(let m=0;m<12;m++){ const x = debut.slice(0,4)+'-'+String(m+1).padStart(2,'0')+'-01'; if(x<debut || x>p.fin) continue; if(p.type==='annee' && (12-(+debut.slice(5,7)))>6 && m%2) continue;
      const k = jours(debut, x)+j0; mois += `<text x="${(Math.floor(k/7)*cs).toFixed(1)}" y="${yA.toFixed(1)}" class="v3y-ax" font-size="${Math.max(7, Math.min(11, cs*.7)).toFixed(1)}">${MOIS[m].replace('.','')}</text>`; }
    return `<svg viewBox="0 0 ${(W*cs).toFixed(1)} ${(yA+2).toFixed(1)}" class="v3y-cal" role="img" aria-label="Séances jour par jour">${out.join('')}${mois}</svg>`;
  }
  function courbe(pts, opt){
    const W = 320, H = 130, L = 4, R = 44, T = 10, B = 20;
    const all = pts.map(p=>p.kg).concat(opt.ligne!=null?[opt.ligne]:[]); if(!all.length) return '';
    let lo = Math.min(...all), hi = Math.max(...all); const pad = Math.max(.6, (hi-lo)*.18); lo -= pad; hi += pad;
    const span = Math.max(6, jours(opt.debut, opt.fin));
    const X = dt=>L + (W-L-R)*Math.max(0, Math.min(1, jours(opt.debut, dt)/span)), Y = v=>T + (H-T-B)*(1-(v-lo)/(hi-lo));
    const p = pts.map(q=>[X(q.d), Y(q.kg)]); if(p.length===1) p.unshift([L, p[0][1]]);
    let g = `<line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="rgba(255,255,255,.12)"/>`;
    if(opt.ligne!=null) g += `<line x1="${L}" x2="${W-R}" y1="${Y(opt.ligne).toFixed(1)}" y2="${Y(opt.ligne).toFixed(1)}" stroke="${GRIS}" stroke-dasharray="2 4"/><text x="${W-R+5}" y="${(Y(opt.ligne)+4).toFixed(1)}" class="v3y-ax">${n(opt.ligne)} kg</text>`;
    g += `<path d="M${p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' L')}" fill="none" stroke="${opt.col}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    const lst = p[p.length-1]; g += `<circle cx="${lst[0].toFixed(1)}" cy="${lst[1].toFixed(1)}" r="4" fill="${opt.col}" stroke="#1C1C1E" stroke-width="2"/>`;
    g += `<text x="${L}" y="${H-5}" class="v3y-ax">${esc(dateC(opt.debut))}</text><text x="${W-R}" y="${H-5}" class="v3y-ax" text-anchor="end">${esc(dateC(opt.fin))}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="v3y-chart" role="img">${g}</svg>`;
  }
  function muscles(d){
    if(!d.muscles || typeof v2fFig!=='function' || !Object.keys(d.muscles).length) return '';
    const mx = Math.max(1, ...Object.values(d.muscles)), col = {};
    Object.entries(d.muscles).forEach(([z,v])=>{ col[z] = [R1, .2+.7*(v/mx)]; });
    const top = Object.entries(d.muscles).sort((a,b)=>b[1]-a[1]).slice(0,4);
    return `<h2>Muscles travaillés</h2><section class="v3y-card v3y-mus"><div class="v3y-sils">${v2fFig('face', col)}${v2fFig('dos', col)}</div>
      <ul class="v3y-list">${top.map(([z,v])=>`<li><span>${esc((typeof V2F_LABELS!=='undefined'&&V2F_LABELS[z])||z)}</span><b>${n(Math.round(v))}</b><small>séries</small></li>`).join('')}</ul></section>`;
  }

  /* ---------- Page ---------- */
  // nav : nom de la fonction a appeler (ex. 'app.v3yNav') avec 'type', 'semaine' | 'prec' | 'suiv'
  function html(db, per, nav){
    const d = donnees(db, per), avant = donnees(db, precedente(per)), A = auj(), suiv = suivante(per);
    const a = avant.nbSeances || avant.P.length ? avant : null;
    const onglets = [['semaine','Semaine'],['mois','Mois'],['trimestre','Trimestre'],['annee','Année']];
    const tete = `<header class="v3y-head">
      <div class="v3y-seg" role="tablist">${onglets.map(([k,l])=>`<button type="button" role="tab" aria-selected="${per.type===k}" class="${per.type===k?'on':''}" onclick="${nav}('type','${k}')">${l}</button>`).join('')}</div>
      <div class="v3y-navp"><button type="button" aria-label="Période précédente" onclick="${nav}('prec')">‹</button><h1>${esc(per.titre)}</h1><button type="button" aria-label="Période suivante" onclick="${nav}('suiv')" ${suiv.debut>A?'disabled':''}>›</button></div>
      <small>${per.fin>=A ? 'En cours · jusqu’au '+esc(dateC(A)) : esc(dateC(per.debut))+' – '+esc(dateC(per.fin))}</small></header>`;
    if(!d.nbSeances && !d.P.length && !d.C.length) return `<div class="v3y">${tete}<section class="v3y-card"><p class="v3y-note">Aucune séance, pesée ni check-in sur cette période.</p></section></div>`;
    const tuile = (lib, col, val, unit, extra)=>`<div class="v3y-tile"><span style="color:${col}">${lib}</span><b>${val}<small>${unit}</small></b>${extra||''}</div>`;
    const pp = d.P.length>=2 ? d.P[d.P.length-1].poids - d.P[0].poids : null;
    return `<div class="v3y">${tete}
      <h2>Activité</h2>
      <section class="v3y-card">${anneaux(d)}</section>
      <div class="v3y-grid">
        ${tuile('Séances', R1, n(d.nbSeances), '', (a?delta(d.nbSeances, a.nbSeances, ''):'')+miniBarres(d.parCase, R1))}
        ${tuile('Soulevé', R2, n(d.ton/1000,1), ' t', (a?delta(d.ton/1000, a.ton/1000, '', 1):'')+miniBarres(d.tonCase, R2))}
        ${tuile('Entraînement', R3, n(Math.round(d.minutes/60*10)/10), ' h', a?delta(d.minutes/60, a.minutes/60, '', 1):'')}
        ${tuile('Séries', R4, n(d.series), '', a?delta(d.series, a.series, ''):'')}
      </div>
      ${a ? `<p class="v3y-cmp">Flèches : comparé ${esc(per.prec)}${per.fin>=A?' (période en cours, pas encore finie)':''}.</p>` : ''}
      <section class="v3y-card"><div class="v3y-ch"><span>Jour par jour</span><small>${d.cardioN?`${d.cardioN} cardio · ${n(d.cardioM)} min`:''}</small></div>${jourParJour(d)}</section>
      ${d.total ? `<h2>Force</h2><section class="v3y-card">
        <div class="v3y-kpi"><div><span>Total</span><b>${n(d.total)}<small> kg</small></b></div>${d.gl!=null?`<div><span>Points GL</span><b>${n(d.gl,1)}</b></div>`:''}${d.totGain?`<div><span>Sur la période</span><b class="${d.totGain>0?'up':''}">${d.totGain>0?'+':''}${n(d.totGain)}<small> kg</small></b></div>`:''}</div>
        <ul class="v3y-list">${SBD.map(l=>{ const g = d.gain[l]; return `<li><span>${esc(l)}</span><b>${n(Number(d.maxs[l])||null)}</b><small>kg${g&&g.d?` · ${g.d>0?'+':''}${n(g.d)}`:''}</small></li>`; }).join('')}</ul></section>` : ''}
      ${d.prog.length ? `<section class="v3y-card"><div class="v3y-ch"><span>Plus fortes progressions</span><small>max estimé</small></div><ul class="v3y-list">${d.prog.map(p=>`<li><span>${esc(p.nom)}</span><b class="up">+${n(Math.round(p.gain))}</b><small>kg</small></li>`).join('')}</ul></section>` : ''}
      ${muscles(d)}
      ${d.bw ? `<h2>Corps</h2><section class="v3y-card">
        <div class="v3y-kpi"><div><span>Poids</span><b>${n(d.bw,1)}<small> kg</small></b></div>${pp!=null?`<div><span>Sur la période</span><b class="${pp<=0?'dn':''}">${pp>0?'+':''}${n(pp,1)}<small> kg</small></b></div>`:''}${d.objPoids?`<div><span>Objectif</span><b>${n(d.objPoids)}<small> kg</small></b></div>`:''}</div>
        ${d.P.length>=2 ? courbe(d.P.map(p=>({d:p.date, kg:p.poids})), {debut:d.axe, fin:d.jusqua, col:R3, ligne:d.objPoids}) : `<p class="v3y-note">${d.P.length?'Une seule pesée':'Pas de pesée'} sur la période.</p>`}</section>` : ''}
      ${d.C.length ? `<section class="v3y-card"><div class="v3y-ch"><span>Forme moyenne</span><small>${d.C.length} check-in${d.C.length>1?'s':''}</small></div>
        <ul class="v3y-bars">${[['Sommeil',d.forme.sommeil,R4],['Énergie',d.forme.energie,R2],['Récupération',d.forme.courbatures,R3]].map(([lib,v,col])=>`<li><span>${lib}</span><div><i style="width:${v==null?0:((v-1)/2*100).toFixed(0)}%;background:${col}"></i></div><b>${v==null?'—':Math.round((v-1)/2*100)+' %'}</b></li>`).join('')}</ul></section>` : ''}
      <p class="v3y-pied">Calculé à partir de tes données IronNutra.</p>
    </div>`;
  }
  return {html, donnees, periode, precedente, suivante};
})();

/* ---------- Branchement dans IronNutra ---------- */
if(typeof app!=='undefined'){
  const _v3yStats = app.renderStats;
  Object.assign(app, {
    v3yOuvrir(type){
      this._v3y = V3Y.periode(type || (this._v3y && this._v3y.type) || 'mois');
      let o = document.getElementById('v3y-ov');
      if(!o){ document.body.insertAdjacentHTML('beforeend', `<div id="v3y-ov" role="dialog" aria-label="Mon bilan"><button type="button" class="v3y-x" onclick="app.v3yFermer()" aria-label="Fermer">✕</button><div class="v3y-sc"></div></div>`); o = document.getElementById('v3y-ov'); }
      this.v3yRendre(); o.classList.add('on'); o.querySelector('.v3y-sc').scrollTop = 0; document.documentElement.classList.add('v3y-lock');
    },
    v3yRendre(){ const o = document.getElementById('v3y-ov'); if(o) o.querySelector('.v3y-sc').innerHTML = V3Y.html(this.db, this._v3y, 'app.v3yNav'); },
    v3yNav(action, type){
      const p = this._v3y; if(!p) return;
      if(action==='type') this._v3y = V3Y.periode(type, p.fin<todayISO() ? p.fin : undefined);
      else if(action==='prec') this._v3y = V3Y.precedente(p);
      else if(action==='suiv') this._v3y = V3Y.suivante(p);
      this.v3yRendre();
    },
    v3yFermer(){ const o = document.getElementById('v3y-ov'); if(o) o.classList.remove('on'); document.documentElement.classList.remove('v3y-lock'); },
    renderStats(){
      _v3yStats.call(this);
      const v = document.getElementById('view-stats'); if(!v || document.getElementById('v3y-cta')) return;
      const tb = v.querySelector('.topbar');
      (tb || v.firstElementChild).insertAdjacentHTML('afterend', `<button type="button" id="v3y-cta" onclick="app.v3yOuvrir()"><svg class="cta-r" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="#FF375F" stroke-width="4" stroke-dasharray="70 100" stroke-linecap="round" transform="rotate(-90 18 18)"/><circle cx="18" cy="18" r="10" fill="none" stroke="#FF9F0A" stroke-width="4" stroke-dasharray="42 100" stroke-linecap="round" transform="rotate(-90 18 18)"/><circle cx="18" cy="18" r="5" fill="none" stroke="#64D2FF" stroke-width="4" stroke-dasharray="22 100" stroke-linecap="round" transform="rotate(-90 18 18)"/></svg><span style="flex:1"><b>Mes bilans</b><small>Semaine, mois, trimestre ou année</small></span><i>›</i></button>`);
    },
  });
}
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3i-annee.js']='b3395bd8e6';
