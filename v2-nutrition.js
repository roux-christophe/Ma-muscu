'use strict';
/* ===================== V2 — NUTRITION (nov. 2026) =====================
   Poids de tendance, depense reelle calculee, bilan, journee complete,
   plan de perte, journal compact, aliments habituels, graphique unique.
   Module additif : chaque fonction d'origine reste appelee ou reprise. */
function v2n(x, d){
  if(x==null || isNaN(x)) return '';
  const r = d!=null ? Number(x).toFixed(d) : String(Math.round(Number(x)*100)/100);
  const parts = r.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return parts[1] ? parts[0]+','+parts[1] : parts[0];
}
// Met au format francais les nombres suivis d'une unite dans les NOEUDS TEXTE
// d'un bloc (jamais dans les champs de saisie).
function v2frText(root){
  if(!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = []; while(w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n=>{
    const t = n.nodeValue; if(!t || !/\d/.test(t)) return;
    let u = t.replace(/(\d)\.(\d+)(?=\s?(?:kg|g|km|L|t)\b)/g, '$1,$2')
      .replace(/(\d)(kg|kcal)\b/g, '$1 $2')
      .replace(/(\d)×(\d)/g, '$1 × $2')
      .replace(/\b(\d{1,3})(\d{3})(?=[\s ](?:kcal|kg)\b)/g, '$1 $2');
    if(u!==t) n.nodeValue = u;
  });
}
formatSeries = function(series){
  if(!series || !series.length) return '';
  return series.filter(s=>s && (s.poids!=null || s.reps!=null))
    .map(s=> (s.poids!=null? v2n(s.poids)+' kg':'—') + (s.reps!=null? ' × '+s.reps:'') + (s.rpe!=null? ' @'+s.rpe:''))
    .join(', ');
};

/* ---------- Poids de tendance (moyenne exponentielle, plus de poids au recent) ---------- */
function v2Tendance(){
  const ps = ((app.db && app.db.pesees) || []).slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0));
  if(!ps.length) return null;
  let t = ps[0].poids, prev = ps[0].date;
  for(let i=1;i<ps.length;i++){
    const gap = Math.max(1, daysBetweenISO(prev, ps[i].date));
    t += (1-Math.pow(0.9, gap)) * (ps[i].poids - t);
    prev = ps[i].date;
  }
  return t;
}
const _v2CalcLegacy = calculNutritionProfil, _v2LatestRaw = latestPoidsKg;
// formuleSeule=true : ignore la depense validee (sert au bilan, qui compare a la formule).
function v2Profil(formuleSeule){
  const ps = (app.db && app.db.pesees) || [];
  const t = ps.length>=3 ? v2Tendance() : null;
  if(t!=null) latestPoidsKg = ()=> Math.round(t*10)/10;
  let niv = null, old = null;
  try{
    let r = _v2CalcLegacy();
    if(!r) return r;
    r.depenseSource = 'formule'; r.tdeeFormule = r.tdee; r.tendance = t!=null;
    const dv = app.db.settings.depenseValidee;
    if(!formuleSeule && dv && dv.kcal>0 && r.bmr>0){
      niv = NIVEAUX_ACTIVITE.find(n=>n.id===(app.db.settings.niveauActivite||3)) || NIVEAUX_ACTIVITE[2];
      const st = app.db.settings, bmrExact = 10*r.poids + 6.25*st.taille - 5*r.age + (st.sexe==='homme' ? 5 : -161);
      old = niv.mult; niv.mult = dv.kcal / (bmrExact>0 ? bmrExact : r.bmr);
      const f = r.tdee;
      r = _v2CalcLegacy();
      r.tdee = dv.kcal; r.depenseSource = 'reelle'; r.tdeeFormule = f; r.depenseDate = dv.date; r.tendance = t!=null;
    }
    return r;
  } finally {
    if(niv) niv.mult = old;
    latestPoidsKg = _v2LatestRaw;
  }
}
calculNutritionProfil = function(){ return v2Profil(false); };

/* ---------- Journees completes et bilan reel ---------- */
function v2JourStats(iso){
  const e = app.db.journalAlimentaire.filter(x=>x.date===iso);
  const sum = k => e.reduce((s,x)=> s+(Number(x[k])||0), 0);
  return {date:iso, n:e.length, cal:sum('cal'), prot:sum('prot'), gluc:sum('gluc'), lip:sum('lip')};
}
function v2Fenetre(jours, finISO){
  const out = []; for(let i=jours;i>=1;i--) out.push(addDaysISO(finISO||todayISO(), -i)); return out;
}
// Jours complets d'une liste de dates : ceux coches par l'utilisateur, plus
// les jours a au moins 70 % du metabolisme de base (probablement complets).
function v2JoursComplets(dates, bmr){
  const jc = app.db.joursComplets || [];
  const liste = dates.filter(d=> jc.includes(d) || v2JourStats(d).cal >= 0.7*bmr);
  return {liste, coches: dates.filter(d=>jc.includes(d)).length, auto:true};
}
function v2Bilan(){
  const f = v2Profil(true);
  if(!f) return null;
  const dates = v2Fenetre(28);
  const jc = v2JoursComplets(dates, f.bmr);
  const ps = (app.db.pesees||[]).slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0));
  let rate = weightRatePerWeek(ps);
  if(rate!=null && ps.length && daysBetweenISO(ps[ps.length-1].date, todayISO())>10) rate = null;
  const mange = jc.liste.length ? jc.liste.reduce((s,d)=> s+v2JourStats(d).cal, 0)/jc.liste.length : 0;
  const sport = dates.reduce((s,d)=> s+(caloriesSportDuJour(d)||0), 0)/dates.length;
  const b = {formule:f, nComplets:jc.liste.length, coches:jc.coches, auto:jc.auto, rate, mange:Math.round(mange), sport:Math.round(sport), manque:[]};
  if(b.nComplets<10) b.manque.push(`${b.nComplets} jour${b.nComplets>1?'s':''} complet${b.nComplets>1?'s':''} sur 28 (il en faut 10)`);
  if(rate==null) b.manque.push('au moins 3 pesées sur les 4 dernières semaines, dont une de moins de 10 jours');
  b.ok = !b.manque.length;
  if(!b.ok){ b.verdict = 'insuffisant'; return b; }
  b.variation = Math.round(-rate*1100);                 // kcal/j tires des reserves (positif si perte)
  b.depense = b.mange + b.variation;
  b.horsSport = Math.max(0, b.depense - b.sport);
  b.estimee = f.tdeeFormule + b.sport;
  b.ecart = b.depense - b.estimee;
  b.verdict = b.depense < f.bmr*1.15 ? 'incomplet' : (Math.abs(b.ecart)<=150 ? 'coherent' : (b.ecart>0 ? 'plus' : 'moins'));
  return b;
}

/* ---------- Aliments habituels ---------- */
function v2Habituels(mealId, max){
  const depuis = addDaysISO(todayISO(), -60);
  const map = {};
  app.db.journalAlimentaire.forEach(e=>{
    if(e.mealId!==mealId || e.date<depuis || !e.nom) return;
    const k = e.nom.trim().toLowerCase();
    if(!map[k]) map[k] = {n:0, last:e};
    map[k].n++; if(e.date>=map[k].last.date) map[k].last = e;
  });
  return Object.values(map).filter(x=>x.n>=2).sort((a,b)=> b.n-a.n || (a.last.date<b.last.date?1:-1)).slice(0, max||3);
}
function v2Recents(exclus, max){
  const vus = new Set((exclus||[]).map(x=>x.last.nom.trim().toLowerCase()));
  const out = [];
  const tri = app.db.journalAlimentaire.slice().sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0));
  for(const e of tri){
    if(!e.nom) continue;
    const k = e.nom.trim().toLowerCase();
    if(vus.has(k)) continue;
    vus.add(k); out.push(e);
    if(out.length>=(max||3)) break;
  }
  return out;
}

/* ---------- Feuille d'actions legere ---------- */
function v2Sheet(titre, corpsHTML){
  let o = document.getElementById('v2-sheet');
  if(!o){
    o = document.createElement('div'); o.id = 'v2-sheet';
    o.addEventListener('click', ev=>{ if(ev.target===o) v2SheetClose(); });
    document.body.appendChild(o);
  }
  o.innerHTML = `<div class="v2-sheet-card" role="dialog" aria-label="${escapeHtml(titre)}"><div class="v2-sheet-grip"></div><div class="v2-sheet-title">${escapeHtml(titre)}</div>${corpsHTML}</div>`;
  o.classList.add('open');
}
function v2SheetClose(){ const o = document.getElementById('v2-sheet'); if(o){ o.classList.remove('open'); o.innerHTML=''; } }

const _v2Nutri = {
  renderNutriMeals: app.renderNutriMeals, renderNutrition: app.renderNutrition, openAddAliment: app.openAddAliment,
  renderNutriStats: app.renderNutriStats, renderNutriCalculResultat: app.renderNutriCalculResultat,
};
Object.assign(app, {
  /* ---------- Journal du jour compact ---------- */
  renderNutriMeals(date){
    const wrap = document.getElementById('nutri-meals');
    const hier = addDaysISO(date, -1);
    const html = MEALS.map(m=>{
      const entries = this.db.journalAlimentaire.filter(e=>e.date===date && e.mealId===m.id);
      const totalCal = entries.reduce((s,e)=>s+(Number(e.cal)||0),0);
      let corps = '';
      if(entries.length){
        corps = `<div class="v2-rows">` + entries.map(e=>`
          <div class="v2-row">
            <div class="v2-row-main" onclick="app.editAliment('${e.id}')"><div class="t1">${escapeHtml(e.nom)}</div><div class="t2">${v2n(Math.round(e.cal)||0)} kcal${e.portion?' · '+escapeHtml(e.portion):''}</div></div>
            <button class="v2-mini" title="Supprimer" aria-label="Supprimer ${escapeHtml(e.nom)}" onclick="app.deleteAliment('${e.id}')">${SVG_TRASH}</button>
          </div>`).join('') + `</div>`;
      } else {
        const h = v2Habituels(m.id, 1)[0];
        if(h){
          const commeHier = this.db.journalAlimentaire.some(e=>e.date===hier && e.mealId===m.id && e.nom===h.last.nom);
          corps = `<div class="v2-sug">
            <div class="v2-sug-txt"><small>↺ ${commeHier?'Comme hier':'Souvent à ce repas'}</small><b>${escapeHtml(h.last.nom)} · ${v2n(Math.round(h.last.cal)||0)} kcal</b></div>
            <button type="button" class="v2-sug-btn" onclick="app.v2AjoutRapide('${h.last.id}','${m.id}')">Ajouter</button>
          </div>`;
        }
      }
      return `<div class="card meal-card v2-meal">
        <div class="v2-meal-head">
          <span class="v2-meal-nom">${escapeHtml(m.label)}</span>
          <span class="prog-badge">${v2n(Math.round(totalCal))} kcal</span>
          <button type="button" class="v2-dots" aria-label="Autres actions pour ${escapeHtml(m.label)}" onclick="app.v2MealMenu('${m.id}')">⋯</button>
          <button type="button" class="v2-plus" aria-label="Ajouter un aliment à ${escapeHtml(m.label)}" onclick="app.openAddAliment('${m.id}')">+</button>
        </div>
        ${corps}
      </div>`;
    }).join('');
    const coche = (this.db.joursComplets||[]).includes(date);
    wrap.innerHTML = html + `<div class="card v2-complet">
      <div><b>Journée complète</b><small>Tout ce que tu as mangé ce jour-là est noté</small></div>
      <label class="switch"><input type="checkbox" aria-label="Journée complète" ${coche?'checked':''} onchange="app.v2ToggleComplet('${date}', this.checked)"></label>
    </div>`;
  },
  v2MealMenu(mealId){
    const date = this._nutriDate || todayISO();
    const n = this.db.journalAlimentaire.filter(e=>e.date===date && e.mealId===mealId).length;
    const label = (MEALS.find(m=>m.id===mealId)||{}).label || '';
    v2Sheet(label, `
      <button type="button" class="v2-act" onclick="v2SheetClose(); app.openCopierRepas('${mealId}')">${SVG_COPY}<span>Copier un repas d’un autre jour</span></button>
      ${n?`<button type="button" class="v2-act" onclick="v2SheetClose(); app.promptSaveRepasType('${mealId}')">${SVG_BOOKMARK}<span>Enregistrer comme repas type</span></button>`:''}
      <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Fermer</span></button>`);
  },
  v2ToggleComplet(date, on){
    const prev = (this.db.joursComplets||[]).slice();
    this.db.joursComplets = on ? Array.from(new Set(prev.concat([date]))) : prev.filter(d=>d!==date);
    if(!saveDBOrWarn(this.db)){ this.db.joursComplets = prev; this.renderNutrition(); return; }
    toast(on ? 'Journée marquée complète ✅' : 'Journée non complète');
  },
  // Ajoute au journal une copie d'une entree existante (habituel, recent).
  v2AjoutRapide(srcId, mealId){
    const src = this.db.journalAlimentaire.find(e=>e.id===srcId);
    if(!src) return;
    const meal = mealId || (this._nutriAdd && this._nutriAdd.mealId) || src.mealId;
    const copie = Object.assign({}, src, {id:uid(), date:this._nutriDate||todayISO(), mealId:meal});
    this.db.journalAlimentaire.push(copie);
    if(!saveDBOrWarn(this.db)){ this.db.journalAlimentaire.pop(); return; }
    const label = ((MEALS.find(m=>m.id===meal)||{}).label||'repas').toLowerCase();
    toast(`${src.nom} ajouté (${label}) ✅`);
    if(document.getElementById('view-nutri-add').classList.contains('active')){ this._v2Ajoutes = (this._v2Ajoutes||[]).concat([src.nom.trim().toLowerCase()]); this.v2RenderQuick(); }
    else this.renderNutrition();
  },
  renderNutrition(){
    _v2Nutri.renderNutrition.call(this);
    v2frText(document.getElementById('nutri-summary'));
    let n = document.getElementById('v2-nudge');
    if(!n){ n = document.createElement('div'); n.id = 'v2-nudge'; const a = document.getElementById('nutri-nudge'); a.parentNode.insertBefore(n, a.nextSibling); }
    n.innerHTML = '';
    const vu = this.db.settings.bilanHebdoVu;
    if((this._nutriDate||todayISO())===todayISO() && (!vu || daysBetweenISO(vu, todayISO())>=7)){
      const b = v2Bilan();
      if(b && b.ok) n.innerHTML = `<button type="button" class="v2-nudge" onclick="nav.push('view-nutri-stats'); app.renderNutriStats();"><span><b>Bilan de la semaine disponible</b><small>Ta dépense réelle sur 4 semaines est calculée</small></span><i>›</i></button>`;
    }
  },

  /* ---------- Ajouter un aliment : habitudes d'abord ---------- */
  v2InitAddView(){
    const v = document.getElementById('view-nutri-add');
    if(!v || document.getElementById('v2-manual')) return;
    const nom = document.getElementById('nutri-add-nom'), save = document.getElementById('nutri-add-save-btn');
    const carte = nom.closest('.card');
    let titre = carte.previousElementSibling;
    const debut = (titre && titre.classList.contains('section-title')) ? titre : carte;
    const man = document.createElement('div'); man.id = 'v2-manual';
    debut.parentNode.insertBefore(man, debut);
    let el = debut;
    while(el){ const next = el.nextElementSibling; man.appendChild(el); if(el===save || el.contains(save)) break; el = next; }
    const quick = document.createElement('div'); quick.id = 'v2-quick';
    man.parentNode.insertBefore(quick, man);
    // Recherche + scan sur une seule ligne.
    const search = document.getElementById('nutri-db-search'), field = search.closest('.field');
    const scanBtn = v.querySelector('button[onclick*="startBarcodeScan"]');
    if(field && scanBtn){
      const st = field.previousElementSibling; if(st && st.classList.contains('section-title')) st.style.display = 'none';
      const ligne = document.createElement('div'); ligne.className = 'v2-search';
      field.parentNode.insertBefore(ligne, field); ligne.appendChild(field);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'v2-scan'; b.setAttribute('aria-label','Scanner un code-barres'); b.textContent = '📷';
      b.onclick = ()=>app.startBarcodeScan(); ligne.appendChild(b);
      const rang = scanBtn.closest('.row'); if(rang) rang.style.display = 'none';
      search.placeholder = 'Rechercher un aliment';
      search.addEventListener('input', ()=> v.classList.toggle('v2-searching', !!search.value.trim()));
    }
    // Tout remplissage du formulaire (recherche, favori, plat, scan, modification) le deplie.
    setInterval(()=>{
      if(!v.classList.contains('active') || !v.classList.contains('v2-collapsed')) return;
      if(nom.value || (app._nutriAdd && app._nutriAdd.editId)) app.v2Manual(true);
    }, 300);
  },
  v2Manual(ouvert, focus){
    const v = document.getElementById('view-nutri-add');
    v.classList.toggle('v2-collapsed', !ouvert);
    if(ouvert && focus){ const n = document.getElementById('nutri-add-nom'); if(n) n.focus(); }
  },
  v2RenderQuick(){
    const q = document.getElementById('v2-quick'); if(!q || !this._nutriAdd) return;
    const mealId = this._nutriAdd.mealId, label = ((MEALS.find(m=>m.id===mealId)||{}).label||'').toLowerCase();
    const hab = v2Habituels(mealId, 3), rec = v2Recents(hab, 3), faits = this._v2Ajoutes||[];
    const ligne = (e, sous)=>`<div class="v2-row">
        <div class="v2-row-main" onclick="app.v2Prefill('${e.id}')"><div class="t1">${escapeHtml(e.nom)}</div><div class="t2">${escapeHtml(sous)}</div></div>
        <b class="v2-kcal">${v2n(Math.round(e.cal)||0)}</b>
        <button type="button" class="v2-plus sm ${faits.includes(e.nom.trim().toLowerCase())?'ok':''}" aria-label="Ajouter ${escapeHtml(e.nom)}" onclick="app.v2AjoutRapide('${e.id}')">${faits.includes(e.nom.trim().toLowerCase())?'✓':'+'}</button>
      </div>`;
    const quand = d => d===todayISO() ? "aujourd'hui" : (d===addDaysISO(todayISO(),-1) ? 'hier' : fmtDayShort(d));
    q.innerHTML =
      (hab.length ? `<div class="section-title">Habituels au ${escapeHtml(label)}</div><div class="card v2-list">${hab.map(h=>ligne(h.last, (h.last.portion?h.last.portion+' · ':'')+h.n+' fois')).join('')}</div>` : '')
      + (rec.length ? `<div class="section-title">Récents</div><div class="card v2-list">${rec.map(e=>ligne(e, (e.portion?e.portion+' · ':'')+quand(e.date))).join('')}</div>` : '')
      + `<button type="button" class="card v2-manual-row" onclick="app.v2Manual(true, true)"><span><b>Saisie manuelle</b><small>Calories et macros à la main</small></span><i>›</i></button>`;
  },
  // Reprend une entree du journal dans le formulaire, pour ajuster la quantite avant d'ajouter.
  v2Prefill(srcId){
    const e = this.db.journalAlimentaire.find(x=>x.id===srcId);
    if(!e || !this._nutriAdd) return;
    this._nutriAdd.product100g = e.product100g || null;
    const set = (k,v)=>{ const el = document.getElementById('nutri-add-'+k); if(el) el.value = (v!=null && v!=='') ? v : ''; };
    set('nom', e.nom); set('cal', e.cal); set('prot', e.prot); set('gluc', e.gluc); set('lip', e.lip); set('portion', e.portion);
    const qw = document.getElementById('nutri-add-quantite-wrap');
    if(e.product100g){ qw.style.display = 'block'; set('quantite', e.quantite); document.getElementById('nutri-add-hint').textContent = "Change la quantité (g) pour recalculer les macros automatiquement, ou corrige les valeurs directement."; }
    else { qw.style.display = 'none'; set('quantite', ''); }
    this.v2Manual(true);
    document.getElementById('v2-manual').scrollIntoView({block:'start'});
  },
  openAddAliment(mealId){
    this.v2InitAddView();
    this._v2Ajoutes = [];
    _v2Nutri.openAddAliment.call(this, mealId);
    const v = document.getElementById('view-nutri-add'); v.classList.remove('v2-searching');
    this.v2Manual(false);
    this.v2RenderQuick();
  },

  /* ---------- Profil & objectif : le plan ---------- */
  renderNutriCalculResultat(){
    const el = document.getElementById('nutri-calcul-resultat');
    const p = calculNutritionProfil();
    const st = this.db.settings, obj = Number(st.objectifPoids);
    if(!p || !obj || !(obj < p.poids)){
      _v2Nutri.renderNutriCalculResultat.call(this);
      if(p){ v2frText(el); el.insertAdjacentHTML('beforeend', this.v2SportSwitchHTML()); }
      return;
    }
    const titre = el.previousElementSibling; if(titre && titre.classList.contains('section-title')) titre.textContent = 'Ton plan';
    const deficit = Math.max(0, p.tdee - p.objectifCal), pctMange = p.tdee>0 ? Math.max(20, Math.min(100, p.objectifCal/p.tdee*100)) : 100;
    const reste = p.poids - obj;
    const sMin = Math.max(0.2, Math.round(p.poids*0.005*10)/10), sMax = Math.max(sMin+0.1, Math.round(p.poids*0.0075*10)/10);
    const ps = (this.db.pesees||[]).slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0));
    const reel = weightRatePerWeek(ps);
    const aRythme = st.objectifRythme!=null && st.objectifRythme!=='' && Number(st.objectifRythme)!==0;
    let demande = null, demandeLabel = '';
    if(aRythme){ demande = Math.abs(Number(st.objectifRythme)); demandeLabel = 'Rythme choisi'; }
    else if(st.objectifDate){ const j = daysBetweenISO(todayISO(), st.objectifDate); if(j>=7){ demande = reste/(j/7); demandeLabel = 'Ta date'; } }
    const ech = Math.max(1, (demande||0)*1.08, sMax*1.3);
    const dateA = r => { const d = new Date(); d.setDate(d.getDate()+Math.round(reste/r*7)); return d.toLocaleDateString('fr-FR', {day:'numeric', month:'long'}); };
    const barre = (lab, sous, val, txt, cls)=>`<div class="v2-rate"><div class="v2-rate-top"><span><b>${lab}</b> ${sous?`<small>${sous}</small>`:''}</span><b class="${cls}">${txt}</b></div><div class="v2-track"><i class="${cls}" style="width:${Math.max(3, Math.min(100, val/ech*100)).toFixed(1)}%"></i></div></div>`;
    const tropVite = demande!=null && demande > sMax+0.02;
    const jMois = iso => new Date(iso+'T00:00:00').toLocaleDateString('fr-FR', {day:'numeric', month:'short'});
    let conseil = '';
    if(tropVite || p.plancherApplique){
      conseil = `<div class="v2-note good"><b>${tropVite ? (aRythme?'Ce rythme est trop rapide.':'Ta date demande un rythme trop rapide.') : 'Ton budget est au plancher de sécurité.'}</b><br>À ${v2n(sMin)} kg par semaine, tu atteins ${v2n(obj)} kg vers le <b>${dateA(sMin)}</b>. À ${v2n(sMax)} : vers le <b>${dateA(sMax)}</b>.</div>
        <button type="button" class="btn btn-primary" style="margin-top:12px;" onclick="app.setNutriField('objectifRythme', ${-sMin})">Passer à ${v2n(sMin)} kg par semaine</button>`;
    } else if(demande!=null){
      conseil = `<div class="v2-note good"><b>Rythme soutenable.</b> À ce rythme, tu atteins ${v2n(obj)} kg vers le <b>${dateA(demande)}</b>.</div>`;
    }
    const source = p.depenseSource==='reelle'
      ? `Dépense réelle validée le ${jMois(p.depenseDate)} <button type="button" class="link" onclick="app.v2ResetDepense()">Revenir à la formule</button>`
      : 'Dépense estimée par la formule (métabolisme × palier)';
    el.innerHTML = `
      <div class="v2-plan-top">
        <div><div class="v2-h">Budget du jour</div><div class="v2-big">${v2n(p.objectifCal)} <small>kcal</small></div></div>
        ${p.plancherApplique?'<span class="v2-chip warn">⚠ Plancher de sécurité</span>':''}
      </div>
      <div class="v2-energy"><div class="eat" style="width:${pctMange.toFixed(1)}%">À manger ${v2n(p.objectifCal)}</div>${deficit>0?`<div class="def">−${v2n(deficit)}</div>`:''}</div>
      <div class="v2-energy-leg"><span>Dépense hors sport : <b>${v2n(p.tdee)} kcal</b></span><span>${deficit>0?'déficit hors sport':''}</span></div>
      <p class="small-note" style="margin-top:6px;">${source}</p>
      <div class="v2-sep"></div>
      <div class="v2-h">Rythme de perte · kg par semaine</div>
      ${demande!=null ? barre(demandeLabel, (!aRythme && st.objectifDate) ? jMois(st.objectifDate) : '', demande, v2n(demande,1), tropVite?'bad':'ok') : ''}
      ${barre('Zone sûre', '', sMax, v2n(sMin)+' à '+v2n(sMax), 'safe')}
      ${reel!=null ? barre('Ton rythme réel', '4 sem.', Math.max(0,-reel), reel<0 ? v2n(-reel,1) : '+'+v2n(reel,1), 'real') : '<p class="small-note" style="margin-top:10px;">Rythme réel : il faut au moins 3 pesées sur 10 jours.</p>'}
      ${conseil}
      ${aRythme?`<p class="small-note" style="margin-top:10px;">Rythme fixé à ${v2n(Math.abs(Number(st.objectifRythme)))} kg par semaine. <button type="button" class="link" onclick="app.setNutriField('objectifRythme','')">Revenir à la date cible</button></p>`:''}
      ${this.v2SportSwitchHTML()}
      <div class="v2-sep"></div>
      <p class="small-note">Métabolisme de base ${v2n(p.bmr)} kcal · ${p.age} ans · ${p.tendance?'poids de tendance':'poids'} ${v2n(p.poids,1)} kg</p>
      <p class="small-note" style="margin-top:6px;">Macros cibles : ${p.macros.proteines} g protéines · ${p.macros.glucides} g glucides · ${p.macros.lipides} g lipides.</p>`;
  },
  v2SportSwitchHTML(){
    const on = !!this.db.settings.ajouterCaloriesSport;
    return `<div class="v2-switch-row"><div><b>Ajouter le sport au budget</b><small>${on?'Activé : tes séances ajoutent des calories à manger':'Désactivé : tes séances creusent le déficit'}</small></div>
      <label class="switch"><input type="checkbox" aria-label="Ajouter le sport au budget" ${on?'checked':''} onchange="app.toggleSportBudget(this.checked); app.renderNutriCalculResultat();"></label></div>`;
  },
  v2ResetDepense(){
    const prev = this.db.settings.depenseValidee;
    delete this.db.settings.depenseValidee;
    if(!saveDBOrWarn(this.db)){ this.db.settings.depenseValidee = prev; return; }
    toast('Retour à la formule');
    if(document.getElementById('view-nutri-profil').classList.contains('active')) this.renderNutriCalculResultat(); else this.renderNutriStats();
  },
  v2AppliquerDepense(kcal){
    const s = this.db.settings, prev = {d:s.depenseValidee, v:s.bilanHebdoVu};
    s.depenseValidee = {kcal:Math.round(kcal), date:todayISO()}; s.bilanHebdoVu = todayISO();
    if(!saveDBOrWarn(this.db)){ s.depenseValidee = prev.d; s.bilanHebdoVu = prev.v; return; }
    const p = calculNutritionProfil();
    toast(`Budget recalculé : ${v2n(p.objectifCal)} kcal ✅`);
    this.renderNutriStats();
  },
  // Budget que donnerait une depense hors sport donnee (sans rien enregistrer).
  v2BudgetAvec(kcal){
    const s = this.db.settings, prev = s.depenseValidee;
    s.depenseValidee = {kcal:Math.round(kcal), date:todayISO()};
    try{ const p = calculNutritionProfil(); return p ? p.objectifCal : null; }
    finally{ if(prev) s.depenseValidee = prev; else delete s.depenseValidee; }
  },
  v2BilanVu(){ this.db.settings.bilanHebdoVu = todayISO(); saveDBOrWarn(this.db); this.renderNutriStats(); },

  /* ---------- Statistiques nutrition : bilan reel + graphique unique ---------- */
  v2SetNsTab(k){ this._v2NsTab = k; this.renderNutriStats(); },
  renderNutriStats(){
    const v = document.getElementById('view-nutri-stats');
    let c = document.getElementById('v2-ns');
    if(!c){
      const top = v.querySelector('.topbar');
      Array.from(v.children).forEach(ch=>{ if(ch!==top) ch.remove(); });
      c = document.createElement('div'); c.id = 'v2-ns'; v.appendChild(c);
    }
    const p = calculNutritionProfil(), b = v2Bilan();
    // --- Bilan reel
    let bilan = '';
    if(!b){
      bilan = `<p class="empty">Complète ton profil (Profil &amp; objectif) pour calculer ton bilan.</p>`;
    } else if(!b.ok){
      bilan = `<p class="small-note" style="margin:0;">Pas encore assez de données pour calculer ta dépense réelle. Il manque :</p>
        <ul class="v2-ul">${b.manque.map(m=>`<li>${escapeHtml(m)}</li>`).join('')}</ul>
        <p class="small-note" style="margin-top:8px;">Coche « Journée complète » en bas du journal les jours où tu as tout noté.</p>`;
    } else {
      const max = Math.max(b.depense, b.estimee, 1);
      const bloc = (val, lab, cls)=>`<div class="v2-eq ${cls||''}"><b>${v2n(val)}</b><small>${lab}</small></div>`;
      const sens = b.rate<0 ? 'perte' : 'prise';
      const msg = {
        incomplet: [`Journal sans doute incomplet.`, `Ta dépense calculée (${v2n(b.depense)} kcal) est trop proche de ton métabolisme de base (${v2n(b.formule.bmr)}). C’est peu plausible avec ton activité : il manque probablement des aliments dans tes journées.`, 'warn'],
        coherent: [`Cohérent avec l’estimation de l’appli.`, `L’écart n’est que de ${v2n(Math.abs(b.ecart))} kcal. Ton budget actuel est bien réglé.`, 'good'],
        plus: [`Tu dépenses ${v2n(b.ecart)} kcal de plus que l’estimation.`, `Ton budget peut monter sans ralentir ta perte.`, 'good'],
        moins: [`Tu dépenses ${v2n(-b.ecart)} kcal de moins que l’estimation.`, `Soit ton journal oublie des aliments, soit l’estimation de l’appli est trop haute.`, 'warn'],
      }[b.verdict];
      const dejaReelle = p && p.depenseSource==='reelle';
      let action = '';
      if(b.verdict==='moins' && b.coches<10){
        // Baisser le budget sur un journal peut-etre incomplet serait risque : on exige des jours coches.
        action = `<p class="small-note" style="margin-top:10px;">Avant de baisser ton budget, coche « Journée complète » au moins 10 jours (${b.coches} coché${b.coches>1?'s':''} pour l’instant). L’appli te proposera alors un nouveau budget.</p>`;
      } else if(b.verdict==='plus' || b.verdict==='moins'){
        const prop = this.v2BudgetAvec(b.horsSport);
        action = prop===p.objectifCal
          ? `<p class="small-note" style="margin-top:10px;">Ton budget ne change pas : il reste à ${v2n(prop)} kcal${p.plancherApplique?' (plancher de sécurité)':''}.</p>
             <button type="button" class="btn btn-ghost" style="margin-top:4px;" onclick="app.v2BilanVu()">Compris</button>`
          : `<div class="v2-cmp" style="margin-top:14px;"><span>Budget actuel</span><b>${v2n(p.objectifCal)} kcal</b></div>
          <div class="v2-cmp" style="margin-top:6px;"><span>Budget proposé</span><b class="v2-moy">${v2n(prop)} kcal</b></div>
          <button type="button" class="btn btn-primary" style="margin-top:12px;" onclick="app.v2AppliquerDepense(${b.horsSport})">Recalculer mon budget</button>
          <button type="button" class="btn btn-ghost" style="margin-top:6px;" onclick="app.v2BilanVu()">Garder le budget actuel</button>`;
      }
      bilan = `<div class="v2-eqs">${bloc(b.mange, 'mangé, jours complets', 'c1')}<i>+</i>${bloc(b.variation, `${sens} : ${v2n(Math.abs(b.rate),1)} kg/sem`, 'c2')}<i>=</i>${bloc(b.depense, 'dépense réelle')}</div>
        <div class="v2-cmp"><span>Dépense réelle</span><b>${v2n(b.depense)} kcal</b></div><div class="v2-track big"><i class="white" style="width:${(b.depense/max*100).toFixed(1)}%"></i></div>
        <div class="v2-cmp"><span>Estimation de l’appli (formule + sport)</span><b>${v2n(b.estimee)} kcal</b></div><div class="v2-track big"><i class="grad" style="width:${(b.estimee/max*100).toFixed(1)}%"></i></div>
        <div class="v2-note ${msg[2]}"><b>${msg[0]}</b><br>${msg[1]}</div>
        <p class="small-note" style="margin-top:10px;">${b.nComplets} jours complets sur 28${b.auto?' (jours cochés ou assez remplis)':' (jours cochés)'}.${dejaReelle?` Budget actuel basé sur ta dépense réelle du ${new Date(p.depenseDate+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}. <button type="button" class="link" onclick="app.v2ResetDepense()">Revenir à la formule</button>`:''}</p>
        ${action}`;
    }
    // --- Graphique unique 14 jours
    const tab = this._v2NsTab || 'cal';
    const TABS = [['cal','Calories','kcal'],['prot','Protéines','g'],['gluc','Glucides','g'],['lip','Lipides','g']];
    const unit = TABS.find(t=>t[0]===tab)[2];
    const cible = !p ? null : (tab==='cal' ? p.objectifCal : (tab==='prot' ? p.macros.proteines : (tab==='gluc' ? p.macros.glucides : p.macros.lipides)));
    const today = todayISO();
    const dates = v2Fenetre(13).concat([today]);
    const jc = v2JoursComplets(dates.filter(d=>d!==today), p ? p.bmr : 1500).liste;
    const jours = dates.map(d=>{ const s = v2JourStats(d); return {d, v:Math.round(s[tab]), saisi:s.n>0, complet:jc.includes(d), today:d===today}; });
    const comp = jours.filter(j=>j.complet);
    const moy = comp.length ? Math.round(comp.reduce((s,j)=>s+j.v,0)/comp.length) : null;
    const W = 326, H = 156, base = 130, haut = 112, bw = 15, gap = (W-14*bw)/13;
    const maxV = Math.max(cible||0, ...jours.map(j=>j.v), 1)*1.08;
    const L1 = ['D','L','M','M','J','V','S'];
    let bars = '';
    jours.forEach((j,i)=>{
      const x = i*(bw+gap), cx = x+bw/2;
      if(!j.saisi){ bars += `<rect x="${x.toFixed(1)}" y="${base-24}" width="${bw}" height="24" rx="4" class="v2-bar-none"/>`; }
      else { const h = Math.max(3, j.v/maxV*haut); bars += `<rect x="${x.toFixed(1)}" y="${(base-h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="4" class="${j.today?'v2-bar-today':(j.complet?'v2-bar-full':'v2-bar-part')}"/>`;
        if(j.today) bars += `<text x="${cx.toFixed(1)}" y="${(base-h-5).toFixed(1)}" font-size="9.5" font-weight="700" text-anchor="middle" class="v2-svg-txt">${v2n(j.v)}</text>`; }
      bars += `<text x="${cx.toFixed(1)}" y="${H-6}" font-size="9.5" text-anchor="middle" class="v2-svg-faint">${L1[new Date(j.d+'T00:00:00').getDay()]}</text>`;
    });
    const oy = cible ? base - cible/maxV*haut : null;
    c.innerHTML = `
      <div class="section-title" style="margin-top:0;">Bilan réel · 4 dernières semaines<button type="button" class="info-btn" title="En savoir plus" onclick="app.openInfo(this)" data-info="Ta dépense réelle se déduit de deux mesures : ce que tu manges les jours complets, et l’évolution de ton poids (1 kg ≈ 7 700 kcal).&#10;&#10;Elle est plus fiable que la formule dès que tu as au moins 10 jours complets et des pesées régulières. L’appli ne change jamais ton budget seule : c’est toi qui valides.">i</button></div>
      <div class="card" id="v2-bilan">${bilan}</div>
      <div class="section-title">14 derniers jours</div>
      <div class="surface" id="v2-chart">
        <div class="v2-seg">${TABS.map(t=>`<button type="button" class="${t[0]===tab?'active':''}" onclick="app.v2SetNsTab('${t[0]}')">${t[1]}</button>`).join('')}</div>
        <div class="v2-cmp" style="margin-top:12px;"><span>Moyenne des jours complets</span><b class="v2-moy">${moy!=null ? v2n(moy)+' '+unit : '—'}</b></div>
        <svg width="100%" viewBox="-4 0 ${W+8} ${H}" style="display:block;margin-top:6px;" role="img" aria-label="Histogramme des 14 derniers jours">
          <defs><pattern id="v2hat" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="v2-hat"/></pattern></defs>
          ${oy!=null?`<line x1="0" x2="${W}" y1="${oy.toFixed(1)}" y2="${oy.toFixed(1)}" class="v2-obj"/><text x="0" y="${(oy-6).toFixed(1)}" font-size="10.5" font-weight="800" class="v2-obj-txt">Objectif ${v2n(cible)}</text>`:''}
          ${bars}
        </svg>
        <div class="v2-legend"><span><i class="full"></i>jour complet</span><span><i class="part"></i>incomplet</span><span><i class="today"></i>en cours</span><span><i class="none"></i>non saisi</span></div>
      </div>`;
  },
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['v2-nutrition.js']='9b351106d3';
