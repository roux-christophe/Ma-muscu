'use strict';
document.addEventListener('DOMContentLoaded', ()=>{
  app.db = loadDB();
  if(!app.db.settings.powerliftingMigre){
    app.db.settings.powerliftingMigre = true;
    const pv = app.db.settings.programmesVisibles || (app.db.settings.programmesVisibles = []);
    if(!pv.includes('powerlifting-mateo')) pv.push('powerlifting-mateo');
    try{ saveDB(app.db); }catch(e){}
  }
  syncProgrammesPerso(app.db);
  applyTheme(app.db);
  app.renderNavbar('view-home');
  app.renderHome();
  app.maybeShowOnboarding();
  if(window.__restoredFromBackup){
    setTimeout(()=>alert("⚠️ Tes données les plus récentes semblaient endommagées à l'ouverture. L'application a restauré automatiquement la dernière sauvegarde de secours enregistrée — il est possible qu'une séance très récente manque. Vérifie ton historique, et pense à faire \"Copier\" dans Réglages régulièrement."), 400);
  }
  setTimeout(checkForUpdate, 2000);
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible'){ app._syncTimers(); checkForUpdate(); } });
  window.addEventListener('pageshow', ()=>app._syncTimers());
  window.addEventListener('focus', ()=>app._syncTimers());
  // Mode « clavier ouvert » dans la vue Seance (cf. CSS body.kb-open).
  (function(){
    let t;
    const saisie = el => !!(el && el.closest && el.closest('#view-log') && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(checkbox|radio|button|submit)$/.test(el.type||''));
    document.addEventListener('focusin', e=>{ if(saisie(e.target)){ clearTimeout(t); document.body.classList.add('kb-open'); } });
    document.addEventListener('focusout', ()=>{ clearTimeout(t); t = setTimeout(()=>{ if(!saisie(document.activeElement)) document.body.classList.remove('kb-open'); }, 200); });
    document.addEventListener('visibilitychange', ()=>{ if(document.hidden) document.body.classList.remove('kb-open'); });
  })();
  setInterval(checkForUpdate, 20*60*1000);
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['boot.js']='62fec80e0a';
