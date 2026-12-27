'use strict';
/* ===================== V3k — IDENTITE : STATUE SIGNATURE + THEME « ACIER » (dec. 2026) =====================
   Valide par Christophe le 28/12 (variante A « acier + rouge braise ») apres la
   video MoveMate : toutes les applis se ressemblent, on se differencie par la
   statue (son image a lui) et par une couleur « fonte ».
   1. Statue partout (tous themes) : sur la carte « Prochaine seance » avec les
      muscles de la seance du jour, et dans le pop-up de fin de seance.
   2. 4e theme « Acier » dans Reglages : fond graphite, rouge braise. */
const V3K_ROUGE = '#E0262F', V3K_ROUGE2 = '#FF6B6B';
function v3kCouleurs(noms){
  const col = {};
  (noms||[]).forEach(n=>{ const m = typeof v2fMuscles==='function' && v2fMuscles(n); if(!m) return;
    col[m.p] = [V3K_ROUGE, .9]; (m.s||[]).forEach(z=>{ if(!col[z]) col[z] = [V3K_ROUGE2, .45]; }); });
  return col;
}
const _v3kApply = applyTheme;
applyTheme = function(db){
  const t = db && db.settings && db.settings.theme;
  _v3kApply(t==='acier' ? {settings:Object.assign({}, db.settings, {theme:'dark'})} : db);
  document.documentElement.classList.toggle('th-acier', t==='acier');
  if(t==='acier'){ const m = document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content', '#0D0E10'); }
};
const _v3k = { setTheme: app.setTheme, renderSettings: app.renderSettings, renderHomeHero: app.renderHomeHero, v2hBravo: app.v2hBravo };
Object.assign(app, {
  setTheme(v){
    if(v!=='acier') return _v3k.setTheme.call(this, v);
    this.db.settings.theme = 'acier';
    if(!saveDBOrWarn(this.db)) return;
    applyTheme(this.db); this.renderSettings();
  },
  renderSettings(){
    _v3k.renderSettings.apply(this, arguments);
    const ref = document.getElementById('set-theme-verre') || document.getElementById('set-theme-light'); if(!ref) return;
    let b = document.getElementById('set-theme-acier');
    if(!b){ ref.insertAdjacentHTML('afterend', `<button type="button" id="set-theme-acier" onclick="app.setTheme('acier')">Acier</button>`); b = document.getElementById('set-theme-acier'); }
    const a = this.db.settings.theme==='acier';
    b.classList.toggle('active', a);
    if(a) ['set-theme-dark','set-theme-light','set-theme-verre'].forEach(id=>{ const x = document.getElementById(id); if(x) x.classList.remove('active'); });
  },
  renderHomeHero(){
    const r = _v3k.renderHomeHero.apply(this, arguments);
    try{
      const el = document.getElementById('home-hero'), c = this._heroCtx; if(!el || !c || typeof v2fFig!=='function') return r;
      const info = this.nextSeanceInfo(c.id), sd = info && info.seance; if(!sd || sd.type==='cardio') return r;
      const col = v3kCouleurs((sd.exercices||[]).map(e=>e.exercice)); if(!Object.keys(col).length) return r;
      el.classList.add('v3k-hero');
      el.insertAdjacentHTML('beforeend', `<div class="v3k-statue" aria-hidden="true">${v2fFig('face', col)}</div>`);
      const prim = Object.entries(col).filter(([z,v])=>v[1]>.8).map(([z])=>(V2F_LABELS[z]||z).toLowerCase()).slice(0,3);
      const h = el.querySelector('.headline'); if(h && prim.length) h.insertAdjacentHTML('afterend', `<div class="v3k-tag">Aujourd’hui : ${escapeHtml(prim.join(', '))}</div>`);
    }catch(e){}
    return r;
  },
  v2hBravo(L){
    const r = _v3k.v2hBravo.apply(this, arguments);
    setTimeout(()=>{ try{
      const c = document.querySelector('#v2h-bravo .v2h-card'); if(!c || c.querySelector('.v3k-bravo') || typeof v2fFig!=='function') return;
      const col = v3kCouleurs((L.exercices||[]).filter(e=>(e.series||[]).some(v2SerieFaite)).map(e=>e.exercice)); if(!Object.keys(col).length) return;
      const ttl = [...c.children].find(x=>/monstre/i.test(x.textContent)) || c.lastElementChild;
      ttl.insertAdjacentHTML('beforebegin', `<div class="v3k-bravo" aria-hidden="true">${v2fFig('face', col)}${v2fFig('dos', col)}</div>`);
    }catch(e){} }, 60);
    return r;
  },
});
applyTheme(app.db);
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3k-acier.js']='e77a0339d2';
