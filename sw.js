/* IronNutra — service worker (mode hors-ligne). Version 20261228150000
   - Fichiers de l'appli : pre-enregistres a l'installation ; leur adresse contient
     ?v=<empreinte>, donc une adresse = un contenu : on les sert depuis le telephone.
   - Page d'accueil : servie depuis le telephone (ouverture instantanee, meme sans
     reseau) puis rafraichie en arriere-plan. Le bandeau « Mettre a jour » (qui
     recharge avec ?v=...) passe par le reseau.
   - Images des exercices : gardees apres le premier affichage.
   - Tout le reste (Open Food Facts, verification de version en no-store) : reseau. */
const VERSION = '20261228150000';
const CACHE = 'ironnutra-' + VERSION;
const IMAGES = 'ironnutra-images';
const PRECACHE = [
 "./",
 "app.css?v=45337e0393",
 "v3.css?v=24275004ff",
 "donnees.js?v=6ed9b3f7c1",
 "app.js?v=9813312827",
 "v2-nutrition.js?v=9b351106d3",
 "v2-sport.js?v=f4b6121e35",
 "v2c-cardio.js?v=25bc69ff93",
 "v2d-reperes.js?v=834c6028b2",
 "v2e-hier.js?v=9f7e6c6cb3",
 "v2f-muscles.js?v=4ca27ed656",
 "v2g-seance.js?v=32c1298cc7",
 "v2h-bravo.js?v=1aa98dc538",
 "v2j-testmax.js?v=152615c5ce",
 "v2k-pourcent.js?v=36f453cd87",
 "v2l-cycles.js?v=9f2fe594c3",
 "v3a-donnees.js?v=1dfa572a70",
 "v3b-sport.js?v=5d90184850",
 "v3c-nutrition.js?v=4f0100a0f5",
 "v3d-minuterie.js?v=15d558f1bf",
 "v3e-presentation.js?v=75f7721a08",
 "v3f-design.js?v=78edfd9234",
 "v3g-perf.js?v=3166ee277b",
 "v3h-pause.js?v=9a58df7be1",
 "v3i-annee.js?v=b3395bd8e6",
 "v3j-verre.js?v=d2cf81f08b",
 "v3k-acier.js?v=e77a0339d2",
 "boot.js?v=62fec80e0a",
 "html5-qrcode.min.js?v=e3c006ca0e",
 "qrcode-generator.js?v=4c79be1679"
];

// Un fichier JS n'est garde que si son contenu correspond a l'empreinte attendue
// (protege contre un fichier pas encore publie par GitHub au moment de l'installation).
async function preEnregistrer(){
  const c = await caches.open(CACHE);
  await Promise.all(PRECACHE.map(async u => {
    try{
      const r = await fetch(u, {cache: 'reload'}); if(!r.ok) return;
      const v = new URL(u, self.registration.scope).searchParams.get('v');
      if(v && /\.js$/.test(new URL(u, self.registration.scope).pathname) && !/html5-qrcode|qrcode-generator/.test(u)){
        const t = await r.clone().text(); if(t.indexOf("'" + v + "'") < 0) return;
      }
      await c.put(u, r);
    }catch(err){}
  }));
}
self.addEventListener('install', e => {
  e.waitUntil(preEnregistrer().then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ironnutra-') && k !== CACHE && k !== IMAGES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const ACCUEIL = new URL('./', self.registration.scope).href;
function reseauPuisCache(req, cle){
  return fetch(req).then(r => { if(r && r.ok){ const c = r.clone(); caches.open(CACHE).then(x => x.put(cle || req, c)); } return r; })
    .catch(() => caches.match(cle || req));
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return;          // Open Food Facts, etc.
  if(req.cache === 'no-store') return;                       // verification de nouvelle version
  if(req.mode === 'navigate'){
    if(url.searchParams.has('v')){ e.respondWith(reseauPuisCache(req, ACCUEIL)); return; }   // « Mettre a jour »
    e.respondWith(caches.match(ACCUEIL).then(c => {
      const frais = reseauPuisCache(req, ACCUEIL);
      return c || frais;
    }));
    return;
  }
  if(/\.(jpe?g|png|webp|svg|woff2)$/i.test(url.pathname)){
    e.respondWith(caches.open(IMAGES).then(c => c.match(req).then(m => m || fetch(req).then(r => { if(r && r.ok) c.put(req, r.clone()); return r; }))));
    return;
  }
  if(url.searchParams.has('v')){
    e.respondWith(caches.match(req).then(m => m || reseauPuisCache(req)));
    return;
  }
  e.respondWith(reseauPuisCache(req));
});
