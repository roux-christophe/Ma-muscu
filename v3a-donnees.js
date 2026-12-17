'use strict';
/* ===================== V3a — PROTECTION DES DONNEES ET HORS-LIGNE (dec. 2026) =====================
   1. Demande a Safari de ne pas effacer les donnees (navigator.storage.persist,
      Safari 17+). Sans ca, Safari peut effacer les donnees d'un site non ouvert
      depuis 7 jours.
   2. Copie miroir de la base dans IndexedDB (quota bien plus grand que
      localStorage, limite a environ 5 Mo dans Safari).
   3. Si localStorage est plein : la copie de secours interne (qui double la
      place prise) est supprimee et l'ecriture retentee.
   4. Rappel de sauvegarde hebdomadaire (partage vers Fichiers / iCloud).
   5. Verification que tous les fichiers deposes sur GitHub sont a jour.
   6. Mode hors-ligne (service worker sw.js). */
const V3 = {persist:null, miroir:null, quotaPlein:false};

function v3TailleLocale(){
  let n = 0;
  try{ for(let i=0;i<localStorage.length;i++){ const k = localStorage.key(i); n += k.length + (localStorage.getItem(k)||'').length; } }catch(e){}
  return n*2;   // octets (UTF-16)
}
function v3Mo(o){ return (o/1048576).toLocaleString('fr-FR', {maximumFractionDigits: o<1048576?2:1}); }

async function v3Persister(){
  try{
    if(!(navigator.storage && navigator.storage.persist)) return (V3.persist = null);
    V3.persist = (await navigator.storage.persisted()) || (await navigator.storage.persist());
  }catch(e){ V3.persist = null; }
  return V3.persist;
}

/* ---------- IndexedDB ---------- */
function v3Idb(){
  return new Promise((ok, ko)=>{
    if(!window.indexedDB) return ko(new Error('IndexedDB absent'));
    const r = indexedDB.open('ironnutra', 1);
    r.onupgradeneeded = ()=> r.result.createObjectStore('copies');
    r.onsuccess = ()=> ok(r.result);
    r.onerror = ()=> ko(r.error);
  });
}
async function v3IdbEcrire(cle, val){
  const d = await v3Idb();
  return new Promise((ok, ko)=>{ const t = d.transaction('copies', 'readwrite'); t.objectStore('copies').put(val, cle); t.oncomplete = ()=>ok(true); t.onerror = ()=>ko(t.error); });
}
async function v3IdbLire(cle){
  const d = await v3Idb();
  return new Promise((ok, ko)=>{ const r = d.transaction('copies').objectStore('copies').get(cle); r.onsuccess = ()=>ok(r.result); r.onerror = ()=>ko(r.error); });
}

let _v3MiroirT = null;
const _v3SaveDB = saveDB;
saveDB = function(db){
  let ok = _v3SaveDB(db);
  if(!ok){
    // Quota plein : on libere la copie de secours interne (le miroir IndexedDB la remplace) et on retente.
    try{
      const payload = JSON.stringify(db);
      localStorage.removeItem(DB_BACKUP_KEY);
      for(let i=localStorage.length-1;i>=0;i--){ const k = localStorage.key(i); if(k && k.indexOf(DB_KEY+'_corrompu_')===0) localStorage.removeItem(k); }
      localStorage.setItem(DB_KEY, payload);
      ok = localStorage.getItem(DB_KEY)===payload;
    }catch(e){ ok = false; }
    V3.quotaPlein = !ok;
  }
  try{ if(ok) localStorage.setItem('ironnutra_maj', String(Date.now())); }catch(e){}
  clearTimeout(_v3MiroirT);
  const t = Date.now();
  _v3MiroirT = setTimeout(()=>{
    v3IdbEcrire('db', {t, json: JSON.stringify(db)}).then(()=>{ V3.miroir = t; }).catch(()=>{});
  }, ok ? 600 : 0);
  return ok;
};

// Au demarrage : si la copie IndexedDB est plus recente que localStorage (ecriture locale ratee) ou si
// localStorage a ete vide, on propose de la restaurer.
async function v3VerifierMiroir(){
  try{
    const c = await v3IdbLire('db'); if(!c || !c.json) return;
    V3.miroir = c.t;
    let tLocal = 0; try{ tLocal = Number(localStorage.getItem('ironnutra_maj'))||0; }catch(e){}
    const vide = !(app.db.seances||[]).length && !(app.db.journalAlimentaire||[]).length;
    if(c.t > tLocal + 5000 || (vide && c.json.length > 2000)){
      const d = tryParseDB(c.json); if(!d) return;
      v2Sheet('Données plus récentes trouvées', `<p class="v2-p">Une copie de tes données du <b>${new Date(c.t).toLocaleString('fr-FR')}</b> est plus récente que celle chargée (${d.seances.length} séances, ${d.journalAlimentaire.length} aliments notés).</p>
        <button type="button" class="btn btn-primary" style="width:100%;margin-top:10px;" onclick="app.v3RestaurerMiroir()">Restaurer cette copie</button>
        <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Garder les données actuelles</span></button>`);
      app._v3Copie = d;
    }
  }catch(e){}
}

/* ---------- Sauvegarde : partage vers Fichiers / iCloud ---------- */
const _v3Backup = app.downloadBackup;
Object.assign(app, {
  v3RestaurerMiroir(){
    if(!this._v3Copie) return;
    this.db = this._v3Copie; this._v3Copie = null;
    saveDBOrWarn(this.db); v2SheetClose(); toast('Copie restaurée'); location.reload();
  },
  async downloadBackup(){
    const nom = 'ironnutra-sauvegarde-'+todayISO()+'.json';
    const data = JSON.stringify(this.db, null, 2);
    let fait = false;
    try{
      const f = new File([data], nom, {type:'application/json'});
      if(navigator.canShare && navigator.canShare({files:[f]})){
        await navigator.share({files:[f], title:'Sauvegarde IronNutra'});
        fait = true;
      }
    }catch(e){ if(e && e.name==='AbortError') return; }
    if(!fait) _v3Backup.call(this);
    this.db.settings.derniereSauvegarde = todayISO();
    saveDB(this.db);
    const b = document.getElementById('v3-sauv'); if(b) b.remove();
    if(this.renderV3Stockage) this.renderV3Stockage();
  },
  v3JoursSansSauvegarde(){
    const d = this.db.settings.derniereSauvegarde;
    if(!d) return null;
    return daysBetweenISO(d, todayISO());
  },
  renderV3Rappel(){
    const hero = document.getElementById('home-hero'); if(!hero) return;
    const old = document.getElementById('v3-sauv'); if(old) old.remove();
    const n = (this.db.seances||[]).length + (this.db.journalAlimentaire||[]).length;
    if(n<5) return;
    const j = this.v3JoursSansSauvegarde();
    if(j!=null && j<7) return;
    const txt = j==null ? 'Aucune sauvegarde enregistrée' : `Dernière sauvegarde il y a ${j} jours`;
    hero.insertAdjacentHTML('beforebegin', `<div class="v3-sauv" id="v3-sauv"><span>💾 ${txt}</span><button type="button" onclick="app.downloadBackup()">Sauvegarder</button></div>`);
  },
  renderV3Stockage(){
    const ver = document.getElementById('set-version'); if(!ver) return;
    const grp = ver.closest('.set-group'); if(!grp) return;
    let el = document.getElementById('v3-stock');
    if(!el){ grp.insertAdjacentHTML('beforebegin', '<div class="section-title">Mes données</div><div class="set-group" id="v3-stock"></div>'); el = document.getElementById('v3-stock'); }
    const o = v3TailleLocale(), lim = 5*1048576, pct = Math.min(100, Math.round(o/lim*100));
    const j = this.v3JoursSansSauvegarde();
    const fichiers = v3FichiersPasAJour();
    el.innerHTML = `<div class="set-row"><div class="set-l" style="flex:1;"><div style="width:100%;"><div>Place utilisée : <b>${v3Mo(o)} Mo</b> sur ≈ 5 Mo</div>
        <div class="v3-jauge ${pct>=80?'haut':''}"><i style="width:${pct}%"></i></div>
        <div class="set-sub">Copie de secours incluse. Au-delà de 80 %, sauvegarde puis supprime d’anciennes données.</div></div></div></div>
      <div class="set-row"><span class="set-l">Protection contre l’effacement par Safari</span><span class="set-val">${V3.persist===true?'✓ Active':(V3.persist===false?'Refusée par Safari':'Non disponible')}</span></div>
      <div class="set-row"><span class="set-l">Copie de secours sur l’iPhone</span><span class="set-val">${V3.miroir?'✓ '+new Date(V3.miroir).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' '+new Date(V3.miroir).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'—'}</span></div>
      <div class="set-row"><span class="set-l">Dernière sauvegarde (fichier)</span><span class="set-val">${j==null?'Jamais':(j===0?'Aujourd’hui':'Il y a '+j+' j')}</span></div>
      <div class="set-row ${fichiers.length?'':'last'}"><span class="set-l">Hors-ligne</span><span class="set-val">${('serviceWorker' in navigator && navigator.serviceWorker.controller)?'✓ Actif':'Au prochain lancement'}</span></div>
      ${fichiers.length?`<div class="set-row last v3-ko"><div class="set-l"><div><div>⚠ Fichiers pas à jour sur GitHub</div><div class="set-sub">${fichiers.map(escapeHtml).join(', ')} : redépose-les avec la dernière version.</div></div></div></div>`:''}`;
  },
});

/* ---------- Fichiers a jour ? ---------- */
// IRON_FILES (dans index.html) = empreinte attendue de chaque fichier ; IRON_LOADED = celle du fichier
// reellement charge (derniere ligne de chaque fichier). Un fichier oublie lors du depot sur GitHub se voit.
function v3FichiersPasAJour(){
  if(typeof IRON_FILES==='undefined') return [];
  return Object.keys(IRON_FILES).filter(f=> /\.js$/.test(f) && (window.IRON_LOADED||{})[f]!==IRON_FILES[f]);
}

/* ---------- Mode hors-ligne ---------- */
function v3EnregistrerSW(){
  if(!('serviceWorker' in navigator) || location.protocol==='file:') return;
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}

const _v3Home = app.renderHome, _v3Settings = app.renderSettings;
Object.assign(app, {
  renderHome(){ const r = _v3Home.apply(this, arguments); try{ this.renderV3Rappel(); }catch(e){} return r; },
});
if(_v3Settings) app.renderSettings = function(){ const r = _v3Settings.apply(this, arguments); try{ this.renderV3Stockage(); }catch(e){} return r; };

document.addEventListener('DOMContentLoaded', ()=> setTimeout(async ()=>{
  await v3Persister();
  await v3VerifierMiroir();
  // premiere copie miroir meme sans modification
  try{ if(!V3.miroir) saveDB(app.db); }catch(e){}
  v3EnregistrerSW();
  const ko = v3FichiersPasAJour();
  if(ko.length) toast('⚠ Fichier pas à jour sur GitHub : '+ko.join(', '));
  try{ app.renderV3Rappel(); }catch(e){}
}, 300));
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3a-donnees.js']='061d0d9d54';
