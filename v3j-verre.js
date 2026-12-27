'use strict';
/* ===================== V3j — THEME « VERRE COLORE » (dec. 2026) =====================
   Valide par Christophe le 27/12 apres demo : 3e theme dans Reglages (Sombre /
   Clair / Verre). Fond en degrade, cartes en verre depoli translucide. Base sur
   le theme sombre (data-theme="dark") + classe th-verre sur <html> ; le style
   est dans v3.css (section V3j). Les bilans (v3i) sont en verre dans tous les themes. */
const _v3jApply = applyTheme;
applyTheme = function(db){
  const t = db && db.settings && db.settings.theme;
  _v3jApply({settings:{theme: t==='light' ? 'light' : 'dark'}});
  document.documentElement.classList.toggle('th-verre', t==='verre');
  document.documentElement.setAttribute('data-verre', String((db && db.settings && db.settings.verreNiveau) || 2));
  const m = document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content', t==='verre' ? '#120E26' : (t==='light' ? '#F3F5F9' : '#0B0C0F'));
};
const _v3jSet = app.setTheme, _v3jRS = app.renderSettings;
Object.assign(app, {
  setTheme(v){
    if(v!=='verre') return _v3jSet.call(this, v);
    this.db.settings.theme = 'verre';
    if(!saveDBOrWarn(this.db)) return;
    applyTheme(this.db); this.renderSettings();
  },
  v3jNiveau(k){ this.db.settings.verreNiveau = k; if(!saveDBOrWarn(this.db)) return; applyTheme(this.db); this.renderSettings(); },
  renderSettings(){
    _v3jRS.apply(this, arguments);
    const l = document.getElementById('set-theme-light'); if(!l) return;
    let b = document.getElementById('set-theme-verre');
    if(!b){ l.insertAdjacentHTML('afterend', `<button type="button" id="set-theme-verre" onclick="app.setTheme('verre')">Verre</button>`); b = document.getElementById('set-theme-verre'); }
    const v = this.db.settings.theme==='verre';
    b.classList.toggle('active', v);
    if(v){ const d = document.getElementById('set-theme-dark'); if(d) d.classList.remove('active'); }
    const row = b.closest('.set-row'); let r = document.getElementById('set-verre-row');
    if(!r && row){ row.insertAdjacentHTML('afterend', `<div class="set-row" id="set-verre-row"><span class="set-l">Transparence</span><div class="segmented set-seg">${[[1,'Moins'],[2,'Moyenne'],[3,'Plus']].map(([k,l])=>`<button type="button" data-v="${k}" onclick="app.v3jNiveau(${k})">${l}</button>`).join('')}</div></div>`); r = document.getElementById('set-verre-row'); }
    if(r){ r.style.display = v ? '' : 'none'; const nv = this.db.settings.verreNiveau || 2; r.querySelectorAll('button').forEach(x=>x.classList.toggle('active', +x.dataset.v===nv)); }
  },
});
applyTheme(app.db);
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3j-verre.js']='d2cf81f08b';
