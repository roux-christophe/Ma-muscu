'use strict';
/* ===================== V3d — MINUTERIE DE REPOS PLUS FUN ET PRATIQUE (dec. 2026) =====================
   - Barre plus lisible : libelle complet + apercu de la serie suivante (charge, disques par cote).
   - Plein ecran au toucher : grand anneau, raccourcis 1:00 a 5:00, -15 / +15 s.
   - 10 dernieres secondes : anneau orange qui pulse + bips (ou voix) a 3, 2, 1.
     Remplace les vibrations, qui n'existent pas sur iPhone.
   - Fin : son au choix (bip, gong, cloche, sifflet), phrase de relance, puis compteur de
     depassement (+0:12) et bouton « Serie suivante ».
   - Repos intelligent : +30 s quand l'exercice est note « Dur ».
   - Repos respectes affiches dans le message de fin de seance. */
const V3T_DEF = {son:'bip', decompte:'bips', intelligent:true};
function v3tReg(){ return Object.assign({}, V3T_DEF, (app.db && app.db.settings.v3Minuterie) || {}); }
const V3T_SONS = {bip:'Bip', gong:'Gong', cloche:'Cloche', sifflet:'Sifflet'};
const V3T_PRESETS = [60, 90, 120, 180, 300];
const V3T_PHRASES = ['À toi{p} !', 'C’est reparti{p}.', 'La barre t’attend{p}.', 'Série suivante, on y va.', 'Respire, gaine, envoie.'];
function v3tFmt(s){ s = Math.max(0, Math.round(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }

/* ---------- Sons (fabriques par l'appli, aucun fichier) ---------- */
function v3tWav(parts, total){
  const sr = 22050, n = Math.ceil(total*sr), pcm = new Float32Array(n);
  parts.forEach(p=>{
    const i0 = Math.floor(p.t*sr), len = Math.floor(p.dur*sr);
    for(let i=0;i<len && i0+i<n;i++){
      const x = i/sr, att = Math.min(1, i/(0.005*sr)), dec = Math.exp(-x*(p.decay||3));
      const f = p.f * (p.vib ? 1 + 0.03*Math.sin(2*Math.PI*p.vib*x) : 1);
      pcm[i0+i] += Math.sin(2*Math.PI*f*x) * att * dec * (p.a||0.5);
    }
  });
  const buf = new ArrayBuffer(44+n*2), dv = new DataView(buf);
  const wr = (o,s)=>{ for(let i=0;i<s.length;i++) dv.setUint8(o+i, s.charCodeAt(i)); };
  wr(0,'RIFF'); dv.setUint32(4,36+n*2,true); wr(8,'WAVE'); wr(12,'fmt '); dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,1,true);
  dv.setUint32(24,sr,true); dv.setUint32(28,sr*2,true); dv.setUint16(32,2,true); dv.setUint16(34,16,true); wr(36,'data'); dv.setUint32(40,n*2,true);
  for(let i=0;i<n;i++) dv.setInt16(44+i*2, Math.max(-32767, Math.min(32767, Math.round(pcm[i]*32767))), true);
  return URL.createObjectURL(new Blob([buf], {type:'audio/wav'}));
}
const V3T_GEN = {
  gong:    ()=>v3tWav([{t:0,dur:2.6,f:146.8,decay:1.4,a:.45},{t:0,dur:2.6,f:293.7,decay:1.8,a:.25},{t:0,dur:2.2,f:440,decay:2.4,a:.15}], 2.7),
  cloche:  ()=>v3tWav([{t:0,dur:1.4,f:880,decay:3,a:.4},{t:0,dur:1.2,f:2428,decay:4,a:.18},{t:.55,dur:1.6,f:1174.7,decay:2.6,a:.4},{t:.55,dur:1.3,f:3242,decay:4,a:.15}], 2.2),
  sifflet: ()=>v3tWav([{t:0,dur:.35,f:2600,vib:28,decay:.5,a:.35},{t:.45,dur:.7,f:2600,vib:28,decay:.4,a:.35}], 1.2),
  tick:    ()=>v3tWav([{t:0,dur:.14,f:1046.5,decay:8,a:.5}], .2),
};
const _v3tCue = app._cueURL;
app._cueURL = function(kind){
  const r = v3tReg();
  const k = (kind==='rest' && r.son!=='bip') ? r.son : (kind==='v3tick' ? 'tick' : null);
  if(!k) return _v3tCue.call(this, kind);
  this._v3tURLs = this._v3tURLs || {};
  if(!this._v3tURLs[k]) this._v3tURLs[k] = V3T_GEN[k]();
  return this._v3tURLs[k];
};
function v3tParle(txt){
  try{ if(!window.speechSynthesis) return false; const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; }catch(e){ return false; }
}

/* ---------- Serie suivante ---------- */
function v3tSuivante(){
  const L = app.currentLog; if(!L || !L.exercices) return null;
  const blocks = document.querySelectorAll('#log-body .exo-block');
  for(let i=0;i<L.exercices.length;i++){
    const ex = L.exercices[i], rows = blocks[i] ? blocks[i].querySelectorAll('.series-row') : [];
    const j = Array.from(rows).findIndex(r=>!r.classList.contains('done'));
    if(j<0) continue;
    const c = (app._v2C||{})[i] && app._v2C[i][j];
    const kg = c && c.poids!=null ? c.poids : null, reps = c && c.reps!=null ? c.reps : null;
    return {idx:i, j, nom:ex.exercice, n:rows.length, kg, reps, cote: (kg && typeof v3EstBarre==='function' && v3EstBarre(ex.exercice)) ? v3ParCote(kg) : ''};
  }
  return null;
}

/* ---------- Minuteur ---------- */
const _v3t = {start: app.startRestTimer, startS: app._startRestTimerSeconds, tick: app._tickRestTimer, stop: app.stopRestTimer, render: app.renderRestTimer, fin: app._restTimerFinishedCue, bravo: app.v2hBravo};
Object.assign(app, {
  startRestTimer(exIdx){ this._v3tIdx = exIdx; try{ _v3t.start.call(this, exIdx); } finally { this._v3tIdx = null; } },
  _startRestTimerSeconds(seconds, label){
    this._v3tCompte(false);
    let bonus = 0;
    const ex = this._v3tIdx!=null && this.currentLog && this.currentLog.exercices[this._v3tIdx];
    if(ex && v3tReg().intelligent && ex.ressenti==='dur'){ bonus = 30; seconds += 30; }
    clearInterval(this._v3tOver); this._v3tOver = null;
    if(v3tReg().decompte==='voix') try{ if(window.speechSynthesis){ const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } }catch(e){}
    _v3t.startS.call(this, seconds, label);
    if(this.restTimer){ this.restTimer.bonus = bonus; this.restTimer.exIdx = this._v3tIdx; }
    this.renderRestTimer();
  },
  _tickRestTimer(){
    const r = this.restTimer, avant = r ? r.remaining : null;
    _v3t.tick.call(this);
    if(!r) return;
    if(!r.done && r.remaining!==avant && r.remaining>=1 && r.remaining<=3){
      const d = v3tReg().decompte;
      if(d==='voix') v3tParle(String(r.remaining));
      else if(d==='bips'){ if(!this._playCue('v3tick')) {} }
    }
    if(r.done && !this._v3tOver){ this._v3tOver = setInterval(()=>this.renderRestTimer(), 1000); }
  },
  _restTimerFinishedCue(){
    const r = v3tReg();
    if(r.decompte==='voix' && v3tParle('C’est parti')) return;
    _v3t.fin.call(this);
  },
  // Compte des repos respectes (fin atteinte ou presque) pour le message de fin de seance.
  _v3tCompte(arret){
    const t = this.restTimer, L = this.currentLog; if(!t || !L || t.v3Compte) return;
    t.v3Compte = true;
    L.v3Repos = L.v3Repos || {faits:0, total:0};
    L.v3Repos.total++; if(t.done || t.remaining<=5) L.v3Repos.faits++;
  },
  stopRestTimer(){
    this._v3tCompte(true);
    clearInterval(this._v3tOver); this._v3tOver = null;
    this._v3Full = false; const f = document.getElementById('v3-tfull'); if(f) f.remove();
    _v3t.stop.call(this);
  },
  v3tPreset(s){
    const r = this.restTimer; if(!r) return;
    clearInterval(this._v3tOver); this._v3tOver = null;
    this.adjustRestTimer(s - (r.done ? 0 : r.remaining));
    if(this.restTimer){ this.restTimer.total = s; }
    this.renderRestTimer();
  },
  v3tPlein(on){ this._v3Full = !!on; if(!on){ const f = document.getElementById('v3-tfull'); if(f) f.remove(); } this.renderRestTimer(); },
  v3tSerieSuivante(){
    const s = v3tSuivante();
    this.stopRestTimer();
    if(!s) return;
    const row = document.querySelectorAll('#log-body .exo-block')[s.idx];
    const r = row && row.querySelectorAll('.series-row')[s.j];
    if(r){ r.scrollIntoView({behavior:'smooth', block:'center'}); r.classList.add('v3-flash'); setTimeout(()=>r.classList.remove('v3-flash'), 1600); }
  },
  renderRestTimer(){
    _v3t.render.call(this);
    const bar = document.getElementById('rest-timer-bar'), r = this.restTimer;
    if(!bar || !r){ const f = document.getElementById('v3-tfull'); if(f) f.remove(); return; }
    const over = r.done ? Math.max(0, Math.round((Date.now()-r.endAt)/1000)) : 0;
    const fin = !r.done && r.remaining<=10;
    const s = v3tSuivante();
    const prenom = ((this.db.settings.prenom||'').trim());
    if(!r.phrase) r.phrase = V3T_PHRASES[Math.floor(Math.random()*V3T_PHRASES.length)].replace('{p}', prenom ? ', '+prenom : '');
    bar.classList.add('v3t'); bar.classList.toggle('v3t-fin', fin); bar.classList.toggle('v3t-over', r.done);
    const lab = bar.querySelector('.rt-label');
    if(lab){
      const t1 = r.done ? r.phrase : 'Repos'+(r.label?' · '+r.label:'')+(r.bonus?' (+30 s)':'');
      const t2 = s ? `Prochaine : ${escapeHtml(s.nom===r.label?'série '+(s.j+1)+'/'+s.n:s.nom+' · série '+(s.j+1))}${s.kg!=null?' · <b>'+v2n(s.kg)+' kg'+(s.reps?' × '+s.reps:'')+'</b>':''}` : '';
      const html = `<div class="v3t-l1">${escapeHtml(t1)}</div>${t2?`<div class="v3t-l2">${t2}</div>`:''}`;
      if(lab.dataset.v3!==html){ lab.innerHTML = html; lab.dataset.v3 = html; }
      lab.onclick = ()=>this.v3tPlein(true);
    }
    const ring = bar.querySelector('.rt-ring'); if(ring) ring.onclick = ()=>this.v3tPlein(true);
    const tm = bar.querySelector('.rt-time'); if(tm && r.done) tm.textContent = '+'+v3tFmt(over);
    if(r.done && !bar.querySelector('.v3t-next')){
      const chk = bar.querySelector('.icon-btn'); if(chk) chk.insertAdjacentHTML('beforebegin', '<button type="button" class="rt-btn v3t-next" onclick="app.v3tSerieSuivante()">Série suivante</button>');
    }
    if(!this._v3Full) return;
    // ----- plein ecran -----
    let f = document.getElementById('v3-tfull');
    const R = 118, C = 2*Math.PI*R, frac = r.done ? 1 : (r.total ? Math.max(0, Math.min(1, r.remaining/r.total)) : 0);
    const off = (C*(1-frac)).toFixed(1);
    const etat = r.done ? 'over' : (fin ? 'fin' : '');
    if(!f || f.dataset.etat!==etat || f.dataset.sig!==(s?s.idx+'-'+s.j:'')+r.label){
      if(f) f.remove();
      const reg = v3tReg();
      document.body.insertAdjacentHTML('beforeend', `<div id="v3-tfull" class="v3-tfull ${etat}" data-etat="${etat}" data-sig="${s?s.idx+'-'+s.j:''}${escapeHtml(r.label||'')}" role="dialog" aria-label="Minuterie de repos">
        <div class="v3tf-top"><button type="button" class="v3tf-x" aria-label="Réduire la minuterie" onclick="app.v3tPlein(false)">⌄</button><span>${escapeHtml(r.label||'Repos')}</span><button type="button" class="v3tf-x" aria-label="Réglages de la minuterie" onclick="app.v3tReglages()">⚙</button></div>
        <div class="v3tf-ring"><svg viewBox="0 0 260 260" aria-hidden="true"><circle class="trk" cx="130" cy="130" r="${R}"/><circle class="bar" cx="130" cy="130" r="${R}" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${off}"/></svg>
          <div class="v3tf-c"><div class="v3tf-t">${r.done?'+'+v3tFmt(over):v3tFmt(r.remaining)}</div><div class="v3tf-s">${r.done?escapeHtml(r.phrase):(r.bonus?'repos +30 s (ressenti Dur)':'de repos')}</div></div></div>
        ${s?`<div class="v3tf-next"><small>Série suivante</small><b>${escapeHtml(s.nom)} · ${s.j+1}/${s.n}</b>${s.kg!=null?`<div class="v3tf-kg">${v2n(s.kg)} kg${s.reps?' × '+s.reps:''}</div>`:''}${s.cote?`<div class="v3tf-cote">${s.cote}</div>`:''}</div>`:''}
        ${r.done?`<button type="button" class="btn btn-primary v3tf-go" onclick="app.v3tSerieSuivante()">C’est parti : série suivante</button>`:`
        <div class="v3tf-adj"><button type="button" onclick="app.adjustRestTimer(-15)">−15 s</button><button type="button" onclick="app.adjustRestTimer(15)">+15 s</button></div>
        <div class="v3tf-presets">${V3T_PRESETS.map(p=>`<button type="button" onclick="app.v3tPreset(${p})">${v3tFmt(p)}</button>`).join('')}</div>
        <button type="button" class="v3tf-skip" onclick="app.stopRestTimer()">Passer le repos</button>`}
      </div>`);
      f = document.getElementById('v3-tfull');
    } else {
      const b = f.querySelector('.v3tf-ring .bar'); if(b) b.style.strokeDashoffset = off;
      const t = f.querySelector('.v3tf-t'); if(t) t.textContent = r.done ? '+'+v3tFmt(over) : v3tFmt(r.remaining);
    }
  },
  v3tReglages(){
    const r = v3tReg();
    const seg = (k, opts)=>`<div class="v2-seg" style="margin-top:8px;">${Object.entries(opts).map(([v,l])=>`<button type="button" class="${r[k]===v?'active':''}" onclick="app.v3tSet('${k}','${v}')">${l}</button>`).join('')}</div>`;
    v2Sheet('Minuterie de repos', `<div class="v2-h">Son de fin de repos</div>${seg('son', V3T_SONS)}
      <div class="v2-h" style="margin-top:16px;">Compte à rebours 3, 2, 1</div>${seg('decompte', {bips:'Bips', voix:'Voix', aucun:'Aucun'})}
      <div class="v2-switch-row" style="margin-top:16px;"><div><b>Repos +30 s après « Dur »</b><small>Quand tu notes l’exercice « Dur », le repos suivant dure 30 s de plus</small></div>
        <label class="switch"><input type="checkbox" aria-label="Repos plus long après Dur" ${r.intelligent?'checked':''} onchange="app.v3tSet('intelligent', this.checked)"></label></div>
      <button type="button" class="v2-act" onclick="app.testCue()"><span>▶ Écouter le son</span></button>
      <p class="small-note" style="margin-top:8px;">L’iPhone ne permet pas les vibrations dans une appli web, et rien ne sonne écran verrouillé : garde « Écran allumé au repos » activé.</p>
      <button type="button" class="v2-act faint" onclick="v2SheetClose()"><span>Fermer</span></button>`);
  },
  v3tSet(k, v){
    const s = this.db.settings; s.v3Minuterie = Object.assign({}, v3tReg(), {[k]: v});
    saveDBOrWarn(this.db); this.v3tReglages();
  },
});
if(_v3t.bravo) app.v2hBravo = function(L){
  const r = _v3t.bravo.apply(this, arguments);
  try{
    const lg = (L && L.id) ? (this.db.seances.find(s=>s.id===L.id) || L) : L;
    const rp = lg && lg.v3Repos;
    const ch = document.querySelector('#v2h-bravo .v2h-chips');
    if(rp && rp.total && ch && !ch.querySelector('.v3-rep')) ch.insertAdjacentHTML('beforeend', `<span class="v3-rep">⏱ ${rp.faits}/${rp.total} repos respectés</span>`);
  }catch(e){}
  return r;
};
// Reglages : ligne « Minuterie » a cote de « Tester la sonnerie »
const _v3tSet = app.renderSettings;
app.renderSettings = function(){
  const r = _v3tSet.apply(this, arguments);
  const t = document.querySelector('.set-row[onclick="app.testCue()"]');
  if(t && !document.getElementById('v3t-set')){
    const g = v3tReg();
    t.insertAdjacentHTML('beforebegin', `<div class="set-row set-link" id="v3t-set" onclick="app.v3tReglages()"><div class="set-l"><div><div>Minuterie de repos</div><div class="set-sub">Son : ${V3T_SONS[g.son]} · décompte : ${g.decompte==='voix'?'voix':(g.decompte==='bips'?'bips':'aucun')}</div></div></div><div class="chev">›</div></div>`);
  }
  return r;
};
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3d-minuterie.js']='15d558f1bf';
