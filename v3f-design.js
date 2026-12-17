'use strict';
/* ===================== V3f — DESIGN : seance, pictogrammes, chiffres, etats vides, diffusion (dec. 2026) =====================
   1. Seance : la cible du jour en premier, en gros (« 110 kg × 5 », disques par cote) ;
      « Derniere fois » passe dessous, en plus petit. La fiche de l'exercice s'ouvre en plein ecran.
   2. Un seul jeu de pictogrammes : les emojis d'interface sont remplaces par des pictogrammes
      au trait (meme rendu sur iPhone et Android). Les emojis de celebration restent.
   3. Etats vides illustres, petite animation quand une serie est validee.
   4. Diffusion : page « Installer IronNutra » avec QR code et partage du lien. */

/* ---------- 2. Pictogrammes ---------- */
const V3I = (d, extra)=>`<svg class="v3i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra||''}>${d}</svg>`;
const V3_ICONES = {
  '🎯': V3I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
  '⚙': V3I('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),
  '🔥': V3I('<path d="M12 3c.6 3.4 4.6 5 4.6 9.6a4.6 4.6 0 0 1-9.2 0c0-2.3 1.2-3.7 2.3-4.7.1 1.6.9 2.8 2 3.1-.3-2.6-.6-5.2.3-8z"/>'),
  '⏱': V3I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/><path d="M9 2h6"/>'),
  '🏋': V3I('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
  '📋': V3I('<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 12h6M9 16h4"/>'),
  '🪫': V3I('<rect x="2.5" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><path d="M5.5 10v4" stroke-width="3"/>'),
  '🔋': V3I('<rect x="2.5" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><path d="M5.5 10v4M9.5 10v4M13.5 10v4" stroke-width="2.6"/>'),
  '🙋': V3I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-4 4.4-6 8-6s6.6 2 8 6"/>'),
  '🤖': V3I('<path d="M12 3l1.7 4.6L18.5 9.3l-4.8 1.7L12 15.6l-1.7-4.6L5.5 9.3l4.8-1.7z"/><path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'),
  '💾': V3I('<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3"/><rect x="8" y="13" width="8" height="5" rx="1"/>'),
  '📷': V3I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  '📝': V3I('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  '📏': V3I('<path d="M3 16.5L16.5 3l4.5 4.5L7.5 21z"/><path d="M7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/>'),
  '💧': V3I('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
  '😴': V3I('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  '🛏': V3I('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  '⚡': V3I('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  '🛒': V3I('<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h3l2.2 11h11l2-8H6.6"/>'),
  '⚠': V3I('<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>'),
  '🔗': V3I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  '💪': V3I('<path d="M5 16c0-4.5 2.2-8 5.4-9.2l1.6 2.6 2.4-1.6c2.3 1.1 3.6 3.3 3.6 5.7 0 3.3-2.7 5.5-6.4 5.5H8.2C6.4 19 5 17.7 5 16z"/><path d="M10 12.5c1.2-.8 2.6-.9 4 0"/>'),
  '📤': V3I('<path d="M12 15V3M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v8h14v-8"/>'),
};
const V3_RE = new RegExp('(' + Object.keys(V3_ICONES).map(e=>e.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|') + ')[\\uFE0F\\u200D\\u2640\\u2642]*', 'g');
const V3_EXCLUS = '#v2h-bravo, #toast, textarea, input, select, option, .v3-garde-keep, script, style, svg';
function v3Pictos(racine){
  if(!racine || racine.nodeType!==1 && racine.nodeType!==3) return;
  const traiter = n=>{
    const t = n.nodeValue; if(!t || !V3_RE.test(t)) return; V3_RE.lastIndex = 0;
    const p = n.parentElement; if(!p || p.closest(V3_EXCLUS)) return;
    const frag = document.createDocumentFragment(); let i = 0, m;
    while((m = V3_RE.exec(t))){
      if(m.index>i) frag.appendChild(document.createTextNode(t.slice(i, m.index)));
      const s = document.createElement('span'); s.className = 'v3ico'; s.innerHTML = V3_ICONES[m[1]]; frag.appendChild(s);
      i = m.index + m[0].length;
      if(t[i]===' ') { frag.appendChild(document.createTextNode('\u00a0')); i++; }
    }
    if(i<t.length) frag.appendChild(document.createTextNode(t.slice(i)));
    n.parentNode.replaceChild(frag, n);
  };
  if(racine.nodeType===3){ traiter(racine); return; }
  if(racine.closest && racine.closest(V3_EXCLUS)) return;
  const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT); const liste = [];
  while(w.nextNode()) liste.push(w.currentNode);
  liste.forEach(traiter);
}

/* ---------- 3. Etats vides ---------- */
const V3_VIDES = [
  [/^Aucune séance/i, 'Ta première séance t’attend. Choisis un programme ou lance une Musculation libre.'],
  [/^Aucun exercice pour l'instant/i, 'Ajoute ton premier exercice avec le bouton ci-dessous.'],
  [/^Pas encore de données/i, 'Les courbes apparaîtront après quelques séances.'],
];
function v3Vides(racine){
  if(!racine || racine.nodeType!==1) return;
  const ps = racine.matches && racine.matches('p.empty') ? [racine] : racine.querySelectorAll ? racine.querySelectorAll('p.empty') : [];
  ps.forEach(p=>{
    if(p.dataset.v3v) return;
    const t = p.textContent.trim(), r = V3_VIDES.find(([re])=>re.test(t)); if(!r) return;
    p.dataset.v3v = '1'; p.classList.add('v3-vide');
    p.innerHTML = `<img src="etat-vide.png" alt="" width="58" height="110"><b>${escapeHtml(t)}</b><span>${escapeHtml(r[1])}</span>`;
  });
}

/* ---------- Observateur : pictogrammes + etats vides sur tout ce qui s'affiche ---------- */
let _v3Obs = null, _v3File = new Set(), _v3Raf = 0;
function v3Observer(){
  if(_v3Obs) return;
  _v3Obs = new MutationObserver(ms=>{
    ms.forEach(m=>{ if(m.type==='characterData') _v3File.add(m.target); else m.addedNodes.forEach(n=>_v3File.add(n)); });
    if(_v3Raf) return;
    _v3Raf = requestAnimationFrame(()=>{
      _v3Raf = 0; const l = Array.from(_v3File); _v3File.clear();
      _v3Obs.disconnect();
      try{ l.forEach(n=>{ if(n.isConnected){ v3Pictos(n); v3Vides(n); } }); }catch(e){}
      _v3Obs.observe(document.body, {childList:true, subtree:true, characterData:true});
    });
  });
  v3Pictos(document.body); v3Vides(document.body);
  _v3Obs.observe(document.body, {childList:true, subtree:true, characterData:true});
}

/* ---------- 1. Seance : la cible en premier ---------- */
function v3CibleHTML(big, sub, cote){
  return `<div class="v3-cible"><div class="v3-c-big">${big}</div>${sub?`<div class="v3-c-sub">${sub}</div>`:''}${cote?`<div class="v3-c-cote">${cote}</div>`:''}</div>`;
}
const _v3fLog = app.renderLog;
app.renderLog = function(){
  _v3fLog.apply(this, arguments);
  const L = this.currentLog, body = document.getElementById('log-body');
  if(!L || !body || this._editingProgramSeance) return;
  const prog = PROGRAMS.find(p=>p.id===L.programmeId);
  const def = prog && prog.seances.find(s=>s.numero===L.seanceNumero);
  if(!def || def.type==='cardio') return;
  body.querySelectorAll('.exo-block').forEach((b, idx)=>{
    if(b.querySelector('.v3-cible')) return;
    const ex = L.exercices[idx]; if(!ex) return;
    const meta = b.querySelector('.exo-meta-row'); if(!meta) return;
    const last = Array.from(b.querySelectorAll(':scope > .em')).find(e=>e.querySelector('button.link'));
    let html = '';
    const c = prog.id==='powerlifting-mateo' && typeof plCible==='function' ? plCible(prog, L, ex.exercice) : null;
    if(c && c.kg!=null){
      const dEx = (def.exercices||[]).find(e=>e.exercice===ex.exercice) || {};
      const reps = (typeof plReps==='function' && plReps(dEx.series_reps)) || 5;
      html = v3CibleHTML(`${v2n(c.kg)} kg <small>×</small> ${reps}`, `Semaine ${c.w} · ${c.pct} %${c.allege?' −5 %':''} de ${v2n(c.maxKg)} kg`, (typeof v3EstBarre==='function' && v3EstBarre(ex.exercice)) ? v3ParCote(c.kg) : '');
      b.querySelectorAll('.pl-cible, .v3-disq').forEach(e=>e.classList.add('v3-cache'));
    } else {
      const cc = (this._v2C||{})[idx];
      const ok = cc && cc.length && cc.every(x=>x && x.poids!=null);
      if(ok){
        const ps = cc.map(x=>x.poids), rs = cc.map(x=>x.reps);
        const mn = Math.min(...ps), mx = Math.max(...ps), same = mn===mx;
        const rTxt = rs.every(r=>r===rs[0]) ? rs[0] : Math.min(...rs)+'-'+Math.max(...rs);
        html = v3CibleHTML(`${same?v2n(mx):v2n(mn)+' → '+v2n(mx)} kg <small>×</small> ${rTxt}`, same ? `${cc.length} séries` : 'Charge qui monte au fil des séries', (typeof v3EstBarre==='function' && v3EstBarre(ex.exercice)) ? v3ParCote(mx) : '');
        b.querySelectorAll('.v2-cibles').forEach(e=>e.classList.add('v3-cache'));
      }
    }
    if(html) meta.insertAdjacentHTML('afterend', html);
    else {
      const sug = Array.from(b.querySelectorAll(':scope > .em.target')).find(e=>!e.classList.contains('pl-chip') && !e.closest('.exo-meta-row'));
      if(sug){ sug.classList.add('v3-sug'); meta.insertAdjacentElement('afterend', sug); }
    }
    if(last){ last.classList.add('v3-last'); const cib = b.querySelector('.v3-cible') || b.querySelector(':scope > .v3-sug'); (cib || meta).insertAdjacentElement('afterend', last); }
    const ic = b.querySelector('.exo-ic.has-img'); if(ic && !ic.querySelector('.v3-zoom')) ic.insertAdjacentHTML('beforeend', `<span class="v3-zoom" aria-hidden="true">${V3I('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8.5v5M8.5 11h5"/>')}</span>`);
  });
};
/* Validation d'une serie : petite animation */
function v3Pop(idx, j){
  const row = document.querySelectorAll('#log-body .exo-block')[idx];
  const r = row && row.querySelectorAll('.series-row')[j];
  if(r && r.classList.contains('done')){ r.classList.remove('v3-pop'); void r.offsetWidth; r.classList.add('v3-pop'); setTimeout(()=>r.classList.remove('v3-pop'), 700); }
}
const _v3fVal = app.v2ValiderSerie, _v3fUpd = app.updateSerie;
if(_v3fVal) app.v2ValiderSerie = function(idx, j){ const r = _v3fVal.apply(this, arguments); setTimeout(()=>v3Pop(idx, j), 30); return r; };
if(_v3fUpd) app.updateSerie = function(idx, j){ const r = _v3fUpd.apply(this, arguments); setTimeout(()=>v3Pop(idx, j), 30); return r; };

/* ---------- 4. Installer IronNutra ---------- */
const V3_URL = 'https://roux-christophe.github.io/Ma-muscu/';
function v3ChargerQR(){
  if(typeof qrcode!=='undefined') return Promise.resolve();
  const v = (typeof IRON_LIB!=='undefined' && IRON_LIB['qrcode-generator.js']) || '1';
  return new Promise((ok, ko)=>{ const s = document.createElement('script'); s.src = 'qrcode-generator.js?v='+v; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
}
Object.assign(app, {
  async v3Installer(){
    v2Sheet('Installer IronNutra', `<p class="v2-p">Fais scanner ce code à la personne qui veut l’appli, ou envoie-lui le lien.</p>
      <div class="v3-qr" id="v3-qr">…</div><div class="v3-url">${V3_URL.replace('https://','')}</div>
      <button type="button" class="btn btn-primary" style="width:100%;margin-top:10px;" onclick="app.v3PartagerLien()">Envoyer le lien</button>
      <div class="v3-etapes"><div><b>iPhone</b><ol><li>Ouvrir le lien dans <b>Safari</b></li><li>Bouton Partager <span class="v3-k">⬆︎</span></li><li>« Sur l’écran d’accueil », puis Ajouter</li></ol></div>
      <div><b>Android</b><ol><li>Ouvrir le lien dans <b>Chrome</b></li><li>Menu <span class="v3-k">⋮</span></li><li>« Installer l’application » ou « Ajouter à l’écran d’accueil »</li></ol></div></div>
      <p class="small-note" style="margin-top:8px;">Chacun a ses propres données, enregistrées sur son téléphone : rien n’est partagé.</p>
      <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Fermer</span></button>`);
    try{
      await v3ChargerQR();
      const q = qrcode(0, 'M'); q.addData(V3_URL); q.make();
      const el = document.getElementById('v3-qr'); if(el) el.innerHTML = q.createSvgTag({cellSize:6, margin:2, scalable:true});
    }catch(e){ const el = document.getElementById('v3-qr'); if(el) el.textContent = 'QR code indisponible hors connexion : envoie le lien.'; }
  },
  v3PartagerLien(){
    if(navigator.share) navigator.share({title:'IronNutra', text:'Mon appli de muscu et nutrition, gratuite et sans compte :', url:V3_URL}).catch(()=>{});
    else { try{ navigator.clipboard.writeText(V3_URL); toast('Lien copié'); }catch(e){} }
  },
});
const _v3fSet = app.renderSettings;
app.renderSettings = function(){
  const r = _v3fSet.apply(this, arguments);
  const ver = document.getElementById('set-version'), grp = ver && ver.closest('.set-group');
  if(grp && !document.getElementById('v3-inst')) grp.insertAdjacentHTML('afterbegin', `<div class="set-row set-link" id="v3-inst" onclick="app.v3Installer()"><div class="set-l"><div><div>Installer IronNutra sur un autre téléphone</div><div class="set-sub">QR code et lien à partager</div></div></div><div class="chev">›</div></div>`);
  return r;
};

document.addEventListener('DOMContentLoaded', ()=>{
  try{ const s = (document.querySelector('link[rel="apple-touch-icon"]')||{}).href; if(s){ window._v3Logo = new Image(); window._v3Logo.src = s; } }catch(e){}
  setTimeout(()=>{ try{ v3Observer(); }catch(e){} }, 50);
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3f-design.js']='78edfd9234';
