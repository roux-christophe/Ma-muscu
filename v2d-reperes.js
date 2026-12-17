'use strict';
/* ===================== V2d — calendrier, equilibre d'un aliment, reperes du jour (nov. 2026) ===================== */

/* ---------- Equilibre d'un aliment en un mot ----------
   Seuils "eleve" pour 100 g du code couleur de la FSA britannique (lipides
   17,5 g, AG satures 5 g, sucres 22,5 g, sel 1,5 g ; moitie pour 100 ml de
   boisson). Protéiné : au moins 30 % des calories viennent des proteines.
   Equilibre : aucune valeur elevee ET sucres, AG satures et sel connus
   (sans ces donnees, on n'affirme rien). */
const V2_SEUILS = {lip:17.5, agSatures:5, sucres:22.5, sel:1.5};
function v2EstBoisson(nom){
  const f = nom ? FOOD_DB.find(x=>x.nom===nom) : null;
  return !!(f && /boisson|eaux|jus|laits|sodas?\b/i.test(f.categorie||''));
}
function v2Equilibre(p, nom){
  if(!p) return null;
  const kcal = p.kcal!=null ? Number(p.kcal) : Number(p.cal);
  if(!(kcal>=5)) return null;
  const k = v2EstBoisson(nom) ? 0.5 : 1;
  const mots = {lip:'Gras', agSatures:'Gras', sucres:'Sucré', sel:'Salé'};
  const unites = {lip:'g de lipides', agSatures:'g d’AG saturés', sucres:'g de sucres', sel:'g de sel'};
  let pire = null;
  Object.keys(V2_SEUILS).forEach(c=>{
    if(p[c]==null || isNaN(p[c])) return;
    const r = Number(p[c]) / (V2_SEUILS[c]*k);
    if(r>=1 && (!pire || r>pire.r)) pire = {c, r};
  });
  const n1 = x => v2n(Math.round(Number(x)*10)/10);
  if(pire) return {mot:mots[pire.c], cls:'warn', detail:`${n1(p[pire.c])} ${unites[pire.c]} pour 100 ${k<1?'ml':'g'} (élevé au-delà de ${v2n(V2_SEUILS[pire.c]*k)})`};
  const prot = Number(p.prot)||0;
  if(prot>=8 && prot*4/kcal>=0.30) return {mot:'Protéiné', cls:'good', detail:`${Math.round(prot*4/kcal*100)} % des calories viennent des protéines`};
  if(p.sucres!=null && p.agSatures!=null && p.sel!=null) return {mot:'Équilibré', cls:'ok', detail:'Ni trop gras, ni trop sucré, ni trop salé'};
  return null;
}
function v2EqChip(p, nom){
  const e = v2Equilibre(p, nom);
  return e ? `<span class="v2-eq-chip ${e.cls}" title="${escapeHtml(e.detail)}">${e.mot}</span>` : '';
}

const _v2D = { searchFoodDB: app.searchFoodDB, renderStats: app.renderStats, renderNutriMeals: app.renderNutriMeals, v2RenderQuick: app.v2RenderQuick };
Object.assign(app, {
  searchFoodDB(){
    _v2D.searchFoodDB.call(this);
    const rows = document.querySelectorAll('#nutri-db-results .list-row');
    (this._nutriDbMatches||[]).forEach((f,i)=>{
      const t1 = rows[i] && rows[i].querySelector('.t1');
      if(t1) t1.insertAdjacentHTML('beforeend', v2EqChip(f, f.nom));
    });
  },
  renderNutriMeals(date){
    _v2D.renderNutriMeals.call(this, date);
    this.v2EqSurLignes('#nutri-meals .v2-row');
  },
  v2RenderQuick(){
    _v2D.v2RenderQuick.call(this);
    this.v2EqSurLignes('#v2-quick .v2-row');
  },
  // Ajoute le mot d'equilibre aux lignes du journal dont l'aliment a des valeurs /100 g.
  v2EqSurLignes(sel){
    document.querySelectorAll(sel).forEach(r=>{
      const m = (r.querySelector('.v2-row-main')||{}).getAttribute ? r.querySelector('.v2-row-main').getAttribute('onclick')||'' : '';
      const id = (m.match(/'([^']+)'/)||[])[1];
      const e = id && this.db.journalAlimentaire.find(x=>x.id===id);
      const t1 = r.querySelector('.t1');
      if(e && t1 && !t1.querySelector('.v2-eq-chip')) t1.insertAdjacentHTML('beforeend', v2EqChip(e.product100g, e.nom));
    });
  },

  /* ---------- Reperes du jour (sucres, AG satures, sel, fibres) ---------- */
  renderNutriDetailJour(date){
    const wrap = document.getElementById('nutri-detail-jour');
    if(!wrap) return;
    const entries = this.db.journalAlimentaire.filter(e=>e.date===date);
    if(!entries.length){ wrap.innerHTML = ''; return; }
    const tot = {sucres:0, agSatures:0, fibres:0, sel:0}, couv = {sucres:0, agSatures:0, fibres:0, sel:0};
    const additifs = new Set();
    entries.forEach(e=>{
      const p = e.product100g; if(!p) return;
      const f = (e.quantite!=null ? Number(e.quantite) : 100)/100;
      Object.keys(tot).forEach(k=>{ if(p[k]!=null && !isNaN(p[k])){ tot[k] += p[k]*f; couv[k]++; } });
      if(p.additifs) p.additifs.forEach(a=>additifs.add(a));
    });
    const s = this.db.settings, prof = calculNutritionProfil();
    const kcalRef = prof ? prof.objectifCal : 2000;
    const R = [
      {k:'sucres', lab:'Sucres', ref:90, max:true, src:'repère des étiquettes UE (sucres totaux)'},
      {k:'agSatures', lab:'Graisses saturées', ref:Math.round(kcalRef*0.10/9), max:true, src:'OMS : moins de 10 % de tes calories'},
      {k:'sel', lab:'Sel', ref:s.objectifSel!=null ? Number(s.objectifSel) : 5, max:true, src: s.objectifSel!=null ? 'ton objectif' : 'OMS : moins de 5 g'},
      {k:'fibres', lab:'Fibres', ref:s.objectifFibres!=null ? Number(s.objectifFibres) : 25, max:false, src: s.objectifFibres!=null ? 'ton objectif' : 'OMS : au moins 25 g'},
    ];
    const n = entries.length;
    const barres = R.map(r=>{
      const v = tot[r.k], c = couv[r.k];
      const pct = r.ref>0 ? v/r.ref*100 : 0, trop = r.max && v>r.ref;
      const dec = r.k==='sel' ? 1 : 0;
      const cls = trop ? 'bad' : (r.max ? 'acc' : (pct>=100 ? 'ok' : 'acc'));
      return `<div class="v2-rep">
        <div class="v2-rate-top"><span><b>${r.lab}</b> <small>${r.max?'max.':'min.'} ${v2n(r.ref)} g</small></span><b class="${trop?'bad':''}">${v2n(Number(v.toFixed(dec)))} g${trop?' ⚠':''}</b></div>
        <div class="v2-track"><i class="${cls}" style="width:${Math.max(c?2:0, Math.min(100,pct)).toFixed(1)}%"></i></div>
        <div class="v2-rep-src">${r.src} · ${c} aliment${c>1?'s':''} sur ${n} renseigné${c>1?'s':''}</div>
      </div>`;
    }).join('');
    const mini = Math.min(...Object.values(couv)), maxi = Math.max(...Object.values(couv));
    if(!maxi){
      wrap.innerHTML = `<div class="section-title" style="margin:22px 0 8px;">Repères du jour</div><div class="card"><p class="small-note" style="margin:0;">Aucun aliment du jour ne porte le détail sucres, graisses saturées, sel et fibres. Il apparaît pour les aliments choisis dans la base, scannés ou trouvés en ligne.</p></div>`;
      return;
    }
    const avert = mini<n ? `<p class="v2-note warn" style="margin-top:12px;"><b>Totaux incomplets.</b> Seuls les aliments venus de la base, d’un scan ou de la recherche en ligne portent ce détail. Tes vrais chiffres sont plus élevés.</p>` : '';
    wrap.innerHTML = `<div class="section-title" style="margin:22px 0 8px;display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <span>Repères du jour</span>
        <button type="button" class="info-btn" title="En savoir plus" onclick="app.openInfo(this)" data-info="Sucres : 90 g est le repère imprimé sur les étiquettes européennes, pour les sucres totaux. L’OMS vise les sucres ajoutés (moins de 10 % des calories), que l’appli ne sait pas distinguer.&#10;&#10;Graisses saturées : moins de 10 % des calories (OMS), calculé sur ton budget du jour.&#10;&#10;Sel : moins de 5 g (OMS). Fibres : au moins 25 g.&#10;&#10;Sel et fibres : tes objectifs remplacent ces repères s’ils sont réglés dans Profil &amp; objectif.">i</button>
      </div>
      <div class="card">${barres}${avert}
        ${additifs.size?`<div style="margin-top:12px;"><span class="small-note" style="display:block;margin-bottom:6px;">Additifs détectés aujourd’hui</span><div class="pill-row">${Array.from(additifs).map(a=>`<span class="pill" style="pointer-events:none;">${escapeHtml(a)}</span>`).join('')}</div></div>`:''}
      </div>`;
  },

  /* ---------- Calendrier de regularite (Statistiques sport) ---------- */
  v2CalMois(delta){ this._v2CalM = (this._v2CalM||0) + delta; if(this._v2CalM>0) this._v2CalM = 0; this.v2RenderCalendrier(); },
  v2RenderCalendrier(){
    const box = document.getElementById('v2-cal'); if(!box) return;
    const now = new Date(), d0 = new Date(now.getFullYear(), now.getMonth() + (this._v2CalM||0), 1);
    const y = d0.getFullYear(), m = d0.getMonth(), nbJ = new Date(y, m+1, 0).getDate();
    const pre = (d0.getDay()+6)%7;                       // lundi = 0
    const iso = j => y+'-'+String(m+1).padStart(2,'0')+'-'+String(j).padStart(2,'0');
    const parJour = {};
    let n = 0, min = 0, vol = 0;
    this.db.seances.forEach(l=>{
      if(!l.date || l.date.slice(0,7)!==iso(1).slice(0,7)) return;
      const p = PROGRAMS.find(pp=>pp.id===l.programmeId), s = p && p.seances.find(ss=>ss.numero===l.seanceNumero);
      if(!s) return;
      const cardio = s.type==='cardio';
      parJour[l.date] = parJour[l.date] || {m:false, c:false};
      parJour[l.date][cardio?'c':'m'] = true;
      n++; min += Number(l.dureeMin) || Number(l.cardio && l.cardio.blocs && l.cardio.blocs.reduce((a,b)=>a+(Number(b.duree)||0),0)) || 0;
      vol += computeTotalPoidsSouleve(l, s) || 0;
    });
    const auj = todayISO();
    let cases = '';
    for(let i=0;i<pre;i++) cases += '<span class="v2-cd vide"></span>';
    for(let j=1;j<=nbJ;j++){
      const d = iso(j), t = parJour[d], cls = t ? (t.m && t.c ? 'mc' : (t.m ? 'm' : 'c')) : '';
      cases += `<span class="v2-cd ${cls} ${d===auj?'auj':''} ${d>auj?'futur':''}" ${t?`aria-label="${j} : ${t.m&&t.c?'musculation et cardio':(t.m?'musculation':'cardio')}"`:''}>${j}</span>`;
    }
    const hm = x => x>=60 ? Math.floor(x/60)+' h '+String(x%60).padStart(2,'0') : x+' min';
    const titre = d0.toLocaleDateString('fr-FR', {month:'long', year: y===now.getFullYear() ? undefined : 'numeric'});
    box.innerHTML = `<div class="v2-cal-head">
        <button type="button" class="v2-dots" aria-label="Mois précédent" onclick="app.v2CalMois(-1)">‹</button>
        <b>${titre.charAt(0).toUpperCase()+titre.slice(1)}</b>
        <button type="button" class="v2-dots" aria-label="Mois suivant" onclick="app.v2CalMois(1)" ${(this._v2CalM||0)>=0?'disabled':''}>›</button>
      </div>
      <div class="v2-cal-grid">${['L','M','M','J','V','S','D'].map(x=>`<span class="v2-cd t">${x}</span>`).join('')}${cases}</div>
      <div class="v2-cal-sum"><b>${n} séance${n>1?'s':''}</b>${min?' · '+hm(min):''}${vol?' · '+v2n(vol/1000,1)+' t soulevées':''}</div>
      <div class="v2-legend"><span><i class="m"></i>musculation</span><span><i class="c"></i>cardio</span><span><i class="mc"></i>les deux</span></div>`;
  },
  renderStats(){
    _v2D.renderStats.call(this);
    if(!document.getElementById('v2-cal')){
      const qs = document.getElementById('stats-regularity');
      qs.insertAdjacentHTML('afterend', `<div class="section-title">Calendrier</div><div class="surface" id="v2-cal"></div>`);
    }
    this.v2RenderCalendrier();
  },
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['v2d-reperes.js']='834c6028b2';
