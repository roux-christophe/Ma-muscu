'use strict';
/* ===================== V3e — PRESENTATION ET COHERENCE VISUELLE (dec. 2026) =====================
   Audit marketing / design du 17/12 :
   - Presentation : 4 ecrans au lieu de 9, avec de vraies captures de l'appli et une
     illustration (Canva) dans le style de la carte des muscles, puis un reglage express
     (prenom, programme, disques de la salle) pour lancer la premiere seance tout de suite.
   - Coherence : logo de l'accueil = icone de l'appli (plus d'emoji), bouton « Commencer »
     dans la meme casse que les autres, police dediee aux grands chiffres. */

ONBOARDING_SLIDES.length = 0;
ONBOARDING_SLIDES.push(
  {img:'ob-hero.jpg', cls:'v3hero', tag:'', title:'Ton carnet muscu et nutrition',
    text:'Séances, charges, repas : tout au même endroit. Sans compte, sans pub.', accent:'#FF4757'},
  {img:'ob-seance.jpg', cls:'ecran', tag:'Sport', title:'Des charges calculées pour toi',
    text:'Les programmes de ton coach en % de tes maxs, avec les disques à mettre. Test de max guidé et minuterie de repos.', accent:'#FF4757'},
  {img:'ob-nutrition.jpg', cls:'ecran', tag:'Nutrition', title:'Mange juste, sans prise de tête',
    text:'Scanne un code-barres ou cherche parmi 5 481 aliments (table Ciqual de l’Anses). Ton budget s’ajuste à ton vrai rythme.', accent:'#8C7CF6'},
  {icon:'🔒', cls:'prive', tag:'Confidentialité', title:'Tes données restent chez toi',
    text:'Tout est enregistré sur ton téléphone et fonctionne même sans réseau. Pense juste à sauvegarder de temps en temps.', accent:'#F5F6F8'},
  {setup:true, tag:'', title:'On règle 3 choses', text:'', accent:'#FF4757', last:true}
);
const V3E_PROGS = ['powerlifting-mateo', 'yes-baby', 'force-cardio'];
Object.assign(app, {
  renderOnboardingTrack(){
    const st = this.db.settings;
    const progs = V3E_PROGS.map(id=>PROGRAMS.find(p=>p.id===id)).filter(Boolean);
    const choix = this._v3eProg || st.heroProgramId || (progs[0] && progs[0].id);
    const d125 = v3Disques().includes(1.25);
    document.getElementById('ob-track').innerHTML = ONBOARDING_SLIDES.map(s => `
      <div class="ob-slide v3-ob ${s.cls||''}" style="--slide-accent:${s.accent};">
        ${s.img ? `<div class="v3-ob-media ${s.cls}"><img src="${s.img}" alt="" loading="eager"></div>` : ''}
        ${s.icon ? `<div class="v3-ob-lock">${s.icon}</div>` : ''}
        ${s.tag ? `<div class="ob-tag">${escapeHtml(s.tag)}</div>` : ''}
        <h1>${escapeHtml(s.title)}</h1>
        ${s.text ? `<p>${escapeHtml(s.text)}</p>` : ''}
        ${s.setup ? `<div class="v3-ob-form">
          <label class="v3-ob-l">Ton prénom<input type="text" id="v3-ob-prenom" autocomplete="given-name" placeholder="Ex : Christophe" value="${escapeHtml(st.prenom||'')}"></label>
          <div class="v3-ob-l">Ton programme</div>
          <div class="v3-ob-progs">${progs.map(p=>`<button type="button" class="${p.id===choix?'on':''}" onclick="app.v3eProg('${p.id}')"><b>${escapeHtml(p.nom)}</b><small>${p.seances.length} séances</small></button>`).join('')}
            <button type="button" class="${choix===FREE_MUSCU_PROGRAM_ID?'on':''}" onclick="app.v3eProg('${FREE_MUSCU_PROGRAM_ID}')"><b>Musculation libre</b><small>Je choisis mes exercices</small></button></div>
          <div class="v3-ob-l">Ta salle a des disques de 1,25 kg ?</div>
          <div class="v3-ob-oui"><button type="button" class="${d125?'on':''}" onclick="app.v3eDisque(true)">Oui</button><button type="button" class="${!d125?'on':''}" onclick="app.v3eDisque(false)">Non</button></div>
          <div class="v3-ob-n">Tout se modifie ensuite dans Réglages.</div></div>` : ''}
      </div>`).join('');
    document.getElementById('ob-dots').innerHTML = ONBOARDING_SLIDES.map((_,i)=>`<span onclick="app.onboardingGoTo(${i})"></span>`).join('');
    this.renderOnboardingState();
  },
  renderOnboardingState(){
    document.getElementById('ob-track').style.transform = `translateX(-${this._obIdx*100}%)`;
    [...document.getElementById('ob-dots').children].forEach((d,i)=>d.classList.toggle('active', i===this._obIdx));
    const last = this._obIdx === ONBOARDING_SLIDES.length-1;
    document.getElementById('ob-next-btn').textContent = last ? 'C’est parti' : 'Suivant';
    document.getElementById('ob-skip-btn').style.visibility = last ? 'hidden' : 'visible';
  },
  v3eProg(id){ this._v3eProg = id; const p = document.getElementById('v3-ob-prenom'); const v = p ? p.value : ''; this.renderOnboardingTrack(); const q = document.getElementById('v3-ob-prenom'); if(q) q.value = v; },
  v3eDisque(oui){
    let d = v3Disques().filter(x=>x!==1.25); if(oui) d.push(1.25);
    this.db.settings.disques = d.sort((a,b)=>b-a); v3AppliquerDisques();
    const p = document.getElementById('v3-ob-prenom'); const v = p ? p.value : ''; this.renderOnboardingTrack(); const q = document.getElementById('v3-ob-prenom'); if(q) q.value = v;
  },
  onboardingNext(){
    if(this._obIdx === ONBOARDING_SLIDES.length-1){
      const st = this.db.settings, p = document.getElementById('v3-ob-prenom');
      const n = p ? p.value.trim() : '';
      if(n) this.setPrenom(n);
      const id = this._v3eProg || st.heroProgramId || V3E_PROGS[0];
      if(id && id!==FREE_MUSCU_PROGRAM_ID){
        st.programmesVisibles = Array.from(new Set([...(st.programmesVisibles||[]), id]));
        st.heroProgramId = id;
      }
      saveDBOrWarn(this.db);
      this.closeOnboarding();
      if(typeof this.renderHome==='function') this.renderHome();
      return;
    }
    this.onboardingGoTo(this._obIdx+1);
  },
});

/* ---------- Coherence visuelle ---------- */
function v3eLogo(){
  const ic = document.querySelector('#home-title .brand-icon'), src = (document.querySelector('link[rel="apple-touch-icon"]')||{}).href;
  if(ic && src && !ic.querySelector('img')) ic.innerHTML = `<img src="${src}" alt="" width="28" height="28">`;
}
const _v3eHome = app.renderHome;
app.renderHome = function(){
  const r = _v3eHome.apply(this, arguments);
  try{
    v3eLogo();
    const cta = document.querySelector('#home-hero .cta');
    if(cta) cta.childNodes.forEach(n=>{ if(n.nodeType===3 && /COMMENCER/.test(n.textContent)) n.textContent = 'Commencer'; });
  }catch(e){}
  return r;
};
;(window.IRON_LOADED=window.IRON_LOADED||{})['v3e-presentation.js']='75f7721a08';
