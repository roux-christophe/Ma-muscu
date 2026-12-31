/* IronNutra — logique de l'application (données 100% locales, localStorage) */
'use strict';

/* Identifiant de version, injecte par build_github.py a chaque generation
   (horodatage de build). Sert uniquement a detecter automatiquement quand
   une nouvelle version est en ligne (cf. checkForUpdate ci-dessous) —
   n'a aucun rapport avec les donnees utilisateur. */
/* APP_BUILD_VERSION est defini dans index.html */

/* ===================== ICONES (SVG, presentation uniquement) =====================
   Remplace les emojis fonctionnels (❤️/🏋️/🗑️...) par des icones ligne
   coherentes avec le reste de la navbar. Purement visuel : aucune donnee,
   aucun id ni gestionnaire d'evenement n'est modifie par ces constantes. */
const SVG_DUMBBELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M2.5 9.5v5M21.5 9.5v5M6.5 12h11"/></svg>';
const SVG_HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7.5-4.6-10-9.3C.5 8 2 4.5 5.5 4c2-.3 3.7.7 4.9 2.4C11.6 4.7 13.3 3.7 15.3 4c3.5.5 5 4 3.5 7.7C19.3 16.4 12 21 12 21z"/></svg>';
const SVG_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
const SVG_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
const SVG_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5v14l11-7z"/></svg>';
const SVG_INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>';
// Chronometre (minuterie de repos) — remplace l'icone "play" generique sur
// le bouton dedie, pour eviter la confusion avec une action de lecture.
const SVG_TIMER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/><path d="M9 2h6"/></svg>';
const SVG_APPLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8c0-3-2-6-6-6-1 2-1 4 0 6"/><path d="M12 8c-5 0-8 4-8 9 0 3 2 6 5 6 2 0 2.5-1 3-1s1 1 3 1c3 0 5-3 5-6 0-2-1-3-2-4"/></svg>';
const SVG_EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.85 0 114 4L7.5 20.5 2 22l1.5-5.5z"/></svg>';
const SVG_PLATE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/></svg>';
// Bouton "ajouter au suivi" pose sur chaque ligne de la liste de courses.
const SVG_PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>';
const SVG_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>';
const SVG_GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9c.14.32.22.66.24 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>';
const SVG_FRIDGE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M5 9h14"/><path d="M8.5 4.5v2.5"/><path d="M8.5 11.5v2.5"/></svg>';
const SVG_CART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>';
const SVG_SCALE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="13" r="3.2"/><path d="M12 13l1.6-1.6"/></svg>';
const SVG_BARS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M12 20V4M20 20v-7"/></svg>';
const SVG_CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>';
const SVG_RINGS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>';
const SVG_CLIPBOARD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3a2 2 0 012-2h2a2 2 0 012 2v1"/><path d="M9 10.5h6M9 14h6M9 17.5h4"/></svg>';
// Icones des boutons d'hydratation (verre/canette/bouteille) et des actions
// de repas (copier/enregistrer comme repas type) -- demande de Christophe de
// remplacer les boutons "pill" texte seul / .btn-ghost + emoji par des
// boutons avec une vraie icone SVG, comme le reste de l'appli.
const SVG_GLASS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l-1.4 16.2a2 2 0 01-2 1.8H9.4a2 2 0 01-2-1.8L6 3z"/><path d="M6.8 8h10.4"/></svg>';
const SVG_CAN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="4" width="11" height="17" rx="3"/><path d="M9.5 4V2.6h5V4"/></svg>';
const SVG_BOTTLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2h4v3.2l2.2 2.4V20a2 2 0 01-2 2h-4.4a2 2 0 01-2-2V7.6L10 5.2V2z"/><path d="M8.8 11.5h6.4"/></svg>';
const SVG_UNDO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-2"/></svg>';
const SVG_COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5.5 15H5a2 2 0 01-2-2V5a2 2 0 012-2h8a2 2 0 012 2v.5"/></svg>';
const SVG_BOOKMARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h11a1 1 0 011 1V21l-6.5-3.8L5.5 21V4.5a1 1 0 011-1z"/></svg>';
// Icone "remplacer" (deux fleches en boucle) utilisee sur le bouton de
// remplacement d'exercice (cf. openExercicePicker) -- distincte de SVG_UNDO
// (fleche simple, deja utilisee ailleurs pour annuler) pour eviter toute
// ambiguite visuelle entre "annuler" et "remplacer par un autre exercice".
const SVG_SWAP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>';

const NAV_SPORT_FAMILY = ['view-sport','view-course','view-course-run','view-programmes','view-seance-list','view-log','view-exo-history','view-history','view-stats','view-profil-quiz'];
const NAV_NUTRITION_FAMILY = ['view-nutrition','view-recettes','view-aide-repas','view-recette-detail','view-liste-courses','view-nutri-corps','view-nutri-stats','view-nutri-profil','view-nutri-add','view-copier-repas','view-nutri-plat-new','view-nutri-favoris','view-nutri-plats'];
function seanceIconSVG(isCardio){ return isCardio ? SVG_HEART : SVG_DUMBBELL; }

/* ===================== POSTERS ANATOMIQUES DES EXERCICES =====================
   Associe le libelle exact d'un exercice (champ "exercice" tel qu'il apparait
   dans PROGRAMS) a l'image de son poster anatomique (images/exercices/).
   Table complete : 128 libelles bruts utilises dans PROGRAMS, ramenes aux
   81 posters valides (plusieurs libelles peuvent pointer vers le meme
   poster quand ils designent le meme mouvement). */
const EXERCICE_IMAGES = {
  // ATTENTION : noms EXACTS tels que presents sur le depot GitHub de
  // Christophe (verifie le 22/09 via l'API GitHub) -- underscore + casse
  // d'origine, PAS le format tiret-minuscule des 81 autres posters. Il a
  // uploade le zip original recu (82_Dead_bug.jpg / 83_Bird_dog.jpg) plutot
  // que les copies renommees que je lui avais envoyees ensuite. Ne pas
  // "corriger" vers 82-dead-bug.jpg/83-bird-dog.jpg sans avoir confirme que
  // les fichiers ont ete renommes sur GitHub, sinon meme regression.
  'Bird-dog': '83_Bird_dog.jpg',
  'Dead bug': '82_Dead_bug.jpg',
  // Lot 1 (zip Grok du 29/10) : noms EXACTS du zip (underscore + casse d'origine), comme 82/83.
  'Rowing poitrine appuyée': '84_Rowing_poitrine_appuyee.jpg',
  'Tirage vertical prise neutre': '85_Tirage_vertical_prise_neutre.jpg',
  'Tirage poitrine prise neutre': '85_Tirage_vertical_prise_neutre.jpg',
  'Oiseau à la machine': '86_Oiseau_a_la_machine.jpg',
  'Développé couché prise serrée': '87_Developpe_couche_prise_serree.jpg',
  'Crunch à la poulie haute': '88_Crunch_poulie_haute.jpg',
  'Curl poulie basse prise serrée': '89_Curl_poulie_basse_prise_serree.jpg',
  'Curl poulie haute unilatéral (curl araignée)': '90_Curl_poulie_haute_unilateral.jpg',
  'Curl incliné haltères': '91_Curl_incline_halteres.jpg',
  'Curl à la corde (poulie, prise marteau)': '92_Curl_marteau_corde_poulie.jpg',
  'Barre au front (skull crusher)': '93_Barre_au_front_skull_crusher.jpg',
  'Extension triceps à un bras à la poulie': '94_Extension_triceps_un_bras_poulie.jpg',
  'Extension triceps nuque haltère': '95_Extension_triceps_nuque_haltere.jpg',
  'Développé Arnold': '96_Developpe_Arnold.jpg',
  'Élévation latérale à la poulie': '98_Elevation_laterale_poulie.jpg',
  'Rowing T-bar': '99_Rowing_T_bar.jpg',
  'Tractions assistées (machine)': '100_Tractions_assistees_machine.jpg',
  'Pec-deck (butterfly)': '101_Pec_deck_butterfly.jpg',
  'Développé couché décliné': '102_Developpe_couche_decline.jpg',
  // Lot 2 (zip Grok du 31/12) : 97 + 104-122. 103 = curl poulie basse prise large (refaite le 31/12).
  'Face pull à la poulie': '97_Face_pull_poulie.jpg',
  'Curl poulie basse prise large': '103_Curl_poulie_basse_prise_large.jpg',
  'Écarté incliné haltères': '104_Ecarte_incline_halteres.jpg',
  'Shrugs haltères': '105_Shrugs_halteres.jpg',
  'Shrugs barre': '106_Shrugs_barre.jpg',
  'Curl poignet barre': '107_Curl_poignet_barre.jpg',
  'Curl poignet inversé': '108_Curl_poignet_inverse.jpg',
  'Good morning': '109_Good_morning.jpg',
  'Step-up haltères': '110_Step_up_halteres.jpg',
  'Mollets à la presse à cuisses': '111_Mollets_presse_a_cuisses.jpg',
  'Mollet unilatéral haltère': '112_Mollet_unilateral_haltere.jpg',
  'Relevé de jambes suspendu': '113_Releve_de_jambes_suspendu.jpg',
  'Rotation russe (russian twist)': '114_Rotation_russe.jpg',
  'Roulette abdominale (ab wheel)': '115_Roulette_abdominale.jpg',
  'Rameur (ergomètre)': '116_Rameur_ergometre.jpg',
  'Assault bike': '117_Assault_bike.jpg',
  'Battle ropes': '118_Battle_ropes.jpg',
  'Box jump': '119_Box_jump.jpg',
  'Wall ball': '120_Wall_ball.jpg',
  'Thrusters': '121_Thrusters.jpg',
  'Suspension à la barre fixe': '122_Suspension_barre_fixe.jpg',
  'Abduction de hanche (élastique ou machine)': '01-abduction-de-hanche.jpg',
  'Abduction de hanche debout (élastique)': '01-abduction-de-hanche.jpg',
  'Biceps curl pupitre': '43-biceps-curl-pupitre.jpg',
  'Bulgarian split squat': '02-fentes-bulgares.jpg',
  'Burpees': '73-burpees.jpg',
  'Chestpress': '52-chestpress-machine-plat.jpg',
  'Chestpress incline': '53-chestpress-incline.jpg',
  'Corde à sauter sur place': '74-corde-a-sauter.jpg',
  'Crunch': '63-crunch.jpg',
  'Crunchs': '63-crunch.jpg',
  'Crunchs bicyclette': '64-crunchs-bicyclette.jpg',
  'Curl barre debout': '44-curl-biceps-barre.jpg',
  'Curl biceps': '44-curl-biceps-barre.jpg',
  'Curl biceps barre': '44-curl-biceps-barre.jpg',
  'Curl haltères alterné': '45-curl-halteres-alterne.jpg',
  'Curl marteau': '46-curl-marteau.jpg',
  'Developpe incline barre': '55-developpe-incline-barre.jpg',
  'Developpe incline machine': '55-developpe-incline-barre.jpg',
  'Developpe militaire assis haltere': '37-developpe-militaire-halteres.jpg',
  'Dips machine triceps': '49-dips-machine-assistee.jpg',
  'Dips sur banc': '47-dips-sur-banc.jpg',
  'Dips triceps': '48-dips-triceps-barres.jpg',
  'Développé couché': '54-developpe-couche-barre.jpg',
  'Développé couché barre': '54-developpe-couche-barre.jpg',
  'Développé couché ou Pompes': '54-developpe-couche-barre.jpg',
  'Développé incliné haltères': '56-developpe-incline-halteres.jpg',
  'Développé militaire': '36-developpe-militaire-barre.jpg',
  'Développé militaire haltères': '37-developpe-militaire-halteres.jpg',
  'Ecarte couche poulie vis-a-vis': '58-ecarte-poulie-visavis.jpg',
  'Elevations assis 3D halteres': '39-elevations-assises-3d.jpg',
  'Elevations laterales halteres': '38-elevation-laterale.jpg',
  'Extension de hanche au sol (fire hydrant)': '03-fire-hydrant.jpg',
  'Extension lombaire': '72-extension-lombaire.jpg',
  'Extension triceps': '50-extension-triceps.jpg',
  'Extension triceps poulie': '51-extension-triceps-poulie.jpg',
  'Extension triceps à la poulie': '51-extension-triceps-poulie.jpg',
  'Farmer walk': '75-farmer-walk.jpg',
  'Fentes': '04-fentes-avant.jpg',
  'Fentes alternées': '04-fentes-avant.jpg',
  'Fentes arrière': '05-fentes-arriere.jpg',
  'Fentes arrière avec haltères': '05-fentes-arriere.jpg',
  'Fentes bulgares': '02-fentes-bulgares.jpg',
  'Fentes haltères': '04-fentes-avant.jpg',
  'Fentes sautées': '06-fentes-sautees.jpg',
  'Flexion des mollets debout': '12-mollets-debout.jpg',
  'Front squat': '07-front-squat.jpg',
  'Gainage avec rotation': '65-gainage-avec-rotation.jpg',
  'Gainage dynamique': '66-gainage-dynamique-touches-epaule.jpg',
  'Gainage dynamique (planche avec touches d\'épaule)': '66-gainage-dynamique-touches-epaule.jpg',
  'Gainage latéral (planche latérale)': '67-gainage-lateral.jpg',
  'Hip thrust': '08-hip-thrust.jpg',
  'Hip thrust unilatéral': '09-hip-thrust-unilateral.jpg',
  'Jumping jacks': '77-jumping-jacks.jpg',
  'Kettlebell swing': '78-kettlebell-swing.jpg',
  'Leg curl': '10-leg-curl.jpg',
  'Leg curl (ischio-jambiers)': '10-leg-curl.jpg',
  'Leg curl couche': '10-leg-curl.jpg',
  'Leg extension': '11-leg-extension.jpg',
  'Low row unilateral': '26-low-row-unilateral.jpg',
  'Med-ball slam': '79-med-ball-slam.jpg',
  'Mollets assis': '13-mollets-assis.jpg',
  'Mollets debout': '12-mollets-debout.jpg',
  'Montées de genoux sur place': '80-montees-de-genoux.jpg',
  'Montées sur banc': '25-montees-sur-banc.jpg',
  'Mountain climbers': '81-mountain-climbers.jpg',
  'Oiseau (élévations arrière)': '41-oiseau-elevations-arriere.jpg',
  'Oiseau a la poulie haute unilateral': '42-oiseau-poulie-haute.jpg',
  'Pallof press': '68-pallof-press.jpg',
  'Planche': '69-planche-gainage-frontal.jpg',
  'Planche latérale': '67-gainage-lateral.jpg',
  'Planche sur les avant-bras': '69-planche-gainage-frontal.jpg',
  'Pompes': '59-pompes-classiques.jpg',
  'Pompes (à ton niveau)': '59-pompes-classiques.jpg',
  'Pompes en équilibre / Handstand push-ups (à ton niveau)': '62-pompes-equilibre-handstand.jpg',
  'Pompes genoux': '60-pompes-genoux.jpg',
  'Pompes larges': '61-pompes-larges.jpg',
  'Pont fessier au sol': '14-pont-fessier-au-sol.jpg',
  'Ponts / Bridges (à ton niveau)': '14-pont-fessier-au-sol.jpg',
  'Presse inclinee': '15-presse-a-cuisses.jpg',
  'Presse à cuisses': '15-presse-a-cuisses.jpg',
  'Presse à cuisses (pieds hauts)': '15-presse-a-cuisses.jpg',
  'Pull over poulie haute': '27-pull-over-poulie-haute.jpg',
  'Relevés de jambes': '70-releves-de-jambes.jpg',
  'Relevés de jambes / gainage abdominal (à ton niveau)': '70-releves-de-jambes.jpg',
  // Pas de photo dediee pour ce mouvement precis dans la bibliotheque : le
  // crunch classique est le plus proche visuellement (meme famille de
  // mouvement, flexion du tronc), plutot que de laisser l'icone generique.
  'Reverse crunch': '63-crunch.jpg',
  'Rowing': '28-rowing-barre.jpg',
  'Rowing barre': '28-rowing-barre.jpg',
  'Rowing haltère': '29-rowing-haltere.jpg',
  'Rowing haltère unilatéral': '30-rowing-haltere-unilateral.jpg',
  'Rowing menton': '32-rowing-menton.jpg',
  'Rowing élastique': '31-rowing-elastique.jpg',
  'Rowing élastique/haltères légers': '31-rowing-elastique.jpg',
  'Soulevé de terre': '16-souleve-de-terre-conventionnel.jpg',
  'Soulevé de terre jambes tendues': '17-souleve-de-terre-jambes-tendues.jpg',
  'Soulevé de terre roumain': '18-souleve-de-terre-roumain.jpg',
  'Squat': '20-squat.jpg',
  'Squat gobelet': '21-squat-gobelet.jpg',
  'Squat guide ou hack squat': '22-squat-guide-hack-squat.jpg',
  'Squats (à ton niveau)': '20-squat.jpg',
  'Squats bulgares': '02-fentes-bulgares.jpg',
  'Squats sautés': '23-squats-sautes.jpg',
  'Squats sumo': '24-squats-sumo.jpg',
  'Suitcase carry': '76-suitcase-carry.jpg',
  'Superman': '71-superman.jpg',
  'Superman (extension dos)': '71-superman.jpg',
  'Tirage horizontal': '33-tirage-horizontal.jpg',
  'Tirage horizontal poulie basse': '33-tirage-horizontal.jpg',
  'Tirage horizontal à la poulie basse': '33-tirage-horizontal.jpg',
  'Tirage serre horizontal': '33-tirage-horizontal.jpg',
  'Tirage vertical': '34-tirage-vertical-lat-pulldown.jpg',
  'Tirage vertical (poulie ou tractions)': '34-tirage-vertical-lat-pulldown.jpg',
  'Tirage vertical large': '34-tirage-vertical-lat-pulldown.jpg',
  'Tirage vertical poulie': '34-tirage-vertical-lat-pulldown.jpg',
  'Tirage vertical serre': '34-tirage-vertical-lat-pulldown.jpg',
  'Tractions': '35-tractions.jpg',
  'Tractions (à ton niveau)': '35-tractions.jpg',
  'Trap-bar deadlift': '19-trap-bar-deadlift.jpg',
  'Triceps corde extension': '51-extension-triceps-poulie.jpg',
  'Écarté couché': '57-ecarte-couche-halteres.jpg',
  'Écarté couché haltères': '57-ecarte-couche-halteres.jpg',
  'Écartés couché': '57-ecarte-couche-halteres.jpg',
  'Élévation frontale haltères': '40-elevation-frontale.jpg',
  'Élévation latérale': '38-elevation-laterale.jpg',
  'Élévation latérale haltères': '38-elevation-laterale.jpg',
  'Élévations latérales': '38-elevation-laterale.jpg',
};
// "Squat avec pause" : meme mouvement que le squat -> meme image (aucun nouveau fichier a televerser).
if(EXERCICE_IMAGES['Squat']) EXERCICE_IMAGES['Squat avec pause'] = EXERCICE_IMAGES['Squat'];
// Memes mouvements que des posters existants : on reutilise l'image (pas de nouvelle generation).
[['Presse à pectoraux','Chestpress'],['Rowing assis à la poulie','Tirage horizontal'],['Mollets à la machine','Mollets debout']].forEach(([a,b])=>{ if(!EXERCICE_IMAGES[a] && EXERCICE_IMAGES[b]) EXERCICE_IMAGES[a] = EXERCICE_IMAGES[b]; });

// Groupe musculaire principal de chaque exercice du catalogue (124 apres
// fusion des doublons d'accent/orthographe, cf. session du 27/09/2026) --
// classification manuelle, une seule fois, reutilisee par le selecteur
// d'exercice (remplacement dans une seance / construction d'une seance
// libre, cf. openExercicePicker). Les CLES doivent rester en synchro avec
// les noms d'exercices reels de final_programs.json : toute renommaison
// d'exercice (cf. data/programs/*.json) doit etre repercutee ici.
const EXERCICE_MUSCLE_GROUPS = {
  "Dead bug": "abdos",
  "Bird-dog": "abdos",
  "Reverse crunch": "abdos",
  "Rowing poitrine appuyée": "dos",
  "Squat avec pause": "quadriceps",
  "Mollets à la machine": "mollets",
  "Tirage vertical prise neutre": "dos",
  "Presse à pectoraux": "pectoraux",
  "Rowing assis à la poulie": "dos",
  "Oiseau à la machine": "epaules",
  "Abduction de hanche (élastique ou machine)": "fessiers",
  "Abduction de hanche debout (élastique)": "fessiers",
  "Biceps curl pupitre": "biceps",
  "Bulgarian split squat": "quadriceps",
  "Burpees": "cardio",
  "Chestpress": "pectoraux",
  "Chestpress incline": "pectoraux",
  "Corde à sauter sur place": "cardio",
  "Crunch": "abdos",
  "Crunchs": "abdos",
  "Crunchs bicyclette": "abdos",
  "Curl barre debout": "biceps",
  "Curl biceps": "biceps",
  "Curl biceps barre": "biceps",
  "Curl haltères alterné": "biceps",
  "Curl marteau": "biceps",
  "Developpe incline barre": "pectoraux",
  "Developpe incline machine": "pectoraux",
  "Developpe militaire assis haltere": "epaules",
  "Dips machine triceps": "triceps",
  "Dips sur banc": "triceps",
  "Dips triceps": "triceps",
  "Développé couché": "pectoraux",
  "Développé couché barre": "pectoraux",
  "Développé couché ou Pompes": "pectoraux",
  "Développé incliné haltères": "pectoraux",
  "Développé militaire": "epaules",
  "Développé militaire haltères": "epaules",
  "Ecarte couche poulie vis-a-vis": "pectoraux",
  "Elevations assis 3D halteres": "epaules",
  "Elevations laterales halteres": "epaules",
  "Extension de hanche au sol (fire hydrant)": "fessiers",
  "Extension lombaire": "dos",
  "Extension triceps": "triceps",
  "Extension triceps poulie": "triceps",
  "Extension triceps à la poulie": "triceps",
  "Farmer walk": "cardio",
  "Fentes": "quadriceps",
  "Fentes alternées": "quadriceps",
  "Fentes arrière": "quadriceps",
  "Fentes arrière avec haltères": "quadriceps",
  "Fentes bulgares": "quadriceps",
  "Fentes haltères": "quadriceps",
  "Fentes sautées": "quadriceps",
  "Flexion des mollets debout": "mollets",
  "Front squat": "quadriceps",
  "Gainage avec rotation": "abdos",
  "Gainage dynamique": "abdos",
  "Gainage dynamique (planche avec touches d'épaule)": "abdos",
  "Gainage latéral (planche latérale)": "abdos",
  "Hip thrust": "fessiers",
  "Hip thrust unilatéral": "fessiers",
  "Jumping jacks": "cardio",
  "Kettlebell swing": "fessiers",
  "Leg curl": "ischios",
  "Leg curl (ischio-jambiers)": "ischios",
  "Leg curl couche": "ischios",
  "Leg extension": "quadriceps",
  "Low row unilateral": "dos",
  "Med-ball slam": "cardio",
  "Mollets assis": "mollets",
  "Mollets debout": "mollets",
  "Montées de genoux sur place": "cardio",
  "Montées sur banc": "quadriceps",
  "Mountain climbers": "cardio",
  "Oiseau (élévations arrière)": "epaules",
  "Oiseau a la poulie haute unilateral": "epaules",
  "Pallof press": "abdos",
  "Planche": "abdos",
  "Planche latérale": "abdos",
  "Planche sur les avant-bras": "abdos",
  "Pompes": "pectoraux",
  "Pompes (à ton niveau)": "pectoraux",
  "Pompes en équilibre / Handstand push-ups (à ton niveau)": "epaules",
  "Pompes genoux": "pectoraux",
  "Pompes larges": "pectoraux",
  "Pont fessier au sol": "fessiers",
  "Ponts / Bridges (à ton niveau)": "fessiers",
  "Presse inclinee": "quadriceps",
  "Presse à cuisses": "quadriceps",
  "Presse à cuisses (pieds hauts)": "fessiers",
  "Pull over poulie haute": "dos",
  "Relevés de jambes": "abdos",
  "Relevés de jambes / gainage abdominal (à ton niveau)": "abdos",
  "Rowing": "dos",
  "Rowing barre": "dos",
  "Rowing haltère": "dos",
  "Rowing haltère unilatéral": "dos",
  "Rowing menton": "epaules",
  "Rowing élastique": "dos",
  "Rowing élastique/haltères légers": "dos",
  "Soulevé de terre": "dos",
  "Soulevé de terre jambes tendues": "ischios",
  "Soulevé de terre roumain": "ischios",
  "Squat": "quadriceps",
  "Squat gobelet": "quadriceps",
  "Squat guide ou hack squat": "quadriceps",
  "Squats (à ton niveau)": "quadriceps",
  "Squats bulgares": "quadriceps",
  "Squats sautés": "quadriceps",
  "Squats sumo": "fessiers",
  "Suitcase carry": "cardio",
  "Superman": "dos",
  "Superman (extension dos)": "dos",
  "Tirage horizontal": "dos",
  "Tirage horizontal poulie basse": "dos",
  "Tirage horizontal à la poulie basse": "dos",
  "Tirage serre horizontal": "dos",
  "Tirage vertical": "dos",
  "Tirage vertical (poulie ou tractions)": "dos",
  "Tirage vertical large": "dos",
  "Tirage vertical poulie": "dos",
  "Tirage vertical serre": "dos",
  "Tractions": "dos",
  "Tractions (à ton niveau)": "dos",
  "Trap-bar deadlift": "quadriceps",
  "Triceps corde extension": "triceps",
  "Écarté couché": "pectoraux",
  "Écarté couché haltères": "pectoraux",
  "Écartés couché": "pectoraux",
  "Élévation frontale haltères": "epaules",
  "Élévation latérale": "epaules",
  "Élévation latérale haltères": "epaules",
  "Élévations latérales": "epaules",

  // Ajouts du 30/09 (demande Christophe : catalogue jugé trop pauvre en
  // variantes poulie/machine, ex. curl biceps a la poulie totalement
  // absent). L'ordre dans cet objet n'a aucune importance pour l'affichage
  // -- renderExercicePickerGrid trie toujours par ordre alphabetique -- donc
  // un simple ajout en fin de liste suffit, pas besoin de re-inserer au bon
  // endroit alphabetique parmi les entrees existantes ci-dessus.
  "Curl poulie basse prise large": "biceps",
  "Curl poulie basse prise serrée": "biceps",
  "Curl poulie haute unilatéral (curl araignée)": "biceps",
  "Curl incliné haltères": "biceps",
  "Curl à la corde (poulie, prise marteau)": "biceps",
  "Barre au front (skull crusher)": "triceps",
  "Développé couché prise serrée": "triceps",
  "Extension triceps à un bras à la poulie": "triceps",
  "Extension triceps nuque haltère": "triceps",
  "Développé Arnold": "epaules",
  "Face pull à la poulie": "epaules",
  "Élévation latérale à la poulie": "epaules",
  "Rowing T-bar": "dos",
  "Tirage poitrine prise neutre": "dos",
  "Tractions assistées (machine)": "dos",
  "Pec-deck (butterfly)": "pectoraux",
  "Développé couché décliné": "pectoraux",
  "Écarté incliné haltères": "pectoraux",
  "Shrugs haltères": "trapezes",
  "Shrugs barre": "trapezes",
  "Curl poignet barre": "avant-bras",
  "Curl poignet inversé": "avant-bras",
  "Good morning": "ischios",
  "Step-up haltères": "quadriceps",
  "Mollets à la presse à cuisses": "mollets",
  "Mollet unilatéral haltère": "mollets",
  "Crunch à la poulie haute": "abdos",
  "Relevé de jambes suspendu": "abdos",
  "Rotation russe (russian twist)": "abdos",
  "Roulette abdominale (ab wheel)": "abdos",
  "Rameur (ergomètre)": "cardio",
  "Assault bike": "cardio",
  "Battle ropes": "cardio",
  "Box jump": "cardio",
  "Wall ball": "cardio",
  "Thrusters": "cardio",
};
const EXERCICE_MUSCLE_GROUP_LABELS = {
  pectoraux: 'Pectoraux', dos: 'Dos', epaules: 'Épaules', biceps: 'Biceps',
  triceps: 'Triceps', quadriceps: 'Quadriceps', ischios: 'Ischio-jambiers',
  fessiers: 'Fessiers', mollets: 'Mollets', abdos: 'Abdominaux',
  cardio: 'Cardio / Full-body', trapezes: 'Trapèzes', 'avant-bras': 'Avant-bras',
};
// Groupe musculaire d'un exercice, catalogue integre (EXERCICE_MUSCLE_GROUPS)
// OU personnalise (db.exercicesPerso, cf. promptCreateExercicePerso) -- point
// d'entree UNIQUE utilise partout ou un groupe est necessaire (selecteur
// d'exercice), pour ne jamais avoir a dupliquer cette logique de fusion.
function muscleGroupOf(nom){
  if(EXERCICE_MUSCLE_GROUPS[nom]) return EXERCICE_MUSCLE_GROUPS[nom];
  const custom = (app.db && app.db.exercicesPerso || []).find(e=>e.nom===nom);
  return custom ? custom.groupe : undefined;
}
// Noms d'exercices proposes dans le selecteur (cf. renderExercicePickerGrid) :
// catalogue integre + exercices personnalises de l'utilisateur.
function allCatalogExerciceNames(){
  const names = new Set(Object.keys(EXERCICE_MUSCLE_GROUPS));
  (app.db && app.db.exercicesPerso || []).forEach(e=>names.add(e.nom));
  return [...names];
}

// Les entrees ci-dessus sont de simples noms de fichier (ex. '69-planche-
// gainage-frontal.jpg') -- les fichiers reels vivent dans images/exercices/.
// Ce helper est le SEUL endroit qui connait ce prefixe : sans lui, un <img
// src="..."> direct pointe a cote (a la racine du site) et l'image ne
// charge jamais (404 silencieux, cf. bug corrige ici).
function exoImageSrc(nomExercice){
  // ATTENTION : revenu au chemin brut (sans prefixe) suite a une regression
  // signalee par Christophe -- le prefixe 'images/exercices/' ajoute ici
  // cassait l'affichage sur son appareil reel, alors que le chemin brut
  // fonctionnait avant. Ne pas re-ajouter de prefixe sans confirmer d'abord
  // la structure de dossiers reelle utilisee cote deploiement.
  return EXERCICE_IMAGES[nomExercice] || null;
}
// Categorisation visuelle des programmes de la bibliotheque (force = rouge,
// femme = rose, callisthenie = bleu, perte-de-poids = ambre) : un simple
// libelle + une classe CSS appliquee sur l'icone haltere de la tuile et sur
// l'icone de la liste des seances. Les programmes sans "categorie" (captures
// personnelles Yes baby / Force Cardio) gardent l'icone par defaut.
const CATEGORIE_LABELS = {
  force: 'Force',
  femme: 'Femme',
  callisthenie: 'Callisthénie',
  'perte-de-poids': 'Perte de poids',
  perso: 'Personnalisé',
};
function categorieClass(categorie){ return categorie ? 'cat-'+categorie : ''; }
function categorieLabel(categorie){ return CATEGORIE_LABELS[categorie] || ''; }
// Libelles affiches pour les tags "cuisine" des recettes -- une valeur non
// listee ici (nouvelle cuisine ajoutee plus tard) s'affiche simplement avec
// sa premiere lettre en majuscule plutot que d'etre bloquee.
const CUISINE_LABELS = {
  'francaise': 'Française', 'mediterraneenne': 'Méditerranéenne', 'italienne': 'Italienne',
  'asiatique': 'Asiatique', 'orientale': 'Orientale', 'indienne': 'Indienne',
  'mexicaine': 'Mexicaine', 'americaine': 'Américaine', 'du monde': 'Cuisine du monde',
  'sur-le-pouce': 'Sur le pouce',
};
function cuisineLabel(c){ if(!c) return ''; return CUISINE_LABELS[c] || (c.charAt(0).toUpperCase()+c.slice(1)); }
const REGIME_LABELS = {'vegetarien': 'Végétarien', 'sans-gluten': 'Sans gluten'};
// Etiquette de date relative, presentation uniquement (n'affecte aucune
// donnee/tri) : "Aujourd'hui" / "Hier" / date complete sinon.
function relativeDateLabel(iso){
  if(!iso) return '';
  const today = todayISO();
  if(iso===today) return "Aujourd'hui";
  const y = addDaysISO(today, -1);
  if(iso===y) return 'Hier';
  return fmtDateHuman(iso);
}
// Quickstats du hub Sport : reutilise EXACTEMENT les formules deja
// utilisees ailleurs (volume par serie de renderStatsVolume, fenetres de
// renderRegularity) — aucun nouveau calcul metier n'est invente ici.
function computeSportQuickstats(){
  const logs = app.db.seances;
  const totalSeances = logs.length;
  const volOf = l=>{
    const p = PROGRAMS.find(pp=>pp.id===l.programmeId);
    const s = p && p.seances.find(ss=>ss.numero===l.seanceNumero);
    return computeTotalPoidsSouleve(l, s);
  };
  const totalVolume = Math.round(logs.reduce((sum,l)=> sum + volOf(l), 0));
  const today = todayISO();
  const since7 = addDaysISO(today, -7);
  const seancesThisWeek = logs.filter(l=>l.date>=since7).length;
  const volByWeek = {};
  logs.forEach(l=>{
    const vol = volOf(l);
    if(!vol) return;
    const wk = isoWeekKey(l.date);
    volByWeek[wk] = (volByWeek[wk]||0) + vol;
  });
  const curWeek = isoWeekKey(today);
  const prevWeek = isoWeekKey(addDaysISO(today, -7));
  const curVol = volByWeek[curWeek]||0;
  const prevVol = volByWeek[prevWeek]||0;
  // Pas de pourcentage tant qu'aucune seance n'a ete saisie cette semaine
  // (sinon "-100 %" alarmiste alors que la semaine vient de commencer).
  const progressionPct = (prevVol>0 && curVol>0) ? Math.round(((curVol-prevVol)/prevVol)*100) : null;
  return {totalSeances, totalVolume, seancesThisWeek, progressionPct, curVol, prevVol};
}

/* ===================== SEANCE CARDIO LIBRE (hors programme) =====================
   Marche/velo fait ponctuellement en dehors des programmes. Implementee comme
   un "programme virtuel" a une seule seance de type cardio : ca reutilise tel
   quel tout le pipeline existant (openLog/renderLog/autosave/historique/
   stats/records) sans dupliquer de logique de saisie. Elle est simplement
   masquee de la liste "Programmes" de l'accueil et du filtre de volume des
   stats (cf. renderHome / renderStats). */
const FREE_CARDIO_PROGRAM_ID = 'libre';
PROGRAMS.push({
  id: FREE_CARDIO_PROGRAM_ID,
  nom: 'Cardio libre',
  seances: [{ numero: 1, nom: 'Marche, vélo ou autre', type: 'cardio', modalitesSuggerees: ['marche','velo'] }],
});
// Meme principe que "Cardio libre" ci-dessus, pour la musculation :
// pseudo-programme toujours present, exclu de la liste "Programmes" (sa
// propre tuile, cf. renderSport) et du toggle de visibilite (cf.
// renderProgrammesVisibilite). Sa seance demarre SANS exercice --
// entierement construite via le selecteur d'exercice par groupe musculaire
// (cf. openExercicePicker en mode 'add'), qui pousse dans L.exercices au
// fil de l'eau. Contrairement aux programmes de la bibliotheque, aucune
// series_reps cible n'est definie ici : la progression/l'historique de
// chaque exercice ajoute reste neanmoins suivie normalement, car
// getLastPerformance/latestMaxKg/etc. indexent par NOM d'exercice sur
// this.db.seances, jamais sur ce catalogue.
const FREE_MUSCU_PROGRAM_ID = 'libre-muscu';
PROGRAMS.push({
  id: FREE_MUSCU_PROGRAM_ID,
  nom: 'Musculation libre',
  seances: [{ numero: 1, nom: 'Séance libre', type: 'muscu', exercices: [] }],
});

// Test de profil d'entrainement (cf. app.openProfilQuiz) : 5 profils, chacun
// mappe vers un id REEL de la bibliotheque (data/programs/lib/*.json),
// verifie a la main le 30/09 -- jamais un nom de programme invente.
const QUIZ = [
  {q:"Quand tu penses à une séance idéale, tu vois plutôt...", opts:[
    {t:'Une barre chargée, des séries lourdes, rien d\'autre', tag:'guerrier'},
    {t:'Un plan détaillé avec des chiffres à battre chaque semaine', tag:'performeur'},
    {t:'Un enchaînement au poids du corps, sans machine', tag:'explorateur'},
    {t:'Un travail ciblé pour sculpter une silhouette précise', tag:'artiste'},
    {t:'Un système qui varie tout le temps, jamais la même semaine', tag:'strategiste'},
  ]},
  {q:"Ce qui te motive le plus...", opts:[
    {t:'Voir le poids sur la barre augmenter, simplement', tag:'guerrier'},
    {t:'Analyser mes chiffres et progresser sur des cycles précis', tag:'performeur'},
    {t:'Repousser ce que mon corps est capable de faire', tag:'explorateur'},
    {t:'Voir un résultat visible dans le miroir', tag:'artiste'},
    {t:'Ne jamais m\'ennuyer, changer souvent de stimulus', tag:'strategiste'},
  ]},
  {q:"Ton rapport à la technique...", opts:[
    {t:'Peu importe, je veux juste que ce soit lourd', tag:'guerrier'},
    {t:'J\'aime comprendre pourquoi chaque exercice est là', tag:'performeur'},
    {t:'Je préfère maîtriser mon propre poids de corps', tag:'explorateur'},
    {t:'Je privilégie ce qui cible le mieux le muscle visé', tag:'artiste'},
    {t:'J\'aime les méthodes qui demandent de la préparation', tag:'strategiste'},
  ]},
  {q:"Ton niveau d'expérience...", opts:[
    {t:'Débutant, je veux des bases solides', tag:'guerrier'},
    {t:'Confirmé, je veux pousser plus loin', tag:'performeur'},
    {t:'Peu importe, je veux explorer autrement', tag:'explorateur'},
    {t:'Intermédiaire, avec un objectif esthétique', tag:'artiste'},
    {t:'Avancé, je veux un système exigeant', tag:'strategiste'},
  ]},
];
const PROFILES = {
  guerrier: {icon:'🗡️', name:'Guerrier', desc:'Tu veux l\'essentiel : des bases solides, une charge qui monte, pas de fioritures.', programId:'starting-strength', progDesc:'Débutant, 2 séances : l\'école de la force pure (squat/développé/soulevé de terre), progression linéaire simple.'},
  performeur: {icon:'📈', name:'Performeur', desc:'Tu veux comprendre et mesurer ta progression, pas juste la ressentir.', programId:'phat', progDesc:'Avancé, 5 séances : mélange force (charges lourdes, peu de reps) et hypertrophie (volume, reps modérées) sur la même semaine.'},
  explorateur: {icon:'🧭', name:'Explorateur', desc:'Tu préfères ton propre corps aux machines, et repousser ce qu\'il sait faire.', programId:'convict-conditioning', progDesc:'Tous niveaux, 2 séances : callisthénie pure au poids du corps, progression par étapes de difficulté.'},
  artiste: {icon:'🎨', name:'Artiste', desc:'Tu veux un résultat visible, une silhouette travaillée avec précision.', programId:'shortcut-to-shred', progDesc:'Intermédiaire, 6 séances : orienté définition musculaire, gros volume de travail.'},
  strategiste: {icon:'♟️', name:'Stratège', desc:'Tu aimes les méthodes construites, qui varient et demandent réflexion.', programId:'conjugate-method', progDesc:'Avancé, 4 séances : méthode Conjugate — alterne effort maximal et effort dynamique, exercices variés chaque semaine.'},
};

// Programmes personnalises (demande Christophe 30/09) : construits par
// l'utilisateur seance par seance depuis Musculation libre, jusqu'a ce qu'il
// considere son programme fini -- pas de nombre de seances impose, pas de
// flux de creation separe : on reutilise la composition d'exercices deja
// disponible en Musculation libre, puis on "enregistre" la seance dans un
// programme perso au lieu de juste la logger. Persistes dans
// db.programmesPerso, mais pour que TOUTE la logique existante (tuiles
// Sport, rotation nextSeanceInfo, historique, stats, suivi de charge par
// nom d'exercice) fonctionne sans la moindre modification, on les rejoue
// aussi comme de vraies entrees PROGRAMS -- exactement le meme principe que
// FREE_MUSCU_PROGRAM_ID/FREE_CARDIO_PROGRAM_ID ci-dessus, sauf que ceux-la
// sont pousses une fois pour toutes alors que les programmes perso doivent
// etre re-synchronises a chaque chargement ET apres chaque modification
// (cf. syncProgrammesPerso, appele au demarrage et par app.*ProgrammePerso*).
function syncProgrammesPerso(db){
  for(let i=PROGRAMS.length-1;i>=0;i--){ if(PROGRAMS[i]._perso) PROGRAMS.splice(i,1); }
  (db.programmesPerso||[]).forEach(p=>{
    PROGRAMS.push({id:p.id, nom:p.nom, seances:p.seances, categorie:'perso', _perso:true});
  });
}

const DB_KEY = 'ma_muscu_db_v1';
const DB_BACKUP_KEY = 'ma_muscu_db_v1_prev';

function defaultSettings(){
  return {
    // Theme visuel : 'dark' (par defaut, historique) ou 'light'. Le CSS des
    // deux themes existe entierement dans app_template.html (:root et
    // :root[data-theme="light"]) -- ce reglage se contente de poser/retirer
    // l'attribut data-theme sur <html> (cf. applyTheme()), choix explicite
    // de l'utilisateur uniquement (pas de detection automatique du systeme,
    // demande Christophe 30/09).
    theme: 'dark',
    forceCardioDateDebut: null,
    programmesDateDebut: {},   // {idProgramme: 'AAAA-MM-JJ'} pour les programmes a semaines (ex. Powerlifting)
    powerliftingMigre: false,
    // Programme mis en avant dans le hero "prochaine séance" de l'accueil
    // quand il y en a plusieurs (choix explicite de l'utilisateur, sinon
    // repli automatique sur le programme le moins fait recemment).
    heroProgramId: null,
    // Profil nutritionnel (formule Mifflin-St Jeor + niveau d'activite)
    sexe: null,              // 'homme' | 'femme'
    dateNaissance: null,     // ISO
    taille: null,            // cm
    niveauActivite: 3,       // 1 (sedentaire) a 5 (extremement actif)
    objectifPoids: null,     // kg
    objectifDate: null,      // ISO, optionnel
    objectifRythme: null,    // kg/semaine, optionnel, signe (+prise/-perte)
    ajouterCaloriesSport: true,
    // Formats de séance avancés (superset/EMOM/AMRAP) : DESACTIVE par
    // defaut -- Christophe a signale que le selecteur affiche sur CHAQUE
    // exercice de CHAQUE programme alourdissait l'ecran pour les seances
    // classiques ou il ne s'en sert jamais. Ce reglage global controle
    // uniquement l'AFFICHAGE du selecteur (cf. renderLog) : les formats
    // deja choisis sur une seance ne sont pas effaces si on desactive puis
    // reactive, ils sont juste masques entre-temps (rendus en "Normal").
    formatsAvances: false,
    // Surcharges manuelles des macros (grammes) ; null = calcul automatique
    proteinesOverride: null,
    lipidesOverride: null,
    glucidesOverride: null,
    // Objectifs quotidiens optionnels (null = pas d'objectif affiche) : a la
    // difference des macros, pas de formule fiable a partir du profil, donc
    // simple saisie manuelle.
    objectifSel: null,       // g
    objectifFibres: null,    // g
    objectifEauMl: 2000,     // ml — repere usuel (2L/jour), ajustable
    // Maxs utilises pour calculer les charges cibles des programmes bases sur
    // un pourcentage (5/3/1, Conjugate Method...) : {exercice: kg}. C'est un
    // "max d'entrainement" au sens large (pas forcement un vrai 1RM a
    // l'echec), ajustable librement par l'utilisateur.
    maxs: {},
    // Programmes de la bibliotheque explicitement selectionnes pour
    // s'afficher sur l'accueil et l'ecran Sport (liste d'ids, logique
    // d'INCLUSION et non plus d'exclusion : un programme n'apparait QUE
    // s'il est dans cette liste). "Cardio libre" n'est pas concerne, il a
    // sa propre tuile toujours visible, hors de cette liste. Par defaut,
    // seul Force Cardio est coche — l'historique/records d'un programme
    // non coche restent consultables normalement, seule sa tuile disparait.
    programmesVisibles: ['force-cardio'],
    // Ingredients coches comme "disponibles" lors de la derniere visite de
    // l'ecran Recettes (cf. RECIPES) : persiste pour eviter de tout recocher
    // a chaque fois, le contenu du frigo changeant peu d'une fois sur l'autre.
    ingredientsDisponibles: [],
    // Contexte libre ajoute a l'export IA (ex : machines au maximum de charge)
    iaContexte: '',
    // Fonctions IA (Analyse par IA) : masquées par défaut, tout le monde n'a pas d'IA
    fonctionsIA: false,
  };
}
function defaultDB(){
  return { version: 1, settings: defaultSettings(), seances: [], pesees: [], mensurations: [], journalAlimentaire: [], alimentsFavoris: [], hydratation: [], repasTypes: [], listesCourses: [], recettesACuisiner: [], platsPerso: [], checkins: [], programmesPerso: [], exercicesPerso: [], iaObjectifs: {}, iaConseils: [] };
}
function tryParseDB(raw){
  if(!raw) return null;
  try{
    const data = JSON.parse(raw);
    if(!data || !Array.isArray(data.seances)) return null;
    return Object.assign(defaultDB(), data, {
      settings: Object.assign(defaultSettings(), data.settings||{}),
      pesees: Array.isArray(data.pesees) ? data.pesees : [],
      mensurations: Array.isArray(data.mensurations) ? data.mensurations : [],
      journalAlimentaire: Array.isArray(data.journalAlimentaire) ? data.journalAlimentaire : [],
      alimentsFavoris: Array.isArray(data.alimentsFavoris) ? data.alimentsFavoris : [],
      hydratation: Array.isArray(data.hydratation) ? data.hydratation : [],
      repasTypes: Array.isArray(data.repasTypes) ? data.repasTypes : [],
      // Listes de courses generees depuis "Aide au repas" : une ou plusieurs
      // recettes choisies, un nombre de personnes, et l'etat coche/pas coche
      // de chaque ligne -- stockees pour les retrouver facilement le jour ou
      // on veut cuisiner (cf. demande explicite de Christophe).
      listesCourses: Array.isArray(data.listesCourses) ? data.listesCourses : [],
      // Recettes choisies lors d'une "Aide au repas" (cf. genererListeCourses) :
      // survit volontairement a la suppression de la liste de courses qui les
      // a generees, pour rester facilement retrouvable ("qu'est-ce que je
      // cuisine avec ce que j'ai achete ?") et supprimable une a une une fois
      // la recette realisee.
      recettesACuisiner: Array.isArray(data.recettesACuisiner) ? data.recettesACuisiner : [],
      // Plats maison composes de plusieurs ingredients de FOOD_DB (ex :
      // "Lasagnes maison" = pates + sauce tomate + viande + fromage),
      // demande explicite de Christophe (27/09) pour retrouver un plat deja
      // construit sans resaisir chaque ingredient a chaque fois. Totaux
      // fixes a la creation (comme un favori) : une seule entree globale
      // ajoutee au journal a chaque reprise, pas de decoupe en parts (choix
      // explicite de Christophe, plus simple que le modele "part fixe").
      platsPerso: Array.isArray(data.platsPerso) ? data.platsPerso : [],
      // Check-in quotidien (sommeil/energie/courbatures, echelle 1-3) : une
      // entree par jour au plus (upsert par date, cf. saveCheckin), sert
      // uniquement a suggerer une intensite de seance -- ne bloque jamais
      // l'acces a une seance, purement indicatif (demande Christophe 30/09).
      checkins: Array.isArray(data.checkins) ? data.checkins : [],
      // Programmes personnalises (cf. syncProgrammesPerso) : [{id, nom,
      // seances:[{numero, nom, type:'muscu', exercices:[{exercice, series_reps}]}]}].
      programmesPerso: Array.isArray(data.programmesPerso) ? data.programmesPerso : [],
      // Exercices personnalises ajoutes par l'utilisateur (cf. muscleGroupOf/
      // allCatalogExerciceNames) : [{nom, groupe}]. Complete EXERCICE_MUSCLE_GROUPS
      // (catalogue fige) sans jamais le modifier -- demande Christophe 30/09,
      // le catalogue integre restera toujours incomplet face a des variantes
      // trop specifiques/personnelles pour justifier un ajout global au code.
      exercicesPerso: Array.isArray(data.exercicesPerso) ? data.exercicesPerso : [],
      // Analyse par IA (cf. iaOpen) : objectifs de charge importes depuis la reponse
      // d'une IA {exercice:{poids,reps,note,date}} + historique des conseils.
      iaObjectifs: (data.iaObjectifs && typeof data.iaObjectifs==='object' && !Array.isArray(data.iaObjectifs)) ? data.iaObjectifs : {},
      iaConseils: Array.isArray(data.iaConseils) ? data.iaConseils : [],
    });
  }catch(e){ return null; }
}
function loadDB(){
  let raw = null;
  try{ raw = localStorage.getItem(DB_KEY); }catch(e){}
  const parsed = tryParseDB(raw);
  if(parsed) return parsed;
  // La cle principale est absente ou illisible (JSON corrompu/tronque, par ex.
  // apres une ecriture interrompue par l'OS). Avant d'abandonner et de repartir
  // a vide -- ce qui donnait l'impression d'une perte totale et silencieuse --
  // on tente de restaurer la derniere copie de secours ecrite par saveDB().
  let backupRaw = null;
  try{ backupRaw = localStorage.getItem(DB_BACKUP_KEY); }catch(e){}
  const backup = tryParseDB(backupRaw);
  if(backup){
    if(raw){
      // On garde de cote le contenu illisible au lieu de l'ecraser, au cas ou
      // il faille l'inspecter plus tard.
      try{ localStorage.setItem(DB_KEY+'_corrompu_'+Date.now(), raw); }catch(e){}
    }
    window.__restoredFromBackup = true;
    return backup;
  }
  return defaultDB();
}
function saveDB(db){
  // Enregistre puis RELIT immediatement : sur certains navigateurs/contextes
  // (mode navigation privee, stockage partitionne dans une vue embarquee...)
  // localStorage.setItem() peut ne rien signaler d'anormal alors que la
  // donnee n'est pas realmente persistee. Sans cette verification, l'appli
  // affichait un "Enregistre ✅" alors que rien n'avait ete sauvegarde.
  try{
    const payload = JSON.stringify(db);
    // Avant d'ecraser la cle principale, on conserve la version precedente
    // comme filet de securite : si CETTE ecriture-ci est corrompue/tronquee
    // (fermeture brutale de l'appli en plein milieu, par ex.), loadDB() pourra
    // quand meme retrouver l'etat juste avant, au lieu d'un historique vide.
    try{
      const current = localStorage.getItem(DB_KEY);
      if(current) localStorage.setItem(DB_BACKUP_KEY, current);
    }catch(e){}
    localStorage.setItem(DB_KEY, payload);
    return localStorage.getItem(DB_KEY) === payload;
  }catch(e){
    console.warn('save failed', e);
    return false;
  }
}
function saveDBOrWarn(db){
  const ok = saveDB(db);
  if(!ok){
    alert("⚠️ La sauvegarde a échoué : ce navigateur (ou ce mode de navigation) n'autorise pas le stockage local ici. Tes données de cette action n'ont PAS été enregistrées.\n\nOuvre l'appli dans Safari ou Chrome normalement (pas en navigation privée, pas depuis l'app Claude), idéalement depuis l'icône ajoutée à l'écran d'accueil, et réessaie. Utilise \"Copier\" dans Réglages pour garder une sauvegarde de secours régulièrement.");
  }
  return ok;
}
// Pose/retire l'attribut data-theme sur <html>, seul point de contact entre
// le reglage (db.settings.theme) et le CSS des deux themes deja presents
// dans app_template.html. Un script inline place en tout debut de <head>
// (avant meme <style>) fait deja ce meme geste au chargement de la page, a
// partir de localStorage directement -- pour eviter un flash visible du
// theme sombre avant que ce script-ci (charge en fin de <body>) ne s'execute.
// Cette fonction reste neanmoins necessaire pour re-appliquer le theme sans
// recharger la page (cf. app.setTheme(), change en direct depuis Reglages).
function applyTheme(db){
  const light = db && db.settings && db.settings.theme==='light';
  document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark');
}
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }
function todayISO(){ const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); }
// Meme resultat que todayISO() mais pour une Date arbitraire, a partir de ses
// composantes calendaires LOCALES (pas de conversion UTC via toISOString qui
// peut decaler le jour selon le fuseau) — utilise pour la bande "semaine".
function dateToISO(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
// Decale une date ISO (YYYY-MM-DD) de n jours (n negatif = dans le passe),
// en restant entierement en heure LOCALE (new Date(iso+'T00:00:00') puis
// dateToISO) -- jamais de .toISOString() direct sur le resultat, qui
// reinterprete en UTC et decale le jour en zone UTC+ (ex : Europe/Paris :
// minuit local le 15 = 22h UTC le 14, donc toISOString() renverrait "14"
// pour "aujourd'hui", et systematiquement un jour de trop tot pour tout
// calcul de date relative). Voir aussi le commentaire sur dateToISO().
function addDaysISO(iso, n){
  const d = new Date(iso+'T00:00:00');
  d.setDate(d.getDate()+n);
  return dateToISO(d);
}
function escapeHtml(s){ return String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function normalize(s){
  s = String(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'');
  s = s.toLowerCase().trim();
  s = s.replace(/[^a-z0-9]+/g,' ').trim();
  return s;
}
/* ---------- RECETTES : helpers purs (moteur de correspondance frigo) ---------- */
// Ingredients "de base" supposes toujours disponibles : ne comptent jamais
// comme manquants et ne declenchent jamais la question de clarification —
// volontairement tres restreint (uniquement ce qui est quasi universel dans
// une cuisine francaise) pour ne pas fausser les suggestions.
// L'ecran Recettes annonce explicitement a l'utilisateur "le sel, le poivre,
// l'huile et l'eau sont supposes toujours disponibles" -- 'huile' doit donc
// impérativement figurer ici, sous peine de compter systematiquement
// "huile d'olive"/"huile de tournesol" comme manquante et de fausser tous
// les calculs de recettes proches/presque (bug signale par l'utilisateur :
// des recettes semblaient manquer de "presque tout").
// Extension demandee par Christophe (diagnostic du 15/09 : il fallait cocher
// 20+ produits avant la premiere suggestion) -- epices seches, herbes
// sechees et condiments/sauces embouteilles a longue conservation, que la
// plupart des cuisines ont "souvent" au placard. On qualifie precisement la
// forme SECHE/EN POUDRE de chaque epice quand un doublon FRAIS existe dans
// les recettes (gingembre poudre vs racine crue, coriandre graine vs
// fraiche, thym seche vs frais) : un ingredient frais ne doit JAMAIS etre
// suppose "toujours disponible", sous peine d'annoncer une recette
// "realisable maintenant" alors qu'il manque un frais decouvert seulement
// au moment de cuisiner -- ca casserait la confiance dans la fonction.
const STAPLE_KEYWORDS = [
  'sel', 'poivre', 'eau', 'vinaigre', 'huile',
  'cumin, graine', 'curcuma, poudre', 'paprika', 'curry, poudre',
  'cannelle, poudre', 'origan, séché', 'gingembre, poudre',
  'coriandre, graine', 'thym, séché', 'laurier',
  'moutarde', 'miel', 'sauce soja', 'sauce teriyaki',
  'vinaigrette balsamique au miel',
];
function isStapleIngredient(nom){
  const n = normalize(nom);
  return STAPLE_KEYWORDS.some(k => n === normalize(k) || n.startsWith(normalize(k)+' '));
}
// Regroupement d'ingredients "generiquement equivalents" pour la
// correspondance frigo/liste de courses (ex: n'importe quelle coupe de
// poulet cru compte comme "avoir du poulet") -- demande explicite de
// Christophe. Liste CURATEE A LA MAIN (pas de regroupement automatique par
// mot-cle) : un rapprochement automatique aurait fusionne a tort des
// aliments tres differents partageant un mot (ex: "Pomme" et "Pomme de
// terre", "Lait" et "Lait de coco", des pates AVEC gluten et SANS gluten,
// ou "Bœuf" cru et "Boeuf, steak haché, cuit"). Chaque groupe ci-dessous a
// ete verifie un par un pour ne rapprocher que des variantes reellement
// substituables en cuisine (coupes crues d'une meme viande, cru/cuit d'un
// meme aliment) -- les varietes culinairement distinctes (types de riz,
// couleurs d'oignon/olives, especes de noix, pain, pates avec/sans gluten,
// laits vegetaux vs animal, thon frais vs en boite, saumon fume vs cru...)
// restent volontairement des ingredients separes.
const INGREDIENT_GROUPS = [
  ['Poulet, blanc (filet), cru', 'Poulet, cuisse sans peau, crue', 'Poulet, filet, sans peau, cru', 'Poulet, haut de cuisse, viande, cru'],
  ['Dinde, blanc (escalope), cru', 'Dinde, escalope, crue', 'Dinde, haché, cru'],
  ['Porc, échine, crue', 'Porc, longe, crue', 'Porc, filet mignon, cru'],
  ['Bœuf, bavette, crue', 'Bœuf, faux-filet, cru', 'Bœuf, rumsteck, cru', 'Boeuf, à bourguignon ou pot-au-feu, cru', 'Boeuf, steak haché, cuit (aliment moyen)'],
  ['Boulgour, cru', 'Boulgour, cuit'],
  ['Quinoa, cru', 'Quinoa, cuit'],
  ['Riz basmati, cru', 'Riz basmati, cuit'],
  ['Riz complet, cru', 'Riz complet, cuit'],
  ['Pomme de terre, crue', 'Pomme de terre nouvelle, cuite'],
  ['Lentilles vertes, crues', 'Lentilles vertes, cuites'],
  ['Champignon de Paris, cru', 'Champignon, tout type, cru', 'Champignon, lentin comestible ou shiitaké, cuit'],
  ['Comté', 'Comté râpé'],
  ['Épinards, crus', 'Épinard, jeunes pousses pour salades, cru'],
  ['Oeuf, cru', 'Oeuf, dur', 'Oeuf, poché', 'Oeuf, à la coque'],
  ['Crevette, crue', 'Crevette rose, crue'],
  ['Jambon blanc, standard', 'Jambon blanc, découenné dégraissé'],
  ['Haricot vert, surgelé, cru', 'Haricot vert, cuit'],
  ['Avocat, cru', 'Avocat'],
  ['Amande', 'Amande effilée'],
  ['Olives noires', 'Olives noires dénoyautées'],
  ['Pomme', 'Pomme Granny Smith'],
  ['Tomate, crue', 'Tomate ronde, crue'],
  ['Saumon, cru', 'Saumon, cru, élevage', "Saumon d'élevage, cru"],
  ['Oignon, cru', 'Oignon jaune, cru', 'Oignon rouge, cru'],
];
const INGREDIENT_GROUP_LOOKUP = (()=>{
  const map = {};
  INGREDIENT_GROUPS.forEach(group=>{ group.forEach(nom=>{ map[nom] = group; }); });
  return map;
})();
// "Have" generique : vrai si l'ingredient exact est coche, OU si un autre
// membre de son groupe d'equivalence (cf. INGREDIENT_GROUPS) l'est. Utilise
// partout ou l'on evalue "cette recette compte-t-elle cet ingredient comme
// possede" (matchRecipe, ecran frigo, "deja chez toi" de Aide au repas) --
// JAMAIS pour le calcul des macros (computeRecipeTotals/foodDbByName restent
// intentionnellement en matching exact, une coupe de poulet n'a pas les
// memes calories qu'une autre).
function haveIngredient(nom, haveSet){
  if(haveSet.has(nom)) return true;
  const group = INGREDIENT_GROUP_LOOKUP[nom];
  if(!group) return false;
  return group.some(alt => alt!==nom && haveSet.has(alt));
}
// Index nom exact -> entree FOOD_DB, construit une seule fois (plusieurs
// milliers d'entrees, une recherche lineaire a chaque ingredient de chaque
// recette serait inutilement couteuse).
let _foodDbIndex = null;
// Noms courts et unites usuelles : la base est en grammes, mais au rayon on
// achete "2 tomates" ou "1 galette", pas "190 g" / "62 g". Valeur = [poids
// d'une unite en g, singulier, pluriel, pas d'arrondi (0.5 = demis, 1 = entiers)].
const ING_SHORT = {
  'Tortilla souple (à garnir), à base de blé':'Galettes de blé (wraps)',
  'Tortilla de maïs':'Tortillas de maïs',
  'Jambon de dinde ou Blanc de dinde en tranche':'Blanc de dinde en tranches',
  'Jambon de poulet ou Blanc de poulet en tranche':'Blanc de poulet en tranches',
  'Thon au naturel, en boîte, égoutté':'Thon au naturel (boîte)',
  'Poulet, blanc, grillé':'Blanc de poulet grillé',
  'Dinde, escalope, sautée/poêlée':'Escalope de dinde',
  'Boeuf, steak haché 5% MG, cuit':'Steak haché 5 % MG',
  'Crevette, cuite':'Crevettes cuites décortiquées',
  'Oeuf, dur':'Œufs (durs)',
  'Laitue, crue':'Salade (laitue)',
  'Tomate, crue':'Tomates', 'Concombre, cru':'Concombre', 'Roquette, crue':'Roquette',
  'Épinards, crus':'Épinards frais', 'Poivron rouge, cru':'Poivron rouge', 'Carotte, crue':'Carottes',
  'Chou rouge, cru':'Chou rouge', 'Chou blanc, cru':'Chou blanc', 'Avocat, cru':'Avocat',
  'Oignon, cru':'Oignon', 'Pois chiches, cuits':'Pois chiches (boîte)',
  'Yaourt grec 0%':'Yaourt grec 0 %', 'Fromage blanc 0%':'Fromage blanc 0 %',
  'Fromage frais 0% nature':'Fromage frais 0 %', 'Cornichons au vinaigre':'Cornichons',
  'Curry, poudre':'Curry en poudre',
};
const ING_UNITS = {
  'Tortilla souple (à garnir), à base de blé':[62,'galette','galettes',1],
  'Tortilla de maïs':[30,'tortilla','tortillas',1],
  'Pain pita':[75,'pain pita','pains pita',1],
  'Oeuf, dur':[50,'œuf','œufs',1], 'Oeuf, cru':[55,'œuf','œufs',1],
  'Pain complet':[35,'tranche','tranches',1],
  'Jambon de dinde ou Blanc de dinde en tranche':[30,'tranche','tranches',1],
  'Jambon de poulet ou Blanc de poulet en tranche':[30,'tranche','tranches',1],
  'Tomate, crue':[120,'tomate','tomates',0.5], 'Concombre, cru':[300,'concombre','concombres',0.5],
  'Laitue, crue':[250,'salade','salades',0.5], 'Citron':[100,'citron','citrons',0.5],
  'Citron vert':[70,'citron vert','citrons verts',0.5], 'Avocat, cru':[150,'avocat','avocats',0.5],
  'Poivron rouge, cru':[150,'poivron','poivrons',0.5], 'Oignon, cru':[100,'oignon','oignons',0.5],
  'Carotte, crue':[80,'carotte','carottes',0.5], 'Skyr nature':[150,'pot','pots',0.5],
  'Yaourt grec 0%':[125,'pot','pots',0.5],
};
function ingShortName(nom){ return ING_SHORT[nom] || nom; }
function _fmtCount(n){
  const e = Math.floor(n), f = n - e;
  const frac = f>=0.74 ? '¾' : (f>=0.49 ? '½' : (f>=0.24 ? '¼' : ''));
  if(!e && !frac) return '';
  return (e?String(e):'') + frac;
}
// Fiche recette : "1 galette (62 g)", "½ tomate (60 g)", ou "110 g" si pas d'unite.
function ingQtyText(nom, g){
  g = Number(g)||0; if(!g) return '';
  const u = ING_UNITS[nom];
  if(!u) return g+' g';
  const step = u[3];
  const n = Math.round((g/u[0])/step)*step;
  if(n<=0) return g+' g';
  const lbl = _fmtCount(n);
  return lbl+' '+(n>1?u[2]:u[1])+' · '+g+' g';
}
// Liste de courses : on arrondit AU-DESSUS (on n'achete pas la moitie d'une tomate).
function ingBuyText(nom, g){
  g = Math.round(Number(g)||0); if(!g) return '';
  const u = ING_UNITS[nom];
  if(!u) return g+' g';
  const n = Math.max(1, Math.ceil(g/u[0] - 0.15));
  return n+' '+(n>1?u[2]:u[1])+' · '+g+' g';
}
function foodDbByName(nom){
  if(!_foodDbIndex){
    _foodDbIndex = new Map();
    FOOD_DB.forEach(f=>{ _foodDbIndex.set(f.nom, f); (f.alias||[]).forEach(a=>{ if(!_foodDbIndex.has(a)) _foodDbIndex.set(a, f); }); });
  }
  return _foodDbIndex.get(nom) || null;
}
// ---------- Icones de categorie aliment (24 illustrations, cf. FOOD_CATEGORY_IMAGES) ----------
// Chaque entree FOOD_DB porte un champ "categorie" herite de sa source
// (CIQUAL en minuscules type "viandes crues", ou nos fichiers custom en
// Capitalise type "Fromages frais") -- 130+ valeurs brutes differentes, pas
// question de les lister une a une. On les fait plutot correspondre a l'un
// des 24 "buckets" illustres via des mots-cles (racines sans accent, sans
// le "s" du pluriel pour matcher singulier/pluriel), dans un ordre precis :
// les regles les plus specifiques (poisson, charcuterie, plats composes...)
// passent avant les regles generiques (le mot "lait" apparait aussi dans
// "produits laitiers frais", donc "produits laitiers" doit etre teste avant
// la regle generique "lait"). Voir le script d'audit qui a valide cette
// fonction sur les 130+ categories reelles de final_food_db.json (22/09).
// ATTENTION : noms EXACTS tels que presents sur le depot GitHub de
// Christophe (verifie le 22/09) -- SANS le prefixe "cat-" que portaient les
// fichiers que je lui avais renommes/envoyes. Il a uploade le zip original
// (01-viande.jpg, pas cat-01-viande.jpg), meme schema que pour Dead
// bug/Bird-dog. Ne pas "corriger" vers un prefixe cat- sans avoir confirme
// un renommage cote GitHub, sinon meme regression.
const FOOD_CATEGORY_IMAGES = {
  '02-charcuterie': '02-charcuterie.jpg',
  '03-poisson-fruits-de-mer': '03-poisson-fruits-de-mer.jpg',
  '04-oeufs': '04-oeufs.jpg',
  '05-produits-laitiers-frais': '05-produits-laitiers-frais.jpg',
  '06-fromages': '06-fromages.jpg',
  '07-lait': '07-lait.jpg',
  '08-matieres-grasses': '08-matieres-grasses.jpg',
  '09-legumes': '09-legumes.jpg',
  '10-pommes-de-terre': '10-pommes-de-terre.jpg',
  '11-legumineuses': '11-legumineuses.jpg',
  '12-fruits-frais': '12-fruits-frais.jpg',
  '13-fruits-a-coque': '13-fruits-a-coque.jpg',
  '14-pates-riz-cereales': '14-pates-riz-cereales.jpg',
  '15-pain-viennoiseries': '15-pain-viennoiseries.jpg',
  '16-cereales-petit-dejeuner': '16-cereales-petit-dejeuner.jpg',
  '17-biscuits-gateaux': '17-biscuits-gateaux.jpg',
  '18-chocolat-confiseries': '18-chocolat-confiseries.jpg',
  '19-desserts-glaces': '19-desserts-glaces.jpg',
  '22-boissons-sans-alcool': '22-boissons-sans-alcool.jpg',
  '23-boissons-alcoolisees': '23-boissons-alcoolisees.jpg',
  '24-fast-food': '24-fast-food.jpg',
  // Categories eclatees le 22/09 (24 -> 30 images) : "viande" -> rouge/
  // volaille (distingues par mots-cles dans le NOM de l'aliment, le champ
  // categorie ne les separe pas), "plats-prepares" -> 4 sous-buckets,
  // "sauces-condiments" -> 3 sous-buckets. Noms de fichiers = ceux utilises
  // par Christophe sur GitHub (confirmes le 22/09), PAS de prefixe "cat-".
  '25-viande-rouge': '25-viande-rouge.jpg',
  '26-volaille': '26-volaille.jpg',
  '27-plats-composes': '27-plats-composes.jpg',
  '28-pizza-tarte-quiche': '28-pizza-tarte-quiche.jpg',
  '29-sandwich-snacks': '29-sandwich-snacks.jpg',
  '30-soupes': '30-soupes.jpg',
  '31-epices-herbes': '31-epices-herbes.jpg',
  '32-sauces-condiments': '32-sauces-condiments.jpg',
  '33-sucre-confitures': '33-sucre-confitures.jpg',
};
const FOOD_POULTRY_KEYWORDS = ['poulet','volaille','dinde','canard','oie','caille','pintade','poularde','chapon'];
// nom est optionnel mais necessaire pour 2 distinctions que le champ
// categorie seul ne permet pas : rouge/volaille (la categorie CIQUAL
// "viandes crues"/"cuites" ne distingue pas le type de viande), et les
// oeufs noyes dans la categorie mixte "Viandes, volailles, oeufs".
function foodCategoryBucket(categorie, nom){
  if(!categorie) return null;
  // normalize() ne decompose pas les ligatures francaises œ/æ (ce ne
  // sont pas des compositions Unicode, cf. le meme constat deja fait pour
  // searchFoodDB) -- sans ce remplacement manuel (majuscule ET minuscule),
  // "œufs"/"Œufs" perdrait son œ/Œ et ne matcherait plus
  // jamais la regle oeufs ci-dessous.
  const deligature = s => String(s||'').replace(/[Œœ]/g,'oe').replace(/[Ææ]/g,'ae');
  const n = normalize(deligature(categorie));
  const nn = normalize(deligature(nom||''));
  const tk = n.split(' ');
  const nnTk = nn.split(' ');
  // Verifie le NOM avant la categorie : certains items de la categorie mixte
  // "Viandes, volailles, oeufs" sont en realite des oeufs. Mot ENTIER
  // obligatoire (nnTk.includes, pas nn.includes) : "boeuf" (bœuf normalise)
  // contient "oeuf" comme sous-chaine et se faisait donc classer a tort
  // parmi les oeufs avant ce correctif (bug trouve le 22/09, ~110 aliments
  // "bœuf" concernes).
  if(nnTk.includes('oeuf') || nnTk.includes('oeufs')) return '04-oeufs';
  if(n.includes('fast food') || n.includes('fastfood')) return '24-fast-food';
  if(n.includes('charcuterie')) return '02-charcuterie';
  if(n.includes('pizza') || n.includes('tarte') || n.includes('quiche') || n.includes('crepe sale')) return '28-pizza-tarte-quiche';
  if(n.includes('sandwich') || n.includes('snack') || n.includes('biscuit aperitif')) return '29-sandwich-snacks';
  if(n.includes('soupe')) return '30-soupes';
  if(['compose','cuisine du monde','feuillete','plat infantile','petits pots'].some(k=>n.includes(k))) return '27-plats-composes';
  if(['poisson','mollusque','crustace','algue','surimi'].some(k=>n.includes(k))) return '03-poisson-fruits-de-mer';
  if(n==='oeufs' || n==='oeuf') return '04-oeufs';
  if(n.includes('volaille') || n.includes('viande')){
    return FOOD_POULTRY_KEYWORDS.some(k=>nn.includes(k)) ? '26-volaille' : '25-viande-rouge';
  }
  if(['yaourt','produits laitiers frais','lacte','creme'].some(k=>n.includes(k))) return '05-produits-laitiers-frais';
  if(n.includes('fromage')) return '06-fromages';
  if(n.includes('lait')) return '07-lait';
  // "boissons SANS alcool" contient litteralement le mot "alcool" -- sans
  // cette exclusion explicite, ces 77 aliments non-alcoolises se
  // retrouvaient classes comme boissons alcoolisees (bug trouve le 22/09).
  if(n.includes('alcool') && !n.includes('sans alcool')) return '23-boissons-alcoolisees';
  if(n.includes('boisson') || tk.includes('eau') || tk.includes('eaux') || n.includes('jus')) return '22-boissons-sans-alcool';
  if((n.includes('matiere') && n.includes('gras')) || ['huile','margarine','beurre','noix de coco'].some(k=>n.includes(k))) return '08-matieres-grasses';
  if(n.includes('legumineuse') || n.includes('substitu')) return '11-legumineuses';
  if(n.includes('legume')) return '09-legumes';
  if(n.includes('pomme de terre') || n.includes('tubercule')) return '10-pommes-de-terre';
  if(['fruit a coque','oleagine','fruit sec'].some(k=>n.includes(k))) return '13-fruits-a-coque';
  if(n.includes('fruit')) return '12-fruits-frais';
  if(n.includes('barre') && n.includes('cereal')) return '17-biscuits-gateaux';
  if(n.includes('cereal') && (n.includes('petit dejeuner') || n.includes('petit dej'))) return '16-cereales-petit-dejeuner';
  if(['riz','pate','cereal','feculent','farine','amidon'].some(k=>n.includes(k)) && !n.includes('patisserie')) return '14-pates-riz-cereales';
  if(n.includes('pain') || n.includes('viennoiserie')) return '15-pain-viennoiseries';
  if(['biscuit','gateau','patisserie'].some(k=>n.includes(k))) return '17-biscuits-gateaux';
  if(['chocolat','confiserie','cacao'].some(k=>n.includes(k))) return '18-chocolat-confiseries';
  if(['glace','sorbet'].some(k=>n.includes(k)) || (n.includes('dessert') && n.includes('infantile'))) return '19-desserts-glaces';
  if(n.includes('epice') || n.includes('herbe')) return '31-epices-herbes';
  if(['sucre','confiture','miel','edulcorant'].some(k=>n.includes(k))) return '33-sucre-confitures';
  if(['sauce','condiment','culinaire','ingredient'].some(k=>n.includes(k)) || n.includes('sel')) return '32-sauces-condiments';
  return null;
}
// Icone (img si categorie reconnue, pomme SVG generique sinon/si aliment
// introuvable en base) a afficher devant un nom d'aliment -- utilisee dans
// la liste "Frigo", le detail de recette (ingredients + liste de courses),
// "Creer un plat" et les resultats de recherche.
// Repli en cascade : photo dediee de l'ingredient (FOOD_INGREDIENT_IMAGES,
// les 190 photos individuelles) -> icone de categorie partagee -> pomme SVG
// generique. Jusqu'au 29/09 cette fonction sautait directement a l'icone de
// categorie (les 190 photos n'existaient alors que pour les grandes cartes
// de l'ecran Frigo via ingredientMediaHTML) -- une fois les 190 photos
// recues, Christophe a fait remarquer qu'elles n'apparaissaient nulle part
// ailleurs (ex : liste de courses d'une recette, toujours sur l'icone
// "legumes"/"epices" partagee). Meme cascade de repli que ingImgFallback
// (utilisee par ingredientMediaHTML), juste dans le habillage .cat-ic
// (48x48) attendu par .list-row au lieu du habillage pleine largeur des
// grandes cartes Frigo.
function foodCategoryIconHTML(nomAliment){
  const specific = FOOD_INGREDIENT_IMAGES[nomAliment];
  const f = foodDbByName(nomAliment);
  const bucket = f ? foodCategoryBucket(f.categorie, f.nom) : null;
  const fallbackFile = bucket ? FOOD_CATEGORY_IMAGES[bucket] : null;
  if(specific){
    return `<div class="cat-ic"><img src="${specific}" alt="" loading="lazy" data-fallback="${fallbackFile||''}" onerror="ingImgFallback(this)"></div>`;
  }
  if(fallbackFile){
    return `<div class="cat-ic"><img src="${fallbackFile}" alt="" loading="lazy" onerror="ingImgFallback(this)"></div>`;
  }
  return `<div class="cat-ic">${SVG_APPLE}</div>`;
}
// ---------- Photos individuelles des ingredients de l'ecran Frigo (cf.
// FOOD_INGREDIENT_IMAGES) ----------
// 190 ingredients = TOUS ceux reellement utilises par au moins une recette
// (cf. recetteIngredientsPossibles()), generes par lots via Grok a la
// demande de Christophe le 22/09 (mockup carte + onglets + compteur en
// direct) pour remplacer les icones de categorie repetees sur les grandes
// cartes de l'ecran Frigo -- une icone partagee par 10+ aliments d'une meme
// categorie (ex: toutes les coupes de boeuf) passait inapercue en petite
// icone de liste mais sautait aux yeux en grande carte photo.
// Cette table liste les 190 noms de fichiers CIBLES meme si tous ne sont
// pas encore uploades sur GitHub (envoi par lots, cf. ingredientMediaHTML
// plus bas qui gere le repli automatique via onerror) : pas besoin de
// modifier ce fichier a chaque nouveau lot recu, seulement d'uploader les
// images manquantes sur GitHub.
const FOOD_INGREDIENT_IMAGES = {
  "Abricot sec": "ing-abricot-sec.jpg",
  "Agneau, haché, cru": "ing-agneau-hache-cru.jpg",
  "Agneau, épaule, crue": "ing-agneau-epaule-crue.jpg",
  "Ail, cru": "ing-ail-cru.jpg",
  "Amande": "ing-amande.jpg",
  "Amande effilée": "ing-amande-effilee.jpg",
  "Anchois, filets à l'huile, semi-conserve, égoutté": "ing-anchois-filets-a-lhuile-semi-conserve-egoutte.jpg",
  "Aneth, frais": "ing-aneth-frais.jpg",
  "Aubergine, crue": "ing-aubergine-crue.jpg",
  "Avocat": "ing-avocat.jpg",
  "Avocat, cru": "ing-avocat-cru.jpg",
  "Banane": "ing-banane.jpg",
  "Basilic, frais": "ing-basilic-frais.jpg",
  "Betterave rouge, cuite": "ing-betterave-rouge-cuite.jpg",
  "Beurre clarifié (ghee)": "ing-beurre-clarifie-ghee.jpg",
  "Beurre doux": "ing-beurre-doux.jpg",
  "Boeuf, steak haché, cuit (aliment moyen)": "ing-boeuf-steak-hache-cuit-aliment-moyen.jpg",
  "Boeuf, à bourguignon ou pot-au-feu, cru": "ing-boeuf-a-bourguignon-ou-pot-au-feu-cru.jpg",
  "Boulgour, cru": "ing-boulgour-cru.jpg",
  "Boulgour, cuit": "ing-boulgour-cuit.jpg",
  "Brocoli, cru": "ing-brocoli-cru.jpg",
  "Bœuf, bavette, crue": "ing-boeuf-bavette-crue.jpg",
  "Bœuf, faux-filet, cru": "ing-boeuf-faux-filet-cru.jpg",
  "Bœuf, rumsteck, cru": "ing-boeuf-rumsteck-cru.jpg",
  "Cabillaud, cru": "ing-cabillaud-cru.jpg",
  "Cacahuète grillée, non salée": "ing-cacahuete-grillee-non-salee.jpg",
  "Canneberge ou cranberry, séchée, sucrée": "ing-canneberge-ou-cranberry-sechee-sucree.jpg",
  "Carotte, crue": "ing-carotte-crue.jpg",
  "Champignon de Paris, cru": "ing-champignon-de-paris-cru.jpg",
  "Champignon, lentin comestible ou shiitaké, cuit": "ing-champignon-lentin-comestible-ou-shiitake-cuit.jpg",
  "Champignon, tout type, cru": "ing-champignon-tout-type-cru.jpg",
  "Cheddar": "ing-cheddar.jpg",
  "Chorizo": "ing-chorizo.jpg",
  "Chou rouge, cru": "ing-chou-rouge-cru.jpg",
  "Chou vert, cru": "ing-chou-vert-cru.jpg",
  "Ciboule ou Ciboulette, fraîche": "ing-ciboule-ou-ciboulette-fraiche.jpg",
  "Citron": "ing-citron.jpg",
  "Citron vert": "ing-citron-vert.jpg",
  "Clou de girofle": "ing-clou-de-girofle.jpg",
  "Comté": "ing-comte.jpg",
  "Comté râpé": "ing-comte-rape.jpg",
  "Concombre, cru": "ing-concombre-cru.jpg",
  "Coquille Saint-Jacques, noix, crue": "ing-coquille-saint-jacques-noix-crue.jpg",
  "Coquillettes, crues": "ing-coquillettes-crues.jpg",
  "Coriandre, fraiche": "ing-coriandre-fraiche.jpg",
  "Courge butternut, crue": "ing-courge-butternut-crue.jpg",
  "Courgette, crue": "ing-courgette-crue.jpg",
  "Couscous, cru": "ing-couscous-cru.jpg",
  "Crevette rose, crue": "ing-crevette-rose-crue.jpg",
  "Crevette, crue": "ing-crevette-crue.jpg",
  "Câpres au vinaigre": "ing-capres-au-vinaigre.jpg",
  "Céleri branche, cru": "ing-celeri-branche-cru.jpg",
  "Datte séchée": "ing-datte-sechee.jpg",
  "Dinde, blanc (escalope), cru": "ing-dinde-blanc-escalope-cru.jpg",
  "Dinde, escalope, crue": "ing-dinde-escalope-crue.jpg",
  "Dinde, haché, cru": "ing-dinde-hache-cru.jpg",
  "Dorade, crue": "ing-dorade-crue.jpg",
  "Edamame (soja vert), cuit": "ing-edamame-soja-vert-cuit.jpg",
  "Emmental râpé": "ing-emmental-rape.jpg",
  "Fenouil, cru": "ing-fenouil-cru.jpg",
  "Feta": "ing-feta.jpg",
  "Flageolets, cuits": "ing-flageolets-cuits.jpg",
  "Flocons d'avoine, crus": "ing-flocons-davoine-crus.jpg",
  "Fraise, crue": "ing-fraise-crue.jpg",
  "Fromage blanc battu nature": "ing-fromage-blanc-battu-nature.jpg",
  "Fromage de chèvre bûche": "ing-fromage-de-chevre-buche.jpg",
  "Fromage de chèvre frais": "ing-fromage-de-chevre-frais.jpg",
  "Fromage frais à tartiner nature": "ing-fromage-frais-a-tartiner-nature.jpg",
  "Fruit de la passion ou maracudja, pulpe et pépins, cru": "ing-fruit-de-la-passion-ou-maracudja-pulpe-et-pepins-cru.jpg",
  "Fusilli, cuits": "ing-fusilli-cuits.jpg",
  "Fèves sèches, cuites": "ing-feves-seches-cuites.jpg",
  "Galette de riz soufflé complet": "ing-galette-de-riz-souffle-complet.jpg",
  "Gingembre, racine crue": "ing-gingembre-racine-crue.jpg",
  "Grenade, pulpe et pépins, crue": "ing-grenade-pulpe-et-pepins-crue.jpg",
  "Haricot vert, cuit": "ing-haricot-vert-cuit.jpg",
  "Haricot vert, surgelé, cru": "ing-haricot-vert-surgele-cru.jpg",
  "Haricots blancs, cuits": "ing-haricots-blancs-cuits.jpg",
  "Haricots noirs, cuits": "ing-haricots-noirs-cuits.jpg",
  "Haricots rouges, cuits": "ing-haricots-rouges-cuits.jpg",
  "Houmous (purée de pois chiches)": "ing-houmous-puree-de-pois-chiches.jpg",
  "Jambon blanc, découenné dégraissé": "ing-jambon-blanc-decouenne-degraisse.jpg",
  "Jambon blanc, standard": "ing-jambon-blanc-standard.jpg",
  "Jambon de dinde": "ing-jambon-de-dinde.jpg",
  "Lait d'amande nature": "ing-lait-damande-nature.jpg",
  "Lait de coco (boisson)": "ing-lait-de-coco-boisson.jpg",
  "Lait demi-écrémé": "ing-lait-demi-ecreme.jpg",
  "Laitue, crue": "ing-laitue-crue.jpg",
  "Lentilles corail, crues": "ing-lentilles-corail-crues.jpg",
  "Lentilles vertes, crues": "ing-lentilles-vertes-crues.jpg",
  "Lentilles vertes, cuites": "ing-lentilles-vertes-cuites.jpg",
  "Lotte ou baudroie, crue": "ing-lotte-ou-baudroie-crue.jpg",
  "Mangue, pulpe, crue": "ing-mangue-pulpe-crue.jpg",
  "Maïs doux, cuit": "ing-mais-doux-cuit.jpg",
  "Menthe, fraîche": "ing-menthe-fraiche.jpg",
  "Merlu, cru": "ing-merlu-cru.jpg",
  "Moules, crues": "ing-moules-crues.jpg",
  "Mozzarella": "ing-mozzarella.jpg",
  "Myrtille, crue": "ing-myrtille-crue.jpg",
  "Navet, cru": "ing-navet-cru.jpg",
  "Noix (cerneau)": "ing-noix-cerneau.jpg",
  "Noix de cajou, nature": "ing-noix-de-cajou-nature.jpg",
  "Noix de pécan": "ing-noix-de-pecan.jpg",
  "Nori (algue), feuille séchée": "ing-nori-algue-feuille-sechee.jpg",
  "Nouilles de riz, crues": "ing-nouilles-de-riz-crues.jpg",
  "Nouilles soba (sarrasin), cuites": "ing-nouilles-soba-sarrasin-cuites.jpg",
  "Oeuf, cru": "ing-oeuf-cru.jpg",
  "Oeuf, dur": "ing-oeuf-dur.jpg",
  "Oeuf, poché": "ing-oeuf-poche.jpg",
  "Oeuf, à la coque": "ing-oeuf-a-la-coque.jpg",
  "Oignon jaune, cru": "ing-oignon-jaune-cru.jpg",
  "Oignon nouveau (cébette), cru": "ing-oignon-nouveau-cebette-cru.jpg",
  "Oignon rouge, cru": "ing-oignon-rouge-cru.jpg",
  "Oignon, cru": "ing-oignon-cru.jpg",
  "Olives noires": "ing-olives-noires.jpg",
  "Olives noires dénoyautées": "ing-olives-noires-denoyautees.jpg",
  "Olives vertes": "ing-olives-vertes.jpg",
  "Pain aux céréales": "ing-pain-aux-cereales.jpg",
  "Pain burger": "ing-pain-burger.jpg",
  "Pain complet": "ing-pain-complet.jpg",
  "Pain de campagne": "ing-pain-de-campagne.jpg",
  "Pain de seigle": "ing-pain-de-seigle.jpg",
  "Pak-choï (chou chinois), cru": "ing-pak-choi-chou-chinois-cru.jpg",
  "Paneer": "ing-paneer.jpg",
  "Parmesan": "ing-parmesan.jpg",
  "Patate douce, crue": "ing-patate-douce-crue.jpg",
  "Pavé de thon, cru": "ing-pave-de-thon-cru.jpg",
  "Persil, frais": "ing-persil-frais.jpg",
  "Petits pois, bouillis/cuits à l'eau": "ing-petits-pois-bouillis-cuits-a-l-eau.jpg",
  "Pignon de pin": "ing-pignon-de-pin.jpg",
  "Piment rouge fort, cru": "ing-piment-rouge-fort-cru.jpg",
  "Poireau, cru": "ing-poireau-cru.jpg",
  "Pois chiches, cuits": "ing-pois-chiches-cuits.jpg",
  "Poivron jaune, cru": "ing-poivron-jaune-cru.jpg",
  "Poivron rouge, cru": "ing-poivron-rouge-cru.jpg",
  "Poivron vert, cru": "ing-poivron-vert-cru.jpg",
  "Polenta, crue": "ing-polenta-crue.jpg",
  "Pomme": "ing-pomme.jpg",
  "Pomme Granny Smith": "ing-pomme-granny-smith.jpg",
  "Pomme de terre nouvelle, cuite": "ing-pomme-de-terre-nouvelle-cuite.jpg",
  "Pomme de terre, crue": "ing-pomme-de-terre-crue.jpg",
  "Porc, filet mignon, cru": "ing-porc-filet-mignon-cru.jpg",
  "Porc, longe, crue": "ing-porc-longe-crue.jpg",
  "Porc, échine, crue": "ing-porc-echine-crue.jpg",
  "Poulet, blanc (filet), cru": "ing-poulet-blanc-filet-cru.jpg",
  "Poulet, cuisse sans peau, crue": "ing-poulet-cuisse-sans-peau-crue.jpg",
  "Poulet, filet, sans peau, cru": "ing-poulet-filet-sans-peau-cru.jpg",
  "Poulet, haut de cuisse, viande, cru": "ing-poulet-haut-de-cuisse-viande-cru.jpg",
  "Pousses de soja, crues": "ing-pousses-de-soja-crues.jpg",
  "Pâtes complètes, crues": "ing-pates-completes-crues.jpg",
  "Pâtes sèches, sans gluten, crues": "ing-pates-seches-sans-gluten-crues.jpg",
  "Quinoa, cru": "ing-quinoa-cru.jpg",
  "Quinoa, cuit": "ing-quinoa-cuit.jpg",
  "Radis rouge, cru": "ing-radis-rouge-cru.jpg",
  "Riz basmati, cru": "ing-riz-basmati-cru.jpg",
  "Riz basmati, cuit": "ing-riz-basmati-cuit.jpg",
  "Riz blanc, cru": "ing-riz-blanc-cru.jpg",
  "Riz complet, cru": "ing-riz-complet-cru.jpg",
  "Riz complet, cuit": "ing-riz-complet-cuit.jpg",
  "Riz jasmin, cru": "ing-riz-jasmin-cru.jpg",
  "Riz rond (arborio), cru": "ing-riz-rond-arborio-cru.jpg",
  "Romarin, frais": "ing-romarin-frais.jpg",
  "Roquette, crue": "ing-roquette-crue.jpg",
  "Safran": "ing-safran.jpg",
  "Salade iceberg, crue": "ing-salade-iceberg-crue.jpg",
  "Sarrasin (kasha), cru": "ing-sarrasin-kasha-cru.jpg",
  "Sauce nuoc-cham": "ing-sauce-nuoc-cham.jpg",
  "Saumon d'élevage, cru": "ing-saumon-d-elevage-cru.jpg",
  "Saumon fumé": "ing-saumon-fume.jpg",
  "Saumon, cru": "ing-saumon-cru.jpg",
  "Saumon, cru, élevage": "ing-saumon-cru-elevage.jpg",
  "Semoule de blé, crue": "ing-semoule-de-ble-crue.jpg",
  "Skyr nature": "ing-skyr-nature.jpg",
  "Thon, au naturel, appertisé, égoutté": "ing-thon-au-naturel-appertise-egoutte.jpg",
  "Thon, cru": "ing-thon-cru.jpg",
  "Thym, frais": "ing-thym-frais.jpg",
  "Tomate cerise, crue": "ing-tomate-cerise-crue.jpg",
  "Tomate ronde, crue": "ing-tomate-ronde-crue.jpg",
  "Tomate, crue": "ing-tomate-crue.jpg",
  "Tomate, pelée, appertisée, égouttée": "ing-tomate-pelee-appertisee-egouttee.jpg",
  "Tomates concassées en boîte": "ing-tomates-concassees-en-boite.jpg",
  "Tortilla de maïs": "ing-tortilla-de-mais.jpg",
  "Tortilla souple (à garnir), à base de maïs": "ing-tortilla-souple-a-garnir-a-base-de-mais.jpg",
  "Truite, crue": "ing-truite-crue.jpg",
  "Veau, jarret, cru": "ing-veau-jarret-cru.jpg",
  "Vermicelle de riz, cuite, non salée": "ing-vermicelle-de-riz-cuite-non-salee.jpg",
  "Yaourt grec nature": "ing-yaourt-grec-nature.jpg",
  "Yaourt nature": "ing-yaourt-nature.jpg",
  "Échalote, crue": "ing-echalote-crue.jpg",
  "Épinard, jeunes pousses pour salades, cru": "ing-epinard-jeunes-pousses-pour-salades-cru.jpg",
  "Épinards, crus": "ing-epinards-crus.jpg"
};
// Regroupement large (8 groupes) utilise pour les onglets/pastilles de
// filtre de l'ecran Frigo -- distinct des 30 buckets fins de
// FOOD_CATEGORY_IMAGES, trop nombreux pour des onglets lisibles sur mobile.
const FOOD_COARSE_GROUPS = {
  '25-viande-rouge':'viandes', '26-volaille':'viandes', '02-charcuterie':'viandes', '04-oeufs':'viandes',
  '03-poisson-fruits-de-mer':'poissons',
  '09-legumes':'legumes', '10-pommes-de-terre':'legumes',
  '14-pates-riz-cereales':'feculents', '15-pain-viennoiseries':'feculents', '16-cereales-petit-dejeuner':'feculents', '11-legumineuses':'feculents',
  '05-produits-laitiers-frais':'laitiers', '06-fromages':'laitiers', '07-lait':'laitiers',
  '12-fruits-frais':'fruits', '13-fruits-a-coque':'fruits',
  '22-boissons-sans-alcool':'boissons', '23-boissons-alcoolisees':'boissons',
};
const FOOD_COARSE_GROUP_LABELS = {
  viandes:'Viandes & œufs', poissons:'Poissons', legumes:'Légumes', feculents:'Féculents',
  laitiers:'Produits laitiers', fruits:'Fruits', epicerie:'Épicerie', boissons:'Boissons',
};
// Groupe large d'un ingredient (pour les onglets de l'ecran Frigo), derive
// du meme bucket fin que l'icone de categorie -- "epicerie" par defaut pour
// tout ce qui n'entre dans aucun des 7 groupes ci-dessus (epices, sauces,
// sucre, biscuits, plats composes...) ou n'est pas trouve en base.
function ingredientCoarseGroup(nomAliment){
  const f = foodDbByName(nomAliment);
  const bucket = f ? foodCategoryBucket(f.categorie, f.nom) : null;
  return bucket ? (FOOD_COARSE_GROUPS[bucket] || 'epicerie') : 'epicerie';
}
// Bascule un <img> en erreur (photo individuelle absente -- pas encore
// uploadee sur GitHub) vers l'icone de categorie, puis vers la pomme SVG
// generique si meme ce repli echoue. onerror est desactive a chaque etape
// pour ne jamais boucler si le fichier de repli est lui aussi absent.
function ingImgFallback(img){
  const fb = img.getAttribute('data-fallback');
  img.onerror = null;
  if(fb){
    img.setAttribute('data-fallback','');
    img.onerror = function(){ ingImgFallback(this); };
    img.src = fb;
  } else {
    const ph = document.createElement('div');
    ph.className = 'ph';
    ph.innerHTML = SVG_APPLE;
    img.replaceWith(ph);
  }
}
// Media (photo dediee -> icone de categorie -> pomme SVG) d'une carte de
// l'ecran Frigo. Repli en cascade gere par ingImgFallback ci-dessus : pas
// besoin de savoir a l'avance si la photo dediee est deja sur GitHub.
function ingredientMediaHTML(nomAliment){
  const specific = FOOD_INGREDIENT_IMAGES[nomAliment];
  const f = foodDbByName(nomAliment);
  const bucket = f ? foodCategoryBucket(f.categorie, f.nom) : null;
  const fallbackFile = bucket ? FOOD_CATEGORY_IMAGES[bucket] : null;
  if(specific){
    return `<img src="${specific}" alt="" loading="lazy" data-fallback="${fallbackFile||''}" onerror="ingImgFallback(this)">`;
  }
  if(fallbackFile){
    return `<img src="${fallbackFile}" alt="" loading="lazy" data-fallback="" onerror="ingImgFallback(this)">`;
  }
  return `<div class="ph">${SVG_APPLE}</div>`;
}
// Macros totales d'une recette (toutes portions confondues), calculees a
// partir des valeurs /100g reelles de chaque ingredient dans FOOD_DB — jamais
// une estimation inventee. Un ingredient introuvable dans FOOD_DB est ignore
// pour le calcul (et remonte dans manquantsDb) plutot que de faire planter
// l'affichage ou fausser silencieusement le total.
function computeRecipeTotals(recipe){
  const totals = {cal:0, prot:0, gluc:0, lip:0};
  const manquantsDb = [];
  (recipe.ingredients||[]).forEach(ing=>{
    const f = foodDbByName(ing.nom);
    if(!f){ manquantsDb.push(ing.nom); return; }
    const q = Number(ing.quantite)||0;
    const fac = q/100;
    totals.cal += (f.kcal||0)*fac;
    totals.prot += (f.prot||0)*fac;
    totals.gluc += (f.gluc||0)*fac;
    totals.lip += (f.lip||0)*fac;
  });
  return {totals, manquantsDb};
}
// Compare une recette a l'ensemble "j'ai" (Set de noms EXACTS d'ingredients
// coches par l'utilisateur) : les ingredients de base et les ingredients
// marques optionnels ne comptent jamais comme "requis". additionalHave
// permet de simuler ponctuellement qu'on possede un ingredient de plus (cf.
// la case "tu es sur de ne pas avoir de X ?" sur les recettes presque
// realisables), sans modifier la selection persistee de l'utilisateur.
function matchRecipe(recipe, haveSet, additionalHave){
  const requis = (recipe.ingredients||[]).filter(i => !i.optionnel && !isStapleIngredient(i.nom));
  const manquants = requis.filter(i => !haveIngredient(i.nom, haveSet) && !(additionalHave && additionalHave.has(i.nom)));
  return {recipe, requisCount: requis.length, manquants};
}
// Seuil "riche en proteines" utilise par le filtre de l'ecran Aide au repas :
// 25 g de proteines par portion est un repere courant et simple a expliquer
// pour un repas riche en proteines (contexte fitness/musculation de l'appli).
const PROTEIN_RICHE_SEUIL = 25;
function recetteProtPortion(recipe){
  const {totals} = computeRecipeTotals(recipe);
  return totals.prot / (recipe.portions||1);
}
// Seuil "bas en lipides" (meme filtre que ci-dessus, demande symetrique de
// Christophe le 29/09/2026) : 12 g de lipides par portion. Calibre en
// verifiant la distribution reelle des 116 recettes (2.4 a 29.2 g/portion,
// mediane 15.1 g) pour donner un sous-ensemble significatif sans etre trop
// restrictif -- ~1 recette sur 3 passe ce seuil, contre ~6 sur 10 pour le
// seuil "riche en proteines" ci-dessus.
const LIPIDES_BAS_SEUIL = 12;
function recetteLipPortion(recipe){
  const {totals} = computeRecipeTotals(recipe);
  return totals.lip / (recipe.portions||1);
}
function fmtDateHuman(iso){
  if(!iso) return '';
  const d = new Date(iso+'T00:00:00');
  const now = new Date();
  const opts = d.getFullYear()===now.getFullYear() ? {weekday:'short', day:'numeric', month:'long'} : {weekday:'short', day:'numeric', month:'long', year:'numeric'};
  let s = d.toLocaleDateString('fr-FR', opts);
  return s.charAt(0).toUpperCase()+s.slice(1);
}
// Extrait le nombre de reps cible d'une chaine "NxM" simple (format toujours
// utilise pour les series_reps des programmes perso, cf. syncProgrammesPerso)
// -- distinct de parseSeriesCount qui extrait lui le nombre de SERIES et gere
// des formats plus complexes ("3x10, 2x8") non utilises ici.
function parseRepsTarget(str){
  if(!str) return 10;
  const m = /x\s*(\d+)/i.exec(str);
  return m ? parseInt(m[1],10) : 10;
}
function parseSeriesCount(str){
  if(!str) return 3;
  const re = /(\d+)(?:\s*[-–]\s*(\d+))?\s*x/gi;
  let total = 0, found = false, m;
  while((m = re.exec(str))){
    found = true;
    const a = parseInt(m[1],10), b = m[2]?parseInt(m[2],10):a;
    total += Math.max(a,b);
  }
  if(!found){
    const w = /(\d+)\s*s[ée]ries?/i.exec(str);
    if(w) return Math.max(1, Math.min(parseInt(w[1],10), 8));
    return 3;
  }
  return Math.min(total, 8);
}
function parseRecupSeconds(str){
  // Extrait une durée de repos en secondes depuis le texte libre "recup" des
  // programmes (ex : "2 min", "1-2 min", "45s", "1-2 min", ""). Ne capture
  // que des paires nombre+unité collées ("2 min", "45s") : sur un intervalle
  // du type "1-2 min" seule la borne haute ("2 min") est ainsi retenue, ce
  // qui donne par défaut le repos le plus prudent plutôt que le plus court.
  if(!str) return null;
  const s = String(str).toLowerCase().replace(',', '.');
  const re = /(\d+(?:\.\d+)?)\s*(min|mn|s)\b/g;
  let m, vals = [];
  while((m = re.exec(s))){
    const n = parseFloat(m[1]);
    vals.push(m[2]==='s' ? n : n*60);
  }
  if(!vals.length) return null;
  return Math.round(Math.max(...vals));
}
// Repere par defaut quand le programme ne precise AUCUN temps de repos pour
// l'exercice (cf. startRestTimer : parseRecupSeconds(def.recup) prioritaire
// des qu'un "recup" est renseigne dans le programme). Abaisse de 90s a 45s
// le 29/09/2026 a la demande explicite de Christophe ("le temps de repos
// est trop long").
const REST_TIMER_DEFAULT_SEC = 45;
function parseRangeKey(k){
  const m = k.match(/(\d+)(?:-(\d+))?/);
  if(!m) return [1,1];
  const a = parseInt(m[1],10), b = m[2]?parseInt(m[2],10):a;
  return [a,b];
}
function getProgressionValue(prog, semaine){
  if(!prog) return null;
  for(const k in prog){
    const [a,b] = parseRangeKey(k);
    if(semaine>=a && semaine<=b) return prog[k];
  }
  let best=null, bestB=-1;
  for(const k in prog){ const [,b]=parseRangeKey(k); if(b>bestB){bestB=b; best=prog[k];} }
  return best;
}
// Lundi de la semaine d'une date : le plan se compte en semaines calendaires
// (lundi-dimanche), pas en blocs de 7 jours a partir d'un jour quelconque --
// sinon une 1re seance un mercredi coupe la semaine d'entrainement en deux.
function mondayOfISO(iso){ const d = new Date(iso+'T00:00:00'); d.setDate(d.getDate()-((d.getDay()+6)%7)); return dateToISO(d); }
function programDateDebut(programmeId){
  if(programmeId==='force-cardio') return app.db.settings.forceCardioDateDebut || null;
  const prog = PROGRAMS.find(p=>p.id===programmeId);
  if(!prog || !prog.semaines) return null;
  const explicit = (app.db.settings.programmesDateDebut||{})[programmeId];
  if(explicit) return explicit;
  // Pas de date reglee : le plan demarre a la 1re seance enregistree ; tant qu'il n'y en a pas, on est en semaine 1.
  const dates = (app.db.seances||[]).filter(l=>l.programmeId===programmeId && l.date).map(l=>l.date).sort();
  return mondayOfISO(dates.length ? dates[0] : todayISO());
}
function computeSemaine(programmeId){
  const d = programDateDebut(programmeId);
  if(!d) return null;
  const start = new Date(d+'T00:00:00');
  const today = new Date(new Date().toDateString());
  const diffDays = Math.floor((today-start)/86400000);
  if(diffDays<0) return null;
  return Math.floor(diffDays/7)+1;
}
function formatSeries(series){
  if(!series || !series.length) return '';
  return series.filter(s=>s && (s.poids!=null || s.reps!=null))
    .map(s=> (s.poids!=null? s.poids+'kg':'—') + (s.reps!=null? '×'+s.reps:'') + (s.rpe!=null? ' @'+s.rpe:''))
    .join(', ');
}
// "RPE 6–7" -> {lo:6,hi:7} ; "RPE 7" -> {lo:7,hi:7} ; "RPE ≤ 8" -> {lo:null,hi:8}
function parseRpeTarget(str){
  if(!str) return null;
  const t = String(str).replace(',', '.');
  let m = t.match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/);
  if(m) return {lo:parseFloat(m[1]), hi:parseFloat(m[2])};
  m = t.match(/≤\s*(\d+(?:\.\d+)?)/);
  if(m) return {lo:null, hi:parseFloat(m[1])};
  m = t.match(/(\d+(?:\.\d+)?)/);
  return m ? {lo:parseFloat(m[1]), hi:parseFloat(m[1])} : null;
}
function parseMainRepRange(seriesReps){
  // Extrait la fourchette de repetitions des SERIES DE TRAVAIL PRINCIPALES a
  // partir du texte libre "series_reps" (ex : "1x8-10, 3x10-12" -> la
  // derniere serie de travail visee est 3x10-12, donc {lo:10,hi:12} —
  // le premier groupe est generalement une serie d'approche, on privilegie
  // le dernier groupe rencontre).
  if(!seriesReps) return null;
  const matches = [...String(seriesReps).matchAll(/(\d+)\s*x\s*(\d+)(?:\s*[-–]\s*(\d+))?/gi)];
  if(!matches.length) return null;
  const m = matches[matches.length-1];
  const lo = parseInt(m[2],10), hi = m[3]?parseInt(m[3],10):lo;
  if(isNaN(lo)) return null;
  return {lo, hi:isNaN(hi)?lo:hi};
}
function suggestProgression(def, last, refLabel){
  // Suggestion de "double progression" (methode standard en musculation) :
  // tant que tu n'as pas atteint le haut de la fourchette de repetitions
  // visee, l'objectif est de faire une rep de plus au meme poids ; une fois
  // le haut de la fourchette atteint sur toutes les series, l'objectif est
  // d'augmenter la charge (au palier de disque le plus courant : 2.5kg) et
  // de redescendre dans la fourchette basse. Reste une SUGGESTION affichee a
  // titre indicatif : elle ne remplace jamais la programmation du coach
  // (series_reps / recup), elle aide juste a decider quoi viser AUJOURD'HUI
  // a partir de la derniere seance.
  if(!last || !last.series || !last.series.length) return null;
  const range = parseMainRepRange(def.series_reps);
  if(def.mode === 'poids_only'){
    const vals = last.series.filter(s=>s && s.poids!=null).map(s=>s.poids);
    if(!vals.length) return null;
    const maxV = Math.max(...vals);
    return `🎯 Objectif : au moins ${maxV}kg (record précédent) — augmente si c'était facile`;
  }
  if(def.mode === 'reps_only'){
    const vals = last.series.filter(s=>s && s.reps!=null).map(s=>s.reps);
    if(!vals.length) return null;
    const minV = Math.min(...vals);
    if(range && minV>=range.hi){
      return `🎯 Objectif : ${range.hi} reps sur toutes les séries (déjà fait la dernière fois), ou ajoute du lest si c'était facile`;
    }
    return `🎯 Objectif : au moins ${minV+1} reps sur ta série la plus faible (tu avais fait ${minV})`;
  }
  const withBoth = last.series.filter(s=>s && s.poids!=null && s.reps!=null);
  if(!withBoth.length) return null;
  const maxPoids = Math.max(...withBoth.map(s=>s.poids));
  const minRepsAtMax = Math.min(...withBoth.filter(s=>s.poids===maxPoids).map(s=>s.reps));
  if(range && minRepsAtMax>=range.hi){
    return `🎯 Objectif : ${maxPoids+2.5}kg × ${range.lo}${range.hi>range.lo?'-'+range.hi:''} (tu as fait ${range.hi}+ reps à ${maxPoids}kg ${refLabel?'en '+refLabel:'la dernière fois'})`;
  }
  return `🎯 Objectif : ${maxPoids}kg × ${minRepsAtMax+1}+ (au moins 1 rep de plus ${refLabel?'que lors de la '+refLabel:"qu'à la dernière séance"}, même poids)`;
}
/* ===================== CALCULATEUR DE DISQUES ===================== */
// Jeu de disques standard (kg), du plus lourd au plus leger — dispo en double
// de chaque cote dans la quasi-totalite des salles equipees en olympique.
const PLATE_SET_KG = [25, 20, 15, 10, 5, 2.5, 1.25, 0.5];
const BAR_WEIGHTS_KG = [20, 15, 10, 0];
function computePlateLoad(totalKg, barKg){
  const perSide = (totalKg - barKg) / 2;
  if(perSide <= 1e-6){
    return {plates:[], perSideTotal:0, achievedTotal: Math.round(barKg*100)/100, exact: Math.abs(totalKg-barKg)<0.01};
  }
  const plates = [];
  let remaining = perSide;
  for(const p of PLATE_SET_KG){
    while(remaining + 1e-6 >= p){ plates.push(p); remaining -= p; }
  }
  const perSideTotal = Math.round((perSide - remaining)*100)/100;
  return {
    plates,
    perSideTotal,
    achievedTotal: Math.round((barKg + perSideTotal*2)*100)/100,
    exact: remaining < 0.01,
  };
}
// Petite barre de progression generique pour un objectif quotidien (sel,
// fibres, eau...). warnIfOver=true colore la barre en rouge au-dela de 100%
// (ex : sel, ou depasser n'est pas souhaitable) ; sinon elle reste dans le
// degrade habituel meme au-dela de 100% (ex : fibres, eau — plus n'est pas
// un probleme).
function objectifBarHTML(label, value, objectif, unit, warnIfOver){
  const obj = Number(objectif)||0;
  const pct = obj>0 ? (value/obj)*100 : 0;
  const barPct = Math.max(0, Math.min(100, pct));
  const over = warnIfOver && obj>0 && value>obj;
  const decimals = unit==='g' && obj<10 ? 1 : (unit==='L' ? 2 : 0);
  const fmt = n=> (Math.round(n*Math.pow(10,decimals))/Math.pow(10,decimals)).toLocaleString('fr-FR');
  return `<div style="margin-bottom:10px;">
    <div style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--text-dim);font-weight:700;margin-bottom:4px;">
      <span>${escapeHtml(label)}</span><span>${fmt(value)}${unit} / ${fmt(obj)}${unit}${over?' ⚠️':''}</span>
    </div>
    <div style="height:8px;border-radius:99px;background:var(--input-bg);overflow:hidden;">
      <div style="height:100%;border-radius:99px;width:${barPct}%;background:${over?'var(--accent-danger)':'var(--grad)'};"></div>
    </div>
  </div>`;
}
function getLastPerformance(name, excludeId){
  const logs = app.db.seances.filter(s=> s.id!==excludeId && s.exercices && s.exercices.some(e=>e.exercice===name))
    .slice().sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0));
  if(!logs.length) return null;
  const log = logs[0];
  const ex = log.exercices.find(e=>e.exercice===name);
  return {date: log.date, series: ex.series};
}
// Semaine (1..N) du plan a laquelle tombe une date, ou null.
function semaineAtDate(programmeId, iso){
  const d = programDateDebut(programmeId);
  if(!d || !iso) return null;
  const diff = Math.floor((new Date(iso+'T00:00:00') - new Date(d+'T00:00:00'))/86400000);
  return diff<0 ? null : Math.floor(diff/7)+1;
}
// Reference de performance d'un exercice pour la seance en cours (L).
// - "last" (affiche en "Dernière fois") : derniere fois dans CE programme
//   (et, pour un plan a semaines, a CETTE seance : le developpe couche est
//   a 64 % en seance 1 et 71 % en seance 2, ce ne sont pas les memes charges).
//   En Musculation libre, tous programmes confondus.
// - "ref" (base de l'objectif) : idem, mais pour un plan a semaines on ne
//   prend que les semaines du MEME TYPE (lourdes avec lourdes, allegees avec
//   allegees) ; "deloadFrom" : premiere semaine allegee, sans semaine allegee
//   precedente -> on part de la derniere semaine normale (charges -5 a -10 %).
function getProgramContext(name, L, prog){
  const free = L.programmeId===FREE_MUSCU_PROGRAM_ID;
  const weeks = prog && prog.semaines;
  let logs = app.db.seances.filter(s=> s.id!==L.id && s.date<=L.date && s.exercices && s.exercices.some(e=>e.exercice===name));
  if(!free) logs = logs.filter(s=>s.programmeId===L.programmeId);
  if(weeks) logs = logs.filter(s=>s.seanceNumero===L.seanceNumero);
  logs = logs.slice().sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0));
  const mk = s=>{ const ex = s.exercices.find(e=>e.exercice===name); return {date:s.date, series:ex.series, semaine: weeks ? semaineAtDate(L.programmeId, s.date) : null}; };
  const all = logs.map(mk);
  const last = all.length ? all[0] : null;
  if(!weeks) return {last, ref:last, refWeek:null, deloadFrom:null, mode:null};
  const isLight = w => w!=null && !!weeks[w-1] && !!weeks[w-1].allegee;
  const curW = semaineAtDate(L.programmeId, L.date);
  const wk = (curW!=null && weeks[curW-1]) ? weeks[curW-1] : null;
  const mode = (wk && wk.mode) ? wk.mode : 'progression';
  const normal = all.filter(p=>!isLight(p.semaine));     // les semaines allegees ne servent jamais de base
  let ref = null, deloadFrom = null;
  if(mode==='deload') deloadFrom = normal[0] || null;     // deload = -5 a -10 % de la derniere semaine normale
  else if(mode==='reprise' && wk.refSemaine) ref = all.find(p=>p.semaine===wk.refSemaine) || normal[0] || null;
  else ref = normal[0] || null;
  return {last, ref, refWeek: ref ? ref.semaine : null, deloadFrom, mode};
}
// "Reprendre proche de la semaine 3" / "Consolider" : meme charge que la reference, pas de hausse.
function suggestHold(def, ref, verb, tail){
  if(!ref || !ref.series || def.mode) return null;
  const w = ref.series.filter(s=>s && s.poids!=null && s.reps!=null);
  if(!w.length) return null;
  const mx = Math.max(...w.map(s=>s.poids));
  const mr = Math.min(...w.filter(s=>s.poids===mx).map(s=>s.reps));
  const rg = parseMainRepRange(def.series_reps);
  const reps = rg ? (rg.hi>rg.lo ? rg.lo+'-'+rg.hi : String(rg.lo)) : String(mr);
  return `🎯 ${verb} : ${mx}kg × ${reps} (${ref.semaine ? 'même charge qu’en semaine '+ref.semaine : 'même charge que ta dernière semaine normale'}${tail||''})`;
}
// Semaine du plan portant un drapeau (ex : reduceSeries) a une date donnee.
function weekFlag(prog, iso, flag){
  if(!prog || !prog.semaines) return false;
  const w = semaineAtDate(prog.id, iso);
  return !!(w && prog.semaines[w-1] && prog.semaines[w-1][flag]);
}
// Deload : "reduire les series de 40-50 %".
function deloadSeriesCount(n){ return Math.max(1, Math.round(n*0.55)); }
function suggestDeload(def, ref){
  if(!ref || !ref.series || def.mode) return null;
  const w = ref.series.filter(s=>s && s.poids!=null && s.reps!=null);
  if(!w.length) return null;
  const mx = Math.max(...w.map(s=>s.poids));
  const a = roundToPlate(mx*0.90), b = roundToPlate(mx*0.95);
  return `🎯 Deload : ${a===b?a:a+'–'+b}kg (−5 à −10 % de ta dernière semaine normale${ref.semaine?', sem. '+ref.semaine:''} : ${mx}kg)`;
}
function allExerciseNames(){
  const set = new Set();
  PROGRAMS.forEach(p=>p.seances.forEach(s=>(s.exercices||[]).forEach(e=>set.add(e.exercice))));
  // Complete avec les exercices reellement loggues (this.db.seances) : un
  // exercice ajoute via le selecteur libre (cf. FREE_MUSCU_PROGRAM_ID /
  // openExercicePicker en mode 'add') n'appartient a AUCUN catalogue de
  // programme -- sans cette ligne, il resterait invisible du selecteur de
  // statistiques (renderStats) alors meme que sa progression est bien
  // suivie ailleurs (getLastPerformance indexe par nom, pas par catalogue).
  if(app.db && app.db.seances){
    app.db.seances.forEach(l=>(l.exercices||[]).forEach(e=>set.add(e.exercice)));
  }
  return [...set].sort((a,b)=>a.localeCompare(b,'fr'));
}

/* ===================== POIDS SOULEVE / CALORIES SEANCE ===================== */
// Poids total souleve : uniquement les exercices ou poids ET repetitions sont
// suivis (mode standard). Les exercices "poids seul" (Farmer walk, Suitcase
// carry) ou "repetitions seules" (Tractions au poids du corps) sont exclus :
// le calcul poids x repetitions n'a pas de sens pour eux.
function computeTotalPoidsSouleve(L, seanceDef){
  if(!L || !L.exercices || !seanceDef || seanceDef.type==='cardio') return 0;
  let total = 0;
  L.exercices.forEach(exState=>{
    const def = seanceDef.exercices.find(e=>e.exercice===exState.exercice) || exState.def || {};
    if(def.mode) return; // poids_only ou reps_only : exclu
    (exState.series||[]).forEach(s=>{
      if(s && s.poids!=null && s.reps!=null) total += s.poids*s.reps;
    });
  });
  return Math.round(total);
}
// Duree totale de la seance, en minutes : somme des blocs cardio (+ finisher)
// pour une seance cardio, ou saisie manuelle (L.dureeMin) pour la musculation.
function computeDureeTotaleMin(L, seanceDef){
  if(!L) return 0;
  if(seanceDef && seanceDef.type==='cardio'){
    let total = 0;
    (L.cardio && L.cardio.blocs || []).forEach(b=>{ if(b.duree!=null) total += Number(b.duree)||0; });
    if(L.finisherCardio && L.finisherCardio.duree!=null) total += Number(L.finisherCardio.duree)||0;
    // Le circuit abdos (poids du corps, a la suite du cardio) est optionnel
    // et sa duree est saisie a part (cf. circuitAbdosHTML) : on l'ajoute au
    // total sinon les seances cardio qui en comportent un sous-estiment
    // systematiquement la duree reelle, donc les calories brulees.
    if(L.circuitAbdosDureeMin!=null) total += Number(L.circuitAbdosDureeMin)||0;
    return total;
  }
  return L.dureeMin!=null ? Number(L.dureeMin)||0 : 0;
}
// Dernier poids de corps enregistre dans le journal de pesees (kg), ou null.
function latestPoidsKg(){
  const pesees = (app.db && app.db.pesees) || [];
  if(!pesees.length) return null;
  const sorted = pesees.slice().sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0));
  return sorted[0].poids;
}
// Max stocke par l'utilisateur pour un lift donne (cf. Reglages > Mes maxs),
// utilise pour calculer les charges cibles des exercices "pourcentageDe" des
// programmes bases sur un pourcentage (5/3/1, Conjugate Method...).
function latestMaxKg(exercice){
  const maxs = (app.db && app.db.settings && app.db.settings.maxs) || {};
  const v = maxs[exercice];
  return (v!=null && v!=='' && !isNaN(v)) ? Number(v) : null;
}
// Nombre de fois ou cet exercice a deja ete logue dans CE programme avant la
// seance en cours (excludeId) — sert a determiner "quelle semaine du cycle"
// on est sur un exercice a onde de pourcentages (5/3/1 : semaine 1 a la 1ere
// fois qu'on fait l'exercice, semaine 2 la 2e fois, etc., independamment du
// calendrier reel — robuste aux seances sautees/decalees).
function countPastSessionsForExercice(programmeId, exercice, excludeId){
  return app.db.seances.filter(s=> s.id!==excludeId && s.programmeId===programmeId && s.exercices && s.exercices.some(e=>e.exercice===exercice)).length;
}
// Arrondi au palier de disque le plus courant (2.5kg) — coherent avec le
// calculateur de disques.
function roundToPlate(kg){ return Math.round(kg/2.5)*2.5; }
// Calcule le detail d'affichage "cible en %" pour un exercice donne (null si
// aucun mecanisme de % ne s'applique). Deux sources possibles, jamais les
// deux a la fois sur un meme exercice :
// - def.pourcentageDe (+ def.ondeSemaines) : % d'un max STOCKE (Reglages >
//   Mes maxs), avec un cycle de N semaines determine par countPastSessionsForExercice.
// - def.pourcentageDernierePerf : % de la DERNIERE fois que CET exercice
//   precis a ete logue (reutilise "last", deja calcule pour "Dernière fois").
function computePourcentageCible(def, programmeId, exercice, excludeId, last){
  if(def.pourcentageDe && def.ondeSemaines){
    const cycleKeys = Object.keys(def.ondeSemaines);
    if(!cycleKeys.length) return null;
    const pastCount = countPastSessionsForExercice(programmeId, exercice, excludeId);
    const semaineCycle = (pastCount % cycleKeys.length) + 1;
    const sets = def.ondeSemaines[String(semaineCycle)];
    if(!sets) return null;
    const maxKg = latestMaxKg(def.pourcentageDe);
    const lines = sets.map(s=> `${s.pct}%×${s.reps}` + (maxKg!=null ? ' ('+roundToPlate(maxKg*s.pct/100)+'kg)' : ''));
    return {
      titre: `Semaine ${semaineCycle}/${cycleKeys.length} du cycle`,
      texte: lines.join(' · '),
      maxManquant: maxKg==null ? def.pourcentageDe : null,
    };
  }
  if(def.pourcentageDe && def.pctDepart){
    const maxKg = latestMaxKg(def.pourcentageDe), lo = def.pctDepart.lo, hi = def.pctDepart.hi;
    let kgTxt = '';
    if(maxKg!=null){ const a = roundToPlate(maxKg*lo/100), b2 = roundToPlate(maxKg*hi/100); kgTxt = ' ≈ ' + (a===b2 ? a : a+'–'+b2) + ' kg'; }
    return {
      titre: 'Charge de départ',
      texte: (lo===hi ? lo : lo+'–'+hi) + ' % de ton max ' + def.pourcentageDe + kgTxt,
      maxManquant: maxKg==null ? def.pourcentageDe : null,
    };
  }
  if(def.pourcentageDernierePerf && last && last.series && last.series.length){
    const poids = last.series.filter(s=>s && s.poids!=null).map(s=>s.poids);
    if(!poids.length) return null;
    const maxPoids = Math.max(...poids);
    const kg = roundToPlate(maxPoids*def.pourcentageDernierePerf/100);
    return {
      titre: null,
      texte: `Cible : ${kg}kg (${def.pourcentageDernierePerf}% de ta charge du ${fmtDateHuman(last.date)})`,
      maxManquant: null,
    };
  }
  return null;
}
// Estimation des calories brulees : formule MET x poids(kg) x duree(h).
// L'intensite auto-evaluee (1 a 10) est convertie en MET sur une plage
// realiste pour de la musculation/cardio (3 = leger, 9 = tres intense).
// C'est une ESTIMATION indicative, pas une mesure (pas de capteur cardiaque).
// Formats usuels (verre, demi, dose...) pour les boissons alcoolisees : la base
// est en valeurs /100 ml, personne ne boit "250 g" de biere. 1 ml ~ 1 g (ecart
// < 5 % pour les alcools forts, sans consequence sur un suivi calorique).
const FF_SAUCES = [
  {k:'bbq',      l:'Barbecue',  db:"McDonald's - Sauce Barbecue (estimation)"},
  {k:'moutarde', l:'Moutarde',  db:"McDonald's - Sauce Moutarde (estimation)"},
  {k:'curry',    l:'Curry',     db:"McDonald's - Sauce Curry (estimation)"},
  {k:'chinoise', l:'Chinoise',  db:"McDonald's - Sauce Chinoise aigre-douce (estimation)"},
];
// Sauces proposees pour les produits "a tremper" des enseignes (nuggets,
// tenders, wings, frites...) — pas pour les burgers (sauce deja incluse).
function foodHasSauces(nom){
  const n = String(nom||'');
  if(/sauce/i.test(n)) return false;
  return /^(McDonald'?s|Burger King|KFC|Quick)\b/i.test(n) && (r=>/nugget|tender|wings?|frites|selects|sticks/i.test(r) && !/burger|wrap|mcflurry|salade/i.test(r))(n.replace(/^[^-]*-\s*/,''));
}
function ffSauceData(sa){
  sa = sa || {};
  const t = {cal:0, prot:0, gluc:0, lip:0, n:0, parts:[]};
  FF_SAUCES.forEach(s=>{
    const c = Number(sa[s.k])||0; if(c<=0) return;
    const f = foodDbByName(s.db); if(!f) return;
    const g = (f.portionG||25)*c/100;
    t.cal += f.kcal*g; t.prot += f.prot*g; t.gluc += f.gluc*g; t.lip += f.lip*g;
    t.n += c; t.parts.push(s.l.toLowerCase() + (c>1?' ×'+c:''));
  });
  return t;
}
function foodPortionPresets(nom, portionG){
  const n = String(nom||'').toLowerCase();
  const P = (arr)=>arr.map(([l,g])=>({l,g}));
  if(/sans alcool|<\s*1/.test(n) && !/^bi[èe]re|^panach/.test(n)) {}
  if(/sauce/.test(n) && portionG) return [1,2,3,4].map(k=>({l:k+(k>1?' sauces':' sauce'), g:Math.round(portionG*k)}));
  if(/^pastis, pr[eê]t/.test(n)) return P([['Verre (15 cl)',150],['Grand verre (25 cl)',250]]);
  if(/^pastis/.test(n)) return P([['Dose (2 cl)',20],['Double (4 cl)',40]]);
  if(/^bi[èe]re|^panach/.test(n)) return P([['Demi (25 cl)',250],['Canette (33 cl)',330],['Pinte (50 cl)',500]]);
  if(/^cidre/.test(n)) return P([['Verre (15 cl)',150],['Bolée (25 cl)',250]]);
  if(/^champagne/.test(n)) return P([['Flûte (10 cl)',100],['Coupe (12 cl)',120]]);
  if(/^kir/.test(n)) return P([['Kir (12 cl)',120],['Grand (15 cl)',150]]);
  if(/^(sangria|spritz|mojito|punch)/.test(n)) return P([['Verre (20 cl)',200],['Grand (30 cl)',300]]);
  if(/^(porto|vermouth|marsala|hydromel|sak[ée]|vin doux)/.test(n)) return P([['Petit verre (6 cl)',60],['Verre (8 cl)',80],['Grand (12 cl)',120]]);
  if(/^vin /.test(n)) return P([['Petit verre (10 cl)',100],['Verre (12 cl)',120],['Grand verre (15 cl)',150],['Bouteille ½ (37,5 cl)',375]]);
  if(/^(whisky|vodka|rhum|gin|cognac|tequila|eau de vie|absinthe)/.test(n)) return P([['Dose (4 cl)',40],['Double (8 cl)',80]]);
  if(/^(liqueur|amaretto|limoncello|cr[èe]me de cassis)/.test(n)) return P([['Verre (4 cl)',40],['Verre (6 cl)',60]]);
  return [];
}
function intensiteToMET(intensite){
  const i = Math.min(10, Math.max(1, Number(intensite)||1));
  return 3 + (i-1)*(6/9);
}
function estimateCaloriesSeance(L, seanceDef){
  // Valeur MESUREE (Apple Watch / montre, "calories actives") : prioritaire sur
  // l'estimation par intensite. Les calories actives d'une montre sont deja
  // NETTES du repos, comme l'estimation (MET - 1) : on peut donc les ajouter
  // telles quelles au budget du jour.
  if(L && Number(L.caloriesMontre)>0) return Math.round(Number(L.caloriesMontre));
  if(!L || !L.intensite) return null;
  const poids = latestPoidsKg();
  if(!poids) return null;
  const dureeMin = computeDureeTotaleMin(L, seanceDef);
  if(!dureeMin) return null;
  // MET brut = depense TOTALE de l'activite (repos compris). Le repos est deja
  // dans le metabolisme de base (BMR) : on ne compte que le SURPLUS (MET - 1),
  // sinon on compte la meme heure deux fois dans le budget du jour.
  const met = Math.max(0, intensiteToMET(L.intensite) - 1);
  return Math.round(met * poids * (dureeMin/60));
}
// Somme des calories estimees brulees a l'entrainement pour une date donnee
// (utilise pour ajouter au budget calorique du jour, cf. app Nutrition).
function caloriesSportDuJour(dateISO){
  let total = 0;
  (app.db.seances||[]).forEach(L=>{
    if(L.date!==dateISO) return;
    const prog = PROGRAMS.find(p=>p.id===L.programmeId);
    const seanceDef = prog && prog.seances.find(s=>s.numero===L.seanceNumero);
    if(!seanceDef) return;
    const c = estimateCaloriesSeance(L, seanceDef);
    if(c) total += c;
  });
  return total;
}

/* ===================== NUTRITION : BMR / TDEE / OBJECTIF ===================== */
// IMPORTANT : ces niveaux decrivent l'activite du quotidien HORS des
// seances enregistrees dans l'appli (travail, trajets, marche...) — le
// sport que tu notes est deja compte a part (cf. caloriesSportDuJour,
// affiche en "🔥 sport" dans le budget du jour). Si les descriptions
// mentionnaient des jours d'exercice, choisir un palier "actif" parce
// qu'on s'entraine reviendrait a compter ce sport deux fois (une fois
// dans le palier, une fois via le 🔥). D'ou des libelles volontairement
// centres sur le metier/la vie quotidienne, pas sur l'entrainement.
const NIVEAUX_ACTIVITE = [
  {id:1, label:'Sédentaire', mult:1.2, desc:'Travail de bureau, peu de marche en dehors de tes séances'},
  {id:2, label:'Légèrement actif', mult:1.375, desc:'Travail plutôt assis mais debout/marche par moments dans la journée'},
  {id:3, label:'Modérément actif', mult:1.55, desc:'Travail debout, marche régulière ou trajets actifs au quotidien'},
  {id:4, label:'Très actif', mult:1.725, desc:'Travail physique (port de charges, déplacements constants)'},
  {id:5, label:'Extrêmement actif', mult:1.9, desc:'Travail très physique ou activité debout/en mouvement quasi permanente'},
];
// Les 4 lifts pour lesquels un max est utile (programmes bases sur un
// pourcentage : 5/3/1, Conjugate Method...). "nom" doit correspondre EXACTEMENT
// au nom d'exercice utilise dans les fichiers de programme (pourcentageDe).
const MAX_LIFTS = [
  {nom:'Squat', slug:'squat'},
  {nom:'Développé couché', slug:'bench'},
  {nom:'Soulevé de terre', slug:'deadlift'},
  {nom:'Développé militaire', slug:'press'},
];
const MEALS = [
  {id:'petit-dej', label:'Petit-déjeuner'},
  {id:'dejeuner', label:'Déjeuner'},
  {id:'diner', label:'Dîner'},
  {id:'collation', label:'Collations'},
];
// Zones de mensuration suivies (au metre ruban souple), cf. suivi corporel :
// perte de tour de ventre / prise de tour de bras ou de cuisses, en cm.
const MENS_HELP_OLD = "Au mètre ruban souple, toujours au même endroit :\n• poitrine : sous les aisselles\n• taille : au niveau du nombril\n• hanches : au point le plus large\n• bras : détendu, au milieu épaule-coude\n• cuisses : sous le pli fessier\n\nMême heure, même position, ruban à plat sans serrer. Laisse vide ce que tu n’as pas mesuré.";
const MENS_HELP = "Protocole (pour que deux relevés soient comparables) :\n• le matin, à jeun, après les toilettes, debout, pieds écartés de la largeur du bassin, poids réparti, muscles relâchés\n• mètre ruban souple, à plat, parallèle au sol, qui touche la peau sans l’écraser (pas de vêtement épais)\n• mesure à la fin d’une expiration normale, sans rentrer le ventre\n• 2 mesures ; si elles diffèrent de plus de 5 mm, fais-en une 3e et garde la moyenne\n• toujours le même côté (ex : le droit) pour bras et cuisses\n\nOù mesurer :\n• taille : à hauteur du nombril (ou 2 cm au-dessus si tu hésites : choisis un repère et garde-le)\n• hanches : autour de la partie la plus large des fesses, vu de profil\n• poitrine : à hauteur des tétons, ruban passant sous les aisselles et dans le dos, bras le long du corps\n• bras : bras relâché, au milieu entre le haut de l’épaule (pointe osseuse) et le coude, ruban perpendiculaire à l’os\n• cuisse : à mi-distance entre le pli de l’aine et le haut de la rotule\n\nÀ ne pas faire : mesurer juste après une séance (muscles gonflés) ni après un gros repas.";
const BODY_PARTS = [
  {key:'taille', label:'Tour de taille'},
  {key:'hanches', label:'Tour de hanches'},
  {key:'poitrine', label:'Tour de poitrine'},
  {key:'bras', label:'Tour de bras'},
  {key:'cuisses', label:'Tour de cuisses'},
];
// Presentation d'accueil (onboarding) : contenu des diapos, valide avec
// Christophe avant integration (9 ecrans -- Sport, Nutrition et Recettes
// separes car ce sont 3 usages distincts, pas un seul flux ; 2 diapos Sport
// ajoutees le 30/09 pour couvrir programmes/formats/check-in/profil, toutes
// arrivees apres la version initiale de cette presentation). grad/glow/
// accent reprennent respectivement --grad (univers Sport, lime/vert) et
// --accent-nutrition/--accent-nutrition-2 (univers Nutrition, violet/bleu
// canard) definis dans le CSS, pour rester coherent avec le reste de
// l'appli plutot que d'inventer une 3e palette pour l'onboarding.
const ONBOARDING_SLIDES = [
  {tag:'', icon:'💪', title:'Bienvenue sur IronNutra', text:"Ton suivi sport et nutrition, simple et pensé pour durer dans le temps.",
    grad:'linear-gradient(135deg,#FF4757,#C8102E)', glow:'rgba(255,71,87,.45)', accent:'#FF4757'},
  {tag:'Sport', icon:'🏋️', title:'Suis tes séances', text:"Programmes prêts à l'emploi, historique complet, et des statistiques avec la moyenne pour voir ta progression d'un coup d'œil.",
    grad:'linear-gradient(135deg,#FF4757,#C8102E)', glow:'rgba(255,71,87,.45)', accent:'#FF4757'},
  {tag:'Sport', icon:'🎯', title:'Personnalise tes séances', text:"Crée tes propres programmes, séance par séance, avec tes exercices (y compris les tiens). En Musculation libre, active superset, EMOM, AMRAP, drop-set ou séries à l'échec.",
    grad:'linear-gradient(135deg,#FF4757,#C8102E)', glow:'rgba(255,71,87,.45)', accent:'#FF4757'},
  {tag:'Sport', icon:'📋', title:'Check-in & profil', text:"Un check-in quotidien pour indiquer ta forme du jour, et un test de profil qui te recommande le programme le plus adapté.",
    grad:'linear-gradient(135deg,#FF4757,#C8102E)', glow:'rgba(255,71,87,.45)', accent:'#FF4757'},
  {tag:'Nutrition', icon:'🍽️', title:'Ton journal alimentaire', text:"Ajoute un aliment en scannant son code-barres, en le cherchant dans une base de plus de 4000 produits, ou en tapant le code à la main.",
    grad:'linear-gradient(135deg,#8C7CF6,#33AFC4)', glow:'rgba(140,124,246,.45)', accent:'#8C7CF6'},
  {tag:'Recettes', icon:'🍳', title:'Recettes & liste de courses', text:"Trouve des recettes avec ce que tu as déjà dans le frigo, ou parcours plus de 100 recettes et laisse l'appli préparer ta liste de courses pour ce qu'il te manque.",
    grad:'linear-gradient(135deg,#8C7CF6,#33AFC4)', glow:'rgba(140,124,246,.45)', accent:'#8C7CF6'},
  {tag:'Suivi corporel', icon:'⚖️', title:'Vois ton évolution', text:"Poids, tour de taille, mensurations : des courbes claires pour suivre tes progrès sur la durée.",
    grad:'linear-gradient(135deg,#8C7CF6,#33AFC4)', glow:'rgba(140,124,246,.45)', accent:'#8C7CF6'},
  {tag:'Confidentialité', icon:'🔒', title:'Tes données restent chez toi', text:"Aucun compte, aucun serveur : tout est enregistré uniquement sur ton téléphone.",
    grad:'linear-gradient(135deg,#F5F6F8,#9BA1AD)', glow:'rgba(245,246,248,.25)', accent:'#F5F6F8'},
  {tag:'', icon:'🚀', title:'Prêt à commencer ?', text:'',
    grad:'linear-gradient(135deg,#FF4757,#C8102E)', glow:'rgba(255,71,87,.45)', accent:'#FF4757', last:true},
];
function ageFromDateNaissance(dateNaissance){
  if(!dateNaissance) return null;
  const d = new Date(dateNaissance+'T00:00:00');
  const now = new Date();
  let age = now.getFullYear()-d.getFullYear();
  const m = now.getMonth()-d.getMonth();
  if(m<0 || (m===0 && now.getDate()<d.getDate())) age--;
  return age;
}
// Renvoie null si le profil est incomplet (poids/taille/age/sexe manquants),
// sinon {bmr, tdee, objectifCal, macros:{proteines,lipides,glucides}, plancherApplique, age}
function calculNutritionProfil(){
  const s = app.db.settings;
  const poids = latestPoidsKg();
  const taille = s.taille;
  const age = ageFromDateNaissance(s.dateNaissance);
  const sexe = s.sexe;
  if(!poids || !taille || age==null || !sexe) return null;

  const bmr = sexe==='homme'
    ? 10*poids + 6.25*taille - 5*age + 5
    : 10*poids + 6.25*taille - 5*age - 161;

  const niveau = NIVEAUX_ACTIVITE.find(n=>n.id===(s.niveauActivite||3)) || NIVEAUX_ACTIVITE[2];
  const tdee = bmr * niveau.mult;

  // Ajustement selon l'objectif : rythme hebdo prioritaire s'il est rempli,
  // sinon date cible + poids objectif. 1 kg ≈ 7700 kcal (approximation usuelle).
  let ajustementJour = 0;
  if(s.objectifRythme!=null && s.objectifRythme!==''){
    ajustementJour = Number(s.objectifRythme) * 7700 / 7;
  } else if(s.objectifPoids!=null && s.objectifDate){
    const joursRestants = Math.round((new Date(s.objectifDate+'T00:00:00') - new Date(new Date().toDateString())) / 86400000);
    if(joursRestants>0){
      ajustementJour = (Number(s.objectifPoids)-poids) * 7700 / joursRestants;
    }
  }

  let objectifCal = tdee + ajustementJour;
  // Plancher de securite : jamais en dessous du metabolisme de base, et jamais
  // sous un plancher absolu couramment recommande (1500 kcal homme / 1200 femme).
  const planchers = [bmr, sexe==='homme'?1500:1200];
  const plancher = Math.max(...planchers);
  let plancherApplique = false;
  if(objectifCal < plancher){ objectifCal = plancher; plancherApplique = true; }
  objectifCal = Math.round(objectifCal);

  // Macros : proteines 1.8 g/kg (repere sportif solide en force), lipides 25%
  // des calories, glucides = le reste. Chaque macro peut etre ecrasee
  // manuellement dans Reglages (proteinesOverride, etc.).
  const proteinesG = s.proteinesOverride!=null ? Number(s.proteinesOverride) : Math.round(1.8*poids);
  const proteinesKcal = proteinesG*4;
  const lipidesG = s.lipidesOverride!=null ? Number(s.lipidesOverride) : Math.round((0.25*objectifCal)/9);
  const lipidesKcal = lipidesG*9;
  const glucidesG = s.glucidesOverride!=null ? Number(s.glucidesOverride) : Math.max(0, Math.round((objectifCal-proteinesKcal-lipidesKcal)/4));

  return {
    bmr: Math.round(bmr), tdee: Math.round(tdee), objectifCal, plancherApplique, age, poids,
    macros: {proteines:proteinesG, lipides:lipidesG, glucides:glucidesG},
  };
}
function toast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(()=>el.classList.remove('show'), 1900);
}
// Boîte de confirmation maison, à la place de window.confirm() : dans une PWA
// installée sur l'écran d'accueil iOS, confirm()/alert() peuvent ne pas
// s'afficher ou se comporter de façon incohérente selon la version d'iOS,
// ce qui donnait l'impression que "Supprimer" ne faisait rien.
function showConfirm(message, onConfirm, yesLabel){
  const overlay = document.getElementById('confirm-overlay');
  const btnYes = document.getElementById('confirm-yes');
  const btnNo = document.getElementById('confirm-no');
  document.getElementById('confirm-message').textContent = message;
  btnYes.textContent = yesLabel || 'Confirmer';
  btnYes.className = yesLabel ? 'btn btn-primary' : 'btn btn-danger';
  overlay.style.display = 'flex';
  const cleanup = ()=>{ overlay.style.display='none'; btnYes.onclick=null; btnNo.onclick=null; };
  btnYes.onclick = ()=>{ cleanup(); onConfirm(); };
  btnNo.onclick = cleanup;
}
// Meme logique que showConfirm(), mais pour demander un texte court (ex :
// nommer un repas type) — a la place de window.prompt(), tout aussi peu
// fiable que confirm()/alert() dans une PWA installee sur iOS.
function showPrompt(message, placeholder, onConfirm){
  const overlay = document.getElementById('prompt-overlay');
  const input = document.getElementById('prompt-input');
  const btnOk = document.getElementById('prompt-ok');
  const btnCancel = document.getElementById('prompt-cancel');
  document.getElementById('prompt-message').textContent = message;
  input.placeholder = placeholder || '';
  input.value = '';
  overlay.style.display = 'flex';
  setTimeout(()=>input.focus(), 60);
  const cleanup = ()=>{ overlay.style.display='none'; btnOk.onclick=null; btnCancel.onclick=null; };
  btnOk.onclick = ()=>{ const v = input.value.trim(); if(!v) return; cleanup(); onConfirm(v); };
  btnCancel.onclick = cleanup;
}
// Petit "ⓘ" affiche a la demande, a la place d'un paragraphe d'explication
// toujours visible (retour de Christophe : trop de texte a l'ecran). Le
// message passe en attribut data- (echappe) plutot qu'en JS inline, pour
// eviter tout probleme de guillemets/apostrophes dans les textes francais.
function infoBtnHTML(message){
  return `<button type="button" class="info-btn" title="En savoir plus" onclick="app.openInfo(this)" data-info="${escapeHtml(message)}">i</button>`;
}

/* ===================== NAVIGATION ===================== */
const nav = {
  stack: ['view-home'],
  // Filet de securite : si on quitte l'ecran d'ajout d'aliment (ou n'importe
  // quel autre ecran) pendant qu'un scan camera est en cours, on l'arrete
  // AVANT de changer de vue. Sans ca la camera continue de tourner en
  // arriere-plan tant qu'on n'a pas retape explicitement "Annuler le scan"
  // -- ce que l'utilisateur ne pense pas toujours a faire en quittant via le
  // bouton retour ou la barre de navigation du bas.
  stopScanIfActive(){
    if(typeof app!=='undefined' && app && app.stopBarcodeScan && app._html5Qrcode){
      app.stopBarcodeScan();
    }
  },
  showOnly(id){
    document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
    const el = document.getElementById(id);
    if(el) el.classList.add('active');
    window.scrollTo(0,0);
  },
  tab(name){
    this.stopScanIfActive();
    this.stack = ['view-'+name];
    this.showOnly('view-'+name);
    app.renderNavbar('view-'+name);
    if(name==='home') app.renderHome();
    if(name==='sport') app.renderSport();
    if(name==='nutrition') app.renderNutrition();
    if(name==='settings') app.renderSettings();
  },
  push(id){ this.stopScanIfActive(); this.stack.push(id); this.showOnly(id); app.renderNavbar(id); },
  back(){
    this.stopScanIfActive();
    if(this.stack.length>1){ this.stack.pop(); this.showOnly(this.stack[this.stack.length-1]); app.renderNavbar(this.stack[this.stack.length-1]); }
    else this.tab('home');
  },
  toHome(){ this.tab('home'); },
  toSport(){ this.tab('sport'); }
};

/* ===================== CHARTS (SVG à la main) ===================== */
function lineChartSVG(points){
  if(!points.length) return '<p class="empty">Pas encore de données pour cet exercice</p>';
  const w = Math.max(280, points.length*50), h=150, pad=30;
  const values = points.map(p=>p.value);
  const min = Math.min(...values), max = Math.max(...values);
  const range = (max-min)||1;
  const x = i => pad + i*((w-2*pad)/Math.max(1,points.length-1));
  const y = v => h-pad - ((v-min)/range)*(h-2*pad-14);
  const d = points.map((p,i)=> (i===0?'M':'L')+x(i).toFixed(1)+','+y(p.value).toFixed(1)).join(' ');
  const dots = points.map((p,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="3.6" style="fill:var(--accent)"/>`).join('');
  const step = Math.max(1, Math.ceil(points.length/6));
  const labels = points.map((p,i)=> i%step===0 ? `<text x="${x(i).toFixed(1)}" y="${h-8}" font-size="9.5" text-anchor="middle" style="fill:var(--text-faint)">${p.label}</text>` : '').join('');
  const last = points[points.length-1];
  const lastLbl = `<text x="${x(points.length-1).toFixed(1)}" y="${(y(last.value)-10).toFixed(1)}" font-size="12" font-weight="700" text-anchor="middle" style="fill:var(--text)">${last.value}</text>`;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d}" style="stroke:var(--accent)" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>${dots}${labels}${lastLbl}</svg>`;
}
function barChartSVG(points, color){
  if(!points.length) return '<p class="empty">Pas encore de données</p>';
  const w = Math.max(280, points.length*44), h=150, pad=26;
  const max = Math.max(...points.map(p=>p.value), 1);
  const bw = (w-2*pad)/points.length*0.55;
  const step = Math.max(1, Math.ceil(points.length/6));
  const fill = color || 'var(--accent)';
  const bars = points.map((p,i)=>{
    const bx = pad + i*((w-2*pad)/points.length) + ((w-2*pad)/points.length-bw)/2;
    const bh = (p.value/max)*(h-2*pad);
    const by = h-pad-bh;
    const cx = (bx+bw/2).toFixed(1);
    const lbl = i%step===0 ? `<text x="${cx}" y="${h-8}" font-size="9.5" text-anchor="middle" style="fill:var(--text-faint)">${p.label}</text>` : '';
    // Valeur affichee au-dessus de CHAQUE barre (pas seulement les dates en
    // abscisse) -- sans ca l'utilisateur ne peut comparer les barres qu'a
    // l'oeil, jamais lire le chiffre exact. Clampee a 11 pour ne jamais
    // sortir du SVG par le haut sur une barre au maximum.
    const valY = Math.max(11, by-6).toFixed(1);
    const valLbl = `<text x="${cx}" y="${valY}" font-size="9.5" font-weight="700" text-anchor="middle" style="fill:var(--text)">${p.value}</text>`;
    return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2,bh).toFixed(1)}" rx="4" style="fill:${fill}"/>${valLbl}${lbl}`;
  }).join('');
  // Ligne de moyenne en pointilles, au-dessus des barres (donc toujours
  // visible en travers, meme sur une barre plus haute qu'elle). Son chiffre
  // n'est PAS pose a l'interieur du SVG : sur un graphique etroit (peu de
  // points), une etiquette "Moy. X" ancree pres du bord droit finit
  // systematiquement par chevaucher le chiffre d'une des dernieres barres,
  // quelle que soit la barre dont la hauteur se rapproche de la moyenne --
  // essaye et verifie visuellement, pas fiable en pur SVG hors-contexte
  // (pas de mesure de largeur de texte disponible pour detecter tous les
  // chevauchements possibles). Le chiffre part donc en HTML normal
  // au-dessus du graphique, hors de la zone dessinee : jamais de collision
  // possible, quelles que soient les donnees. Inutile a 1 seule barre (la
  // moyenne == la barre, ca n'apporte rien).
  let avgLine = '', avgLabel = '';
  if(points.length>1){
    const avg = points.reduce((s,p)=>s+p.value,0)/points.length;
    const avgY = (h-pad-(avg/max)*(h-2*pad)).toFixed(1);
    avgLine = `<line x1="${pad}" y1="${avgY}" x2="${w-pad}" y2="${avgY}" stroke="var(--text-faint)" stroke-width="1.3" stroke-dasharray="4 3"/>`;
    avgLabel = `<div style="font-size:12px;font-weight:700;color:var(--text-dim);margin-bottom:4px;">Moyenne : ${Math.round(avg)}</div>`;
  }
  return `${avgLabel}<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bars}${avgLine}</svg>`;
}
// Les graphiques (ligne/barres) sont construits du plus ancien au plus
// recent et deviennent plus larges que leur conteneur au-dela de quelques
// points (chart-wrap fait defiler horizontalement) : sans ceci, le
// defilement reste cale a gauche et cache la donnee la plus recente —
// pourtant la plus utile — hors ecran a droite. Purement visuel : ne
// touche a aucune donnee, juste la position de defilement initiale.
function scrollChartToEnd(containerId){
  const el = document.getElementById(containerId);
  if(el) el.scrollLeft = el.scrollWidth;
}

// ---- Suivi corporel : fonctions pures (pas d'ecriture en base) ----
function round1(v){ return Math.round(v*10)/10; }
function daysBetweenISO(a,b){ return Math.round((new Date(b+'T00:00:00') - new Date(a+'T00:00:00'))/86400000); }
function fmtSigned(v, unit){
  if(v==null || !isFinite(v)) return '—';
  const r = round1(v);
  if(r===0) return '0 '+unit;
  return (r>0?'+':'−') + Math.abs(r) + ' ' + unit;
}
function fmtDayShort(iso){
  const d = new Date(iso+'T00:00:00');
  const opts = d.getFullYear()===new Date().getFullYear() ? {day:'numeric', month:'short'} : {day:'numeric', month:'short', year:'2-digit'};
  return d.toLocaleDateString('fr-FR', opts);
}
// Variation entre la derniere pesee et celle qui est la plus proche de
// "n jours avant", a +/- tol jours (sinon null : on n'invente rien).
function weightDeltaVs(ps, n, tol){
  if(ps.length<2) return null;
  const last = ps[ps.length-1];
  const target = addDaysISO(last.date, -n);
  let best = null, bestGap = 1e9;
  ps.slice(0,-1).forEach(p=>{
    const gap = Math.abs(daysBetweenISO(p.date, target));
    if(gap<=tol && gap<bestGap){ best = p; bestGap = gap; }
  });
  return best ? round1(last.poids - best.poids) : null;
}
// Rythme reel en kg/semaine : pente des moindres carres sur les 28 derniers
// jours. Il faut >= 3 pesees etalees sur >= 10 jours, sinon null (une seule
// pesee par-ci par-la ne dit rien : le poids varie de 1 a 2 kg d'un jour a
// l'autre avec l'eau et le transit).
function weightRatePerWeek(ps){
  if(ps.length<3) return null;
  const last = ps[ps.length-1];
  const from = addDaysISO(last.date, -28);
  const pts = ps.filter(p=>p.date>=from);
  if(pts.length<3) return null;
  if(daysBetweenISO(pts[0].date, last.date) < 10) return null;
  const xs = pts.map(p=>daysBetweenISO(pts[0].date, p.date)), ys = pts.map(p=>p.poids);
  const n = pts.length, mx = xs.reduce((a,b)=>a+b,0)/n, my = ys.reduce((a,b)=>a+b,0)/n;
  let num=0, den=0;
  for(let k=0;k<n;k++){ num += (xs[k]-mx)*(ys[k]-my); den += (xs[k]-mx)*(xs[k]-mx); }
  return den ? (num/den)*7 : null;
}
// Moyenne mobile 7 jours : moyenne des pesees des 7 derniers jours (date
// courante incluse) pour chaque pesee. Renvoie un tableau parallele a ps.
function movingAvg7(ps){
  return ps.map((p,i)=>{
    const from = addDaysISO(p.date, -6);
    const w = ps.slice(0,i+1).filter(q=>q.date>=from);
    return w.reduce((a,q)=>a+q.poids,0)/w.length;
  });
}
// Courbe a echelle de temps reelle (les ecarts entre pesees sont respectes),
// qui tient dans la largeur de l'ecran (pas de defilement horizontal).
// pts : [{date, value, avg?}] tries par date.
function trendChartSVG(pts, opts){
  opts = opts || {};
  if(!pts.length) return '<p class="empty">Pas encore de données</p>';
  const W=340, H=190, pl=36, pr=14, pt=22, pb=26;
  const hasAvg = !!opts.avg && pts.length>1;
  const vals = pts.map(p=>p.value);
  if(hasAvg) pts.forEach(p=>vals.push(p.avg));
  let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
  const pad = Math.max((hi-lo)*0.18, 0.4);
  lo -= pad; hi += pad;
  const obj = opts.objective;
  if(obj!=null && isFinite(obj)){
    const span = hi-lo;
    if(obj>=lo-span*0.6 && obj<=hi+span*0.6){ lo = Math.min(lo, obj-0.2); hi = Math.max(hi, obj+0.2); }
  }
  const t0 = pts[0].date, t1 = pts[pts.length-1].date, tspan = daysBetweenISO(t0,t1);
  const x = d => tspan>0 ? pl + (daysBetweenISO(t0,d)/tspan)*(W-pl-pr) : pl + (W-pl-pr)/2;
  const y = v => pt + (1-(v-lo)/(hi-lo))*(H-pt-pb);
  const fmt = v => String(round1(v));
  let g = '';
  [lo+(hi-lo)*0.0, lo+(hi-lo)*0.5, lo+(hi-lo)*1.0].forEach(v=>{
    g += `<line x1="${pl}" x2="${W-pr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" style="stroke:var(--card-border)" stroke-width="1"/>` +
         `<text x="${pl-6}" y="${(y(v)+3.5).toFixed(1)}" font-size="10" text-anchor="end" style="fill:var(--text-faint)">${fmt(v)}</text>`;
  });
  let objSvg = '';
  if(obj!=null && isFinite(obj) && obj>=lo && obj<=hi){
    objSvg = `<line x1="${pl}" x2="${W-pr}" y1="${y(obj).toFixed(1)}" y2="${y(obj).toFixed(1)}" style="stroke:var(--accent-2)" stroke-width="1.4" stroke-dasharray="5 4"/>` +
             `<text x="${W-pr}" y="${(y(obj)-5).toFixed(1)}" font-size="10" font-weight="700" text-anchor="end" style="fill:var(--accent-2)">objectif ${fmt(obj)}</text>`;
  }
  // etiquettes de dates : 4 reperes max, repartis dans le temps
  let xl = '';
  const nl = tspan>0 ? Math.min(4, tspan+1) : 1;
  for(let k=0;k<nl;k++){
    const d = nl===1 ? t0 : addDaysISO(t0, Math.round(tspan*k/(nl-1)));
    const anchor = k===0 && nl>1 ? 'start' : (k===nl-1 && nl>1 ? 'end' : 'middle');
    const xx = nl===1 ? x(t0) : (k===0 ? pl : (k===nl-1 ? W-pr : x(d)));
    xl += `<text x="${xx.toFixed(1)}" y="${H-7}" font-size="10" text-anchor="${anchor}" style="fill:var(--text-faint)">${fmtDayShort(d)}</text>`;
  }
  const path = (fn) => pts.map((p,i)=> (i===0?'M':'L')+x(p.date).toFixed(1)+','+y(fn(p)).toFixed(1)).join(' ');
  let line = '', dots = '';
  if(hasAvg){
    line = `<path d="${path(p=>p.avg)}" fill="none" style="stroke:var(--accent)" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`;
    dots = pts.map(p=>`<circle cx="${x(p.date).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="2.7" style="fill:var(--text-faint)" opacity=".8"/>`).join('');
  } else {
    if(pts.length>1) line = `<path d="${path(p=>p.value)}" fill="none" style="stroke:var(--accent)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    dots = pts.map(p=>`<circle cx="${x(p.date).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="${pts.length>40?2.4:3.6}" style="fill:var(--accent)"/>`).join('');
  }
  const L = pts[pts.length-1], lv = L.value;
  const lx = x(L.date), la = lx > W-pr-22 ? 'end' : 'middle';
  const lbl = `<text x="${(la==='end'?lx+4:lx).toFixed(1)}" y="${(y(lv)-9).toFixed(1)}" font-size="12" font-weight="800" text-anchor="${la}" style="fill:var(--text)">${fmt(lv)}</text>`;
  const alt = `Courbe de ${pts.length} point${pts.length>1?'s':''}, du ${fmtDayShort(t0)} au ${fmtDayShort(t1)}, dernière valeur ${fmt(lv)}`;
  return `<svg class="trend-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}">${g}${objSvg}${line}${dots}${lbl}${xl}</svg>`;
}
// Agregation sur une fenetre de N jours (se termine aujourd'hui) a partir du
// journal alimentaire existant : mêmes champs (cal/prot/gluc/lip) que ceux
// deja sommes par jour dans renderNutriSummary — aucune nouvelle donnee,
// juste une moyenne sur les jours effectivement suivis.
function computeNutriWindowStats(days){
  const end = new Date(new Date().toDateString());
  const dates = [];
  for(let i=days-1;i>=0;i--){ const d=new Date(end); d.setDate(d.getDate()-i); dates.push(dateToISO(d)); }
  const perDay = dates.map(iso=>{
    const entries = app.db.journalAlimentaire.filter(e=>e.date===iso);
    return {
      date: iso,
      cal: entries.reduce((s,e)=>s+(Number(e.cal)||0),0),
      prot: entries.reduce((s,e)=>s+(Number(e.prot)||0),0),
      gluc: entries.reduce((s,e)=>s+(Number(e.gluc)||0),0),
      lip: entries.reduce((s,e)=>s+(Number(e.lip)||0),0),
      logged: entries.length>0,
    };
  });
  const loggedDays = perDay.filter(d=>d.logged);
  const avg = vals => loggedDays.length ? vals.reduce((a,b)=>a+b,0)/loggedDays.length : 0;
  return {
    perDay,
    loggedCount: loggedDays.length,
    avgCal: Math.round(avg(loggedDays.map(d=>d.cal))),
    avgProt: Math.round(avg(loggedDays.map(d=>d.prot))),
    avgGluc: Math.round(avg(loggedDays.map(d=>d.gluc))),
    avgLip: Math.round(avg(loggedDays.map(d=>d.lip))),
  };
}


/* ===================== MOUVEMENT FLUIDE ===================== */
const REDUCED_MQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
function prefersReducedMotion(){ return !!(REDUCED_MQ && REDUCED_MQ.matches); }
function clampN(v,a,b){ return Math.min(b,Math.max(a,v)); }
// Elasticite aux bords : la resistance augmente avec le depassement.
function rubberBand(over, dim){ const o=Math.abs(over); const r=(o*dim*0.55)/(dim+0.55*o); return over<0?-r:r; }

// Ressort amorti integre par pas fixes (1/240 s). response = duree approx. (s),
// damping 1 = critique (sans rebond), < 1 = rebond. Conserve x ET v quand on
// change de cible : une animation interrompue repart de ce qui est affiche.
function SpringAnim(x, opt){
  opt = opt || {};
  this.x=x; this.v=0; this.t=x; this.eps=opt.eps||0.001; this.drag=false; this.run=false;
  this.cb=function(){}; this.onRest=null; this.last=0;
  this.setup(opt.response||0.35, opt.damping||1);
  const self=this;
  this.tick=function(now){
    if(self.drag){ self.run=false; return; }
    const dt=Math.min(0.032,Math.max(0,(now-self.last)/1000)); self.last=now;
    const n=Math.max(1,Math.ceil(dt/(1/240))), st=dt/n;
    for(let i=0;i<n;i++){ const a=self.k*(self.t-self.x)-self.c*self.v; self.v+=a*st; self.x+=self.v*st; }
    if(Math.abs(self.v)<self.eps*20 && Math.abs(self.t-self.x)<self.eps){
      self.x=self.t; self.v=0; self.run=false; self.cb(self.x);
      if(self.onRest) self.onRest();
      return;
    }
    self.cb(self.x);
    requestAnimationFrame(self.tick);
  };
}
SpringAnim.prototype.setup=function(r,z){ this.k=Math.pow(2*Math.PI/r,2); this.c=4*Math.PI*z/r; };
SpringAnim.prototype.to=function(t){ this.t=t; this.drag=false; if(!this.run){ this.run=true; this.last=performance.now(); requestAnimationFrame(this.tick);} };
SpringAnim.prototype.snap=function(t){ this.t=t; this.x=t; this.v=0; this.drag=false; this.cb(t); };
SpringAnim.prototype.set=function(x){ this.x=x; this.cb(x); };

// Feuilles du bas : meme DOM que les anciennes boites centrees (#...-overlay),
// transformees en feuille a la premiere ouverture. Poignee = seule zone de
// glissement (le contenu defile normalement). Fermeture par poignee, fond
// ou bouton ✕, toujours via la fonction close... de l'app (etat remis a zero).
const Sheets = (function(){
  const CLOSERS = {
    'exo-picker-overlay':'closeExercicePicker',
    'muscle-group-picker-overlay':'closeMuscleGroupPicker',
    'program-picker-overlay':'closeProgramPicker',
    'hero-program-overlay':'closeHeroPrograms',
    'corps-hist-overlay':'closeCorpsHist',
    'pesee-overlay':'closePeseeSheet',
    'mens-overlay':'closeMensSheet',
    'express-overlay':'closeExpress',
    'fav-form-overlay':'closeFavForm',
    'course-setup-overlay':'courseCloseSetup',
    'course-after-overlay':'courseCloseAfter',
    'imgcheck-overlay':'closeImgCheck',
    'restore-overlay':'closeRestore'
  };
  const st = {};
  function ensure(id){
    if(st[id]) return st[id];
    const ov=document.getElementById(id), box=ov.querySelector('.confirm-box');
    const grab=document.createElement('div'); grab.className='sheet-grab'; box.insertBefore(grab, box.firstChild);
    ov.classList.add('sheet-mode');
    const s={id:id, ov:ov, box:box, grab:grab, H:420, open:false, drag:null};
    s.sp=new SpringAnim(0,{response:0.32,damping:1,eps:0.2});
    s.sp.cb=function(y){
      box.style.transform='translateY('+y+'px)';
      ov.style.backgroundColor='rgba(4,5,8,'+(0.6*clampN(1-y/s.H,0,1)).toFixed(3)+')';
    };
    s.sp.onRest=function(){ if(!s.open) hide(s); };
    if(!ov.getAttribute('onclick')){
      ov.addEventListener('click',function(e){ if(e.target===ov) closeVia(id); });
    }
    grab.addEventListener('pointerdown',function(e){
      s.H=box.offsetHeight||s.H;
      s.drag={id:e.pointerId,y0:e.clientY,s0:s.sp.x,pts:[{t:e.timeStamp,y:s.sp.x}]};
      s.sp.drag=true; try{ grab.setPointerCapture(e.pointerId); }catch(err){}
    });
    grab.addEventListener('pointermove',function(e){
      if(!s.drag||e.pointerId!==s.drag.id) return;
      let y=s.drag.s0+(e.clientY-s.drag.y0);
      if(y<0) y=rubberBand(y,s.H);
      s.sp.set(y); s.drag.pts.push({t:e.timeStamp,y:y});
    });
    const end=function(e){
      if(!s.drag||e.pointerId!==s.drag.id) return;
      const pts=s.drag.pts, last=pts[pts.length-1]; let first=last;
      for(let i=pts.length-1;i>=0;i--){ if(last.t-pts[i].t<=100) first=pts[i]; else break; }
      const dt=(last.t-first.t)/1000, v=dt>0?(last.y-first.y)/dt:0;
      const projected=s.sp.x+v*0.099;          // projection d'elan (d = 0.99)
      s.drag=null; s.sp.drag=false;
      if(prefersReducedMotion()){ if(projected>s.H*0.5) closeVia(id); else s.sp.snap(0); return; }
      s.sp.setup(0.32,0.8); s.sp.v=v;          // le geste donne de l'elan : leger rebond autorise
      if(projected>s.H*0.5) closeVia(id,true); else s.sp.to(0);
    };
    grab.addEventListener('pointerup',end); grab.addEventListener('pointercancel',end);
    st[id]=s; return s;
  }
  function hide(s){ s.ov.style.display='none'; s.box.style.transform=''; s.ov.style.backgroundColor=''; }
  function closeVia(id, keepVelocity){
    const fn=CLOSERS[id]; keepVelocityFlag = !!keepVelocity;
    if(typeof app!=='undefined' && typeof app[fn]==='function') app[fn](); else Sheets.close(id);
  }
  let keepVelocityFlag=false;
  return {
    open:function(id){
      const s=ensure(id), was=s.ov.style.display==='flex';
      s.open=true; s.ov.style.display='flex';
      s.H=s.box.offsetHeight||s.H;
      if(prefersReducedMotion()){ s.sp.snap(0); return; }
      s.sp.setup(0.32,1);
      if(!was) s.sp.snap(s.H);                 // part du bas ; sinon repart de la position affichee
      s.sp.to(0);
    },
    close:function(id){
      const s=st[id]; const ov=document.getElementById(id);
      if(!s || ov.style.display!=='flex'){ ov.style.display='none'; return; }
      s.open=false;
      if(prefersReducedMotion()){ s.sp.snap(s.H); hide(s); return; }
      s.H=s.box.offsetHeight||s.H;
      if(!keepVelocityFlag) s.sp.setup(0.32,1);
      keepVelocityFlag=false;
      s.sp.to(s.H);
    }
  };
})();

// Indicateur de la barre du bas : un seul element persistant (recree avec
// la barre, mais son etat de ressort survit), qui glisse d'un onglet a
// l'autre et repart de sa position courante si on retape pendant le trajet.
const NavMotion = {
  prev:null, dir:null,
  xs:new SpringAnim(0,{response:0.34,damping:1,eps:0.3}),
  ws:new SpringAnim(0,{response:0.34,damping:1,eps:0.3}),
  update:function(bar, fam, idx){
    const ind=bar.querySelector('.nav-ind'), act=bar.querySelectorAll('button')[idx];
    this.dir=null;
    if(!ind) return;
    if(!act){ ind.style.opacity='0'; this.prev=null; return; }
    const X=act.offsetLeft, W=act.offsetWidth;
    ind.style.top=act.offsetTop+'px'; ind.style.height=act.offsetHeight+'px';
    const self=this;
    const apply=function(){ ind.style.width=self.ws.x+'px'; ind.style.transform='translateX('+self.xs.x+'px)'; };
    this.xs.cb=apply; this.ws.cb=apply;
    const p=this.prev;
    if(p && p.fam===fam && !prefersReducedMotion()){
      apply();
      if(p.idx!==idx){ this.dir = idx>p.idx ? 'r' : 'l'; }
      this.xs.to(X); this.ws.to(W);
    } else { this.xs.snap(X); this.ws.snap(W); }
    this.prev={fam:fam, idx:idx};
  }
};

// Glissement horizontal entre les onglets d'une famille (Sport : Seance /
// Programmes / Historique / Stats ; Nutrition : Frigo / Repas / Corps / Stats).
// La vue suit le doigt 1:1 ; au relacher, l'elan decide (projection), la vue
// sort avec la vitesse du geste et la suivante entre dans le meme sens.
// Ignore : champs de saisie, zones defilantes en horizontal, bords de l'ecran
// (geste retour du systeme), fenetres ouvertes, et la seance en cours.
const TabSwipe = (function(){
  const FAM=[
    ['view-sport','view-programmes','view-history','view-stats'],
    ['view-recettes','view-aide-repas','view-nutri-corps','view-nutri-stats']
  ];
  let g=null, busy=false;
  function overlayOpen(){ return Array.prototype.some.call(document.querySelectorAll('.confirm-overlay'), function(o){ return o.style.display==='flex'; }); }
  function blocked(el){
    if(!el || !el.closest) return true;
    if(el.closest('input,textarea,select,[contenteditable="true"],.week-strip,.chart-wrap,.confirm-overlay,#view-onboarding')) return true;
    for(let c=el;c&&c!==document.body;c=c.parentElement){
      if(c.scrollWidth>c.clientWidth+2){ const o=getComputedStyle(c).overflowX; if(o==='auto'||o==='scroll') return true; }
    }
    return false;
  }
  function neighbour(fam, idx, dir){ return fam[idx+dir]!==undefined; }
  function go(fam, idx, dir){
    const btn=document.querySelectorAll('#navbar button')[idx+dir+1];   // +1 : le 1er bouton est « Accueil »
    if(btn){ app._swipeNav=true; btn.click(); app._swipeNav=false; return true; }
    return false;
  }
  function velocity(samples){
    const last=samples[samples.length-1]; let first=last;
    for(let i=samples.length-1;i>=0;i--){ if(last.t-samples[i].t<=100) first=samples[i]; else break; }
    const dt=(last.t-first.t)/1000; return dt>0 ? (last.x-first.x)/dt : 0;
  }
  function settle(view){ view.style.transform=''; view.style.opacity=''; view.style.willChange=''; view.style.animation=''; }
  function springBack(s){
    busy=true;
    const sp=new SpringAnim(s.pos,{response:0.32,damping:0.85,eps:0.3});
    sp.v=velocity(s.samples);
    sp.cb=function(x){ s.view.style.transform='translateX('+x+'px)'; s.view.style.opacity=1-Math.min(Math.abs(x)/s.W,1)*0.6; };
    sp.onRest=function(){ settle(s.view); busy=false; };
    sp.to(0);
  }
  function commit(s, dir, v){
    busy=true;
    const target = dir>0 ? -s.W : s.W;
    const out=new SpringAnim(s.pos,{response:0.3,damping:1,eps:0.6}); out.v=v;
    let done=false;
    const finish=function(){
      if(done) return; done=true; out.drag=true;
      settle(s.view);
      if(!go(s.fam, s.idx, dir)){ busy=false; return; }
      const nv=document.querySelector('.view.active'); if(!nv){ busy=false; return; }
      nv.style.animation='none'; nv.style.willChange='transform,opacity';
      const start = dir>0 ? s.W*0.3 : -s.W*0.3;
      const inn=new SpringAnim(start,{response:0.34,damping:1,eps:0.6}); inn.v=clampN(v*0.25,-1500,1500);
      inn.cb=function(x){ nv.style.transform='translateX('+x+'px)'; nv.style.opacity=1-Math.min(Math.abs(x)/(s.W*0.3),1)*0.7; };
      inn.onRest=function(){ settle(nv); busy=false; };
      inn.cb(start); inn.to(0);
    };
    out.cb=function(x){
      s.view.style.transform='translateX('+x+'px)'; s.view.style.opacity=1-Math.min(Math.abs(x)/s.W,1)*0.6;
      if(Math.abs(target-x)<s.W*0.18) finish();
    };
    out.onRest=finish;
    out.to(target);
  }
  document.addEventListener('touchstart',function(e){
    g=null;
    if(busy||e.touches.length!==1) return;
    const a=document.querySelector('.view.active'); if(!a) return;
    const fam=FAM.filter(function(f){ return f.indexOf(a.id)>=0; })[0];
    if(!fam || overlayOpen() || blocked(e.target)) return;
    const t=e.touches[0];
    if(t.clientX<24 || t.clientX>window.innerWidth-24) return;
    g={x0:t.clientX,y0:t.clientY,fam:fam,idx:fam.indexOf(a.id),view:a,state:'pending',pos:0,W:window.innerWidth,samples:[],tStart:Date.now(),lastDx:0,lastDy:0};
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    if(!g) return;
    const t=e.touches[0]; let dx=t.clientX-g.x0; const dy=t.clientY-g.y0;
    g.lastDx=dx; g.lastDy=dy;
    if(g.state==='pending'){
      if(Math.max(Math.abs(dx),Math.abs(dy))<10) return;           // hysteresis avant de choisir l'axe
      if(Math.abs(dx)>Math.abs(dy)*1.4){
        if(prefersReducedMotion()){ g.state='discrete'; }          // mouvement reduit : pas de suivi, decision a la fin
        else { g.state='drag'; g.x0=t.clientX; dx=0; g.samples=[{t:e.timeStamp,x:0}]; g.view.style.willChange='transform,opacity'; }
      } else { g=null; return; }
    }
    if(g.state==='discrete'){ if(e.cancelable) e.preventDefault(); return; }
    if(g.state==='drag'){
      if(e.cancelable) e.preventDefault();
      const dir=dx<0?1:-1;
      g.pos = neighbour(g.fam,g.idx,dir) ? dx : rubberBand(dx,g.W);
      g.view.style.transform='translateX('+g.pos+'px)';
      g.view.style.opacity=1-Math.min(Math.abs(g.pos)/g.W,1)*0.6;
      g.samples.push({t:e.timeStamp,x:g.pos});
    }
  },{passive:false});
  function end(){
    if(!g) return;
    const s=g; g=null;
    if(s.state==='discrete'){
      if(Math.abs(s.lastDx)>=70 && Math.abs(s.lastDy)<Math.abs(s.lastDx)*0.5 && Date.now()-s.tStart<900){
        const d=s.lastDx<0?1:-1; if(neighbour(s.fam,s.idx,d)) go(s.fam,s.idx,d);
      }
      return;
    }
    if(s.state==='pending') return;
    if(s.state!=='drag') return;
    const v=velocity(s.samples), proj=s.pos+v*0.099, dir=proj<0?1:-1;
    const can = neighbour(s.fam,s.idx,dir) && Math.abs(proj)>s.W*0.35 && (s.pos===0 || (s.pos<0)===(proj<0));
    if(can) commit(s,dir,v); else springBack(s);
  }
  document.addEventListener('touchend',end,{passive:true});
  document.addEventListener('touchcancel',end,{passive:true});
  return {FAM:FAM};
})();

/* ===================== APP ===================== */
/* ---------- SEANCE EXPRESS : catalogue + generateur (fonctions pures) ---------- */
// Niveaux de materiel : 0 = poids du corps, 1 = maison (halteres, elastique, barre de traction, chaise),
// 2 = salle complete. Un exercice de niveau n est propose des que le materiel choisi est >= n.
// Types : L = mouvement lourd (plusieurs muscles), I = isolation, G = gainage chronometre (reps = secondes).
// p = "schema de mouvement" : un seul exercice par schema et par seance (evite deux fois le meme mouvement).
// Les noms sont EXACTEMENT ceux du catalogue (EXERCICE_MUSCLE_GROUPS) pour garder l'historique des charges.
const EXPRESS_GROUPS = [
  {k:'pectoraux', l:'Pectoraux', w:1.3}, {k:'dos', l:'Dos', w:1.4}, {k:'epaules', l:'Épaules', w:1.0},
  {k:'biceps', l:'Biceps', w:0.8}, {k:'triceps', l:'Triceps', w:0.8}, {k:'abdos', l:'Abdos', w:1.2},
  {k:'quadriceps', l:'Quadriceps', w:1.3}, {k:'ischios', l:'Ischios', w:0.9}, {k:'fessiers', l:'Fessiers', w:1.0},
  {k:'mollets', l:'Mollets', w:0.6}
];
const EXPRESS_PRESETS = [
  {l:'Bras', g:['biceps','triceps']},
  {l:'Jambes', g:['quadriceps','ischios','fessiers','mollets']},
  {l:'Haut du corps', g:['pectoraux','dos','epaules','biceps','triceps']},
  {l:'Full body', g:['pectoraux','dos','quadriceps','epaules','abdos']}
];
const EXPRESS_TIERS = [
  {t:2, l:'Salle', hint:'Machines, poulies, barres et haltères.'},
  {t:1, l:'Maison', hint:'Haltères, élastique, barre de traction, chaise.'},
  {t:0, l:'Poids du corps', hint:'Aucun matériel.'}
];
// [nom, groupe, niveau, type, series, reps (ou secondes), repos (s), schema, options ('u' = unilateral)]
const EXPRESS_RAW = [
  // DOS (dont trapezes)
  ['Tractions','dos',1,'L',3,'6-10',120,'tv'],
  ['Tractions assistées (machine)','dos',2,'L',3,'8-10',90,'tv'],
  ['Tirage vertical large','dos',2,'L',4,'8-12',90,'tv'],
  ['Tirage vertical serre','dos',2,'L',3,'8-12',90,'tv'],
  ['Tirage vertical prise neutre','dos',2,'L',3,'8-12',90,'tv'],
  ['Rowing barre','dos',2,'L',4,'6-10',120,'rw'],
  ['Rowing T-bar','dos',2,'L',3,'8-10',90,'rw'],
  ['Rowing poitrine appuyée','dos',2,'L',3,'8-12',90,'rw'],
  ['Rowing haltère unilatéral','dos',1,'L',3,'8-12',75,'rw','u'],
  ['Rowing élastique','dos',1,'L',3,'12-15',60,'rw'],
  ['Tirage horizontal à la poulie basse','dos',2,'L',3,'8-12',90,'th'],
  ['Low row unilateral','dos',2,'L',3,'8-12',75,'th','u'],
  ['Soulevé de terre','dos',2,'L',4,'5-8',150,'dl'],
  ['Pull over poulie haute','dos',2,'I',3,'10-15',60,'po'],
  ['Extension lombaire','dos',2,'I',3,'12-15',60,'lo'],
  ['Superman','dos',0,'I',3,'12-15',45,'lo'],
  ['Shrugs haltères','dos',1,'I',3,'10-15',60,'sh'],
  ['Shrugs barre','dos',2,'I',3,'10-15',60,'sh'],
  // PECTORAUX
  ['Développé couché barre','pectoraux',2,'L',4,'6-10',120,'pf'],
  ['Chestpress','pectoraux',2,'L',3,'8-12',90,'pf'],
  ['Développé incliné haltères','pectoraux',2,'L',3,'8-12',90,'pi'],
  ['Developpe incline barre','pectoraux',2,'L',4,'6-10',120,'pi'],
  ['Chestpress incline','pectoraux',2,'L',3,'8-12',90,'pi'],
  ['Développé couché décliné','pectoraux',2,'L',3,'8-12',90,'pd'],
  ['Pec-deck (butterfly)','pectoraux',2,'I',3,'10-15',60,'fl'],
  ['Écarté couché haltères','pectoraux',2,'I',3,'10-12',60,'fl'],
  ['Ecarte couche poulie vis-a-vis','pectoraux',2,'I',3,'10-15',60,'fl'],
  ['Pompes','pectoraux',0,'L',3,'10-20',60,'pu'],
  ['Pompes larges','pectoraux',0,'L',3,'10-15',60,'pu'],
  ['Pompes genoux','pectoraux',0,'L',3,'12-15',60,'pu'],
  // EPAULES
  ['Développé militaire','epaules',2,'L',4,'6-10',120,'dm'],
  ['Développé militaire haltères','epaules',1,'L',3,'8-12',90,'dm'],
  ['Développé Arnold','epaules',1,'L',3,'8-12',75,'dm'],
  ['Élévation latérale haltères','epaules',1,'I',3,'12-15',45,'el'],
  ['Élévation latérale à la poulie','epaules',2,'I',3,'12-15',45,'el','u'],
  ['Élévation frontale haltères','epaules',1,'I',3,'10-12',45,'ef'],
  ['Oiseau (élévations arrière)','epaules',1,'I',3,'12-15',45,'ob'],
  ['Oiseau à la machine','epaules',2,'I',3,'12-15',45,'ob'],
  ['Face pull à la poulie','epaules',2,'I',3,'12-15',45,'fp'],
  ['Elevations assis 3D halteres','epaules',1,'I',3,'12',45,'e3'],
  // BICEPS
  ['Curl barre debout','biceps',2,'I',3,'8-12',60,'cb'],
  ['Curl haltères alterné','biceps',1,'I',3,'10-12',60,'cd'],
  ['Curl marteau','biceps',1,'I',3,'10-12',60,'cm'],
  ['Curl à la corde (poulie, prise marteau)','biceps',2,'I',3,'10-15',60,'cm'],
  ['Curl incliné haltères','biceps',2,'I',3,'10-12',60,'ci'],
  ['Biceps curl pupitre','biceps',2,'I',3,'10-12',60,'cp'],
  ['Curl poulie basse prise serrée','biceps',2,'I',3,'10-15',60,'cl'],
  ['Curl poulie haute unilatéral (curl araignée)','biceps',2,'I',3,'10-15',45,'cs','u'],
  // TRICEPS
  ['Extension triceps à la poulie','triceps',2,'I',3,'10-15',60,'ep'],
  ['Barre au front (skull crusher)','triceps',2,'I',3,'8-12',75,'sk'],
  ['Dips sur banc','triceps',0,'I',3,'10-15',60,'dp'],
  ['Dips machine triceps','triceps',2,'L',3,'8-12',75,'dp'],
  ['Développé couché prise serrée','triceps',2,'L',3,'6-10',90,'pg'],
  ['Extension triceps nuque haltère','triceps',1,'I',3,'10-12',60,'en'],
  ['Extension triceps à un bras à la poulie','triceps',2,'I',3,'10-15',45,'e1','u'],
  // QUADRICEPS
  ['Squat','quadriceps',2,'L',4,'6-10',150,'sq'],
  ['Front squat','quadriceps',2,'L',3,'6-10',120,'sq'],
  ['Squat gobelet','quadriceps',1,'L',3,'10-12',75,'sq'],
  ['Squat guide ou hack squat','quadriceps',2,'L',3,'8-12',90,'sq'],
  ['Presse à cuisses','quadriceps',2,'L',4,'10-12',90,'pr'],
  ['Fentes arrière avec haltères','quadriceps',1,'L',3,'10',75,'fe','u'],
  ['Fentes','quadriceps',0,'L',3,'12',60,'fe','u'],
  ['Squats bulgares','quadriceps',1,'L',3,'8-10',75,'bu','u'],
  ['Step-up haltères','quadriceps',1,'L',3,'10',60,'su','u'],
  ['Leg extension','quadriceps',2,'I',3,'12-15',60,'le'],
  ['Squats sautés','quadriceps',0,'L',3,'12',45,'sj'],
  // ISCHIOS
  ['Soulevé de terre roumain','ischios',2,'L',4,'8-10',120,'rd'],
  ['Soulevé de terre jambes tendues','ischios',1,'L',3,'10-12',90,'rd'],
  ['Leg curl couche','ischios',2,'I',3,'10-12',75,'lc'],
  // FESSIERS
  ['Hip thrust','fessiers',2,'L',4,'8-12',90,'ht'],
  ['Hip thrust unilatéral','fessiers',2,'L',3,'10',75,'ht','u'],
  ['Squats sumo','fessiers',1,'L',3,'12',75,'ss'],
  ['Kettlebell swing','fessiers',1,'L',4,'15',60,'ks'],
  ['Pont fessier au sol','fessiers',0,'I',3,'15',45,'pf2'],
  ['Extension de hanche au sol (fire hydrant)','fessiers',0,'I',3,'15',30,'fh','u'],
  ['Abduction de hanche debout (élastique)','fessiers',1,'I',3,'15-20',30,'ab','u'],
  // MOLLETS
  ['Mollets debout','mollets',0,'I',4,'15-20',45,'md'],
  ['Mollets assis','mollets',2,'I',4,'12-15',45,'ma'],
  ['Mollets à la presse à cuisses','mollets',2,'I',4,'12-15',45,'mp'],
  ['Mollet unilatéral haltère','mollets',1,'I',3,'15',30,'mu','u'],
  // ABDOS
  ['Crunch','abdos',0,'I',3,'15-20',30,'cr'],
  ['Crunchs bicyclette','abdos',0,'I',3,'20',30,'bi'],
  ['Relevés de jambes','abdos',0,'I',3,'12-15',45,'rj'],
  ['Reverse crunch','abdos',0,'I',3,'12-15',30,'rc'],
  ['Relevé de jambes suspendu','abdos',1,'I',3,'10-12',60,'rj'],
  ['Gainage dynamique (planche avec touches d\'épaule)','abdos',0,'I',3,'12',30,'gd'],
  ['Gainage avec rotation','abdos',0,'I',3,'12',30,'gr','u'],
  ['Rotation russe (russian twist)','abdos',0,'I',3,'20',30,'rr'],
  ['Dead bug','abdos',0,'I',3,'10-12',30,'db'],
  ['Bird-dog','abdos',0,'I',3,'10',30,'bd','u'],
  ['Roulette abdominale (ab wheel)','abdos',1,'I',3,'10',60,'aw'],
  ['Pallof press','abdos',1,'I',3,'12',45,'pa','u'],
  ['Crunch à la poulie haute','abdos',2,'I',3,'12-15',60,'cp'],
  ['Planche','abdos',0,'G',3,'40',30,'pl'],
  ['Planche latérale','abdos',0,'G',3,'30',30,'pll','u']
];
const EXPRESS_CATALOG = EXPRESS_RAW.map(r=>({nom:r[0], g:r[1], tier:r[2], type:r[3], sets:r[4], reps:r[5], rest:r[6], p:r[7], uni:r[8]==='u', timed:r[3]==='G'}));

function expressRepsAvg(r){
  const m = String(r).match(/\d+/g); if(!m) return 10;
  const a = m.map(Number); return a.length>1 ? (a[0]+a[1])/2 : a[0];
}
// Temps d'un temps de travail pour UNE serie (secondes) : 3 s par repetition, 4 s de mise en place ; unilateral = deux cotes.
function expressSetWork(e){
  const per = e.timed ? expressRepsAvg(e.reps) : expressRepsAvg(e.reps)*3;
  return (e.uni ? per*2+6 : per) + 4;
}
function expressExTime(e){ return Math.round(e.sets*expressSetWork(e) + (e.sets-1)*e.rest + 20); }
// Duree d'une liste d'exercices ; un exercice marque `superset` s'enchaine avec le suivant (un seul repos par tour).
function expressPlanTime(plan){
  let t = 0;
  for(let i=0;i<plan.length;i++){
    const e = plan[i], nx = plan[i+1];
    if(e.superset && nx){
      const s = Math.max(e.sets, nx.sets);
      t += Math.round(s*(expressSetWork(e)+expressSetWork(nx)) + (s-1)*Math.max(e.rest,nx.rest) + 30);
      i++;
    } else t += expressExTime(e);
  }
  return t;
}
function expressRng(seed){
  let a = seed>>>0;
  return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a>>>15, 1|a); t = t + Math.imul(t ^ t>>>7, 61|t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; };
}
// opts : {duree (min), groupes [cles], tier (0..2), seed, recent (Set de noms), supersets (bool)}
// -> {plan [{nom,g,type,sets,reps,rest,uni,timed,superset}], total (s), reserve (s), notes []}
function expressGenerate(opts){
  const rnd = expressRng(opts.seed||1);
  const recent = opts.recent || new Set();
  const reserve = opts.duree>=30 ? 180 : 0;            // echauffement pour les seances d'au moins 30 min
  const B = opts.duree*60 - reserve;
  const gDefs = EXPRESS_GROUPS.filter(g=>opts.groupes.includes(g.k));
  const pool = {}, cnt = {}, closed = new Set(), plan = [];
  const usedPat = new Set(), usedNom = new Set();
  gDefs.forEach(g=>{ pool[g.k] = EXPRESS_CATALOG.filter(e=>e.g===g.k && e.tier<=opts.tier); cnt[g.k] = 0; });
  const score = (e, g)=>{
    let s = rnd();
    const nL = plan.filter(x=>x.g===g.k && x.type==='L').length;
    if(cnt[g.k]===0 && e.type==='L') s += 2.5;
    if(cnt[g.k]>=1 && e.type!=='L' && nL>=1) s += 1;
    if(e.type==='L' && nL===1 && g.w>=1.0) s += 1.6;   // gros groupes : deux mouvements lourds (ex. tirage vertical + rowing)
    if(e.type==='L' && nL>=2) s -= 1.5;
    if(e.timed && !plan.some(x=>x.g===g.k && x.timed) && cnt[g.k]>=1) s += 0.8;
    if(opts.tier===2 && e.tier<2 && e.type==='L') s -= 0.8;   // en salle : les mouvements lourds de salle d'abord
    if(recent.has(e.nom)) s -= 1.2;
    return s;
  };
  const total = ()=>expressPlanTime(plan);
  const fill = ()=>{
    for(let guard=0; guard<60; guard++){
      const open = gDefs.filter(g=>!closed.has(g.k));
      if(!open.length) break;
      open.sort((a,b)=> (cnt[a.k]/a.w)-(cnt[b.k]/b.w) || b.w-a.w);
      const g = open[0];
      const strict = pool[g.k].filter(e=>!usedNom.has(e.nom) && !usedPat.has(e.p));
      const room = B*1.06 - total();
      const fit = strict.filter(e=>expressExTime(e) <= room);
      if(!fit.length){ closed.add(g.k); continue; }
      let best = null, bs = -1e9;
      fit.forEach(e=>{ const s = score(e,g); if(s>bs){ bs = s; best = e; } });
      plan.push(Object.assign({}, best, {superset:false}));
      cnt[g.k]++; usedNom.add(best.nom); usedPat.add(best.p);
    }
  };
  const pair = ()=>{
    plan.forEach(e=>{ e.superset = false; });
    if(!opts.supersets) return;
    const bi = plan.findIndex(e=>e.g==='biceps' && e.type==='I'), tr = plan.findIndex(e=>e.g==='triceps' && e.type==='I');
    if(bi<0 || tr<0) return;
    const t = plan.splice(tr,1)[0];
    const b = plan.findIndex(e=>e.g==='biceps' && e.type==='I');
    plan.splice(b+1,0,t);
    plan[b].superset = true;
  };
  fill();
  // tri : lourds d'abord, puis isolations, puis gainages ; groupes les plus gros en tete
  const rank = e=> e.type==='L'?0 : (e.timed?2:1);
  const gi = e=> gDefs.findIndex(g=>g.k===e.g);
  const sortPlan = ()=>{
    const idx = new Map(plan.map((e,i)=>[e,i]));
    plan.sort((a,b)=> rank(a)-rank(b) || (gDefs[gi(b)].w - gDefs[gi(a)].w) || idx.get(a)-idx.get(b));
  };
  sortPlan(); pair();
  // le superset libere du temps : on retente d'ajouter des exercices
  if(opts.supersets && plan.some(e=>e.superset)){
    closed.clear(); fill(); sortPlan(); pair();
  }
  const notes = [];
  gDefs.forEach(g=>{
    if(!pool[g.k].length) notes.push(g.l+' : aucun exercice avec ce matériel.');
    else if(!cnt[g.k]) notes.push(g.l+' : pas assez de temps pour ce muscle.');
    else if(pool[g.k].length<3) notes.push(g.l+' : peu d’exercices avec ce matériel, séance répétitive.');
  });
  const tot = total();
  if(plan.length && (tot+reserve) < opts.duree*60*0.75) notes.push('Séance de '+Math.round((tot+reserve)/60)+' min seulement : pas assez d’exercices pour ces muscles avec ce matériel.');
  return {plan, total: tot, reserve, notes};
}
// Alternatives pour remplacer l'exercice i de la liste (meme groupe, meme materiel, schema pas deja utilise).
function expressAlternatives(plan, i, tier, recent){
  const cur = plan[i];
  const names = new Set(plan.map(e=>e.nom));
  const pats = new Set(plan.filter((e,j)=>j!==i).map(e=>e.p));
  return EXPRESS_CATALOG.filter(e=>e.g===cur.g && e.tier<=tier && !names.has(e.nom) && !pats.has(e.p) && (e.type==='L')===(cur.type==='L') && e.timed===cur.timed);
}

const app = {
  db: null,
  currentLog: null,
  // Non-null uniquement pendant l'edition de la DEFINITION d'une seance
  // perso (cf. editProgramSeance) -- {programId, numero, nom}. Reutilise
  // l'ecran/l'etat de Musculation libre (this.currentLog) pour la
  // composition d'exercices, mais bascule saveSeance() vers une sauvegarde
  // dans this.db.programmesPerso au lieu d'un log date dans this.db.seances.
  _editingProgramSeance: null,
  restTimer: null,
  _audioCtx: null,
  _fmtTimer: null,

  /* ---------- NAVBAR CONTEXTUEL ---------- */
  // La barre du bas change de contenu selon la famille d'ecrans dans
  // laquelle on se trouve (Sport / Nutrition / racine), comme dans le
  // prototype. viewId est un id du type 'view-sport', 'view-recettes', etc.
  renderNavbar(viewId){
    const bar = document.getElementById('navbar');
    if(!bar) return;
    document.body.classList.toggle('focus-session', viewId==='view-log' || viewId==='view-course-run');
    let items;
    if(NAV_SPORT_FAMILY.includes(viewId)){
      items = [
        {onclick:"nav.toHome()", active:false, label:'Accueil', icon:SVG_HOME},
        {onclick:"nav.toSport()", active: viewId==='view-sport' || viewId==='view-course', label:'Sport', icon:SVG_DUMBBELL},
        {onclick:"nav.push('view-programmes'); app.renderProgrammesVisibilite();", active: viewId==='view-programmes', label:'Programmes', icon:SVG_CLIPBOARD},
        {onclick:"nav.push('view-history'); app.renderHistory();", active: viewId==='view-history', label:'Historique', icon:SVG_CLOCK},
        {onclick:"nav.push('view-stats'); app.renderStats();", active: viewId==='view-stats', label:'Stats', icon:SVG_BARS},
      ];
    } else if(NAV_NUTRITION_FAMILY.includes(viewId)){
      items = [
        {onclick:"nav.toHome()", active:false, label:'Accueil', icon:SVG_HOME},
        {onclick:"nav.push('view-recettes'); app.renderRecettes();", active: viewId==='view-recettes', label:'Frigo', icon:SVG_FRIDGE},
        {onclick:"nav.push('view-aide-repas'); app.renderAideRepas();", active: viewId==='view-aide-repas', label:'Repas', icon:SVG_CART},
        {onclick:"nav.push('view-nutri-corps'); app.renderNutriCorps();", active: viewId==='view-nutri-corps', label:'Corps', icon:SVG_SCALE},
        {onclick:"nav.push('view-nutri-stats'); app.renderNutriStats();", active: viewId==='view-nutri-stats', label:'Stats', icon:SVG_BARS},
      ];
    } else {
      items = [
        {onclick:"nav.tab('home')", active: viewId==='view-home', label:'Accueil', icon:SVG_HOME, view:'home'},
        {onclick:"nav.tab('sport')", active:false, label:'Sport', icon:SVG_DUMBBELL, view:'sport'},
        {onclick:"nav.tab('nutrition')", active:false, label:'Nutrition', icon:SVG_RINGS, view:'nutrition'},
        {onclick:"nav.tab('settings')", active: viewId==='view-settings', label:'Réglages', icon:SVG_GEAR, view:'settings'},
      ];
    }
    // La navbar est fixe et rendue hors de tout conteneur de vue -- sans ce
    // toggle, le bouton actif (var(--accent) dans .navbar button.active)
    // reste toujours sur le vert par defaut de :root, meme dans la famille
    // Nutrition (violet). C'est ce qui faisait passer le bouton actif au
    // vert au lieu du violet en Nutrition.
    bar.classList.toggle('ctx-nutrition', NAV_NUTRITION_FAMILY.includes(viewId));
    bar.innerHTML = '<span class="nav-ind" aria-hidden="true"></span>' + items.map(it=>`<button ${it.view?`data-view="${it.view}"`:''} class="${it.active?'active':''}" onclick="${it.onclick}">${it.icon}${it.label}</button>`).join('');
    const _fam = NAV_SPORT_FAMILY.includes(viewId) ? 'sport' : (NAV_NUTRITION_FAMILY.includes(viewId) ? 'nutri' : 'root');
    NavMotion.update(bar, _fam, items.findIndex(it=>it.active));
    // Glissement directionnel de la vue (tap sur un onglet) ; le geste de glissement gere deja le sien.
    if(NavMotion.dir && !this._swipeNav && !prefersReducedMotion()){
      const _v = document.getElementById(viewId);
      if(_v){ _v.classList.remove('slide-r','slide-l'); void _v.offsetWidth; _v.classList.add('slide-'+NavMotion.dir);
        _v.addEventListener('animationend', function _h(){ _v.classList.remove('slide-r','slide-l'); _v.removeEventListener('animationend', _h); }); }
    }
  },

  /* ---------- HOME ---------- */
  renderHome(){
    document.getElementById('home-date').textContent = fmtDateHuman(todayISO());
    this.renderHomeNutrition();
    this.renderHomeHero();
    this.renderHomeGreeting();
  },
  /* ---------- PHRASE D'ACCUEIL PERSONNALISEE ---------- */
  // Prenom (facultatif) + phrase du jour : contextuelle (donnees reelles du
  // journal : seance faite, jours sans seance, record, semaine en cours,
  // proteines restantes le soir) ou tournante (motivante / un peu
  // philosophique). Stable sur la journee (graine = jour) pour ne pas
  // changer a chaque ouverture. Jamais de phrase culpabilisante ni
  // d'affirmation non verifiee.
  _heroCtx: null,
  setPrenom(v){
    const n = String(v||'').trim().slice(0,20);
    this.db.settings.prenom = n;
    this.db.settings.prenomRefuse = !n;
    if(!saveDBOrWarn(this.db)) return;
    const f = document.getElementById('set-prenom'); if(f && f.value!==n) f.value = n;
    this.renderHomeGreeting();
  },
  askPrenom(){
    showPrompt('Comment dois-je t’appeler ?', 'Ton prénom', v=>this.setPrenom(v));
  },
  renderHomeGreeting(){
    const hi = document.getElementById('home-hi'), tg = document.getElementById('home-tagline');
    if(!hi || !tg) return;
    const st = this.db.settings, n = (st.prenom||'').trim(), h = new Date().getHours();
    hi.textContent = (h>=18 ? 'Bonsoir' : 'Bonjour') + (n ? ' '+n : '');
    // Prenom non renseigne : on le propose sur l'accueil pendant 3 jours
    // seulement (puis plus rien, il reste regle dans Reglages > Toi).
    if(!n && !st.prenomRefuse && st.onboardingVu){
      const today = todayISO();
      if(st.prenomVuDate!==today){ st.prenomVuDate = today; st.prenomVu = (st.prenomVu||0)+1; saveDBOrWarn(this.db); }
      if((st.prenomVu||0)<=3){
        tg.innerHTML = '<button type="button" class="link tag-ask" onclick="app.askPrenom()">Comment dois-je t’appeler ? <span aria-hidden="true">›</span></button>';
        return;
      }
    }
    tg.textContent = this.homePhrase();
  },
  homePhrase(){
    const st = this.db.settings;
    const now = new Date(), h = now.getHours(), today = todayISO();
    const dayNum = Math.floor((Date.now() - now.getTimezoneOffset()*60000)/86400000);
    const isoL = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const logs = (this.db.seances||[]).filter(l=>l.date);
    const dates = [...new Set(logs.map(l=>l.date))].sort();
    const lastDate = dates.length ? dates[dates.length-1] : null;
    const nj = lastDate ? Math.max(0, Math.round((new Date(today+'T12:00:00') - new Date(lastDate+'T12:00:00'))/86400000)) : null;
    const d0 = new Date(today+'T12:00:00'); d0.setDate(d0.getDate() - ((d0.getDay()+6)%7));
    const weekStart = isoL(d0);
    const weekCount = dates.filter(d=>d>=weekStart && d<=today).length;
    // Record : une charge max sur la derniere seance (< 3 j) superieure a tout l'historique anterieur du meme exercice.
    let record = null;
    if(lastDate && nj<=2){
      const maxOf = (list, name) => { let m=null; list.forEach(l=>(l.exercices||[]).forEach(e=>{ if(e.exercice!==name) return; (e.series||[]).forEach(x=>{ const w=Number(x.poids); if(isFinite(w) && w>0 && (m===null||w>m)) m=w; }); })); return m; };
      const lastLogs = logs.filter(l=>l.date===lastDate), before = logs.filter(l=>l.date<lastDate);
      const names = new Set(); lastLogs.forEach(l=>(l.exercices||[]).forEach(e=>names.add(e.exercice)));
      names.forEach(name=>{
        const cur = maxOf(lastLogs, name), prev = maxOf(before, name);
        if(cur!==null && prev!==null && cur>prev && (!record || cur-prev>record.gain)) record = {exo:name, poids:cur, gain:cur-prev};
      });
    }
    const kg = x => String(Math.round(x*10)/10).replace('.', ',');
    const C = [];
    if(!logs.length) C.push([8, `Bienvenue. La première séance est la plus importante : lance-toi, le reste suivra.`]);
    if(lastDate===today){
      C.push([10, `Séance faite. Mange bien, dors bien : c’est là que tu progresses.`]);
      C.push([10, `Bien joué. Le plus dur est fait, laisse maintenant le corps récupérer.`]);
    }
    if(record) C.push([lastDate===today?11:9, `Nouveau record : ${record.exo}, ${kg(record.poids)} kg. La progression, c’est ça.`]);
    if(logs.length && nj>=3){
      C.push([8, `Ça fait ${nj} jours. Une séance courte vaut mieux que zéro.`]);
      C.push([8, `${nj} jours sans séance. Reprends en douceur : l’important, c’est de revenir.`]);
    }
    if(weekCount>=2 && lastDate!==today) C.push([7, `${weekCount} séances cette semaine. Continue sur ta lancée.`]);
    if(h<12 && this._heroCtx && lastDate!==today) C.push([6, `Ta séance « ${this._heroCtx.seance} » t’attend. On s’y met ?`]);
    if(h>=18){
      const pf = calculNutritionProfil();
      const ent = this.db.journalAlimentaire.filter(e=>e.date===today);
      if(pf && pf.macros && pf.macros.proteines>0 && ent.length){
        const rest = Math.round(pf.macros.proteines - ent.reduce((a,e)=>a+(Number(e.prot)||0),0));
        if(rest>=20) C.push([5, `Dernière ligne droite. Il te reste ${rest} g de protéines pour finir la journée.`]);
      }
    }
    const PHILO = [
      'Ce que tu soulèves, c’est surtout toi-même.',
      'La barre ne ment jamais : elle pèse exactement ce qu’elle pèse.',
      'On ne bat pas les autres, on bat le toi d’hier.',
      'Le corps apprend ce qu’on lui répète. Répète ce que tu veux devenir.',
      'La discipline est une liberté qu’on s’offre à l’avance.',
      'Le muscle se construit pendant le repos, comme les idées pendant le silence.',
      'Chaque répétition est un petit vote pour la personne que tu veux être.',
      'Progresser, c’est accepter d’être moyen avant d’être bon.',
      'Le plateau n’est pas un mur, c’est un virage.',
      'On ne trouve pas le temps de s’entraîner : on le décide.',
      `La fatigue de l’effort passe, le regret de ne pas l’avoir fait reste.`,
      'La force n’est pas un don, c’est une habitude qui a duré.'
    ];
    const GENERIC = [
      `C’est la répétition qui construit, pas l’inspiration.`,
      `La régularité bat l’intensité.`,
      'Pas envie ? Fais juste l’échauffement. Le reste suit souvent tout seul.',
      'Une séance moyenne vaut mieux qu’une séance parfaite jamais faite.',
      'Mange assez, dors assez, reviens régulièrement : le reste n’est que détail.',
      'Les petits progrès, accumulés, font les grands changements.',
      'Mieux vaut 20 minutes aujourd’hui qu’une heure « un jour ».',
      `Aujourd’hui compte autant que n’importe quel autre jour.`
    ];
    const top = C.length ? Math.max(...C.map(x=>x[0])) : 0;
    // Un jour sur trois, une phrase "philosophique" (sauf quand il y a quelque chose a feliciter).
    if(top<9 && dayNum%3===0) return PHILO[Math.floor(dayNum/3)%PHILO.length];
    if(top>0){ const tier = C.filter(x=>x[0]===top); return tier[dayNum%tier.length][1]; }
    return GENERIC[dayNum%GENERIC.length];
  },

  /* ---------- PRESENTATION D'ACCUEIL (onboarding) ---------- */
  // Affichee automatiquement une seule fois (cf. le check au boot dans
  // DOMContentLoaded) via maybeShowOnboarding(), ou volontairement depuis
  // Reglages via openOnboarding() (qui ne touche pas au drapeau "deja vue").
  // _obIdx est de l'etat ephemere de navigation entre les diapos, pas des
  // donnees a persister -- il n'a rien a faire dans this.db.
  _obIdx: 0,
  maybeShowOnboarding(){
    if(!this.db.settings.onboardingVu) this.openOnboarding();
  },
  openOnboarding(){
    this._obIdx = 0;
    this.renderOnboardingTrack();
    nav.push('view-onboarding');
  },
  renderOnboardingTrack(){
    document.getElementById('ob-track').innerHTML = ONBOARDING_SLIDES.map(s => `
      <div class="ob-slide" style="--slide-grad:${s.grad};--slide-glow:${s.glow};--slide-accent:${s.accent};">
        <div class="ob-icon">${s.icon}</div>
        ${s.tag ? `<div class="ob-tag">${escapeHtml(s.tag)}</div>` : ''}
        <h1>${escapeHtml(s.title)}</h1>
        ${s.text ? `<p>${escapeHtml(s.text)}</p>` : ''}
      </div>
    `).join('');
    document.getElementById('ob-dots').innerHTML = ONBOARDING_SLIDES.map((_,i) =>
      `<span onclick="app.onboardingGoTo(${i})"></span>`).join('');
    this.renderOnboardingState();
  },
  renderOnboardingState(){
    document.getElementById('ob-track').style.transform = `translateX(-${this._obIdx*100}%)`;
    [...document.getElementById('ob-dots').children].forEach((d,i)=>d.classList.toggle('active', i===this._obIdx));
    const last = this._obIdx === ONBOARDING_SLIDES.length-1;
    document.getElementById('ob-next-btn').textContent = last ? 'Commencer' : 'Suivant';
    document.getElementById('ob-skip-btn').style.visibility = last ? 'hidden' : 'visible';
  },
  onboardingGoTo(i){
    this._obIdx = Math.max(0, Math.min(ONBOARDING_SLIDES.length-1, i));
    this.renderOnboardingState();
  },
  onboardingNext(){
    if(this._obIdx === ONBOARDING_SLIDES.length-1){ this.closeOnboarding(); return; }
    this.onboardingGoTo(this._obIdx+1);
  },
  // Ferme la presentation ET marque "deja vue" pour qu'elle ne se relance
  // plus jamais automatiquement au demarrage -- que la fermeture vienne du
  // bouton "Passer", du bouton final "Commencer", ou (filet de securite)
  // d'une navigation via nav.back()/nav.tab() pendant qu'elle est ouverte.
  closeOnboarding(){
    this.db.settings.onboardingVu = true;
    saveDBOrWarn(this.db);
    nav.back();
  },
  // Programmes reels (hors cardio libre) qui doivent apparaitre sur l'ecran
  // Sport et dans la suggestion "prochaine seance" — UNIQUEMENT ceux
  // explicitement coches dans Reglages > Mes programmes (logique
  // d'inclusion : rien ne s'affiche par defaut, hormis Force Cardio).
  // L'historique/records ne passent PAS par cette liste (PROGRAMS.find
  // direct ailleurs) : une seance deja loguee avec un programme non coche
  // reste consultable normalement.
  visiblePrograms(){
    const visibles = new Set(this.db.settings.programmesVisibles||[]);
    return PROGRAMS.filter(p=>p.id!==FREE_CARDIO_PROGRAM_ID && p.id!==FREE_MUSCU_PROGRAM_ID && visibles.has(p.id));
  },
  /* ---------- SPORT (hub : programmes + activité récente + accès historique/stats) ---------- */
  renderSport(){
    this.renderSportQuickstats();
    this.renderCheckin();
    const wrap = document.getElementById('sport-programs');
    const realPrograms = this.visiblePrograms();
    wrap.innerHTML = realPrograms.map(p=>{
      const {numero, seance} = this.nextSeanceInfo(p.id);
      const isCardio = seance.type==='cardio';
      const catClass = categorieClass(p.categorie);
      const catLabel = categorieLabel(p.categorie);
      return `<div class="tile tile-prog" onclick="app.goSeanceList('${p.id}')">
        <div class="tile-icon ${catClass}">${seanceIconSVG(isCardio)}</div>
        ${catLabel?`<div class="tile-cat ${catClass}">${escapeHtml(catLabel)}</div>`:''}
        <div class="tile-name">${escapeHtml(p.nom)}</div>
        <div class="tile-meta">${p.seances.length} séances${p.niveau?' · '+escapeHtml(p.niveau):''}</div>
        <div class="tile-next">Séance ${numero} — ${escapeHtml(seance.nom)}</div>
      </div>`;
    }).join('') + `<div class="tile tile-cardio-libre" onclick="app.startCardioLibre()">
      <div class="tile-icon">${SVG_HEART}</div>
      <div class="tile-name">Cardio libre</div>
      <div class="tile-meta">Marche, vélo... hors séance</div>
      <div class="tile-next">Commencer ›</div>
    </div>` + `<div class="tile tile-cardio-libre" onclick="app.startMusculationLibre()">
      <div class="tile-icon">${SVG_DUMBBELL}</div>
      <div class="tile-name">Musculation libre</div>
      <div class="tile-meta">Compose ta séance, exercice par exercice</div>
      <div class="tile-next">Commencer ›</div>
    </div>`;
    const recent = this.db.seances.slice().sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0)).slice(0,5);
    const rc = document.getElementById('sport-recent');
    if(!recent.length){ rc.innerHTML = '<p class="empty">Aucune séance enregistrée pour l\'instant. Commence par en noter une !</p>'; }
    else {
      rc.innerHTML = `<div class="activity-card">` + recent.map(l=>{
        const p = PROGRAMS.find(pp=>pp.id===l.programmeId);
        const s = p.seances.find(ss=>ss.numero===l.seanceNumero);
        const isCardio = s.type==='cardio';
        const label = l.programmeId===FREE_CARDIO_PROGRAM_ID ? (l.course ? 'Course à pied · niveau '+l.course.niveau : 'Cardio libre') : (l.programmeId===FREE_MUSCU_PROGRAM_ID ? (l.seanceNumero===2 ? 'Test de max' : 'Musculation libre') : (escapeHtml(p.nom)+' — Séance '+l.seanceNumero));
        const dur = computeDureeTotaleMin(l, s);
        const parts = [isCardio ? 'Cardio' : ((s.exercices?.length||0)+' exercices')];
        if(dur) parts.push(dur+' min');
        return `<div class="activity-row" onclick="app.openLog('${l.programmeId}',${l.seanceNumero},'${l.date}')">
          <div class="a-icon ${isCardio?'cardio':'muscu'}">${seanceIconSVG(isCardio)}</div>
          <div class="meta"><div class="t1">${label}</div><div class="t2">${relativeDateLabel(l.date)} · ${parts.join(' · ')}</div></div>
          <div class="chev">›</div>
        </div>`;
      }).join('') + `</div>`;
    }
  },
  renderSportQuickstats(){
    const el = document.getElementById('sport-quickstats');
    if(!el) return;
    const q = computeSportQuickstats();
    el.innerHTML = `
      <div class="qs"><div class="v">${q.totalSeances}</div><div class="l">Séances</div></div>
      <div class="qs"><div class="v">${q.totalVolume>=10000 ? (q.totalVolume/1000).toLocaleString('fr-FR',{maximumFractionDigits:1})+' t' : q.totalVolume.toLocaleString('fr-FR')}</div><div class="l">${q.totalVolume>=10000 ? 'Volume total' : 'Volume (kg)'}</div></div>
      <div class="qs"><div class="v">${q.seancesThisWeek}</div><div class="l">7 derniers jours</div></div>
      <div class="qs ${q.progressionPct!=null && q.progressionPct>=0 ? 'accent' : 'neutral'}"><div class="v">${q.progressionPct!=null ? (q.progressionPct>=0?'+':'')+q.progressionPct+'%' : '—'}</div><div class="l">${q.curVol===0 && q.prevVol>0 ? 'Rien cette semaine' : 'Volume vs sem. préc.'}</div></div>
    `;
  },
  /* ---------- CHECK-IN QUOTIDIEN (sommeil/energie/courbatures) ---------- */
  // Une entree par jour (upsert par date dans this.db.checkins), purement
  // indicative : donne une suggestion d'intensite de seance, ne bloque
  // jamais l'acces a une seance ni ne modifie les exercices/poids proposes.
  todayCheckin(){
    const today = todayISO();
    return this.db.checkins.find(c=>c.date===today) || null;
  },
  checkinScore(c){
    // Chaque champ note 1 (mauvais) a 3 (bon) -- courbatures est inversee
    // (3 = aucune courbature = bon signal). Total de 3 a 9.
    // Correctif dec. 2026 : la valeur stockee vaut deja 3 pour « Aucune » (bon signal) ;
    // l'ancienne formule (4 - courbatures) comptait des courbatures fortes comme un bon point.
    return c.sommeil + c.energie + c.courbatures;
  },
  checkinRecommendation(c){
    const score = this.checkinScore(c);
    if(score <= 5) return {label:'Séance allégée conseillée', detail:'Récupération pas optimale — baisse un peu les charges ou les volumes aujourd\'hui, mieux vaut une séance propre qu\'une séance à tout prix.', tone:'low'};
    if(score >= 8) return {label:'Pleine forme', detail:'Bons signaux sur toute la ligne — c\'est le bon jour pour viser une charge ou une performance.', tone:'high'};
    return {label:'Séance normale', detail:'Rien de particulier à signaler, pars sur ta séance prévue.', tone:'mid'};
  },
  renderCheckin(){
    const el = document.getElementById('sport-checkin');
    if(!el) return;
    const c = this.todayCheckin();
    if(!c){
      el.innerHTML = `<div class="card checkin-card" onclick="app.openCheckinForm()" style="cursor:pointer;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="font-size:22px;">🙋</div>
          <div style="flex:1;">
            <div style="font-weight:800;">Comment tu te sens aujourd'hui ?</div>
            <div class="small-note" style="margin:2px 0 0;">Check-in de 10 s pour adapter ta séance</div>
          </div>
          <div class="chev">›</div>
        </div>
      </div>`;
      return;
    }
    const rec = this.checkinRecommendation(c);
    el.innerHTML = `<div class="card checkin-card checkin-${rec.tone}" onclick="app.openCheckinForm()" style="cursor:pointer;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div style="font-size:22px;">${rec.tone==='low'?'🪫':(rec.tone==='high'?'🔋':'✅')}</div>
        <div style="flex:1;">
          <div style="font-weight:800;">${escapeHtml(rec.label)}</div>
          <div class="small-note" style="margin:2px 0 0;">${escapeHtml(rec.detail)}</div>
        </div>
        <div class="chev">›</div>
      </div>
    </div>`;
  },
  openCheckinForm(){
    const existing = this.todayCheckin();
    this._checkinDraft = existing ? Object.assign({}, existing) : {date: todayISO(), sommeil:2, energie:2, courbatures:2};
    this.renderCheckinForm();
    document.getElementById('checkin-overlay').style.display = 'flex';
  },
  closeCheckinForm(){
    document.getElementById('checkin-overlay').style.display = 'none';
    this._checkinDraft = null;
  },
  setCheckinField(field, val){
    if(!this._checkinDraft) return;
    this._checkinDraft[field] = val;
    this.renderCheckinForm();
  },
  renderCheckinForm(){
    const d = this._checkinDraft; if(!d) return;
    const row = (field, label, opts)=>`
      <div class="field"><label>${label}</label>
      <div class="pill-row">${opts.map((o,i)=>`<button type="button" class="pill ${d[field]===i+1?'active':''}" onclick="app.setCheckinField('${field}',${i+1})">${o}</button>`).join('')}</div></div>`;
    const rec = this.checkinRecommendation(d);
    document.getElementById('checkin-form-body').innerHTML = `
      ${row('sommeil','😴 Sommeil', ['Mauvais','Moyen','Bon'])}
      ${row('energie','⚡ Énergie', ['Faible','Moyenne','Haute'])}
      ${row('courbatures','💪 Courbatures', ['Fortes','Légères','Aucune'])}
      <div class="card" style="margin-top:10px;">
        <div style="font-weight:800;">${escapeHtml(rec.label)}</div>
        <div class="small-note" style="margin-top:2px;">${escapeHtml(rec.detail)}</div>
      </div>
      <button type="button" class="btn btn-primary" style="width:100%;margin-top:12px;" onclick="app.saveCheckin()">Valider</button>
    `;
  },
  saveCheckin(){
    const d = this._checkinDraft; if(!d) return;
    const idx = this.db.checkins.findIndex(c=>c.date===d.date);
    if(idx>=0) this.db.checkins[idx] = d; else this.db.checkins.push(d);
    saveDB(this.db);
    this.closeCheckinForm();
    this.renderCheckin();
    toast('Check-in enregistré ✅');
  },
  /* ---------- TEST DE PROFIL D'ENTRAINEMENT ---------- */
  // Recommande un programme REEL de la bibliotheque (PROGRAMS, cf. data/
  // programs/lib/*.json) selon 5 profils -- jamais un programme invente, les
  // 5 ids ci-dessous existent tous dans la bibliotheque (verifie le 30/09).
  // Purement une suggestion : n'ecrit rien tant que l'utilisateur n'appuie
  // pas sur "Ajouter ce programme".
  openProfilQuiz(){
    this._quiz = {step:0, answers:[]};
    nav.push('view-profil-quiz');
    this.renderQuiz();
  },
  answerQuiz(tag){
    if(!this._quiz) return;
    this._quiz.answers[this._quiz.step] = tag;
    this._quiz.step++;
    this.renderQuiz();
  },
  backQuiz(){
    if(!this._quiz) return;
    if(this._quiz.step>0){ this._quiz.step--; this.renderQuiz(); }
    else nav.toSport();
  },
  restartQuiz(){ this.openProfilQuiz(); },
  computeQuizProfile(){
    const tally = {};
    this._quiz.answers.forEach(tag=>{ tally[tag] = (tally[tag]||0)+1; });
    // Ordre de priorite fixe en cas d'egalite, pour un resultat reproductible.
    const order = ['guerrier','performeur','explorateur','artiste','strategiste'];
    let best = order[0], bestCount = -1;
    order.forEach(tag=>{ if((tally[tag]||0)>bestCount){ best=tag; bestCount=tally[tag]||0; } });
    return best;
  },
  addQuizProgram(programId){
    if(!this.db.settings.programmesVisibles.includes(programId)) this.db.settings.programmesVisibles.push(programId);
    this.db.settings.heroProgramId = programId;
    saveDB(this.db);
    toast('Programme ajouté ✅');
    nav.toSport();
    this.renderSport();
  },
  renderQuiz(){
    const body = document.getElementById('quiz-body');
    const q = this._quiz;
    if(!q || q.step >= QUIZ.length){
      const profileKey = this.computeQuizProfile();
      const profile = PROFILES[profileKey];
      const prog = PROGRAMS.find(p=>p.id===profile.programId);
      body.innerHTML = `
        <div class="card" style="text-align:center;">
          <div style="font-size:44px;">${profile.icon}</div>
          <div style="font-size:20px;font-weight:800;margin-top:6px;">${escapeHtml(profile.name)}</div>
          <div class="small-note" style="margin-top:6px;">${escapeHtml(profile.desc)}</div>
        </div>
        <div class="card">
          <div class="section-title" style="margin-top:0;">Programme suggéré</div>
          <div style="font-size:17px;font-weight:800;">${escapeHtml(prog.nom)}</div>
          <div class="em" style="display:block;margin-top:6px;">${escapeHtml(prog.niveau||'')}${prog.seances?.length?' · '+prog.seances.length+' séances':''}</div>
          <div class="small-note" style="margin-top:8px;">${escapeHtml(profile.progDesc)}</div>
          <button type="button" class="btn btn-primary" style="width:100%;margin-top:14px;" onclick="app.addQuizProgram('${prog.id}')">Ajouter ce programme à mes programmes</button>
          <button type="button" class="btn btn-secondary" style="width:100%;margin-top:10px;" onclick="app.restartQuiz()">Refaire le test</button>
        </div>
      `;
      return;
    }
    const question = QUIZ[q.step];
    body.innerHTML = `
      <div class="small-note" style="margin-bottom:6px;">Question ${q.step+1} / ${QUIZ.length}</div>
      <div class="card">
        <div style="font-size:17px;font-weight:800;margin-bottom:14px;">${escapeHtml(question.q)}</div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${question.opts.map(o=>`<button type="button" class="btn btn-secondary" style="width:100%;text-align:left;" onclick="app.answerQuiz('${o.tag}')">${escapeHtml(o.t)}</button>`).join('')}
        </div>
      </div>
      ${q.step>0?`<button type="button" class="link" onclick="app.backQuiz()">‹ Question précédente</button>`:''}
    `;
  },
  // Hero "prochaine séance" : met en avant UN programme. Si l'utilisateur a
  // explicitement choisi lequel (settings.heroProgramId, via la bascule
  // affichee des qu'il y a plusieurs programmes), on l'utilise ; sinon repli
  // automatique sur celui dont la derniere seance loggee est la plus
  // ancienne (ou jamais fait, qui passe alors en priorite). N'invente
  // aucune donnee : reutilise nextSeanceInfo() tel quel pour la seance
  // suggeree au sein de ce programme.
  renderHomeHero(){
    const el = document.getElementById('home-hero');
    this._heroCtx = null;
    if(!el) return;
    el.classList.remove('has-weeks');
    const realPrograms = this.visiblePrograms();
    if(!realPrograms.length){
      const aucunProgramme = PROGRAMS.filter(p=>p.id!==FREE_CARDIO_PROGRAM_ID && p.id!==FREE_MUSCU_PROGRAM_ID).length===0;
      el.innerHTML = aucunProgramme
        ? '<div class="hero-empty">Aucun programme configuré.</div>'
        : '<div class="hero-empty">Aucun programme sélectionné. <button class="link" onclick="nav.tab(\'settings\')">Réglages &gt; Mes programmes</button> pour en choisir.</div>';
      return;
    }
    let featured = realPrograms.find(p=>p.id===this.db.settings.heroProgramId) || null;
    if(!featured){
      let bestLast = null;
      realPrograms.forEach(p=>{
        const logs = this.db.seances.filter(s=>s.programmeId===p.id);
        const last = logs.length ? logs.map(l=>l.date).sort().slice(-1)[0] : '';
        if(featured===null || last<bestLast){ featured = p; bestLast = last; }
      });
    }
    const {numero, seance} = this.nextSeanceInfo(featured.id);
    this._heroCtx = {id: featured.id, prog: featured.nom, seance: seance.nom};
    el.classList.toggle('has-weeks', !!featured.semaines);
    const isCardio = seance.type==='cardio';
    const exoCount = isCardio ? null : (seance.exercices?.length||0);
    const switchHTML = realPrograms.length>2 ? `<button type="button" class="hero-switch-btn" onclick="app.openHeroPrograms()" aria-haspopup="dialog"><span>${escapeHtml(featured.nom)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>` : realPrograms.length>1 ? `<div class="hero-switch">${realPrograms.map(p=>
      `<button type="button" class="${p.id===featured.id?'active':''}" onclick="app.setHeroProgram('${p.id}')">${escapeHtml(p.nom)}</button>`
    ).join('')}</div>` : '';
    // Derniere fois que CETTE seance a ete faite (donnee reelle du journal).
    const lastLogs = this.db.seances.filter(s=>s.programmeId===featured.id && s.seanceNumero===numero).map(l=>l.date).sort();
    let lastTxt = 'Jamais faite';
    if(lastLogs.length){
      const d0 = new Date(lastLogs[lastLogs.length-1]+'T12:00:00'), d1 = new Date(todayISO()+'T12:00:00');
      const nj = Math.max(0, Math.round((d1-d0)/86400000));
      lastTxt = nj===0 ? "Faite aujourd'hui" : (nj===1 ? 'Dernière fois : hier' : 'Dernière fois : il y a '+nj+' j');
    }
    const SVG_CLOCK_SM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
    const SVG_LIST_SM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>';
    el.innerHTML = `
      <div class="hero-top">
        <div style="min-width:0;">
          <div class="eyebrow">Prochaine séance${(()=>{ const wk = featured.semaines ? computeSemaine(featured.id) : null; return (wk!=null && wk<=featured.semaines.length) ? ' · sem. '+wk+'/'+featured.semaines.length : ''; })()}</div>
          ${switchHTML}
          <div class="headline">${realPrograms.length>2 ? 'Séance '+numero : escapeHtml(featured.nom)+' — Séance '+numero}</div>
        </div>
        <div class="hero-ico" aria-hidden="true">${SVG_DUMBBELL}</div>
      </div>
      <div class="chips">
        <span class="chip">${SVG_LIST_SM}${escapeHtml(seance.nom)}</span>
        <span class="chip chip-ex">${exoCount!=null ? exoCount+' exercice'+(exoCount>1?'s':'') : 'Cardio'}</span>
        <span class="chip">${SVG_CLOCK_SM}${lastTxt}</span>
      </div>
      <button type="button" class="cta" onclick="app.v2gCommencer('${featured.id}',${numero})">${SVG_PLAY}COMMENCER</button>
    `;
  },
  // Choix explicite du programme mis en avant sur l'accueil (bascule du
  // hero). Persiste dans les réglages pour rester stable d'une visite à
  // l'autre, jusqu'à ce que l'utilisateur touche l'autre programme.
  openHeroPrograms(){
    const wrap = document.getElementById('hero-program-list');
    const cur = this._heroCtx && this._heroCtx.id;
    wrap.innerHTML = this.visiblePrograms().map(p=>{
      const {numero, seance} = this.nextSeanceInfo(p.id);
      const active = p.id===cur;
      return `<div class="list-row" role="button" tabindex="0" style="cursor:pointer;" onclick="app.pickHeroProgram('${p.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();app.pickHeroProgram('${p.id}')}">
        <div class="meta"><div class="t1">${escapeHtml(p.nom)}</div><div class="t2">Prochaine : séance ${numero} — ${escapeHtml(seance.nom)}</div></div>
        ${active?'<div class="chev" aria-label="Programme affiché" style="color:var(--accent);">✓</div>':'<div class="chev">›</div>'}
      </div>`;
    }).join('');
    Sheets.open('hero-program-overlay');
  },
  closeHeroPrograms(){ Sheets.close('hero-program-overlay'); },
  pickHeroProgram(id){ this.closeHeroPrograms(); this.setHeroProgram(id); },
  setHeroProgram(id){
    this.db.settings.heroProgramId = id;
    if(!saveDBOrWarn(this.db)) return;
    this.renderHomeHero();
    this.renderHomeGreeting();
  },
  // Résumé calorique du jour, affiché sur l'accueil comme un vrai bouton
  // d'accès à la Nutrition (même poids visuel que le hero "prochaine
  // séance"). Tape dessus -> direction l'onglet Nutrition. Fonctionne même
  // profil incomplet (0 kcal, message d'invitation à compléter le profil).
  renderHomeNutrition(){
    const wrap = document.getElementById('home-nutrition');
    if(!wrap) return;
    const date = todayISO();
    const entries = this.db.journalAlimentaire.filter(e=>e.date===date);
    const sum = k => entries.reduce((s,e)=>s+(Number(e[k])||0),0);
    const cal = sum('cal'), prot = sum('prot'), gluc = sum('gluc'), lip = sum('lip');
    const profil = calculNutritionProfil();
    const sportReel = caloriesSportDuJour(date);
    const sport = this.db.settings.ajouterCaloriesSport ? sportReel : 0;
    const budget = profil ? profil.objectifCal + sport : null;
    const solde = budget!=null ? budget - cal : null;
    const fr = n => Math.round(n).toLocaleString('fr-FR');
    const over = solde!=null && solde<0;
    const metaTxt = budget!=null
      ? (solde>=0 ? fr(solde)+' kcal restantes' : fr(Math.abs(solde))+' kcal dépassées') + (sport>0?' · dont +'+sport+' sport':(sportReel>0?' · 🔥 '+sportReel+' brûlées':''))
      : 'Complète ton profil pour voir ton budget';
    // Anneau : pourcentage de l'objectif du jour (plafonne a 100 % visuellement).
    const C = 2*Math.PI*50, pct = budget ? cal/budget : 0, shown = Math.min(1, Math.max(0, pct));
    const ring = `<div class="ring" role="img" aria-label="${budget!=null ? Math.round(pct*100)+' % de l’objectif calorique' : 'Objectif non défini'}">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs><linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:var(--accent-2)"/></linearGradient></defs>
        <circle class="trk" cx="60" cy="60" r="50"/>
        ${budget!=null ? `<circle class="bar${over?' over':''}" cx="60" cy="60" r="50" style="--C:${C.toFixed(1)};--off:${(C*(1-shown)).toFixed(1)}"/>` : ''}
      </svg>
      <div class="ctr">${budget!=null ? `<b>${Math.round(pct*100)}%</b><span>objectif</span>` : `<b>—</b><span>profil à<br>compléter</span>`}</div>
    </div>`;
    // Tuiles de macros : barres seulement si une cible existe (profil complet).
    const M = profil ? profil.macros : null;
    const tile = (label, val, tgt, color) => {
      const w = tgt ? Math.min(100, Math.round(val/tgt*100)) : 0;
      return `<div class="macro-tile" style="--mc:${color};--w:${w}%">
        <div class="mt-l"><i></i>${label}</div>
        <div class="mt-v">${fr(val)}${tgt ? `<small>/${fr(tgt)} g</small>` : '<small>g</small>'}</div>
        ${tgt ? `<div class="mt-b"><i></i></div>` : ''}
      </div>`;
    };
    const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
    wrap.innerHTML = `<div class="hero nutri-hero ctx-nutrition" style="cursor:pointer;" role="button" tabindex="0" aria-label="Ouvrir le journal Nutrition" onclick="nav.tab('nutrition')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();nav.tab('nutrition')}">
      <div class="nh-head"><div class="eyebrow">Nutrition · Aujourd'hui</div>${chev}</div>
      <div class="nh-main">
        <div class="nh-text">
          <div class="nh-num">${fr(cal)}<small>${budget!=null ? '/ '+fr(budget)+' kcal' : 'kcal'}</small></div>
          <div class="nh-sub${over?' warn':''}">${metaTxt}</div>
        </div>
        ${ring}
      </div>
      <div class="macro-row">
        ${tile('Protéines', prot, M&&M.proteines, 'var(--accent)')}
        ${tile('Glucides', gluc, M&&M.glucides, 'var(--accent-2)')}
        ${tile('Lipides', lip, M&&M.lipides, 'var(--accent-warn)')}
      </div>
    </div>`;
  },
  startCardioLibre(){ this.openLog(FREE_CARDIO_PROGRAM_ID, 1); },
  startMusculationLibre(){ this.openLog(FREE_MUSCU_PROGRAM_ID, 1); },
  nextSeanceInfo(programmeId){
    const prog = PROGRAMS.find(p=>p.id===programmeId);
    const logs = this.db.seances.filter(s=>s.programmeId===programmeId).slice().sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0));
    let nextNum = 1;
    if(logs.length){ nextNum = (logs[0].seanceNumero % prog.seances.length) + 1; }
    return {numero: nextNum, seance: prog.seances.find(s=>s.numero===nextNum)};
  },

  /* ---------- LISTE DES SEANCES ---------- */
  goSeanceList(programmeId){
    const prog = PROGRAMS.find(p=>p.id===programmeId);
    document.getElementById('sl-title').textContent = prog.nom;
    const catLabel = categorieLabel(prog.categorie);
    const subtitleParts = [catLabel, prog.niveau].filter(Boolean);
    const subtitleEl = document.getElementById('sl-subtitle');
    if(subtitleEl) subtitleEl.textContent = subtitleParts.join(' · ');
    const catClass = categorieClass(prog.categorie);
    this.renderProgramWeek(programmeId);
    const {numero: suggested} = this.nextSeanceInfo(programmeId);
    document.getElementById('sl-list').innerHTML = prog.seances.map(s=>{
      const isCardio = s.type==='cardio';
      return `<div class="list-row" style="cursor:pointer" onclick="app.openLog('${programmeId}',${s.numero})">
        <div class="seance-icon ${isCardio?'cardio':'muscu '+catClass}">${seanceIconSVG(isCardio)}</div>
        <div class="meta"><div class="t1">Séance ${s.numero} — ${escapeHtml(s.nom)}</div>
        <div class="t2">${isCardio?'Cardio':(s.exercices?.length||0)+' exercices'}${s.numero===suggested?' · suggérée aujourd\'hui':''}</div></div>
        <div class="chev">›</div></div>`;
    }).join('');
    nav.push('view-seance-list');
  },

  // Carte "semaine du programme" (programmes avec plan de semaines, ex. Powerlifting) :
  // semaine en cours, effort vise (RPE), consigne, date de debut modifiable, notes du coach.
  setProgramDateDebut(programmeId, v){
    const m = Object.assign({}, this.db.settings.programmesDateDebut||{});
    if(v) m[programmeId] = v; else delete m[programmeId];
    this.db.settings.programmesDateDebut = m;
    if(!saveDBOrWarn(this.db)) return;
    this.renderProgramWeek(programmeId);
  },
  renderProgramWeek(programmeId){
    const wrap = document.getElementById('sl-week');
    if(!wrap) return;
    const prog = PROGRAMS.find(p=>p.id===programmeId);
    if(!prog || !prog.semaines){ wrap.innerHTML = ''; return; }
    const n = prog.semaines.length, d = programDateDebut(programmeId), sem = computeSemaine(programmeId);
    const explicit = !!(this.db.settings.programmesDateDebut||{})[programmeId];
    const hasLogs = (this.db.seances||[]).some(l=>l.programmeId===programmeId);
    const info = prog.notes ? `<button type="button" class="info-btn" title="Consignes du coach" aria-label="Consignes du coach" onclick="app.openInfo(this)" data-info="${escapeHtml(prog.notes)}">i</button>` : '';
    let title, body = '';
    if(sem!=null && sem<=n){
      const w = prog.semaines[sem-1];
      title = `Semaine ${sem} / ${n}`;
      body = `<span class="wk-rpe">${escapeHtml(w.rpe)}</span><div class="wk-consigne">${escapeHtml(w.consigne)}</div>`;
    } else if(sem!=null){
      title = `Plan de ${n} semaines terminé`;
      body = `<div class="wk-consigne">Tu es à la semaine ${sem} depuis le début : fais le bilan avec ton coach pour la suite.</div>`;
    } else if(d){
      title = `Début le ${fmtDateHuman(d)}`;
      body = `<div class="wk-consigne">Le plan démarre à cette date.</div>`;
    } else {
      title = `Plan sur ${n} semaines`;
      body = '';
    }
    wrap.innerHTML = `<div class="card wk-card">
      <div class="wk-head"><div class="wk-title">${title}</div>${info}</div>
      ${body}
      <label class="wk-date"><span>Date de début</span><input type="date" value="${d||''}" onchange="app.setProgramDateDebut('${programmeId}', this.value)"></label>
      ${explicit?'':`<div class="wk-auto">${hasLogs?'Calculée : lundi de la semaine de ta première séance enregistrée.':'Le plan démarre la semaine de ta première séance enregistrée (semaines du lundi au dimanche).'} Modifie-la si besoin.</div>`}
    </div>`;
  },

  /* ---------- LOG D'UNE SEANCE ---------- */
  openLog(programmeId, seanceNumero, dateISO){
    // Un openLog "normal" (log date d'une performance) n'a rien a voir avec
    // l'edition d'une definition de seance perso (cf. editProgramSeance) --
    // on quitte toujours ce mode d'edition en arrivant ici, sinon un
    // ancien etat resterait accroche et fausserait le prochain "Enregistrer".
    this._editingProgramSeance = null;
    dateISO = dateISO || todayISO();
    const prog = PROGRAMS.find(p=>p.id===programmeId);
    const seanceDef = prog.seances.find(s=>s.numero===seanceNumero);
    const existing = this.db.seances.find(s=>s.programmeId===programmeId && s.seanceNumero===seanceNumero && s.date===dateISO);
    if(existing){
      this.currentLog = JSON.parse(JSON.stringify(existing));
      this.currentLog.isEdit = true;
      // Migration : les séances cardio enregistrées avant l'ajout du
      // multi-activité avaient cardio = {type,duree,distance,ressenti}
      // directement, sans tableau "blocs".
      if(this.currentLog.cardio && !this.currentLog.cardio.blocs){
        const c = this.currentLog.cardio;
        this.currentLog.cardio = { blocs:[{type:c.type, duree:c.duree, distance:c.distance}], ressenti:c.ressenti };
      }
    } else {
      this.currentLog = {
        id: uid(), programmeId, seanceNumero, date: dateISO, notes:'', isEdit:false, startedAt: (dateISO===todayISO() ? Date.now() : null),
        // intensite demarre a 5 (modere) plutot que null : sans ca, une
        // seance dont on ne touche jamais le curseur d'intensite ne
        // produisait AUCUNE estimation de calories brulees (silencieux,
        // cf. estimateCaloriesSeance) — donc jamais de bonus "🔥 sport"
        // dans le budget nutrition, meme apres avoir bien entraine. Un
        // defaut modere assure une estimation par defaut, ajustable en
        // tapant un autre chiffre si besoin.
        intensite: 5, dureeMin: null, circuitAbdosDureeMin: null,
        exercices: (seanceDef.exercices||[]).map(e=>({
          exercice: e.exercice,
          series: Array.from({length:(weekFlag(prog, dateISO, 'reduceSeries') && !e.mode) ? deloadSeriesCount(parseSeriesCount(e.series_reps)) : parseSeriesCount(e.series_reps)}, ()=>({poids:null,reps:null})),
          // Format de séance (v1, demande Christophe 30/09) : 'normal' par
          // defaut, ou 'emom'/'amrap' -- remplace alors la grille de series
          // classique par un minuteur dedie (cf. emomBlockHTML/amrapBlockHTML).
          // supersetNext lie CET exercice au SUIVANT dans la liste (pas de
          // repos entre les deux, le bouton repos n'apparait qu'apres le 2e) --
          // independant du format, on peut en theorie superset deux EMOM.
          format: 'normal', supersetNext: false,
        })),
        cardio: seanceDef.type==='cardio' ? {blocs:[{type:(seanceDef.modalitesSuggerees&&seanceDef.modalitesSuggerees[0])||'marche', duree:null, distance:null}], ressenti:null} : null,
        finisherCardio: seanceDef.finisher ? {type:'velo', duree:null} : null,
      };
    }
    this.stopRestTimer();
    this.stopFormatTimer();
    nav.push('view-log');
    this.renderLog();
  },
  changeLogDate(newDate){
    this.openLog(this.currentLog.programmeId, this.currentLog.seanceNumero, newDate);
  },
  renderLog(){
    const L = this.currentLog;
    const prog = PROGRAMS.find(p=>p.id===L.programmeId);
    const seanceDef = prog.seances.find(s=>s.numero===L.seanceNumero);
    const editingSeance = this._editingProgramSeance;
    document.getElementById('log-title').textContent = editingSeance ? 'Modifier la séance'
      : L.programmeId===FREE_CARDIO_PROGRAM_ID ? (L.course ? 'Course à pied · niveau '+L.course.niveau : 'Cardio libre') : (L.programmeId===FREE_MUSCU_PROGRAM_ID ? (L.seanceNumero===2 ? 'Test de max' : 'Musculation libre') : ('Séance ' + L.seanceNumero));
    const semaine = computeSemaine(L.programmeId);
    const saveBtn = document.getElementById('log-save-btn');
    if(saveBtn) saveBtn.textContent = editingSeance ? 'Mettre à jour la séance' : 'Enregistrer la séance';

    // Mode edition d'une seance perso (cf. editProgramSeance) : pas de date,
    // pas de suppression -- ce n'est pas un log de performance date, c'est la
    // DEFINITION de la seance qu'on modifie. Juste son nom, editable ici.
    document.getElementById('log-meta').innerHTML = editingSeance ? `
      <div class="field"><label>Nom de la séance</label>
        <input type="text" value="${escapeHtml(editingSeance.nom||'')}" onchange="app.updateEditingSeanceName(this.value)"></div>
      <p class="small-note" style="margin-top:6px;">Tu modifies la liste d'exercices de cette séance dans ton programme personnalisé — ça ne log rien comme une séance faite aujourd'hui.</p>
    ` : `
      <div class="lh-top">
        <div style="min-width:0;">
          <div class="lh-title">${escapeHtml(prog.nom)} — ${escapeHtml(seanceDef.nom)}</div>
          <div class="lh-chips">
            <label class="date-chip" aria-label="Date de la séance : ${escapeHtml(relativeDateLabel(L.date))}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>
              <span>${escapeHtml(relativeDateLabel(L.date))}</span>
              <input type="date" value="${L.date}" onchange="app.changeLogDate(this.value)">
            </label>
            ${semaine!=null?`<span class="week-chip">Semaine ${semaine}${prog.semaines?' / '+prog.semaines.length:' du programme'}</span>`:''}
            ${prog.notes?`<button type="button" class="info-btn" title="Consignes du coach" aria-label="Consignes du coach" onclick="app.openInfo(this)" data-info="${escapeHtml(prog.notes)}">i</button>`:''}
          </div>
          ${(prog.semaines && semaine!=null && semaine<=prog.semaines.length) ? `<div class="wk-note"><b>${escapeHtml(prog.semaines[semaine-1].rpe)}</b> · ${escapeHtml(prog.semaines[semaine-1].consigne)}</div>` : ''}
        </div>
        ${L.isEdit?`<button class="icon-btn" title="Supprimer" onclick="app.deleteCurrentLog()">${SVG_TRASH}</button>`:''}
      </div>
      <div class="lh-prog" id="lh-prog" hidden><div class="lh-bar"><i id="lh-fill"></i></div><span class="lh-count" id="lh-count"></span></div>
      ${(L.isEdit && !(L.testMax && !L.endedAt))?'<p class="small-note">Une séance existait déjà à cette date pour cette séance — tu es en train de la modifier.</p>':''}
    `;

    let html = '';
    if(seanceDef.type==='cardio'){
      html += this.cardioBlockHTML(seanceDef, L.cardio, 'cardio', semaine, seanceDef.progressionDuree8Semaines);
      if(seanceDef.circuitAbdos){ html += this.circuitAbdosHTML(seanceDef.circuitAbdos, L.circuitAbdosDureeMin); }
    } else {
      html += L.exercices.map((exState, idx)=>{
        const def = seanceDef.exercices.find(e=>e.exercice===exState.exercice) || exState.def || {};
        const globalLast = getLastPerformance(exState.exercice, L.id);
        const pctx = getProgramContext(exState.exercice, L, prog);
        const last = pctx.last;
        const refLabel = (prog.semaines && pctx.ref && pctx.ref!==pctx.last && pctx.refWeek!=null) ? 'semaine '+pctx.refWeek : null;
        const suggestion = pctx.mode==='deload' ? suggestDeload(def, pctx.deloadFrom)
          : pctx.mode==='reprise' ? suggestHold(def, pctx.ref, 'Reprise', '')
          : pctx.mode==='consolide' ? suggestHold(def, pctx.ref, 'Consolider', ', sans échec')
          : suggestProgression(def, pctx.ref, refLabel);
        const target = def.progression8Semaines && semaine!=null ? getProgressionValue(def.progression8Semaines, semaine) : null;
        let pourcentageCible = computePourcentageCible(def, L.programmeId, exState.exercice, L.id, last);
        // La "charge de depart" n'a de sens que tant qu'il n'y a aucune reference dans ce programme :
        // des qu'un objectif existe, il prend le relais (sinon deux chiffres contradictoires).
        if(pourcentageCible && pourcentageCible.titre==='Charge de départ' && suggestion) pourcentageCible = null;
        const nBase = parseSeriesCount(def.series_reps);
        const _dlOn = weekFlag(prog, L.date, 'reduceSeries') && !def.mode && deloadSeriesCount(nBase)<nBase;
        const deloadNote = _dlOn ? `<span class="em target">Semaine allégée : ${deloadSeriesCount(nBase)} séries au lieu de ${nBase}</span>` : '';
        const showPoids = def.mode!=='reps_only';
        const showReps = def.mode!=='poids_only';
        const single = !(showPoids && showReps);
        const hasRpeCible = !!prog.semaines && showPoids && showReps;
        // RPE cible de la semaine (defini par le coach) rappele sur chaque exercice (lecture seule, pas de saisie).
        const _wkN = prog.semaines ? semaineAtDate(L.programmeId, L.date) : null;
        const _wk = (_wkN && prog.semaines[_wkN-1]) ? prog.semaines[_wkN-1] : null;
        const rpeCibleNote = (hasRpeCible && _wk && _wk.rpe) ? `<span class="em target">${escapeHtml(_wk.rpe.replace(/^RPE\s*/,'RPE cible '))}</span>` : '';
        const headCols = showPoids && showReps
          ? '<div class="sh-num">Série</div><div>KG</div><div>REPS</div><div class="sh-check"></div>'
          : showPoids
            ? '<div class="sh-num">Série</div><div>KG</div><div class="sh-check"></div>'
            : '<div class="sh-num">Série</div><div>REPS</div><div class="sh-check"></div>';
        const seriesRows = exState.series.map((s,j)=>{
          // Indicateur visuel "serie terminee" (presentation uniquement, ne
          // change ni la saisie ni la sauvegarde) : vrai quand tous les champs
          // affiches pour cet exercice sont remplis. La case ✓ vit dans sa
          // propre colonne (.s-check) — le numero de serie (.s-num) ne change
          // plus jamais, ce qui simplifie aussi le patch DOM d'updateSerie().
          const done = (!showPoids || s.poids!=null) && (!showReps || s.reps!=null);
          // Le champ n'affiche JAMAIS la performance de la derniere seance,
          // ni comme valeur ni comme placeholder — Christophe a signale que
          // voir un chiffre deja present dans la case, meme en gris, se lit
          // comme une donnee deja saisie plutot qu'une simple suggestion.
          // Le repere de progression reste disponible ailleurs (bandeau
          // "🎯 Objectif" au-dessus de la grille, cf. suggestion/pourcentageCible
          // plus haut), qui n'occupe pas la case de saisie elle-meme.
          const poidsPh = '0';
          const repsPh = '0';
          const fields = [];
          if(showPoids) fields.push(`<div class="s-field"><input type="number" inputmode="decimal" placeholder="${poidsPh}" value="${s.poids!=null?s.poids:''}" onchange="app.updateSerie(${idx},${j},'poids',this.value,this)"></div>`);
          if(showReps) fields.push(`<div class="s-field"><input type="number" inputmode="numeric" placeholder="${repsPh}" value="${s.reps!=null?s.reps:''}" onchange="app.updateSerie(${idx},${j},'reps',this.value,this)"></div>`);
          return `<div class="series-row ${single?'single':''} ${done?'done':''}">
            <div class="s-num">${j+1}</div>
            ${fields.join('')}
            <div class="s-check">${SVG_CHECK}</div>
          </div>`;
        }).join('');
        // Calculateur de disques : pertinent uniquement pour les exercices
        // barre/poids+reps classiques (pas farmer walk/tractions au poids du
        // corps). Pre-remplissage avec le poids le plus lourd deja saisi
        // aujourd'hui, sinon celui de la derniere seance.
        const filledPoids = exState.series.filter(s=>s && s.poids!=null).map(s=>s.poids);
        const prefillSrc = last || globalLast;
        const lastPoidsVals = prefillSrc && prefillSrc.series ? prefillSrc.series.filter(s=>s && s.poids!=null).map(s=>s.poids) : [];
        const plateCalcPrefill = filledPoids.length ? Math.max(...filledPoids) : (lastPoidsVals.length ? Math.max(...lastPoidsVals) : null);
        const exoImg = exoImageSrc(exState.exercice);
        const estLibre = L.programmeId===FREE_MUSCU_PROGRAM_ID;
        // Formats de séance (v1) : normal/EMOM/AMRAP par exercice + superset
        // (liaison avec l'exercice SUIVANT, sans repos entre les deux).
        // Masque derriere Réglages > Formats de séance avancés (defaut
        // desactive, demande Christophe 30/09 : le selecteur sur CHAQUE
        // exercice alourdissait l'ecran pour ceux qui ne s'en servent pas).
        // Quand desactive, on affiche TOUJOURS "normal" (meme si un format
        // avait ete choisi avant de desactiver le reglage) -- la valeur
        // reste en memoire, juste non affichee/non appliquee entre-temps.
        // RESTREINT A "Musculation libre" (demande Christophe 30/09) : les
        // programmes de la bibliotheque sont retranscrits tels quels et ne
        // doivent pas etre modifies -- EMOM/AMRAP cassent le suivi de charge
        // (poids/reps prescrits), et meme le superset change la structure
        // d'un enchainement pense par l'auteur du programme. Sur Musculation
        // libre, aucune prescription a respecter, donc aucun probleme.
        const formatsOn = !!this.db.settings.formatsAvances && estLibre;
        const format = formatsOn ? (exState.format || 'normal') : 'normal';
        const iAmTopHalf = formatsOn && !!exState.supersetNext;
        const iAmBottomHalf = formatsOn && idx>0 && !!L.exercices[idx-1].supersetNext;
        const blockClasses = ['exo-block', iAmTopHalf?'superset-top':'', iAmBottomHalf?'superset-bottom':''].filter(Boolean).join(' ');
        const fmtSelectRow = !formatsOn ? '' : `<div class="fmt-select-row">
            <div class="pill-row">
              <button type="button" class="pill ${format==='normal'?'active':''}" onclick="app.setExerciseFormat(${idx},'normal')">Normal</button>
              <button type="button" class="pill ${format==='emom'?'active':''}" onclick="app.setExerciseFormat(${idx},'emom')">EMOM</button>
              <button type="button" class="pill ${format==='amrap'?'active':''}" onclick="app.setExerciseFormat(${idx},'amrap')">AMRAP</button>
              <button type="button" class="pill ${format==='dropset'?'active':''}" onclick="app.setExerciseFormat(${idx},'dropset')">Drop-set</button>
              <button type="button" class="pill ${format==='echec'?'active':''}" onclick="app.setExerciseFormat(${idx},'echec')">Échec</button>
            </div>
            ${idx<L.exercices.length-1 ? `<button type="button" class="pill superset-toggle ${iAmTopHalf?'active':''}" onclick="app.toggleSupersetNext(${idx})">🔗 Superset avec le suivant</button>` : ''}
          </div>`;
        // Drop-set : une seule serie de travail enchainee, poids qui baisse a
        // chaque palier SANS repos entre eux -- structure differente de la
        // grille normale (cf. exState.dropset, initialise dans
        // setExerciseFormat), d'ou son propre bloc dedie (dropsetBlockHTML).
        // "Echec" en revanche n'est qu'une etiquette posee sur une serie
        // normale (pousser chaque serie jusqu'a l'echec musculaire) : aucune
        // structure de donnees differente, juste un rappel visuel -- inutile
        // d'inventer une mecanique qui n'existe pas dans la vraie vie.
        const bodyHTML = format==='emom' ? this.emomBlockHTML(idx, exState.emom)
          : format==='amrap' ? this.amrapBlockHTML(idx, exState.amrap)
          : format==='dropset' ? this.dropsetBlockHTML(idx, exState.dropset)
          : `<div class="series-head ${single?'single':''}">${headCols}</div>
          ${format==='echec'?`<p class="small-note" style="margin:-4px 0 8px;">🔥 Pousse chaque série jusqu'à l'échec musculaire.</p>`:''}
          <div class="series-grid">${seriesRows}</div>
          <div class="series-actions-row">
            <button class="btn btn-secondary btn-sm" onclick="app.addSerie(${idx})">＋ Ajouter une série</button>
            ${iAmTopHalf
              ? `<span class="em" style="font-style:italic;">⚡ enchaîne directement, pas de repos</span>`
              : `<button class="icon-btn" title="Démarrer le repos" onclick="app.startRestTimer(${idx})">${SVG_TIMER}</button>`}
            ${!single?`<button class="icon-btn" title="Calculateur de disques" onclick="app.openPlateCalc(${plateCalcPrefill!=null?plateCalcPrefill:'null'})">${SVG_PLATE}</button>`:''}
            <button class="icon-btn" title="Supprimer une série" onclick="app.removeSerie(${idx})">${SVG_TRASH}</button>
          </div>`;
        return `<div class="${blockClasses}">
          ${iAmTopHalf?`<div class="superset-badge">⚡ SUPERSET</div>`:''}
          <div class="exo-header">
            ${exoImg
              ? `<div class="exo-ic has-img" title="Voir le poster anatomique" onclick="app.openExoImage('${encodeURIComponent(exState.exercice)}')"><img src="${exoImg}" alt="${escapeHtml(exState.exercice)}" loading="lazy" onload="this.parentNode.classList.add('img-ok')" onerror="this.parentNode.classList.add('img-fail')"><span class="exo-fb" aria-hidden="true">${SVG_DUMBBELL}</span></div>`
              : `<div class="exo-ic">${SVG_DUMBBELL}</div>`}
            <div class="exo-info">
              <div class="exo-name">${escapeHtml(exState.exercice)}</div>
              ${def.commentaire?`<div class="exo-muscle">${escapeHtml(def.commentaire)}</div>`:''}
            </div>
            <button class="icon-btn" title="Remplacer cet exercice" onclick="app.openExercicePicker('replace',${idx})">${SVG_SWAP}</button>
            ${estLibre?`<button class="icon-btn" title="Retirer cet exercice" onclick="app.removeExerciceLibre(${idx})">${SVG_TRASH}</button>`:''}
          </div>
          <div class="exo-meta-row">
            <span class="em"><b${_dlOn?' style="text-decoration:line-through;opacity:.55;"':''}>${escapeHtml(def.series_reps||'')}</b>${def.recup?' · récup '+escapeHtml(def.recup):''}</span>
            ${target?`<span class="em target">Semaine ${semaine} : ${escapeHtml(target)}</span>`:''}
            ${deloadNote}
            ${rpeCibleNote}
            <span class="exo-prog" aria-label="Séries validées"></span>
          </div>
          <div class="em" style="display:block;margin-top:7px;">${last? 'Dernière fois ('+fmtDateHuman(last.date)+') : '+formatSeries(last.series) : (globalLast ? 'Pas encore fait dans ce programme · ailleurs ('+fmtDateHuman(globalLast.date)+') : '+formatSeries(globalLast.series) : 'Pas encore de données pour cet exercice')}
            <button class="link" style="margin-left:6px;font-size:12px;" onclick="app.showExoHistory('${encodeURIComponent(exState.exercice)}')">Historique</button></div>
          ${suggestion?`<div class="em target" style="display:inline-block;margin-top:7px;">${escapeHtml(suggestion)}</div>`:''}
          ${(()=>{ const o=this.iaObjectifActif(exState.exercice, L); return o ? `<div class="em ia">🤖 <b>Objectif IA : ${o.poids} kg${o.reps?' × '+o.reps:''}</b>${o.note?' — '+escapeHtml(o.note):''}</div>` : ''; })()}
          ${pourcentageCible?`<div class="em target" style="display:block;margin-top:7px;">${pourcentageCible.titre?escapeHtml(pourcentageCible.titre)+' — ':''}${escapeHtml(pourcentageCible.texte)}${pourcentageCible.maxManquant?` <button class="link" style="font-size:12px;" onclick="nav.tab('settings')">renseigne ton max (${escapeHtml(pourcentageCible.maxManquant)})</button>`:''}</div>`:''}
          ${fmtSelectRow}
          ${bodyHTML}
        </div>`;
      }).join('');
      if(L.programmeId===FREE_MUSCU_PROGRAM_ID){
        if(!L.exercices.length){ html += `<p class="empty">Aucun exercice pour l'instant — commence par en ajouter un.</p>`; }
        html += `<button type="button" class="btn btn-secondary" style="margin-top:4px;width:100%;" onclick="app.openExercicePicker('add')">＋ Ajouter un exercice</button>`;
        if(L.exercices.length && !editingSeance){
          html += `<button type="button" class="btn btn-secondary" style="margin-top:10px;width:100%;" onclick="app.promptSaveAsProgramSeance()">💾 Enregistrer comme séance de mon programme</button>`;
        }
      }
      if(seanceDef.finisher){
        html += `<div class="card">
          <div class="exo-title">Finisher</div>
          <div class="exo-sub" style="margin-bottom:10px;">${escapeHtml(seanceDef.finisher)}</div>
          ${this.cardioBlockHTML(seanceDef, L.finisherCardio, 'finisher', null, null, true)}
        </div>`;
      }
      if(!editingSeance) html += `<div class="field" style="margin-top:4px;"><label>Durée de la séance (min)</label><input type="number" inputmode="numeric" placeholder="${(L.startedAt && !L.endedAt && !L.cardio)?'Auto (chrono)':'0'}" value="${L.dureeMin!=null?L.dureeMin:''}" onchange="app.updateDureeMin(this.value)"></div>`;
    }
    // Intensite/resume/notes : n'ont de sens que pour un log de performance
    // date, pas pour la definition d'une seance perso -- masques en mode
    // edition (cf. editProgramSeance).
    if(!editingSeance){
      html += `<div class="field" style="margin-top:12px;"><label>Calories actives de la montre (kcal)</label>
        <input type="number" inputmode="numeric" placeholder="Ex : 420" value="${L.caloriesMontre>0?L.caloriesMontre:''}" onchange="app.updateCaloriesMontre(this.value)">
        <p class="small-note" style="margin-top:6px;">Reprends le chiffre « Calories actives » de l’entraînement (Apple Watch ou appli Forme). Si tu le renseignes, il remplace l’estimation par intensité et tu n’as plus à ajuster l’intensité pour tomber juste.</p>
      </div>`;
      html += `<div class="field" style="margin-top:12px;"><label>Intensité ressentie (1 = léger, 10 = maximal)</label>
        <div class="pill-row">${Array.from({length:10},(_,i)=>i+1).map(n=>`<button type="button" class="pill ${L.intensite===n?'active':''}" onclick="app.setIntensite(${n})">${n}</button>`).join('')}</div>
        <p class="small-note" style="margin-top:6px;">Sert à estimer les calories brûlées quand tu n’as pas la valeur de ta montre (approximatif, pas une mesure).</p>
      </div>`;
      const totalPoids = computeTotalPoidsSouleve(L, seanceDef);
      const calories = estimateCaloriesSeance(L, seanceDef);
      if(totalPoids>0 || calories!=null){
        html += `<div class="card" style="margin-top:4px;">
          <div class="section-title" style="margin-top:0;">Résumé de la séance</div>
          <div class="stat-grid">
            ${totalPoids>0?`<div class="stat-tile accent"><div class="v">${totalPoids.toLocaleString('fr-FR')} kg</div><div class="l">Poids total soulevé</div></div>`:''}
            ${calories!=null?`<div class="stat-tile accent"><div class="v">≈ ${calories} kcal</div><div class="l">${L.caloriesMontre>0?'Calories actives (montre)':'Calories brûlées (estimation)'} — ${this.db.settings.ajouterCaloriesSport!==false?'ajoutées à':'<b>non ajoutées</b> à'} ton budget Nutrition du jour</div></div>`:`<div class="stat-tile"><div class="v">—</div><div class="l">Renseigne la durée ci-dessus (et ton poids dans Nutrition) pour estimer les calories brûlées</div></div>`}
          </div>
          <button type="button" class="btn btn-secondary" style="margin-top:12px;width:100%;" onclick="app.generateRecapImage()">📤 Partage séance</button>
        </div>`;
      }
      html += `<div class="field" style="margin-top:4px;"><label>Notes (optionnel)</label><textarea rows="2" placeholder="Sensations, douleurs, ajustements..." onchange="app.updateNotes(this.value)">${escapeHtml(L.notes||'')}</textarea></div>`;
    }
    document.getElementById('log-body').innerHTML = html;
    this.refreshActiveSets();
    this._logChronoSetup(L, editingSeance);
    // Les blocs EMOM/AMRAP contiennent un div #fmt-timer-N vide (rempli par
    // JS, pas par du HTML statique, pour pouvoir etre rafraichi seul chaque
    // seconde sans re-render tout renderLog -- cf. renderFormatTimer).
    if(seanceDef.type!=='cardio' && this.db.settings.formatsAvances && L.programmeId===FREE_MUSCU_PROGRAM_ID){
      L.exercices.forEach((exState,idx)=>{
        if(exState.format==='emom' || exState.format==='amrap') this.renderFormatTimer(idx);
      });
    }
  },
  /* ---------- SELECTEUR D'EXERCICE PAR GROUPE MUSCULAIRE ---------- */
  // Un seul selecteur (feuille modale, cf. #exo-picker-overlay dans le
  // template) pour DEUX usages, distingues par this._exoPicker.mode :
  //  - 'replace' (idx fourni) : remplace l'exercice a cet index dans la
  //    seance en cours (bouton 🔄 de chaque exo-block, toute seance).
  //  - 'add' (idx absent) : ajoute un nouvel exercice en fin de seance
  //    (bouton "+ Ajouter un exercice", uniquement en Musculation libre).
  // Dans les deux cas, seul this.currentLog est modifie (la seance EN
  // COURS) -- jamais la definition du programme dans PROGRAMS. Un exercice
  // remplace/ajoute reste neanmoins suivi normalement dans l'historique et
  // les stats (cf. getLastPerformance / allExerciseNames, qui indexent par
  // nom sur this.db.seances, pas sur le catalogue de programme).
  openExercicePicker(mode, idx){
    this._exoPicker = {mode, idx, group:'', query:''};
    const titleEl = document.getElementById('exo-picker-title');
    if(mode==='replace'){
      const nomActuel = this.currentLog.exercices[idx].exercice;
      this._exoPicker.group = muscleGroupOf(nomActuel) || '';
      titleEl.textContent = 'Remplacer : ' + nomActuel;
    } else {
      titleEl.textContent = 'Ajouter un exercice';
    }
    document.getElementById('exo-picker-search').value = '';
    this.renderExercicePickerPills();
    this.renderExercicePickerGrid();
    Sheets.open('exo-picker-overlay');
  },
  closeExercicePicker(){
    Sheets.close('exo-picker-overlay');
    this._exoPicker = null;
  },
  setExercicePickerGroup(g){
    if(!this._exoPicker) return;
    this._exoPicker.group = g;
    this.renderExercicePickerPills();
    this.renderExercicePickerGrid();
  },
  setExercicePickerQuery(v){
    if(!this._exoPicker) return;
    this._exoPicker.query = v;
    this.renderExercicePickerGrid();
  },
  renderExercicePickerPills(){
    const p = this._exoPicker; if(!p) return;
    const all = allCatalogExerciceNames();
    const present = Array.from(new Set(all.map(n=>muscleGroupOf(n)))).filter(Boolean);
    present.sort((a,b)=> all.filter(n=>muscleGroupOf(n)===b).length - all.filter(n=>muscleGroupOf(n)===a).length);
    const groups = [''].concat(present);
    document.getElementById('exo-picker-pills').innerHTML = groups.map(g=>{
      const label = g==='' ? 'Tous' : (EXERCICE_MUSCLE_GROUP_LABELS[g]||g);
      const active = g===p.group ? ' active' : '';
      return `<button type="button" class="pill${active}" onclick="app.setExercicePickerGroup('${g}')">${escapeHtml(label)}</button>`;
    }).join('');
  },
  renderExercicePickerGrid(){
    const p = this._exoPicker; if(!p) return;
    const tokens = normalize(p.query).split(' ').filter(Boolean);
    let names = allCatalogExerciceNames().filter(nom=>{
      if(p.group && muscleGroupOf(nom)!==p.group) return false;
      if(tokens.length){ const n = normalize(nom); if(!tokens.every(t=>n.includes(t))) return false; }
      return true;
    });
    names.sort((a,b)=>a.localeCompare(b,'fr'));
    const grid = document.getElementById('exo-picker-grid');
    const createCard = `<div class="ing-card" style="cursor:pointer;" onclick="app.promptCreateExercicePerso()">
        <div class="ph">${SVG_DUMBBELL}</div>
        <div class="label">＋ Créer un exercice</div>
      </div>`;
    if(!names.length){ grid.innerHTML = '<p class="empty" style="margin:10px 2px;">Aucun exercice ne correspond.</p>' + createCard; return; }
    grid.innerHTML = names.map(nom=>{
      const img = exoImageSrc(nom);
      return `<div class="ing-card" data-nom="${escapeHtml(nom)}" onclick="app.pickExercice(this.dataset.nom)">
        ${img ? `<img src="${img}" alt="${escapeHtml(nom)}" loading="lazy">` : `<div class="ph">${SVG_DUMBBELL}</div>`}
        <div class="label">${escapeHtml(nom)}</div>
      </div>`;
    }).join('') + createCard;
  },
  /* ---------- EXERCICES PERSONNALISES ---------- */
  // Complete le catalogue integre (EXERCICE_MUSCLE_GROUPS, fige dans le
  // code) sans jamais le modifier -- demande Christophe 30/09. Nom via
  // showPrompt (reutilise), groupe musculaire via un second choix dans une
  // liste (pas de saisie libre : le groupe doit rester une des valeurs
  // connues de EXERCICE_MUSCLE_GROUP_LABELS, utilisees partout ailleurs).
  promptCreateExercicePerso(){
    showPrompt('Nom du nouvel exercice', 'Ex : Curl pupitre à la poulie', nom=>{
      nom = (nom||'').trim();
      if(!nom) return;
      if(EXERCICE_MUSCLE_GROUPS[nom] || this.db.exercicesPerso.some(e=>e.nom===nom)){
        toast('Cet exercice existe déjà'); return;
      }
      this._pendingExercicePerso = nom;
      this.openMuscleGroupPicker();
    });
  },
  openMuscleGroupPicker(){
    const wrap = document.getElementById('muscle-group-picker-list');
    wrap.innerHTML = Object.keys(EXERCICE_MUSCLE_GROUP_LABELS).map(g=>`
      <div class="list-row" style="cursor:pointer;" onclick="app.confirmExercicePersoGroup('${g}')">
        <div class="meta"><div class="t1">${escapeHtml(EXERCICE_MUSCLE_GROUP_LABELS[g])}</div></div>
        <div class="chev">›</div>
      </div>`).join('');
    Sheets.open('muscle-group-picker-overlay');
  },
  closeMuscleGroupPicker(){
    Sheets.close('muscle-group-picker-overlay');
    this._pendingExercicePerso = null;
  },
  confirmExercicePersoGroup(groupe){
    const nom = this._pendingExercicePerso;
    this.closeMuscleGroupPicker();
    if(!nom) return;
    this.db.exercicesPerso.push({nom, groupe});
    if(!saveDBOrWarn(this.db)){ this.db.exercicesPerso.pop(); return; }
    toast('Exercice ajouté ✅');
    if(this._exoPicker){ this.renderExercicePickerPills(); this.renderExercicePickerGrid(); }
  },
  // Le nom choisi transite par data-nom (echappe HTML) plutot que d'etre
  // interpole directement dans l'attribut onclick, pour ne pas casser sur
  // les virgules/apostrophes de certains noms d'exercices (meme principe
  // deja applique aux ingredients, cf. toggleIngredientDisponible).
  pickExercice(nom){
    const p = this._exoPicker; if(!p) return;
    const L = this.currentLog;
    if(p.mode==='replace'){
      const old = L.exercices[p.idx];
      L.exercices[p.idx] = {exercice: nom, series: (old.series||[]).map(()=>({poids:null,reps:null}))};
    } else {
      L.exercices.push({exercice: nom, series: Array.from({length:3},()=>({poids:null,reps:null}))});
    }
    this.closeExercicePicker();
    this.renderLog();
    this.autosaveLog();
  },
  removeExerciceLibre(idx){
    this.currentLog.exercices.splice(idx,1);
    this.renderLog();
    this.autosaveLog();
  },
  /* ---------- PROGRAMMES PERSONNALISES (construits depuis Musculation libre) ---------- */
  // Enregistre la seance EN COURS de composition (this.currentLog.exercices,
  // Musculation libre uniquement) comme une seance d'un programme perso --
  // nouveau ou existant. Reutilise le picker d'exercices deja en place, ne
  // duplique aucune UI de composition.
  promptSaveAsProgramSeance(){
    if(!this.currentLog.exercices.length){ toast('Ajoute au moins un exercice avant d\'enregistrer'); return; }
    if(!this.db.programmesPerso.length){ this._promptNewProgramThenSeance(); return; }
    this.openProgramPicker();
  },
  _promptNewProgramThenSeance(){
    showPrompt('Nom de ton nouveau programme', 'Ex : Mon programme', nomProg=>{
      if(!nomProg) return;
      showPrompt('Nom de cette première séance', 'Ex : Jour 1 - Push', nomSeance=>{
        if(!nomSeance) return;
        const prog = {id:uid(), nom:nomProg, seances:[]};
        this.db.programmesPerso.push(prog);
        this._appendSeanceToProgram(prog.id, nomSeance, true);
      });
    });
  },
  openProgramPicker(){
    const wrap = document.getElementById('program-picker-list');
    wrap.innerHTML = this.db.programmesPerso.map(p=>`
      <div class="list-row" style="cursor:pointer;" onclick="app.closeProgramPicker(); app.promptSeanceNameFor('${p.id}')">
        <div class="meta"><div class="t1">${escapeHtml(p.nom)}</div><div class="t2">${p.seances.length} séance${p.seances.length>1?'s':''}</div></div>
        <div class="chev">›</div>
      </div>`).join('') + `
      <div class="list-row" style="cursor:pointer;" onclick="app.closeProgramPicker(); app._promptNewProgramThenSeance()">
        <div class="meta"><div class="t1">＋ Nouveau programme</div></div>
        <div class="chev">›</div>
      </div>`;
    Sheets.open('program-picker-overlay');
  },
  closeProgramPicker(){ Sheets.close('program-picker-overlay'); },
  promptSeanceNameFor(programId){
    showPrompt('Nom de cette séance', 'Ex : Jour 2 - Pull', nom=>{
      if(!nom) return;
      this._appendSeanceToProgram(programId, nom, false);
    });
  },
  _appendSeanceToProgram(programId, seanceNom, isNewProgram){
    const prog = this.db.programmesPerso.find(p=>p.id===programId);
    if(!prog) return;
    // series_reps derive de ce qui a ete reellement saisi dans cette
    // composition (nombre de series + reps max saisies), sinon un defaut
    // raisonnable (3x10) -- garde le meme format "NxM" que tous les autres
    // programmes (cf. parseSeriesCount), donc aucune logique d'affichage ou
    // d'ouverture de seance (openLog) n'a besoin d'etre adaptee.
    const exercices = this.currentLog.exercices.map(exState=>{
      const repsVals = (exState.series||[]).filter(s=>s && s.reps!=null).map(s=>s.reps);
      const repsTarget = repsVals.length ? Math.max(...repsVals) : 10;
      const nbSeries = (exState.series||[]).length || 3;
      return { exercice: exState.exercice, series_reps: nbSeries+'x'+repsTarget };
    });
    const numero = prog.seances.length ? Math.max(...prog.seances.map(s=>s.numero))+1 : 1;
    prog.seances.push({numero, nom: seanceNom, type:'muscu', exercices});
    if(!this.db.settings.programmesVisibles.includes(programId)) this.db.settings.programmesVisibles.push(programId);
    if(!saveDBOrWarn(this.db)){
      prog.seances.pop();
      if(isNewProgram) this.db.programmesPerso = this.db.programmesPerso.filter(p=>p.id!==programId);
      return;
    }
    syncProgrammesPerso(this.db);
    toast('Séance enregistrée dans « '+prog.nom+' » ✅');
  },
  /* ---------- GESTION DES PROGRAMMES PERSO (ecran Programmes) ---------- */
  renderProgrammesPerso(){
    const wrap = document.getElementById('mes-programmes-perso');
    if(!wrap) return;
    const progs = this.db.programmesPerso;
    if(!progs.length){ wrap.innerHTML = ''; return; }
    wrap.innerHTML = `<div class="section-title" style="margin-top:0;">Mes programmes personnalisés</div>` +
      progs.map(p=>`
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="font-size:16px;font-weight:800;">${escapeHtml(p.nom)}</div>
            <button class="icon-btn" title="Supprimer ce programme" onclick="app.deleteProgrammePerso('${p.id}')">${SVG_TRASH}</button>
          </div>
          ${p.seances.length ? p.seances.map(s=>`
            <div class="list-row" style="padding-left:0;padding-right:0;">
              <div class="meta" style="cursor:pointer;" onclick="app.editProgramSeance('${p.id}',${s.numero})"><div class="t1">${escapeHtml(s.nom)}</div><div class="t2">${s.exercices.length} exercice${s.exercices.length>1?'s':''}</div></div>
              <button class="icon-btn" title="Modifier cette séance" onclick="app.editProgramSeance('${p.id}',${s.numero})">${SVG_EDIT}</button>
              <button class="icon-btn" title="Supprimer cette séance" onclick="app.deleteSeancePerso('${p.id}',${s.numero})">${SVG_TRASH}</button>
            </div>`).join('') : `<p class="empty">Aucune séance pour l'instant.</p>`}
        </div>
      `).join('');
  },
  deleteSeancePerso(programId, numero){
    showConfirm('Supprimer cette séance de ton programme ?', ()=>{
      const prog = this.db.programmesPerso.find(p=>p.id===programId);
      if(!prog) return;
      const prev = prog.seances;
      prog.seances = prog.seances.filter(s=>s.numero!==numero);
      if(!saveDBOrWarn(this.db)){ prog.seances = prev; return; }
      syncProgrammesPerso(this.db);
      this.renderProgrammesPerso();
      toast('Séance supprimée');
    });
  },
  deleteProgrammePerso(programId){
    showConfirm('Supprimer tout ce programme personnalisé (toutes ses séances) ?', ()=>{
      const prev = this.db.programmesPerso;
      const visPrev = this.db.settings.programmesVisibles;
      this.db.programmesPerso = this.db.programmesPerso.filter(p=>p.id!==programId);
      this.db.settings.programmesVisibles = this.db.settings.programmesVisibles.filter(id=>id!==programId);
      if(!saveDBOrWarn(this.db)){ this.db.programmesPerso = prev; this.db.settings.programmesVisibles = visPrev; return; }
      syncProgrammesPerso(this.db);
      this.renderProgrammesPerso();
      this.renderProgrammesVisibilite();
      toast('Programme supprimé');
    });
  },
  // Ouvre la composition d'exercices de Musculation libre, PRE-REMPLIE avec
  // les exercices deja enregistres pour cette seance perso -- permet de
  // modifier (ajouter/retirer/remplacer, via les memes boutons que d'habitude)
  // puis d'ecraser la definition existante au lieu d'en creer une nouvelle.
  // Reutilise this.currentLog/view-log tel quel plutot que de dupliquer tout
  // l'ecran de composition -- seul saveSeance() se comporte differemment
  // tant que this._editingProgramSeance est actif (cf. _saveEditedProgramSeance).
  editProgramSeance(programId, numero){
    const prog = this.db.programmesPerso.find(p=>p.id===programId);
    if(!prog) return;
    const seance = prog.seances.find(s=>s.numero===numero);
    if(!seance) return;
    this.stopRestTimer();
    this.stopFormatTimer();
    this._editingProgramSeance = {programId, numero, nom: seance.nom};
    this.currentLog = {
      id: uid(), programmeId: FREE_MUSCU_PROGRAM_ID, seanceNumero: 1, date: todayISO(),
      notes:'', isEdit:false, intensite:5, dureeMin:null, circuitAbdosDureeMin:null,
      exercices: (seance.exercices||[]).map(e=>({
        exercice: e.exercice,
        series: Array.from({length:parseSeriesCount(e.series_reps)}, ()=>({poids:null,reps:null})),
        format: 'normal', supersetNext: false,
        // Retient l'objectif de reps deja prescrit pour cet exercice, pour
        // ne pas le faire retomber a 10 par defaut si on resauvegarde sans
        // avoir retape de reps dans les champs (cf. _saveEditedProgramSeance).
        _origRepsTarget: parseRepsTarget(e.series_reps),
      })),
      cardio: null, finisherCardio: null,
    };
    nav.push('view-log');
    this.renderLog();
  },
  updateEditingSeanceName(v){
    if(!this._editingProgramSeance) return;
    this._editingProgramSeance.nom = v;
  },
  _saveEditedProgramSeance(){
    const ctx = this._editingProgramSeance;
    if(!ctx) return;
    if(!this.currentLog.exercices.length){ toast('Ajoute au moins un exercice avant d\'enregistrer'); return; }
    const prog = this.db.programmesPerso.find(p=>p.id===ctx.programId);
    const seance = prog && prog.seances.find(s=>s.numero===ctx.numero);
    if(!prog || !seance) { this._editingProgramSeance = null; nav.tab('sport'); return; }
    const exercices = this.currentLog.exercices.map(exState=>{
      const repsVals = (exState.series||[]).filter(s=>s && s.reps!=null).map(s=>s.reps);
      const repsTarget = repsVals.length ? Math.max(...repsVals) : (exState._origRepsTarget || 10);
      const nbSeries = (exState.series||[]).length || 3;
      return { exercice: exState.exercice, series_reps: nbSeries+'x'+repsTarget };
    });
    const prevExercices = seance.exercices, prevNom = seance.nom;
    seance.exercices = exercices;
    seance.nom = (ctx.nom||'').trim() || seance.nom;
    if(!saveDBOrWarn(this.db)){ seance.exercices = prevExercices; seance.nom = prevNom; return; }
    syncProgrammesPerso(this.db);
    this._editingProgramSeance = null;
    toast('Séance mise à jour ✅');
    nav.back();
    this.renderProgrammesVisibilite();
    this.renderProgrammesPerso();
  },
  setIntensite(n){ this.currentLog.intensite = n; this.renderLog(); this.autosaveLog(); },
  updateCaloriesMontre(v){ const n = parseFloat(String(v).replace(',','.')); this.currentLog.caloriesMontre = (isFinite(n) && n>0 && n<5000) ? Math.round(n) : null; this.renderLog(); this.autosaveLog(); },
  updateDureeMin(v){ this.currentLog.dureeMin = v===''?null:parseFloat(v); this.renderLog(); this.autosaveLog(); },
  updateCircuitAbdosDuree(v){ this.currentLog.circuitAbdosDureeMin = v===''?null:parseFloat(v); this.renderLog(); this.autosaveLog(); },
  circuitAbdosHTML(circuit, dureeMin){
    // Meme traitement icone/photo que les exercices avec charge (exo-block) :
    // sans ca, le circuit au poids du corps etait le seul endroit du log de
    // seance sans aucun repere visuel du mouvement.
    const rows = circuit.exercices.map(e=>{
      const img = exoImageSrc(e.nom);
      const icon = img
        ? `<div class="exo-ic has-img" title="Voir le poster anatomique" onclick="app.openExoImage('${encodeURIComponent(e.nom)}')"><img src="${img}" alt="${escapeHtml(e.nom)}" loading="lazy" onload="this.parentNode.classList.add('img-ok')" onerror="this.parentNode.classList.add('img-fail')"><span class="exo-fb" aria-hidden="true">${SVG_DUMBBELL}</span></div>`
        : `<div class="exo-ic">${SVG_DUMBBELL}</div>`;
      return `
      <div class="list-row" style="align-items:flex-start;">
        ${icon}
        <div class="meta">
          <div class="t1">${escapeHtml(e.nom)} <span style="font-weight:600;color:var(--text-dim);">— ${escapeHtml(e.consigne||'')}</span></div>
          ${e.commentaire?`<div class="t2">${escapeHtml(e.commentaire)}</div>`:''}
        </div>
      </div>`;
    }).join('');
    return `<div class="card" style="margin-top:12px;">
      <div class="exo-title">${escapeHtml(circuit.titre||'Circuit abdos')}</div>
      <div class="exo-sub" style="margin-bottom:6px;">À la suite du cardio, au poids du corps — pas de charge ni de séries à noter ici.</div>
      ${rows}
      ${circuit.repos?`<p class="small-note" style="margin-top:8px;">Repos : ${escapeHtml(circuit.repos)}</p>`:''}
      <div class="field" style="margin-top:12px;"><label>Durée totale du circuit (min)</label>
        <input type="number" inputmode="numeric" placeholder="Ex : 8 à 10" value="${dureeMin!=null?dureeMin:''}" onchange="app.updateCircuitAbdosDuree(this.value)"></div>
      <p class="small-note" style="margin-top:6px;">Optionnel, mais s'ajoute à la durée du cardio ci-dessus pour estimer les calories brûlées de la séance — sans elle, ce circuit n'est pas compté.</p>
    </div>`;
  },
  cardioBlockHTML(seanceDef, state, kind, semaine, progressionDuree, compact){
    const target = progressionDuree && semaine!=null ? getProgressionValue(progressionDuree, semaine) : null;
    if(kind!=='cardio'){
      // Finisher : une seule activité, présentation compacte (inchangé).
      return this.cardioBlocHTML(seanceDef, state, kind, 0, true);
    }
    const blocs = state.blocs;
    const blocsHTML = blocs.map((b,i)=>`
      <div class="card" style="margin:0 0 10px;padding:14px;background:var(--input-bg);box-shadow:none;">
        ${blocs.length>1?`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div class="exo-sub" style="font-weight:700;">Activité ${i+1}</div>
          <button class="link" onclick="app.removeCardioBloc(${i})">Retirer</button>
        </div>`:''}
        ${this.cardioBlocHTML(seanceDef, b, kind, i, false)}
      </div>
    `).join('');
    return `
      <div class="section-title" style="margin-top:0;">Type de cardio</div>
      ${blocsHTML}
      ${blocs.length<2?`<button type="button" class="btn btn-secondary" onclick="app.addCardioBloc()">＋ Ajouter une 2ᵉ activité (ex : vélo puis marche)</button>`:''}
      ${target?`<div class="exo-target" style="margin-top:10px;">Cible semaine ${semaine} : ${escapeHtml(target)}</div>`:''}
      ${seanceDef.commentaire?`<p class="small-note" style="margin-top:10px;">${escapeHtml(seanceDef.commentaire)}</p>`:''}
      <div class="field" style="margin-top:12px;"><label>Ressenti</label>
        <div class="pill-row">
          ${['facile','moyen','difficile'].map(r=>`<button type="button" class="pill ${state.ressenti===r?'active':''}" onclick="app.setRessenti('${r}')">${r.charAt(0).toUpperCase()+r.slice(1)}</button>`).join('')}
        </div></div>
    `;
  },
  cardioBlocHTML(seanceDef, b, kind, idx, compact){
    const suggested = (seanceDef.modalitesSuggerees||[]).map(normalize);
    const ordered = CARDIO_TYPES.slice().sort((a,c)=>{
      const ai = suggested.indexOf(normalize(a.id)), ci = suggested.indexOf(normalize(c.id));
      return (ai===-1?99:ai)-(ci===-1?99:ci);
    });
    const pills = ordered.map(c=> `<button type="button" class="pill cardio ${b.type===c.id?'active':''}" onclick="app.setCardioType('${kind}',${idx},'${c.id}')">${escapeHtml(c.label)}</button>`).join('');
    return `
      <div class="pill-row">${pills}</div>
      <div class="row" style="margin-top:12px;">
        <div class="field"><label>Durée (min)</label><input type="number" inputmode="numeric" value="${b.duree!=null?b.duree:''}" onchange="app.updateCardio('${kind}',${idx},'duree',this.value)"></div>
        ${!compact?`<div class="field"><label>Distance (km)</label><input type="number" inputmode="decimal" value="${b.distance!=null?b.distance:''}" onchange="app.updateCardio('${kind}',${idx},'distance',this.value)"></div>`:''}
      </div>
    `;
  },
  setCardioType(kind, idx, id){
    if(kind==='cardio') this.currentLog.cardio.blocs[idx].type = id;
    else this.currentLog.finisherCardio.type = id;
    this.renderLog();
    this.autosaveLog();
  },
  setRessenti(r){ this.currentLog.cardio.ressenti = r; this.renderLog(); this.autosaveLog(); },
  updateCardio(kind, idx, field, val){
    const num = val===''? null : parseFloat(val);
    if(kind==='cardio') this.currentLog.cardio.blocs[idx][field] = num;
    else this.currentLog.finisherCardio[field] = num;
    this.autosaveLog();
  },
  addCardioBloc(){
    const blocs = this.currentLog.cardio.blocs;
    if(blocs.length>=2) return;
    const prog = PROGRAMS.find(p=>p.id===this.currentLog.programmeId);
    const seanceDef = prog.seances.find(s=>s.numero===this.currentLog.seanceNumero);
    const usedTypes = blocs.map(b=>b.type);
    const suggested = (seanceDef.modalitesSuggerees||[]).find(t=>!usedTypes.includes(t));
    const fallback = CARDIO_TYPES.map(c=>c.id).find(t=>!usedTypes.includes(t));
    blocs.push({type: suggested || fallback || 'marche', duree:null, distance:null});
    this.renderLog();
    this.autosaveLog();
  },
  removeCardioBloc(idx){
    const blocs = this.currentLog.cardio.blocs;
    if(blocs.length<=1) return;
    blocs.splice(idx,1);
    this.renderLog();
    this.autosaveLog();
  },
  updateSerie(exIdx, serieIdx, field, val, el){
    this.currentLog.exercices[exIdx].series[serieIdx][field] = val===''? null : parseFloat(val);
    this.autosaveLog();
    // Retour visuel immediat "serie terminee" sans re-rendre toute la carte
    // (pour ne pas perdre le focus/scroll pendant une saisie en salle) :
    // on bascule juste la classe .done sur CETTE ligne. Le numero de serie
    // (.s-num) ne change jamais ; c'est la case .s-check (colonne dediee)
    // qui se colore via CSS quand .done est present.
    const row = el && el.closest ? el.closest('.series-row') : null;
    if(row){
      const wasDone = row.classList.contains('done');
      const inputs = row.querySelectorAll('input');
      const done = inputs.length>0 && Array.from(inputs).every(inp=>inp.value!=='');
      row.classList.toggle('done', done);
      this.refreshActiveSets();
      // La serie vient d'etre completee (tous les champs remplis) : on lance
      // automatiquement le repos, comme le ferait un coach entre deux
      // series. Un bouton ▶ reste dispo pour le (re)lancer manuellement.
      if(done && !wasDone) this.startRestTimer(exIdx);
    }
  },
  addSerie(exIdx){ this.currentLog.exercices[exIdx].series.push({poids:null,reps:null}); this.renderLog(); this.autosaveLog(); },
  removeSerie(exIdx){ const s=this.currentLog.exercices[exIdx].series; if(s.length>1) s.pop(); this.renderLog(); this.autosaveLog(); },


  /* ---------- SONNERIE (element <audio> : sur iPhone, Web Audio est coupe par l'interrupteur silencieux) ---------- */
  _makeWavURL(pattern, minDur){
    const sr = 22050;
    const total = Math.max(minDur||0, ...pattern.map(b=>b.t+b.dur)) + 0.08;
    const n = Math.ceil(total*sr), pcm = new Int16Array(n);
    pattern.forEach(b=>{
      const i0 = Math.floor(b.t*sr), len = Math.floor(b.dur*sr);
      for(let i=0; i<len && i0+i<n; i++){
        const x = i/sr;
        const env = Math.min(1, i/(0.008*sr)) * Math.min(1, (len-i)/(0.03*sr));
        const v = (Math.sin(2*Math.PI*b.f*x) + 0.4*Math.sin(2*Math.PI*b.f*2*x)) / 1.4 * env * 0.95;
        pcm[i0+i] = Math.max(-32767, Math.min(32767, pcm[i0+i] + Math.round(v*32767)));
      }
    });
    const buf = new ArrayBuffer(44 + n*2), dv = new DataView(buf);
    const wr = (o,str)=>{ for(let i=0;i<str.length;i++) dv.setUint8(o+i, str.charCodeAt(i)); };
    wr(0,'RIFF'); dv.setUint32(4, 36+n*2, true); wr(8,'WAVE'); wr(12,'fmt ');
    dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,1,true);
    dv.setUint32(24,sr,true); dv.setUint32(28,sr*2,true); dv.setUint16(32,2,true); dv.setUint16(34,16,true);
    wr(36,'data'); dv.setUint32(40, n*2, true);
    for(let i=0;i<n;i++) dv.setInt16(44+i*2, pcm[i], true);
    return URL.createObjectURL(new Blob([buf], {type:'audio/wav'}));
  },
  _cueURL(kind){
    if(!this._cueURLs) this._cueURLs = {};
    if(!this._cueURLs[kind]){
      const P = {
        silent: [],
        rest:   [{t:0,dur:.22,f:880},{t:.32,dur:.22,f:880},{t:.64,dur:.22,f:880},{t:.96,dur:.5,f:1320}],
        tick:   [{t:0,dur:.15,f:880}],
        final:  [{t:0,dur:.22,f:660},{t:.3,dur:.22,f:660},{t:.6,dur:.5,f:990}]
      };
      this._cueURLs[kind] = this._makeWavURL(P[kind]||[], kind==='silent' ? 0.12 : 0);
    }
    return this._cueURLs[kind];
  },
  _ensureCueAudio(){
    if(!this._cueAudio){
      const a = new Audio(); a.preload = 'auto'; a.setAttribute('playsinline','');
      this._cueAudio = a;
    }
    return this._cueAudio;
  },
  // 'transient' : son court qui n'est pas coupe par l'interrupteur silencieux ; repli silencieux si non supporte.
  _setAudioSession(){
    try{ if(navigator.audioSession && navigator.audioSession.type !== 'transient') navigator.audioSession.type = 'transient'; }catch(e){}
  },
  // A appeler dans un geste utilisateur (debut du repos) : Safari n'autorise un son declenche par
  // le minuteur que si cet element a deja ete lance une fois par un geste.
  _unlockCueAudio(){
    try{
      if(this._audioUnlocked || this._audioUnlocking) return;
      const a = this._ensureCueAudio();
      this._setAudioSession();
      this._audioUnlocking = true;
      a.src = this._cueURL('silent');
      const pr = a.play();
      const done = ok=>{ this._audioUnlocking = false; if(ok){ this._audioUnlocked = true; try{ a.pause(); }catch(e){} } };
      if(pr && pr.then) pr.then(()=>done(true)).catch(()=>done(false)); else done(true);
    }catch(e){ this._audioUnlocking = false; }
  },
  // Renvoie true si le son a ete confie a l'element <audio>.
  _playCue(kind){
    try{
      const a = this._cueAudio;
      if(!a || !this._audioUnlocked) return false;
      this._setAudioSession();
      a.pause();
      a.src = this._cueURL(kind);
      a.currentTime = 0;
      const pr = a.play();
      if(pr && pr.catch) pr.catch(()=>{ this._audioUnlocked = false; kind==='rest' ? this._restTimerFinishedCueWA() : this._formatTimerCueWA(kind==='final'); });
      return true;
    }catch(e){ return false; }
  },
  _restTimerFinishedCue(){
    try{ if(navigator.vibrate) navigator.vibrate([200,100,200]); }catch(e){}
    if(!this._playCue('rest')) this._restTimerFinishedCueWA();
  },
  _formatTimerCue(isFinal){
    try{ if(navigator.vibrate) navigator.vibrate(isFinal?[200,100,200,100,200]:[120]); }catch(e){}
    if(!this._playCue(isFinal?'final':'tick')) this._formatTimerCueWA(isFinal);
  },
  // Bouton « Tester la sonnerie » (Reglages) : lance le son depuis un vrai geste.
  testCue(){
    try{
      const a = this._ensureCueAudio();
      this._setAudioSession();
      a.pause(); a.src = this._cueURL('rest'); a.currentTime = 0;
      const pr = a.play();
      const ok = ()=>{ this._audioUnlocked = true; toast('Sonnerie lancée — tu dois l’entendre. Sinon : volume, ou mode silencieux de l’iPhone.'); };
      const ko = ()=>{ this._restTimerFinishedCueWA(); toast('Son lancé en mode de secours. Si tu n’entends rien : volume ou mode silencieux.'); };
      if(pr && pr.then) pr.then(ok).catch(ko); else ok();
    }catch(e){ this._restTimerFinishedCueWA(); }
  },


  /* ---------- SEANCE EXPRESS ---------- */
  openExpress(){
    const p = this.db.settings.expressPrefs || {};
    const okG = (p.groupes||[]).filter(k=>EXPRESS_GROUPS.some(g=>g.k===k));
    this._express = { duree: p.duree||30, groupes: okG, tier: (p.tier===0||p.tier===1||p.tier===2) ? p.tier : 2,
      seed: Math.floor(Math.random()*1e9)+1, res: null, step: 'form' };
    this.renderExpress();
    Sheets.open('express-overlay');
  },
  closeExpress(){ Sheets.close('express-overlay'); this._express = null; },
  _expressSavePrefs(){
    const E = this._express; if(!E) return;
    this.db.settings.expressPrefs = {duree:E.duree, groupes:E.groupes.slice(), tier:E.tier};
    saveDBOrWarn(this.db);
  },
  expressSet(field, v){
    const E = this._express; if(!E) return;
    E[field] = v; this.renderExpress();
  },
  expressToggleGroup(k){
    const E = this._express; if(!E) return;
    const i = E.groupes.indexOf(k);
    if(i>=0) E.groupes.splice(i,1); else E.groupes.push(k);
    this.renderExpress();
  },
  expressPreset(i){
    const E = this._express; if(!E) return;
    const g = EXPRESS_PRESETS[i].g;
    const same = g.length===E.groupes.length && g.every(k=>E.groupes.includes(k));
    E.groupes = same ? [] : g.slice();
    this.renderExpress();
  },
  _expressRecent(){
    const names = new Set();
    this.db.seances.filter(l=>l.exercices && l.exercices.length).slice()
      .sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0)).slice(0,3)
      .forEach(l=>l.exercices.forEach(e=>names.add(e.exercice)));
    return names;
  },
  expressGenerate(regen){
    const E = this._express; if(!E || !E.groupes.length) return;
    if(regen) E.seed += 1;
    this._expressSavePrefs();
    E.res = expressGenerate({ duree:E.duree, groupes:E.groupes, tier:E.tier, seed:E.seed, recent:this._expressRecent(), supersets: !!this.db.settings.formatsAvances });
    E.step = 'plan';
    this.renderExpress();
  },
  expressBack(){ const E = this._express; if(!E) return; E.step = 'form'; this.renderExpress(); },
  expressSwap(i){
    const E = this._express; if(!E || !E.res) return;
    const plan = E.res.plan;
    const alts = expressAlternatives(plan, i, E.tier, this._expressRecent());
    if(!alts.length){ toast('Pas d’autre exercice équivalent'); return; }
    const pick = alts[Math.floor(Math.random()*alts.length)];
    const old = plan[i];
    plan[i] = Object.assign({}, pick, {superset: old.superset});
    E.res.total = expressPlanTime(plan);
    this.renderExpress();
  },
  expressRemove(i){
    const E = this._express; if(!E || !E.res) return;
    const plan = E.res.plan;
    if(plan.length<=1){ toast('Garde au moins un exercice'); return; }
    if(plan[i].superset) plan[i].superset = false;
    if(i>0 && plan[i-1].superset) plan[i-1].superset = false;
    plan.splice(i,1);
    E.res.total = expressPlanTime(plan);
    this.renderExpress();
  },
  renderExpress(){
    const E = this._express, body = document.getElementById('express-body');
    if(!E || !body) return;
    const prevScroll = body.scrollTop;
    if(E.step==='form'){
      const dur = [15,20,30,40,45,60];
      const presets = EXPRESS_PRESETS.map((p,i)=>{
        const on = p.g.length===E.groupes.length && p.g.every(k=>E.groupes.includes(k));
        return `<button type="button" class="pill preset ${on?'active':''}" onclick="app.expressPreset(${i})">${escapeHtml(p.l)}</button>`;
      }).join('');
      const groups = EXPRESS_GROUPS.map(g=>`<button type="button" class="pill ${E.groupes.includes(g.k)?'active':''}" onclick="app.expressToggleGroup('${g.k}')">${escapeHtml(g.l)}</button>`).join('');
      const tiers = EXPRESS_TIERS.map(t=>`<button type="button" class="${E.tier===t.t?'active':''}" onclick="app.expressSet('tier',${t.t})">${escapeHtml(t.l)}</button>`).join('');
      const hint = EXPRESS_TIERS.find(t=>t.t===E.tier).hint;
      body.innerHTML = `
        <div class="ex-sec">Durée</div>
        <div class="ex-pills">${dur.map(d=>`<button type="button" class="pill ${E.duree===d?'active':''}" onclick="app.expressSet('duree',${d})">${d} min</button>`).join('')}</div>
        <div class="ex-sec">Muscles</div>
        <div class="ex-pills" style="margin-bottom:8px;">${presets}</div>
        <div class="ex-pills">${groups}</div>
        <div class="ex-sec">Matériel</div>
        <div class="segmented">${tiers}</div>
        <div class="ex-hint">${escapeHtml(hint)}</div>
        <button type="button" class="btn btn-primary ex-go" ${E.groupes.length?'':'disabled'} onclick="app.expressGenerate()">${E.groupes.length?'Générer la séance':'Choisis au moins un muscle'}</button>`;
    } else {
      const r = E.res, plan = r.plan;
      const totMin = Math.round((r.total + r.reserve)/60);
      const nSeries = plan.reduce((a,e)=>a+e.sets,0);
      const gl = k=> (EXPRESS_GROUPS.find(g=>g.k===k)||{}).l || k;
      const rows = plan.map((e,i)=>{
        const img = exoImageSrc(e.nom);
        const reps = e.timed ? e.reps+' s' : e.reps;
        const detail = `<span class="nw">${e.sets} × ${reps}${e.uni?' / côté':''}</span> · <span class="nw">repos ${e.rest} s</span>`;
        const tag = e.superset ? '<span class="tag">Superset</span>' : '';
        return `<div class="ex-row">
          <div class="ex-thumb ${img?'':'noimg'}">${img?`<img src="${img}" alt="" loading="lazy" onload="this.parentNode.classList.add('ok')" onerror="this.parentNode.classList.add('fail')">`:''}<span class="ph">${SVG_DUMBBELL}</span></div>
          <div class="ex-meta"><div class="n">${escapeHtml(e.nom)}${tag}</div><div class="d">${escapeHtml(gl(e.g))} · ${detail}</div></div>
          <button type="button" class="icon-btn" title="Remplacer" aria-label="Remplacer ${escapeHtml(e.nom)}" onclick="app.expressSwap(${i})">${SVG_SWAP}</button>
          <button type="button" class="icon-btn" title="Retirer" aria-label="Retirer ${escapeHtml(e.nom)}" onclick="app.expressRemove(${i})">${SVG_TRASH}</button>
        </div>`;
      }).join('');
      const notes = r.notes.map(n=>`<div class="ex-note">${escapeHtml(n)}</div>`).join('');
      body.innerHTML = `
        <div class="ex-sum"><div class="big">≈ ${totMin} min</div><div class="sub">${plan.length} exercices · ${nSeries} séries${r.reserve?'<br>échauffement compris':''}</div></div>
        ${notes}
        <div class="ex-list">${rows}</div>
        <div class="ex-actions">
          <button type="button" class="btn btn-secondary" onclick="app.expressGenerate(true)">Regénérer</button>
          <button type="button" class="btn btn-primary" onclick="app.expressLaunch()">Lancer la séance</button>
        </div>
        <button type="button" class="link ex-back" onclick="app.expressBack()">Modifier durée, muscles ou matériel</button>`;
    }
    body.scrollTop = E.step==='form' ? prevScroll : 0;
  },
  expressLaunch(){
    const E = this._express; if(!E || !E.res || !E.res.plan.length) return;
    const plan = E.res.plan.map(e=>({
      exercice: e.nom,
      series: Array.from({length:e.sets}, ()=>({poids:null,reps:null})),
      format: 'normal', supersetNext: !!e.superset,
      // prescription portee par l'exercice (lue comme celle d'un programme : repos du minuteur, objectif de reps)
      def: Object.assign({series_reps: e.sets+'x'+e.reps+(e.timed?'s':''), recup: e.rest+'s'},
        e.timed ? {mode:'reps_only', commentaire:'Gainage : note les secondes tenues dans REPS.'} : (e.uni ? {commentaire:'Chaque côté.'} : {}))
    }));
    const today = todayISO();
    const existing = this.db.seances.find(s=>s.programmeId===FREE_MUSCU_PROGRAM_ID && s.seanceNumero===1 && s.date===today);
    const go = ()=>{
      this.closeExpress();
      this.openLog(FREE_MUSCU_PROGRAM_ID, 1);
      const L = this.currentLog;
      L.exercices = (L.exercices||[]).concat(plan);
      this.renderLog();
      this.autosaveLog();
    };
    if(existing && existing.exercices && existing.exercices.length){
      showConfirm('Tu as déjà une séance libre aujourd’hui. Ajouter ces exercices à la suite ?', go);
    } else go();
  },


  /* ---------- VERIFICATION DES IMAGES D'EXERCICES ---------- */
  openImgCheck(){
    Sheets.open('imgcheck-overlay');
    this.runImgCheck();
  },
  closeImgCheck(){ this._imgCheckRun = (this._imgCheckRun||0)+1; Sheets.close('imgcheck-overlay'); },
  runImgCheck(){
    const body = document.getElementById('imgcheck-body');
    const run = (this._imgCheckRun = (this._imgCheckRun||0)+1);
    if(navigator.onLine === false){
      body.innerHTML = '<div class="ic-sum">Hors connexion</div><div class="ic-sub">Le test a besoin du réseau. Reconnecte-toi puis relance.</div><button type="button" class="btn btn-secondary" onclick="app.runImgCheck()">Relancer</button>';
      return;
    }
    const names = Array.from(new Set(Object.keys(EXERCICE_MUSCLE_GROUPS).concat((this.db.exercicesPerso||[]).map(e=>e.nom))));
    const withImg = names.filter(n=>exoImageSrc(n));
    const without = names.filter(n=>!exoImageSrc(n));
    const files = Array.from(new Set(withImg.map(n=>exoImageSrc(n))));
    const result = {};
    let done = 0;
    body.innerHTML = `<div class="ic-sum">Test de ${files.length} images…</div><div class="ic-bar"><i id="ic-fill"></i></div><div class="ic-sub" id="ic-count">0 / ${files.length}</div>`;
    const finish = ()=>{
      if(run!==this._imgCheckRun) return;
      const missing = withImg.filter(n=>result[exoImageSrc(n)]===false);
      const okCount = files.filter(f=>result[f]!==false).length;
      this._imgReport = { missing: missing.map(n=>n+' — '+exoImageSrc(n)), without: without.slice() };
      const li = a=>a.map(x=>`<div class="ic-li">${escapeHtml(x)}</div>`).join('');
      const liM = missing.map(n=>`<div class="ic-li">${escapeHtml(n)}<small>${escapeHtml(exoImageSrc(n))}</small></div>`).join('');
      body.innerHTML = `
        <div class="ic-sum">${okCount} images chargent · ${files.length-okCount} introuvables</div>
        <div class="ic-sub">${without.length} exercices n’ont aucune image associée dans l’appli.</div>
        ${missing.length?`<div class="ic-h bad">Fichier introuvable (${missing.length})</div><div class="ic-sub">L’image est prévue mais le fichier est absent ou mal nommé sur GitHub.</div>${liM}`:''}
        ${without.length?`<div class="ic-h">Sans image associée (${without.length})</div>${li(without)}`:''}
        <div class="ex-actions"><button type="button" class="btn btn-secondary" onclick="app.runImgCheck()">Relancer</button><button type="button" class="btn btn-primary" onclick="app.copyImgReport()">Copier le rapport</button></div>`;
    };
    let idx = 0, active = 0;
    const next = ()=>{
      if(run!==this._imgCheckRun) return;
      while(active<8 && idx<files.length){
        const f = files[idx++]; active++;
        const im = new Image(); let settled = false;
        const end = ok=>{ if(settled) return; settled = true; result[f] = ok; active--; done++;
          const fill = document.getElementById('ic-fill'), c = document.getElementById('ic-count');
          if(fill) fill.style.width = Math.round(done/files.length*100)+'%'; if(c) c.textContent = done+' / '+files.length;
          if(done===files.length) finish(); else next(); };
        im.onload = ()=>end(true); im.onerror = ()=>end(false);
        setTimeout(()=>end(false), 10000);
        im.src = f + (f.indexOf('?')<0 ? '?chk='+Date.now() : '');
      }
    };
    if(!files.length) finish(); else next();
  },
  copyImgReport(){
    const r = this._imgReport; if(!r) return;
    const txt = 'Images introuvables ('+r.missing.length+') :\n'+r.missing.join('\n')+'\n\nSans image associée ('+r.without.length+') :\n'+r.without.join('\n');
    const ok = ()=>toast('Rapport copié');
    try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(ok).catch(()=>toast('Copie impossible')); return; } }catch(e){}
    toast('Copie impossible');
  },

  /* ---------- MINUTEUR DE REPOS ---------- */
  startRestTimer(exIdx){
    const L = this.currentLog;
    const prog = PROGRAMS.find(p=>p.id===L.programmeId);
    const seanceDef = prog.seances.find(s=>s.numero===L.seanceNumero);
    const exState = L.exercices[exIdx];
    const def = (seanceDef.exercices||[]).find(e=>e.exercice===exState.exercice) || exState.def || {};
    const seconds = parseRecupSeconds(def.recup) || REST_TIMER_DEFAULT_SEC;
    this._startRestTimerSeconds(seconds, exState.exercice);
  },
  _startRestTimerSeconds(seconds, label){
    // Debloque/reveille l'AudioContext ICI, de facon SYNCHRONE dans la pile
    // d'appel du geste utilisateur qui declenche le repos (tap sur ▶, ou
    // saisie d'une serie) -- Safari/iOS exige qu'un AudioContext soit cree
    // OU reveille (.resume()) pendant un geste utilisateur reel pour
    // pouvoir emettre du son plus tard. Sans ca, en créer un nouveau au
    // moment ou le minuteur arrive a zero (dans _restTimerFinishedCue,
    // appele depuis un setInterval -- donc HORS geste utilisateur) reste
    // muet sur iPhone sans la moindre erreur : c'est exactement pourquoi le
    // bip ne se faisait jamais entendre. On reutilise la meme instance
    // (creee une seule fois) plutot que d'en recreer une a chaque repos.
    this._unlockRestTimerAudio();
    clearInterval(this._restInterval);
    // Le minuteur repose sur une HEURE DE FIN (endAt), pas sur un compteur
    // decremente chaque seconde : iOS suspend le JavaScript quand l'ecran se
    // verrouille, un compteur se figeait alors. Le temps restant est recalcule
    // a chaque tick et a chaque retour dans l'appli (cf. _syncTimers).
    this.restTimer = { total: seconds, remaining: seconds, endAt: Date.now()+seconds*1000, label: label || '', done: false };
    this.renderRestTimer();
    this._restInterval = setInterval(()=>this._tickRestTimer(), 250);
    this._updateWakeLock();
  },
  _unlockRestTimerAudio(){
    this._unlockCueAudio();
    try{
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if(!Ctx) return;
      if(!this._audioCtx) this._audioCtx = new Ctx();
      if(this._audioCtx.state === 'suspended') this._audioCtx.resume().catch(()=>{});
    }catch(e){}
  },
  _tickRestTimer(){
    const r = this.restTimer;
    if(!r){ clearInterval(this._restInterval); return; }
    if(r.done) return;
    const now = Date.now();
    r.remaining = Math.max(0, Math.ceil((r.endAt - now)/1000));
    if(r.remaining <= 0){
      r.done = true;
      clearInterval(this._restInterval);
      // Bip seulement si la fin vient d'avoir lieu : si l'ecran etait verrouille,
      // on affiche « Repos terminé » au retour, sans bip en retard.
      if(now - r.endAt < 2500) this._restTimerFinishedCue();
      this._updateWakeLock();
    }
    this.renderRestTimer();
  },
  adjustRestTimer(deltaSec){
    const r = this.restTimer; if(!r) return;
    const now = Date.now();
    const base = r.done ? now : r.endAt;
    r.endAt = Math.max(now, base + deltaSec*1000);
    r.remaining = Math.max(0, Math.ceil((r.endAt - now)/1000));
    r.total = Math.max(r.total, r.remaining);
    if(r.done && r.remaining > 0){
      r.done = false;
      clearInterval(this._restInterval);
      this._restInterval = setInterval(()=>this._tickRestTimer(), 250);
    }
    this._updateWakeLock();
    this.renderRestTimer();
  },
  stopRestTimer(){
    clearInterval(this._restInterval);
    this.restTimer = null;
    this._updateWakeLock();
    this.renderRestTimer();
  },
  // Resynchronise les minuteurs apres une mise en veille / un retour dans l'appli.
  _syncTimers(){
    try{
      if(this.restTimer && !this.restTimer.done) this._tickRestTimer();
      if(this._fmtTimer && this._fmtTimer.running) this._tickFormatTimer();
      this._updateWakeLock();
    }catch(e){}
  },
  // Garde l'ecran allume tant qu'un minuteur tourne (reglage « Écran allumé pendant le repos »).
  _timersActive(){
    return !!((this.restTimer && !this.restTimer.done) || (this._fmtTimer && this._fmtTimer.running));
  },
  _updateWakeLock(){
    const want = this._timersActive() && this.db.settings.garderEcranAllume !== false && document.visibilityState === 'visible';
    if(want){
      try{
        if(!('wakeLock' in navigator) || this._wakeLock || this._wakeLockPending) return;
        this._wakeLockPending = true;
        navigator.wakeLock.request('screen').then(wl=>{
          this._wakeLockPending = false;
          if(!this._timersActive()){ try{ wl.release(); }catch(e){} return; }
          this._wakeLock = wl;
          wl.addEventListener('release', ()=>{ if(this._wakeLock===wl) this._wakeLock = null; });
        }).catch(()=>{ this._wakeLockPending = false; });
      }catch(e){ this._wakeLockPending = false; }
    } else if(this._wakeLock){
      const wl = this._wakeLock; this._wakeLock = null;
      try{ wl.release(); }catch(e){}
    }
  },
  toggleFonctionsIA(v){
    this.db.settings.fonctionsIA = !!v;
    if(!saveDBOrWarn(this.db)) return;
    document.getElementById('set-ia-link').style.display = v ? '' : 'none';
    document.getElementById('set-ia-toggle-row').classList.toggle('last', !v);
  },
  toggleSportBudget(v){
    this.db.settings.ajouterCaloriesSport = !!v;
    if(!saveDBOrWarn(this.db)) return;
    toast(v ? 'Le sport est ajouté à ton budget du jour' : 'Budget fixe : le sport n’est plus ajouté');
  },
  toggleWakeLock(v){
    this.db.settings.garderEcranAllume = !!v;
    if(!saveDBOrWarn(this.db)) return;
    this._updateWakeLock();
    toast(v ? 'L’écran restera allumé pendant le repos' : 'L’écran peut se mettre en veille pendant le repos');
  },
  _restTimerFinishedCueWA(){
    // navigator.vibrate n'existe tout simplement pas sous Safari/iOS (API de
    // vibration jamais implementee par WebKit, meme en PWA installee sur
    // l'ecran d'accueil) -- ce n'est pas un bug corrigible cote code, juste
    // une limite de la plateforme sur iPhone. Ca fonctionne en revanche sur
    // Android/Chrome, d'ou le garde-fou ci-dessous plutot qu'un appel
    // suppose toujours disponible.
    try{ if(navigator.vibrate) navigator.vibrate([200,100,200]); }catch(e){}
    try{
      // Reutilise l'AudioContext deja debloque par _unlockRestTimerAudio()
      // (appele de facon synchrone lors du geste utilisateur qui a demarre
      // CE repos) plutot que d'en creer un nouveau ici -- on est appele
      // depuis un setInterval, donc hors geste utilisateur, et un
      // AudioContext cree a ce moment-la reste muet sur iPhone.
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if(!Ctx) return;
      if(!this._audioCtx) this._audioCtx = new Ctx();
      const ctx = this._audioCtx;
      if(ctx.state === 'suspended') ctx.resume().catch(()=>{});
      const beep = (start, dur)=>{
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = 880;
        o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
        g.gain.exponentialRampToValueAtTime(0.8, ctx.currentTime + start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
        o.start(ctx.currentTime + start);
        o.stop(ctx.currentTime + start + dur + 0.03);
      };
      beep(0, 0.16);
      beep(0.22, 0.16);
    }catch(e){}
  },
  // Serie active / compteurs : calcule tout depuis le DOM (aucune donnee
  // ecrite) apres chaque rendu ou saisie. L'exercice "en cours" est le
  // premier dont toutes les series ne sont pas validees.
  refreshActiveSets(){
    const blocks = document.querySelectorAll('#log-body .exo-block');
    let cur = false, tot = 0, done = 0;
    blocks.forEach(b=>{
      const rows = b.querySelectorAll('.series-row');
      const chip = b.querySelector('.exo-prog');
      rows.forEach(r=>r.classList.remove('active-set'));
      if(!rows.length){ b.classList.remove('exo-current'); if(chip){ chip.textContent=''; chip.classList.remove('complete'); } return; }
      const d = Array.from(rows).filter(r=>r.classList.contains('done')).length;
      tot += rows.length; done += d;
      const complete = d===rows.length;
      if(chip){ chip.textContent = complete ? '✓ '+d+'/'+rows.length : d+'/'+rows.length; chip.classList.toggle('complete', complete); }
      const isCur = !complete && !cur;
      b.classList.toggle('exo-current', isCur);
      if(isCur){ cur = true; const first = Array.from(rows).find(r=>!r.classList.contains('done')); if(first) first.classList.add('active-set'); }
    });
    const wrap = document.getElementById('lh-prog');
    if(wrap){
      wrap.hidden = tot===0;
      const f = document.getElementById('lh-fill'); if(f) f.style.width = (tot? Math.round(done/tot*100):0)+'%';
      const c = document.getElementById('lh-count'); if(c) c.textContent = done+' / '+tot+' séries';
    }
  },
  // Chrono de seance : base sur L.startedAt (enregistre avec la seance), donc il
  // continue si on quitte puis rouvre la seance ou si l'appli est fermee par iOS.
  // Masque : seance d'un autre jour, seance deja terminee (endedAt, pose par
  // "Enregistrer"), ancienne seance sans heure de depart, ou au-dela de 4 h
  // (seance laissee ouverte) pour ne jamais afficher une duree absurde.
  _logChronoSetup(L, editingSeance){
    const el = document.getElementById('log-chrono'); if(!el) return;
    clearInterval(this._chronoTimer);
    if(editingSeance || L.date!==todayISO() || !L.startedAt || L.endedAt){ el.hidden = true; return; }
    const tick = ()=>{
      const v = document.getElementById('view-log');
      if(!v || !v.classList.contains('active')){ clearInterval(this._chronoTimer); return; }
      const sec = Math.max(0, Math.floor((Date.now()-L.startedAt)/1000));
      if(sec>4*3600){ el.hidden = true; return; }
      const h = Math.floor(sec/3600), m = Math.floor(sec%3600/60), ss = sec%60;
      el.hidden = false;
      el.textContent = (h ? h+':'+String(m).padStart(2,'0') : String(m).padStart(2,'0')) + ':' + String(ss).padStart(2,'0');
    };
    tick();
    this._chronoTimer = setInterval(tick, 1000);
  },
  renderRestTimer(){
    const bar = document.getElementById('rest-timer-bar');
    if(!bar) return;
    if(!this.restTimer){ bar.hidden = true; bar.innerHTML = ''; delete bar.dataset.sig; return; }
    const r = this.restTimer;
    const mm = Math.floor(r.remaining/60), ss = r.remaining%60;
    const txt = mm+':'+String(ss).padStart(2,'0');
    const R = 26, C = 2*Math.PI*R;
    const off = (C*(1 - (r.total ? Math.max(0, Math.min(1, r.remaining/r.total)) : 0))).toFixed(1);
    const sig = (r.done?'1':'0')+'|'+(r.label||'');
    bar.hidden = false;
    bar.classList.toggle('done', r.done);
    // Mise a jour en place tant que la structure ne change pas : l'anneau
    // se vide en continu grace a la transition CSS (re-creer le DOM a
    // chaque seconde casserait l'animation).
    const ring = bar.querySelector('.rt-ring .bar');
    if(ring && bar.dataset.sig===sig){
      ring.style.strokeDashoffset = off;
      const t = bar.querySelector('.rt-time'); if(t) t.textContent = txt;
      return;
    }
    bar.dataset.sig = sig;
    bar.innerHTML = `
      <div class="rt-ring"><svg viewBox="0 0 60 60" aria-hidden="true"><circle class="trk" cx="30" cy="30" r="${R}"/><circle class="bar" cx="30" cy="30" r="${R}" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${off}"/></svg><div class="rt-time">${txt}</div></div>
      <div class="rt-label">${r.done ? "Repos terminé" : 'Repos'}${r.label ? ' — '+escapeHtml(r.label) : ''}</div>
      <button type="button" class="rt-btn" onclick="app.adjustRestTimer(-15)">-15s</button>
      <button type="button" class="rt-btn" onclick="app.adjustRestTimer(15)">+15s</button>
      <button type="button" class="icon-btn" title="Arrêter le repos" onclick="app.stopRestTimer()">${SVG_CHECK}</button>
    `;
  },

  /* ---------- FORMATS DE SEANCE (superset / EMOM / AMRAP / drop-set / echec) ---------- */
  // v1 (30/09) : superset, EMOM, AMRAP. v2 (30/09, meme session) : ajout de
  // drop-set et echec, a la demande de Christophe. Le format est un choix
  // PAR EXERCICE DE CETTE SEANCE (this.currentLog), jamais ecrit dans la
  // definition du programme
  // (PROGRAMS/data/programs) -- au meme titre que le remplacement d'exercice
  // deja existant (cf. pickExercice), donc regenerable/rejouable sans copier
  // aucune donnee de format d'une seance a l'autre.
  setExerciseFormat(idx, format){
    const exState = this.currentLog.exercices[idx]; if(!exState) return;
    if(this._fmtTimer && this._fmtTimer.exIdx===idx) this.stopFormatTimer();
    exState.format = format;
    if(format==='emom' && !exState.emom) exState.emom = {minutes:10, target:'', rounds:0};
    if(format==='amrap' && !exState.amrap) exState.amrap = {durationMin:12, rounds:0, reps:0};
    if(format==='dropset' && !exState.dropset) exState.dropset = [{poids:null,reps:null},{poids:null,reps:null},{poids:null,reps:null}];
    this.renderLog();
    this.autosaveLog();
  },
  updateDropsetPalier(idx, palierIdx, field, val){
    const d = this.currentLog.exercices[idx]?.dropset; if(!d || !d[palierIdx]) return;
    d[palierIdx][field] = val===''? null : parseFloat(val);
    this.autosaveLog();
  },
  addDropPalier(idx){ this.currentLog.exercices[idx].dropset.push({poids:null,reps:null}); this.renderLog(); this.autosaveLog(); },
  removeDropPalier(idx){ const d=this.currentLog.exercices[idx].dropset; if(d.length>1) d.pop(); this.renderLog(); this.autosaveLog(); },
  toggleSupersetNext(idx){
    const exState = this.currentLog.exercices[idx]; if(!exState) return;
    exState.supersetNext = !exState.supersetNext;
    this.renderLog();
    this.autosaveLog();
  },
  updateEmomField(idx, field, val){
    const e = this.currentLog.exercices[idx]?.emom; if(!e) return;
    e[field] = field==='target' ? val : (val===''?null:Math.max(1,parseInt(val,10)||1));
    if(this._fmtTimer && this._fmtTimer.exIdx===idx) this.stopFormatTimer();
    this.renderLog();
    this.autosaveLog();
  },
  updateAmrapField(idx, field, val){
    const a = this.currentLog.exercices[idx]?.amrap; if(!a) return;
    a[field] = val===''?null:Math.max(1,parseInt(val,10)||1);
    if(this._fmtTimer && this._fmtTimer.exIdx===idx) this.stopFormatTimer();
    this.renderLog();
    this.autosaveLog();
  },
  adjustEmomRounds(idx, delta){
    const e = this.currentLog.exercices[idx]?.emom; if(!e) return;
    const max = e.minutes||99;
    e.rounds = Math.max(0, Math.min(max, (e.rounds||0)+delta));
    this.renderLog();
    this.autosaveLog();
  },
  adjustAmrapRounds(idx, delta){
    const a = this.currentLog.exercices[idx]?.amrap; if(!a) return;
    a.rounds = Math.max(0, (a.rounds||0)+delta);
    this.renderLog();
    this.autosaveLog();
  },
  adjustAmrapReps(idx, delta){
    const a = this.currentLog.exercices[idx]?.amrap; if(!a) return;
    a.reps = Math.max(0, (a.reps||0)+delta);
    this.renderLog();
    this.autosaveLog();
  },
  // Un seul minuteur de format actif a la fois (meme principe que
  // this.restTimer) -- demarrer un minuteur EMOM/AMRAP sur un autre exercice
  // arrete implicitement le precedent, et arrete aussi le minuteur de repos
  // classique (les deux barres n'ont pas de sens simultanement).
  toggleFormatTimer(idx){
    const exState = this.currentLog.exercices[idx]; if(!exState) return;
    if(this._fmtTimer && this._fmtTimer.exIdx===idx){
      // Deja le minuteur de cet exercice : pause/reprend.
      if(this._fmtTimer.running){
        this._tickFormatTimer();
        clearInterval(this._fmtInterval);
        if(this._fmtTimer) this._fmtTimer.running = false;
        this._updateWakeLock();
        this.renderFormatTimer(idx);
      } else if(this._fmtTimer.remaining>0) {
        this._fmtTimer.running = true;
        this._fmtTimer.endAt = Date.now() + this._fmtTimer.remaining*1000;
        this._fmtInterval = setInterval(()=>this._tickFormatTimer(), 250);
        this._updateWakeLock();
        this.renderFormatTimer(idx);
      }
      return;
    }
    // Nouveau minuteur pour cet exercice (remplace un eventuel autre en cours).
    this.stopFormatTimer();
    this.stopRestTimer();
    this._unlockRestTimerAudio();
    const kind = exState.format;
    const total = kind==='emom' ? (exState.emom.minutes||10)*60 : (exState.amrap.durationMin||12)*60;
    this._fmtTimer = {exIdx: idx, kind, total, remaining: total, running: true, endAt: Date.now()+total*1000};
    this.renderFormatTimer(idx);
    this._fmtInterval = setInterval(()=>this._tickFormatTimer(), 250);
    this._updateWakeLock();
  },
  resetFormatTimer(idx){
    if(this._fmtTimer && this._fmtTimer.exIdx===idx) this.stopFormatTimer();
    this.renderFormatTimer(idx);
  },
  stopFormatTimer(){
    clearInterval(this._fmtInterval);
    const prevIdx = this._fmtTimer ? this._fmtTimer.exIdx : null;
    this._fmtTimer = null;
    this._updateWakeLock();
    if(prevIdx!=null) this.renderFormatTimer(prevIdx);
  },
  _tickFormatTimer(){
    const t = this._fmtTimer;
    if(!t){ clearInterval(this._fmtInterval); return; }
    if(!t.running) return;
    const now = Date.now();
    const old = t.remaining;
    t.remaining = Math.max(0, Math.ceil((t.endAt - now)/1000));
    const live = (old - t.remaining) <= 2;   // sinon : retour apres une mise en veille, pas de bips en retard
    if(t.kind==='emom' && t.remaining < old){
      // Minutes entamees depuis le dernier tick (plusieurs possibles apres une veille).
      const crossed = Math.floor((old-1)/60) - Math.floor((Math.max(t.remaining,1)-1)/60);
      if(crossed > 0){
        if(live) this._formatTimerCue(false);
        const e = this.currentLog.exercices[t.exIdx]?.emom;
        if(e) e.rounds = Math.min(e.minutes||99, (e.rounds||0)+crossed);
        this.autosaveLog();
      }
    }
    if(t.remaining<=0){
      t.remaining = 0;
      t.running = false;
      clearInterval(this._fmtInterval);
      if(now - t.endAt < 2500) this._formatTimerCue(true);
      if(t.kind==='emom'){
        const e = this.currentLog.exercices[t.exIdx]?.emom;
        if(e) e.rounds = e.minutes||e.rounds;
        this.autosaveLog();
      }
      this._updateWakeLock();
    }
    this.renderFormatTimer(t.exIdx);
  },
  _formatTimerCueWA(isFinal){
    try{ if(navigator.vibrate) navigator.vibrate(isFinal?[200,100,200,100,200]:[120]); }catch(e){}
    try{
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if(!Ctx) return;
      if(!this._audioCtx) this._audioCtx = new Ctx();
      const ctx = this._audioCtx;
      if(ctx.state==='suspended') ctx.resume().catch(()=>{});
      const beep = (start, dur, freq)=>{
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = freq;
        o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
        g.gain.exponentialRampToValueAtTime(0.8, ctx.currentTime + start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
        o.start(ctx.currentTime + start);
        o.stop(ctx.currentTime + start + dur + 0.03);
      };
      if(isFinal){ beep(0,0.18,660); beep(0.24,0.18,660); beep(0.48,0.30,990); }
      else { beep(0,0.12,880); }
    }catch(e){}
  },
  renderFormatTimer(idx){
    const box = document.getElementById('fmt-timer-'+idx);
    if(!box) return;
    const exState = this.currentLog.exercices[idx]; if(!exState) return;
    const t = (this._fmtTimer && this._fmtTimer.exIdx===idx) ? this._fmtTimer : null;
    const kind = exState.format;
    const configuredTotal = kind==='emom' ? (exState.emom.minutes||10)*60 : (exState.amrap.durationMin||12)*60;
    const remaining = t ? t.remaining : configuredTotal;
    const mm = Math.floor(remaining/60), ss = remaining%60;
    const finished = t && t.remaining<=0;
    const running = t && t.running;
    box.classList.toggle('done', !!finished);
    const roundInfo = kind==='emom' ? `<div class="fmt-round">Round ${exState.emom.rounds||0} / ${exState.emom.minutes||10}</div>` : '';
    box.innerHTML = `
      <div class="fmt-time">${mm}:${String(ss).padStart(2,'0')}</div>
      <div class="fmt-sub">${finished ? 'Terminé' : (running ? (kind==='emom'?'EMOM en cours':'AMRAP en cours') : 'Prêt')}</div>
      ${roundInfo}
      <div class="fmt-timer-actions">
        <button type="button" class="btn btn-secondary btn-sm" onclick="app.toggleFormatTimer(${idx})">${running?'⏸ Pause':(t&&!finished?'▶ Reprendre':'▶ Démarrer')}</button>
        <button type="button" class="icon-btn" title="Réinitialiser" onclick="app.resetFormatTimer(${idx})">${SVG_TRASH}</button>
      </div>
    `;
  },
  emomBlockHTML(idx, e){
    return `<div class="fmt-config">
        <div class="field"><label>Minutes</label><input type="number" inputmode="numeric" min="1" value="${e.minutes}" onchange="app.updateEmomField(${idx},'minutes',this.value)"></div>
        <div class="field"><label>Objectif par minute (optionnel)</label><input type="text" placeholder="Ex : 8 kettlebell swings" value="${escapeHtml(e.target||'')}" onchange="app.updateEmomField(${idx},'target',this.value)"></div>
      </div>
      <div class="fmt-timer-box" id="fmt-timer-${idx}"></div>
      <div class="fmt-rounds-row">
        <span>Rounds complétés</span>
        <div class="fmt-counter">
          <button type="button" class="icon-btn" onclick="app.adjustEmomRounds(${idx},-1)">－</button>
          <span class="fmt-counter-val">${e.rounds||0}</span>
          <button type="button" class="icon-btn" onclick="app.adjustEmomRounds(${idx},1)">＋</button>
        </div>
      </div>`;
  },
  amrapBlockHTML(idx, a){
    return `<div class="fmt-config">
        <div class="field"><label>Durée (minutes)</label><input type="number" inputmode="numeric" min="1" value="${a.durationMin}" onchange="app.updateAmrapField(${idx},'durationMin',this.value)"></div>
      </div>
      <div class="fmt-timer-box" id="fmt-timer-${idx}"></div>
      <div class="fmt-rounds-row">
        <span>Tours complets</span>
        <div class="fmt-counter">
          <button type="button" class="icon-btn" onclick="app.adjustAmrapRounds(${idx},-1)">－</button>
          <span class="fmt-counter-val">${a.rounds||0}</span>
          <button type="button" class="icon-btn" onclick="app.adjustAmrapRounds(${idx},1)">＋</button>
        </div>
      </div>
      <div class="fmt-rounds-row">
        <span>Reps supplémentaires</span>
        <div class="fmt-counter">
          <button type="button" class="icon-btn" onclick="app.adjustAmrapReps(${idx},-1)">－</button>
          <span class="fmt-counter-val">${a.reps||0}</span>
          <button type="button" class="icon-btn" onclick="app.adjustAmrapReps(${idx},1)">＋</button>
        </div>
      </div>`;
  },
  dropsetBlockHTML(idx, dropset){
    const rows = dropset.map((s,j)=>`<div class="series-row ${(s.poids!=null&&s.reps!=null)?'done':''}">
        <div class="s-num">${j+1}</div>
        <div class="s-field"><input type="number" inputmode="decimal" placeholder="0" value="${s.poids!=null?s.poids:''}" onchange="app.updateDropsetPalier(${idx},${j},'poids',this.value)"></div>
        <div class="s-field"><input type="number" inputmode="numeric" placeholder="0" value="${s.reps!=null?s.reps:''}" onchange="app.updateDropsetPalier(${idx},${j},'reps',this.value)"></div>
        <div class="s-check">${SVG_CHECK}</div>
      </div>`).join('');
    return `<p class="small-note" style="margin:0 0 8px;">Paliers enchaînés SANS repos entre eux — baisse le poids à chaque palier.</p>
      <div class="series-head"><div class="sh-num">N°</div><div>KG</div><div>REPS</div><div class="sh-check"></div></div>
      <div class="series-grid">${rows}</div>
      <div class="series-actions-row">
        <button class="btn btn-secondary btn-sm" onclick="app.addDropPalier(${idx})">＋ Ajouter un palier</button>
        <button class="icon-btn" title="Supprimer un palier" onclick="app.removeDropPalier(${idx})">${SVG_TRASH}</button>
      </div>`;
  },

  /* ---------- CALCULATEUR DE DISQUES ---------- */
  openPlateCalc(prefillKg){
    if(this._plateCalcBar==null) this._plateCalcBar = 20;
    document.getElementById('plate-calc-overlay').style.display = 'flex';
    const input = document.getElementById('plate-calc-input');
    if(prefillKg!=null) input.value = prefillKg;
    this.renderPlateCalc();
  },
  closePlateCalc(){ document.getElementById('plate-calc-overlay').style.display = 'none'; },
  setPlateCalcBar(kg){ this._plateCalcBar = kg; this.renderPlateCalc(); },
  openExoImage(nameEncoded){
    const name = decodeURIComponent(nameEncoded);
    const src = exoImageSrc(name);
    if(!src) return;
    document.getElementById('exo-image-title').textContent = name;
    document.getElementById('exo-image-full').src = src;
    document.getElementById('exo-image-full').alt = name;
    document.getElementById('exo-image-overlay').style.display = 'flex';
  },
  closeExoImage(){ document.getElementById('exo-image-overlay').style.display = 'none'; },
  // Ouvre le petit popover "ⓘ" avec le texte pose en attribut data-info du
  // bouton clique (cf. infoBtnHTML) -- deja echappe au rendu, donc lu tel
  // quel ici, pas de nouvel echappement.
  openInfo(btn){
    document.getElementById('info-message').textContent = btn.getAttribute('data-info') || '';
    document.getElementById('info-overlay').style.display = 'flex';
  },
  closeInfo(){ document.getElementById('info-overlay').style.display = 'none'; },
  renderPlateCalc(){
    const barKg = this._plateCalcBar!=null ? this._plateCalcBar : 20;
    document.getElementById('plate-calc-bars').innerHTML = BAR_WEIGHTS_KG.map(b=>
      `<button type="button" class="pill ${barKg===b?'active':''}" onclick="app.setPlateCalcBar(${b})">${b>0?b+'kg':'Sans barre'}</button>`
    ).join('');
    const out = document.getElementById('plate-calc-result');
    const totalKg = parseFloat(document.getElementById('plate-calc-input').value);
    if(isNaN(totalKg) || totalKg<=0){
      out.innerHTML = '<p class="small-note">Indique le poids total visé ci-dessus.</p>';
      return;
    }
    const r = computePlateLoad(totalKg, barKg);
    if(!r.plates.length){
      out.innerHTML = `<p class="small-note">${totalKg<=barKg?'La barre seule ('+barKg+'kg) atteint ou dépasse déjà ce poids : aucun disque à ajouter.':'Aucun disque nécessaire.'}</p>`;
      return;
    }
    const counts = {};
    r.plates.forEach(p=>{ counts[p] = (counts[p]||0)+1; });
    const rows = Object.keys(counts).sort((a,b)=>b-a).map(p=>
      `<div class="list-row"><div class="meta"><div class="t1">${p} kg</div></div><div class="t2" style="font-weight:800;">× ${counts[p]}</div></div>`
    ).join('');
    out.innerHTML = `
      <p class="small-note" style="margin-bottom:6px;">Par côté (barre ${barKg}kg) :</p>
      ${rows}
      ${r.exact
        ? `<p class="small-note" style="margin-top:8px;">Total exact : ${r.achievedTotal} kg</p>`
        : `<p class="small-note" style="margin-top:8px;color:var(--accent-warn);">⚠️ Pas de combinaison exacte avec ce jeu de disques standard (25/20/15/10/5/2.5/1.25/0.5kg) : ${r.achievedTotal} kg atteints au plus proche.</p>`}
    `;
  },
  updateNotes(v){ this.currentLog.notes = v; this.autosaveLog(); },
  autosaveLog(){
    // Sauvegarde chaque saisie (poids/reps/notes/etc.) au fur et a mesure,
    // sans attendre le bouton "Enregistrer la seance" — sinon fermer l'onglet
    // ou verrouiller le telephone avant d'avoir appuye sur ce bouton perdait
    // toute la seance en cours, meme apres une heure de saisie.
    const L = this.currentLog;
    if(!L) return true;
    const idx = this.db.seances.findIndex(s=>s.id===L.id);
    const toSave = JSON.parse(JSON.stringify(L));
    delete toSave.isEdit;
    if(idx>=0) this.db.seances[idx] = toSave; else this.db.seances.push(toSave);
    const ok = saveDB(this.db);
    if(!ok && !this._storageWarned){
      this._storageWarned = true;
      alert("⚠️ Ce que tu saisis ne peut pas être sauvegardé sur cet appareil/navigateur en ce moment (stockage bloqué ou navigation privée). Tant que ce message peut réapparaître, RIEN de ce que tu notes n'est conservé.\n\nOuvre l'appli depuis l'icône sur ton écran d'accueil (pas depuis l'app Claude), pas en navigation privée, puis recommence la saisie de cette séance.");
    }
    return ok;
  },
  // Image recap de la seance, generee UNIQUEMENT a la demande (bouton dans
  // la carte "Resume de la seance") -- jamais automatiquement, demande
  // explicite de Christophe (30/09). Dessinee en canvas (aucune dependance
  // externe), puis proposee via le partage natif si disponible (Safari iOS
  // 15+), sinon telechargee comme une image PNG classique.
  generateRecapImage(){
    const L = this.currentLog;
    const prog = PROGRAMS.find(p=>p.id===L.programmeId);
    const seanceDef = prog.seances.find(s=>s.numero===L.seanceNumero);
    const isCardio = seanceDef.type==='cardio';
    const totalPoids = computeTotalPoidsSouleve(L, seanceDef);
    const calories = estimateCaloriesSeance(L, seanceDef);
    const nbExercices = isCardio ? 0 : (L.exercices||[]).length;
    const nbSeries = isCardio ? 0 : (L.exercices||[]).reduce((s,e)=> s + (e.series ? e.series.length : (e.dropset ? e.dropset.length : 1)), 0);

    const stats = [];
    if(totalPoids>0) stats.push(['Poids total soulevé', totalPoids.toLocaleString('fr-FR')+' kg']);
    if(calories!=null) stats.push(['Calories brûlées', '≈ '+calories+' kcal']);
    if(!isCardio && nbExercices) stats.push(['Exercices', String(nbExercices)]);
    if(!isCardio && nbSeries) stats.push(['Séries réalisées', String(nbSeries)]);
    if(L.dureeMin) stats.push(['Durée', L.dureeMin+' min']);

    // Detail COMPLET de chaque exercice -- TOUTES les series (ou tous les
    // paliers d'un drop-set), pas seulement la meilleure : le premier jet ne
    // montrait qu'une seule serie par exercice, juge trop pauvre par
    // Christophe (30/09). Reutilise formatSeries(), deja utilise ailleurs
    // pour l'historique ("Dernière fois (...) : 80kg×8, 82.5kg×8"), plutot
    // que de reinventer un format. Le texte peut depasser la largeur de
    // l'image (beaucoup de series, ou series lourdes a 3 chiffres) : un
    // retour a la ligne manuel (wrapText, mesure via un contexte 2D) evite
    // toute troncature/chevauchement silencieux.
    const W = 800, pad = 50;
    const nameFont = 'bold 21px -apple-system, sans-serif';
    const detailFont = '18px -apple-system, sans-serif';
    const mctx = document.createElement('canvas').getContext('2d');
    const maxTextWidth = W - pad*2;
    const wrapText = (text, font)=>{
      mctx.font = font;
      const words = String(text).split(' ');
      const lines = [];
      let line = '';
      words.forEach(w=>{
        const test = line ? line+' '+w : w;
        if(line && mctx.measureText(test).width > maxTextWidth){ lines.push(line); line = w; }
        else line = test;
      });
      if(line) lines.push(line);
      return lines;
    };
    const exoEntries = isCardio ? [] : (L.exercices||[]).map(exState=>{
      const seriesList = exState.series ? exState.series : (exState.dropset || []);
      const detail = formatSeries(seriesList) || 'Pas de données saisies';
      return {nameLines: wrapText(exState.exercice, nameFont), detailLines: wrapText(detail, detailFont)};
    });

    const headerH = 210, statH = 110, listTitleH = exoEntries.length?50:0, nameLineH = 27, detailLineH = 24, exoGap = 16, footerH = 70;
    let listH = 0;
    exoEntries.forEach(e=>{ listH += e.nameLines.length*nameLineH + e.detailLines.length*detailLineH + exoGap; });
    const silC = this._v2fRecapSil || null, silH = silC ? Math.round(silC.height*((W-pad*2)/silC.width))+40 : 0;
    const H = headerH + Math.ceil(stats.length/2)*statH + listTitleH + listH + footerH + pad + silH;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    this._lastRecapCanvas = canvas; // reference gardee pour d'eventuelles verifications, pas utilisee ailleurs dans l'UI
    const ctx = canvas.getContext('2d');

    const bgGrad = ctx.createLinearGradient(0,0,0,H);
    bgGrad.addColorStop(0,'#0B0C0F'); bgGrad.addColorStop(1,'#181B22');
    ctx.fillStyle = bgGrad; ctx.fillRect(0,0,W,H);

    ctx.fillStyle = '#FF4757';
    ctx.font = 'bold 30px -apple-system, sans-serif';
    // Logo de l'appli (icone d'ecran d'accueil) a la place de l'emoji : rendu identique sur tous les telephones
    if(window._v3Logo && window._v3Logo.complete && window._v3Logo.naturalWidth){ ctx.save(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(pad, 36, 46, 46, 11) : ctx.rect(pad, 36, 46, 46); ctx.clip(); ctx.drawImage(window._v3Logo, pad, 36, 46, 46); ctx.restore(); ctx.fillText('IronNutra', pad+60, 70); }
    else ctx.fillText('IronNutra', pad, 70);

    ctx.fillStyle = '#F5F6F8';
    ctx.font = 'bold 34px -apple-system, sans-serif';
    ctx.fillText(prog.nom+' — '+seanceDef.nom, pad, 122);

    ctx.fillStyle = '#9BA1AD';
    ctx.font = '22px -apple-system, sans-serif';
    ctx.fillText(fmtDateHuman(L.date), pad, 158);

    let y = headerH;
    const colW = (W-pad*2)/2;
    stats.forEach((s,i)=>{
      const col = i%2, row = Math.floor(i/2);
      const x = pad + col*colW;
      const rowY = y + row*statH;
      ctx.fillStyle = '#FF4757';
      ctx.font = 'bold 40px -apple-system, sans-serif';
      ctx.fillText(s[1], x, rowY);
      ctx.fillStyle = '#9BA1AD';
      ctx.font = '18px -apple-system, sans-serif';
      ctx.fillText(s[0], x, rowY+28);
    });
    y += Math.ceil(stats.length/2)*statH;
    if(silC){ ctx.drawImage(silC, pad, y-24, W-pad*2, silH-40); y += silH; }

    if(exoEntries.length){
      ctx.fillStyle = '#F5F6F8';
      ctx.font = 'bold 20px -apple-system, sans-serif';
      ctx.fillText('Exercices', pad, y+10);
      y += listTitleH;
      exoEntries.forEach(e=>{
        ctx.fillStyle = '#F5F6F8';
        ctx.font = nameFont;
        e.nameLines.forEach(line=>{ ctx.fillText(line, pad, y); y += nameLineH; });
        ctx.fillStyle = '#9BA1AD';
        ctx.font = detailFont;
        e.detailLines.forEach(line=>{ ctx.fillText(line, pad, y); y += detailLineH; });
        y += exoGap;
      });
    }

    ctx.fillStyle = '#5B6472';
    ctx.font = '16px -apple-system, sans-serif';
    ctx.fillText('IronNutra · roux-christophe.github.io/Ma-muscu', pad, H-30);

    canvas.toBlob(blob=>{
      if(!blob){ toast("Impossible de générer l'image"); return; }
      const file = new File([blob], 'seance-ironnutra.png', {type:'image/png'});
      if(navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
        navigator.share({files:[file], title:'Ma séance IronNutra'}).catch(()=>{});
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'seance-ironnutra.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(()=>URL.revokeObjectURL(url), 4000);
        toast('Image téléchargée ✅');
      }
    }, 'image/png');
  },
  saveSeance(){
    if(this._editingProgramSeance){ this._saveEditedProgramSeance(); return; }
    const L = this.currentLog;
    let dureeAuto = null;
    if(L && L.startedAt && !L.endedAt && L.date===todayISO()){
      const ms = Date.now()-L.startedAt;
      if(ms>0 && ms<=4*3600*1000){
        L.endedAt = Date.now();
        if(!L.cardio && L.dureeMin==null){ L.dureeMin = Math.max(1, Math.round(ms/60000)); dureeAuto = L.dureeMin; }
      }
    }
    if(!this.autosaveLog()) return;
    this.stopRestTimer();
    this.stopFormatTimer();
    toast(dureeAuto ? 'Séance enregistrée ✅ · '+dureeAuto+' min' : 'Séance enregistrée ✅');
    nav.tab('sport');
  },
  deleteCurrentLog(){
    showConfirm('Supprimer cette séance enregistrée ?', ()=>{
      const prev = this.db.seances;
      this.db.seances = this.db.seances.filter(s=>s.id!==this.currentLog.id);
      if(!saveDBOrWarn(this.db)){ this.db.seances = prev; return; }
      this.stopRestTimer();
      this.stopFormatTimer();
      toast('Séance supprimée');
      nav.tab('sport');
    });
  },

  /* ---------- HISTORIQUE D'UN EXERCICE ---------- */
  showExoHistory(nameEncoded){
    const name = decodeURIComponent(nameEncoded);
    document.getElementById('eh-title').textContent = name;
    const entries = this.db.seances.filter(s=>s.exercices && s.exercices.some(e=>e.exercice===name))
      .slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0));
    const points = entries.map(l=>{
      const ex = l.exercices.find(e=>e.exercice===name);
      const max = Math.max(0, ...ex.series.map(s=>s.poids||0));
      return {label: l.date.slice(5), value: max, date:l.date, series:ex.series};
    }).filter(p=>p.value>0);
    document.getElementById('eh-chart').innerHTML = '<div class="section-title" style="margin-top:0;">Charge max par séance (kg)</div>' + lineChartSVG(points);
    scrollChartToEnd('eh-chart');
    const listEntries = entries.slice().reverse();
    document.getElementById('eh-list').innerHTML = listEntries.length ? listEntries.map(l=>{
      const ex = l.exercices.find(e=>e.exercice===name);
      return `<div class="list-row"><div class="meta"><div class="t1">${fmtDateHuman(l.date)}</div><div class="t2">${formatSeries(ex.series)||'—'}</div></div></div>`;
    }).join('') : '<p class="empty">Aucune donnée</p>';
    nav.push('view-exo-history');
  },

  /* ---------- HISTORIQUE GENERAL ---------- */
  // Timeline groupee par mois (au lieu d'une simple liste de cartes) : meme
  // tri par date decroissante qu'avant, meme onclick app.openLog(...). Le
  // "poids total souleve" affiche a droite reutilise EXACTEMENT
  // computeTotalPoidsSouleve(), deja utilisee ailleurs (aucun nouveau calcul).
  // Meme habillage que "Activité récente" sur le hub Sport (icone dans un
  // badge teinte + carte arrondie) -- demande de Christophe pour que
  // l'Historique complet ne detonne plus a cote de ce meme contenu deja
  // restyle ailleurs, au lieu de garder l'ancienne liste a puce plate.
  renderHistory(){
    const logs = this.db.seances.slice().sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0));
    const el = document.getElementById('history-list');
    if(!logs.length){ el.innerHTML = '<p class="empty">Aucune séance enregistrée pour l\'instant.</p>'; return; }
    const MONTHS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
    const now = new Date();
    let curKey = null, html = '', cardOpen = false;
    logs.forEach(l=>{
      const d = new Date(l.date+'T00:00:00');
      const key = d.getFullYear()+'-'+d.getMonth();
      if(key!==curKey){
        curKey = key;
        const label = d.getFullYear()===now.getFullYear() ? MONTHS[d.getMonth()] : MONTHS[d.getMonth()]+' '+d.getFullYear();
        if(cardOpen) html += `</div>`;
        html += `<div class="timeline-group-title">${label}</div><div class="activity-card">`;
        cardOpen = true;
      }
      const p = PROGRAMS.find(pp=>pp.id===l.programmeId);
      const s = p.seances.find(ss=>ss.numero===l.seanceNumero);
      const isCardio = s.type==='cardio';
      const titre = l.programmeId===FREE_CARDIO_PROGRAM_ID ? (l.course ? 'Course à pied · niveau '+l.course.niveau : 'Cardio libre') : (l.programmeId===FREE_MUSCU_PROGRAM_ID ? (l.seanceNumero===2 ? 'Test de max' : 'Musculation libre') : (escapeHtml(p.nom)+' — Séance '+l.seanceNumero+' · '+escapeHtml(s.nom)));
      const vol = computeTotalPoidsSouleve(l, s);
      const parts = [relativeDateLabel(l.date)];
      if(vol>0) parts.push(vol.toLocaleString('fr-FR')+' kg');
      if(l.notes) parts.push('📝');
      html += `<div class="activity-row" onclick="app.openLog('${l.programmeId}',${l.seanceNumero},'${l.date}')">
        <div class="a-icon ${isCardio?'cardio':'muscu'}">${seanceIconSVG(isCardio)}</div>
        <div class="meta"><div class="t1">${titre}</div><div class="t2">${parts.join(' · ')}</div></div>
        <div class="chev">›</div>
      </div>`;
    });
    if(cardOpen) html += `</div>`;
    el.innerHTML = html;
  },

  /* ---------- RECETTES (repas equilibre a partir du frigo/placard) ---------- */
  // Liste triee, dedupliquee, des ingredients "requis" (non basiques, non
  // optionnels) utilises par au moins une recette -- c'est la SEULE liste
  // proposee a cocher : pas la peine de faire chercher un ingredient parmi
  // des milliers d'entrees FOOD_DB si aucune recette n'en a besoin.
  recetteIngredientsPossibles(){
    if(this._recetteIngPool) return this._recetteIngPool;
    const set = new Set();
    RECIPES.forEach(r=>(r.ingredients||[]).forEach(i=>{
      if(!isStapleIngredient(i.nom)) set.add(i.nom);
    }));
    this._recetteIngPool = Array.from(set).sort((a,b)=>a.localeCompare(b,'fr'));
    return this._recetteIngPool;
  },
  renderRecettes(){
    document.getElementById('recette-ing-search').value = '';
    this._recetteAlmostOverrides = {}; // {recipeId: Set(noms confirmes malgre tout)}
    this.renderRecetteIngredientsListe();
    // Menu "Cuisine" reconstruit a partir des tags reellement presents dans
    // RECIPES, plutot qu'une liste figee qui se desynchroniserait a chaque
    // ajout de recette.
    const sel = document.getElementById('recette-filtre-cuisine');
    const cuisines = Array.from(new Set(RECIPES.map(r=>r.cuisine).filter(Boolean))).sort();
    sel.innerHTML = '<option value="">Toutes</option>' + cuisines.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(cuisineLabel(c))}</option>`).join('');
    document.getElementById('recette-suggestions').innerHTML = '<p class="empty">Coche ce que tu as puis appuie sur "Voir les recettes possibles".</p>';
  },
  // Ecran "Frigo" redesigne en grille de cartes photo + onglets de categorie
  // + compteur de recettes "realisables maintenant" en direct (maquette
  // envoyee par Christophe le 22/09, validee via demo interactive avant
  // integration ici comme demande explicitement : "je veux la démo avant de
  // la mettre sur l'appli"). Remplace l'ancienne liste plate a cocher.
  renderRecetteIngredientsListe(){
    const q = normalize(document.getElementById('recette-ing-search').value);
    const have = new Set(this.db.settings.ingredientsDisponibles||[]);
    const pool = this.recetteIngredientsPossibles();
    const tokens = q.split(' ').filter(Boolean);

    // Groupe large de chaque ingredient du pool, calcule une seule fois (190
    // aliments, pas la peine de rappeler foodCategoryBucket() a chaque
    // frappe de recherche ou chaque coche).
    if(!this._recetteIngGroups){
      this._recetteIngGroups = {};
      pool.forEach(nom => { this._recetteIngGroups[nom] = ingredientCoarseGroup(nom); });
    }
    if(this._recetteIngGroup===undefined) this._recetteIngGroup = '';
    const groups = this._recetteIngGroups;

    const pillsWrap = document.getElementById('recette-ing-pills');
    if(pillsWrap){
      const present = Array.from(new Set(pool.map(nom=>groups[nom])));
      present.sort((a,b)=> pool.filter(n=>groups[n]===b).length - pool.filter(n=>groups[n]===a).length);
      const all = [''].concat(present);
      pillsWrap.innerHTML = all.map(g=>{
        const label = g==='' ? 'Tous' : (FOOD_COARSE_GROUP_LABELS[g]||g);
        const active = g===this._recetteIngGroup ? ' active' : '';
        return `<button type="button" class="pill${active}" onclick="app.setRecetteIngGroup('${g}')">${escapeHtml(label)}</button>`;
      }).join('');
    }

    let filtered = pool.filter(nom=>{
      if(this._recetteIngGroup && groups[nom]!==this._recetteIngGroup) return false;
      if(tokens.length){ const n = normalize(nom); if(!tokens.every(t=>n.includes(t))) return false; }
      return true;
    });
    // Les ingredients deja coches remontent en tete de liste (dans leur ordre
    // alphabetique), pour que l'utilisateur retrouve sa selection en cours
    // d'un coup d'oeil au lieu d'avoir a la rechercher au milieu de centaines
    // d'ingredients — surtout utile une fois qu'on a deja coche 8-10 choses.
    filtered = filtered.slice().sort((a,b)=>{
      const ca = have.has(a), cb = have.has(b);
      if(ca!==cb) return ca ? -1 : 1;
      return a.localeCompare(b,'fr');
    });
    const wrap = document.getElementById('recette-ingredients-liste');
    if(!filtered.length){ wrap.innerHTML = '<p class="empty" style="margin:10px 2px;">Aucun ingrédient ne correspond.</p>'; }
    else{
      wrap.innerHTML = filtered.map(nom=>{
        const checked = have.has(nom);
        // Le nom exact de l'ingredient est porte par l'attribut "data-nom"
        // (echappe HTML), lu via this.dataset.nom au clic — pas question de
        // l'injecter directement dans le JS inline de l'attribut onclick, qui
        // casserait des la premiere virgule/apostrophe (ex: noms CIQUAL
        // "Poulet, blanc (filet), cru", "Flocons d'avoine, crus").
        return `<div class="ing-card${checked?' checked':''}" data-nom="${escapeHtml(nom)}" onclick="app.toggleIngredientDisponible(this.dataset.nom)">
          ${ingredientMediaHTML(nom)}
          <div class="check">${SVG_CHECK}</div>
          <div class="label">${escapeHtml(nom)}</div>
        </div>`;
      }).join('');
    }
    document.getElementById('recette-ing-count').textContent = have.size ? have.size+' ingrédient'+(have.size>1?'s':'')+' coché'+(have.size>1?'s':'') : 'Aucun ingrédient coché pour le moment.';
    const razBtn = document.getElementById('recette-raz-btn');
    if(razBtn) razBtn.hidden = have.size===0;

    // Compteur "X recette(s) possible(s)" en direct : meme definition que la
    // section "Realisables maintenant" plus bas (matchRecipe, 0 manquant),
    // pour rester coherent avec le detail affiche apres le bouton "Voir les
    // recettes possibles" — pas un second calcul approximatif.
    const chip = document.getElementById('recette-ing-count-chip');
    if(chip){
      const n = have.size ? RECIPES.filter(r=>matchRecipe(r, have).manquants.length===0).length : 0;
      chip.textContent = n + (n>1 ? ' recettes possibles' : ' recette possible');
    }
  },
  setRecetteIngGroup(g){
    this._recetteIngGroup = g;
    this.renderRecetteIngredientsListe();
  },
  toggleIngredientDisponible(nom){
    const set = new Set(this.db.settings.ingredientsDisponibles||[]);
    if(set.has(nom)) set.delete(nom); else set.add(nom);
    this.db.settings.ingredientsDisponibles = Array.from(set);
    saveDBOrWarn(this.db);
    // Re-rendu complet (pas juste le compteur) : la carte cochee doit
    // remonter en tete de grille et le compteur de recettes possibles doit
    // se mettre a jour en direct, comme demande par Christophe.
    this.renderRecetteIngredientsListe();
  },
  // Decoche d'un coup tous les ingredients selectionnes (touche "Tout
  // décocher" demandee par l'utilisateur, pour ne pas avoir a decocher un a
  // un apres avoir teste une combinaison).
  razIngredientsDisponibles(){
    this.db.settings.ingredientsDisponibles = [];
    saveDBOrWarn(this.db);
    this._recetteAlmostOverrides = {};
    this.renderRecetteIngredientsListe();
    document.getElementById('recette-suggestions').innerHTML = '<p class="empty">Coche ce que tu as puis appuie sur "Voir les recettes possibles".</p>';
  },
  toggleRecetteAlmost(recipeId, nom){
    if(!this._recetteAlmostOverrides[recipeId]) this._recetteAlmostOverrides[recipeId] = new Set();
    const s = this._recetteAlmostOverrides[recipeId];
    if(s.has(nom)) s.delete(nom); else s.add(nom);
    this.renderRecetteSuggestions();
  },
  renderRecetteSuggestions(){
    this._recetteAlmostOverrides = this._recetteAlmostOverrides || {};
    const repasFiltre = document.getElementById('recette-filtre-repas').value;
    const regimeFiltre = document.getElementById('recette-filtre-regime').value;
    const cuisineFiltre = document.getElementById('recette-filtre-cuisine').value;
    const have = new Set(this.db.settings.ingredientsDisponibles||[]);
    const wrap0 = document.getElementById('recette-suggestions');
    if(have.size===0){
      // Rien coche : meme une recette a tres peu d'ingredients (2-3) finirait
      // sinon dans "Idees un peu plus loin" (manquants<=5), ce qui masquerait
      // le vrai message d'aide. On court-circuite donc avant tout calcul.
      wrap0.innerHTML = `<p class="empty">Coche d'abord ce que tu as dans la liste ci-dessus, puis appuie sur ce bouton.</p>`;
      return;
    }
    let pool = RECIPES.filter(r=>{
      if(repasFiltre && !(r.repas||[]).includes(repasFiltre)) return false;
      if(regimeFiltre && !(r.regimes||[]).includes(regimeFiltre)) return false;
      if(cuisineFiltre && r.cuisine!==cuisineFiltre) return false;
      return true;
    });
    const realisables = [], presque = [], proches = [];
    pool.forEach(r=>{
      const additional = this._recetteAlmostOverrides[r.id];
      const m = matchRecipe(r, have, additional);
      // couverts = combien d'ingredients requis de la recette sont deja
      // coches. Un simple "au moins 1 ingredient en commun" restait trop
      // permissif : le riz ou la tomate, presents dans des dizaines de
      // recettes, suffisaient a faire remonter des recettes dont l'ingredient
      // vedette (ex : crevette) n'avait rien a voir avec la selection. On
      // exige desormais qu'au moins LA MOITIE des ingredients requis soit
      // deja cochee pour qu'une recette soit consideree comme "proche" --
      // un vrai indice de pertinence, pas juste un hasard de liste de courses.
      const couverts = m.requisCount - m.manquants.length;
      const ratioCouverture = m.requisCount>0 ? couverts/m.requisCount : 0;
      // Seuils assouplis (demande explicite de Christophe, diagnostic du
      // 15/09) : "presque" tolere desormais 1 OU 2 ingredients manquants
      // (au lieu d'exactement 1), et "proches" va jusqu'a 7 manquants avec
      // 40% de couverture (au lieu de 5 et 50%). "Realisable maintenant"
      // reste volontairement a 0 manquant : c'est la seule section qui
      // promet de pouvoir cuisiner sans repasser par les courses, on ne
      // transige pas dessus.
      if(m.manquants.length===0) realisables.push(m);
      else if(couverts>=1 && m.manquants.length<=2) presque.push(m);
      else if(m.manquants.length>=2 && m.manquants.length<=7 && ratioCouverture>=0.4) proches.push(m);
    });
    realisables.sort((a,b)=>a.recipe.nom.localeCompare(b.recipe.nom,'fr'));
    presque.sort((a,b)=>a.recipe.nom.localeCompare(b.recipe.nom,'fr'));
    // Classees par nombre d'ingredients manquants croissant (puis par taux de
    // couverture decroissant) : les plus proches du realisable, et les plus
    // en phase avec ce que l'utilisateur a coche, en premier. N'est affichee
    // que si les deux sections ci-dessus fournissent peu de resultats —
    // sinon elle noierait des choix deja tres pertinents sous une longue
    // liste "pour info".
    proches.sort((a,b)=> a.manquants.length-b.manquants.length || (b.requisCount-b.manquants.length)-(a.requisCount-a.manquants.length) || a.recipe.nom.localeCompare(b.recipe.nom,'fr'));
    const wrap = wrap0;
    if(!realisables.length && !presque.length && !proches.length){
      wrap.innerHTML = `<p class="empty">Aucune recette ne s'approche de ce que tu as coché avec ces filtres (il manquerait plus de 7 ingrédients à chacune). Coche d'autres ingrédients — notamment une protéine (viande/poisson/légumineuse/œuf) et un féculent/légume — ou élargis les filtres.</p>`;
      return;
    }
    const cardHtml = (m, mode)=>{
      const r = m.recipe;
      const tags = [cuisineLabel(r.cuisine), ...(r.regimes||[]).map(g=>REGIME_LABELS[g]||g)].filter(Boolean);
      let bas = '';
      if(mode==='presque'){
        // "Presque" tolere maintenant 1 OU 2 manquants (cf. seuils
        // ci-dessus) : une case "tu es sur de ne pas avoir de X ?" par
        // ingredient manquant, plutot que la seule premiere comme avant.
        bas = `<div style="padding:0 12px 12px;display:flex;flex-direction:column;gap:6px;">` +
          m.manquants.map(ing => `<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-dim);cursor:pointer;">
            <input type="checkbox" data-recipe="${escapeHtml(r.id)}" value="${escapeHtml(ing.nom)}" style="width:16px;height:16px;flex-shrink:0;" onchange="app.toggleRecetteAlmost(this.dataset.recipe, this.value)">
            Tu es sûr de ne pas avoir de ${escapeHtml(ing.nom.toLowerCase())} ?
          </label>`).join('') +
          `</div>`;
      } else if(mode==='proche'){
        bas = `<div style="padding:0 12px 12px;"><p class="small-note" style="margin:0;">Il te manque ${m.manquants.length} ingrédients : ${m.manquants.map(i=>escapeHtml(i.nom.toLowerCase())).join(', ')}</p></div>`;
      }
      return `<div class="card" style="margin-bottom:10px;">
        <div class="list-row" style="cursor:pointer;" onclick="app.openRecetteDetail('${r.id}')">
          <div class="meta"><div class="t1">${escapeHtml(r.nom)}</div><div class="t2">${tags.map(escapeHtml).join(' · ')}${r.tempsPreparation!=null?' · '+(r.tempsPreparation+(r.tempsCuisson||0))+' min':''}</div></div>
          <div class="chev">›</div>
        </div>
        ${bas}
      </div>`;
    };
    let html = '';
    if(realisables.length){
      html += `<div class="section-title" style="margin-top:0;">Réalisables maintenant (${realisables.length})</div>` + realisables.map(m=>cardHtml(m,'realisable')).join('');
    }
    if(presque.length){
      html += `<div class="section-title">Presque — il te manque 1 ou 2 ingrédients (${presque.length})</div>` + presque.map(m=>cardHtml(m,'presque')).join('');
    }
    // La liste "proches" ne sert qu'a orienter/inspirer (liste de courses
    // possible) : affichee seulement quand les deux sections precedentes ne
    // donnent pas grand-chose, sinon elle ferait plus de bruit que d'aide.
    if(proches.length && (realisables.length+presque.length)<6){
      const aMontrer = proches.slice(0,8);
      html += `<div class="section-title">Idées un peu plus loin — pour t'inspirer d'une liste de courses (${aMontrer.length}${proches.length>aMontrer.length?'/'+proches.length:''})</div>` + aMontrer.map(m=>cardHtml(m,'proche')).join('');
    }
    wrap.innerHTML = html;
  },

  /* ---------- AIDE AU REPAS (choisir une recette par envie -> liste de courses) ----------
   * Fonction volontairement distincte de "Recettes a partir de mon frigo" :
   * ici on part d'une envie (1 ingredient principal + type de repas), pas de
   * ce qu'on a deja. La recherche se fait sur "ingredientVedette", un champ
   * dedie pose sur chacune des 116 recettes (l'ingredient qui definit le
   * plat, ex: "Poulet, blanc (filet), cru" pour un poulet roti), pas sur le
   * titre ou la liste d'ingredients complete -- plus precis qu'une recherche
   * plein-texte (chercher "poulet" ne doit pas remonter une recette ou le
   * poulet n'est qu'un accompagnement mineur). */
  renderAideRepas(){
    document.getElementById('aide-repas-search').value = '';
    const sel = document.getElementById('aide-repas-filtre-cuisine');
    const cuisines = Array.from(new Set(RECIPES.map(r=>r.cuisine).filter(Boolean))).sort();
    sel.innerHTML = '<option value="">Toutes</option>' + cuisines.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(cuisineLabel(c))}</option>`).join('');
    this._aideRepasFiltreRepas = '';
    document.getElementById('aide-repas-filtre-regime').value = '';
    document.getElementById('aide-repas-filtre-proteine').checked = false;
    // Selection de recettes pour construire une liste de courses : vecue
    // comme un panier temporaire, videe a chaque (re)ouverture de l'ecran --
    // une fois "generee" elle est stockee dans this.db.listesCourses (cf.
    // genererListeCourses) et devient alors retrouvable depuis la section
    // "Tes listes de courses" ci-dessous.
    this._aideRepasSelection = new Set();
    this.renderAideRepasListesSauvegardees();
    this.renderRecettesACuisiner();
    this.renderAideRepasResultats();
  },
  setAideRepasFiltreRepas(v){
    this._aideRepasFiltreRepas = v;
    this.renderAideRepasResultats();
  },
  // Ecran "Repas" (Aide au repas) aligne sur le meme traitement visuel que
  // le Frigo (cartes photo + onglets qui defilent + compteur en direct),
  // demande explicite de Christophe le 22/09. Les recettes n'ont pas de
  // photo dediee : la vignette reutilise ingredientMediaHTML() sur
  // l'ingredient vedette (photo specifique si deja generee, sinon icone de
  // categorie, sinon pomme SVG) -- meme cascade de repli que le Frigo.
  renderAideRepasResultats(){
    if(!this._aideRepasSelection) this._aideRepasSelection = new Set();
    if(this._aideRepasFiltreRepas===undefined) this._aideRepasFiltreRepas = '';
    const q = normalize(document.getElementById('aide-repas-search').value);
    const repasFiltre = this._aideRepasFiltreRepas;
    const regimeFiltre = document.getElementById('aide-repas-filtre-regime').value;
    const cuisineFiltre = document.getElementById('aide-repas-filtre-cuisine').value;
    const proteineFiltre = document.getElementById('aide-repas-filtre-proteine').checked;
    const lipidesFiltre = document.getElementById('aide-repas-filtre-lipides').checked;
    const tokens = q.split(' ').filter(Boolean);

    const pillsWrap = document.getElementById('aide-repas-pills');
    if(pillsWrap){
      const REPAS_TYPES = [['petit-dej','Petit-déj.'],['dejeuner','Déjeuner'],['diner','Dîner'],['collation','Collation']];
      const all = [['','Tous']].concat(REPAS_TYPES);
      pillsWrap.innerHTML = all.map(([v,label])=>{
        const active = v===repasFiltre ? ' active' : '';
        return `<button type="button" class="pill${active}" onclick="app.setAideRepasFiltreRepas('${v}')">${escapeHtml(label)}</button>`;
      }).join('');
    }

    const results = RECIPES.filter(r=>{
      if(repasFiltre && !(r.repas||[]).includes(repasFiltre)) return false;
      if(regimeFiltre && !(r.regimes||[]).includes(regimeFiltre)) return false;
      if(cuisineFiltre && r.cuisine!==cuisineFiltre) return false;
      if(proteineFiltre && recetteProtPortion(r) < PROTEIN_RICHE_SEUIL) return false;
      if(lipidesFiltre && recetteLipPortion(r) > LIPIDES_BAS_SEUIL) return false;
      if(tokens.length){
        const v = normalize(r.ingredientVedette||'');
        if(!tokens.every(t=>v.includes(t))) return false;
      }
      return true;
    }).sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));

    const chip = document.getElementById('aide-repas-count-chip');
    if(chip) chip.textContent = results.length + (results.length>1 ? ' recettes' : ' recette');

    const wrap = document.getElementById('aide-repas-resultats');
    if(!results.length){
      wrap.innerHTML = `<p class="empty" style="grid-column:1/-1;">${tokens.length ? "Aucune recette dont l'ingrédient principal correspond à « "+escapeHtml(document.getElementById('aide-repas-search').value)+" » avec ces filtres." : "Aucune recette avec ces filtres."}</p>`;
    } else {
      wrap.innerHTML = results.map(r=>{
        const tags = [cuisineLabel(r.cuisine), ...(r.regimes||[]).map(g=>REGIME_LABELS[g]||g)].filter(Boolean);
        const checked = this._aideRepasSelection.has(r.id);
        const protPortion = Math.round(recetteProtPortion(r));
        const media = r.ingredientVedette ? ingredientMediaHTML(r.ingredientVedette) : `<div class="ph">${SVG_APPLE}</div>`;
        // Le cercle "check" SELECTIONNE la recette pour la liste de courses
        // (stopPropagation pour ne pas aussi ouvrir le detail) ; toucher le
        // reste de la carte OUVRE la recette (mode "courses").
        return `<div class="recette-card${checked?' selected':''}" data-id="${escapeHtml(r.id)}" onclick="app.openRecetteDetail(this.dataset.id, 'courses')">
          ${media}
          <div class="sel-check" onclick="event.stopPropagation(); app.toggleAideRepasSelection(this.parentElement.dataset.id, !this.parentElement.classList.contains('selected'));">${SVG_CHECK}</div>
          <div class="body">
            <div class="t1">${escapeHtml(r.nom)}</div>
            <div class="t2">${tags.map(escapeHtml).join(' · ')}${r.tempsPreparation!=null?' · '+(r.tempsPreparation+(r.tempsCuisson||0))+' min':''} · ${protPortion} g prot.</div>
          </div>
        </div>`;
      }).join('');
    }
    this.renderAideRepasSelectionBar();
  },
  toggleAideRepasSelection(id, checked){
    if(!this._aideRepasSelection) this._aideRepasSelection = new Set();
    if(checked) this._aideRepasSelection.add(id); else this._aideRepasSelection.delete(id);
    // Re-rendu complet (pas juste la barre de selection) : le contour violet
    // de la carte cochee doit se mettre a jour tout de suite.
    this.renderAideRepasResultats();
  },
  renderAideRepasSelectionBar(){
    const bar = document.getElementById('aide-repas-selection-bar');
    const inner = document.getElementById('aide-repas-selection-bar-inner');
    if(!bar || !inner) return;
    const n = this._aideRepasSelection ? this._aideRepasSelection.size : 0;
    // Meme mecanisme que la barre "Enregistrer la seance" (classe .bottom-bar,
    // position fixed au-dessus de la barre de navigation) : un simple
    // position:sticky se faisait recouvrir par le menu du bas (fixed, z-index
    // superieur), rendant le bouton invisible/inaccessible en bas de liste.
    bar.style.display = n ? 'block' : 'none';
    inner.innerHTML = n ? `<button class="btn btn-primary" onclick="app.genererListeCourses()">🛒 Générer la liste de courses (${n} recette${n>1?'s':''} sélectionnée${n>1?'s':''})</button>` : '';
  },
  // Cree et stocke une liste de courses a partir des recettes cochees, pour
  // pouvoir la retrouver facilement le jour ou on veut cuisiner (demande
  // explicite de Christophe) -- une simple selection en memoire ne survivrait
  // pas a la fermeture de l'appli.
  genererListeCourses(){
    const ids = Array.from(this._aideRepasSelection||[]);
    if(!ids.length) return;
    const recettes = ids.map(id=>RECIPES.find(r=>r.id===id)).filter(Boolean);
    if(!recettes.length) return;
    // Nombre de personnes par defaut : le plus grand nombre de portions parmi
    // les recettes choisies (repere raisonnable, modifiable ensuite).
    const nombrePersonnes = Math.max(1, ...recettes.map(r=>r.portions||1));
    const liste = { id: uid(), creeLe: todayISO(), recetteIds: ids, nombrePersonnes, itemsCoches: {} };
    this.db.listesCourses.push(liste);
    // Trace independante des recettes choisies (cf. recettesACuisiner dans
    // tryParseDB/defaultDB) : reste consultable/supprimable meme apres que
    // cette liste de courses precise soit supprimee une fois les courses
    // faites. On evite les doublons si une recette est deja suivie.
    const dejaSuivies = new Set(this.db.recettesACuisiner.map(x=>x.recetteId));
    const nouvelles = ids.filter(id=>!dejaSuivies.has(id)).map(id=>({id:uid(), recetteId:id, ajouteLe: todayISO()}));
    this.db.recettesACuisiner.push(...nouvelles);
    if(!saveDBOrWarn(this.db)){
      this.db.listesCourses.pop();
      if(nouvelles.length) this.db.recettesACuisiner.splice(this.db.recettesACuisiner.length - nouvelles.length, nouvelles.length);
      return;
    }
    this._aideRepasSelection = new Set();
    this.openListeCourses(liste.id);
  },
  // Section "Recettes a cuisiner" de l'ecran Aide au repas : independante des
  // listes de courses (cf. genererListeCourses) -- volontairement, pour que
  // supprimer une liste de courses une fois les courses faites ne fasse pas
  // perdre la trace de la recette a cuisiner.
  renderRecettesACuisiner(){
    const wrap = document.getElementById('aide-repas-recettes-a-cuisiner');
    if(!wrap) return;
    const entries = (this.db.recettesACuisiner||[]).slice().sort((a,b)=>(b.ajouteLe||'').localeCompare(a.ajouteLe||''));
    if(!entries.length){ wrap.innerHTML = ''; return; }
    wrap.innerHTML = `<div class="section-title" style="margin-top:0;">Recettes à cuisiner</div>
      <p class="small-note" style="margin-top:-6px;">Recettes pour lesquelles tu as fait les courses — supprime-les une fois cuisinées.</p>
      <div class="card">` + entries.map(e=>{
        const r = RECIPES.find(x=>x.id===e.recetteId);
        const nom = r ? r.nom : 'Recette supprimée depuis';
        return `<div class="list-row">
          <div class="meta" style="${r?'cursor:pointer;':''}" ${r?`onclick="app.openRecetteDetail('${r.id}', 'courses')"`:''}><div class="t1">${escapeHtml(nom)}</div><div class="t2">Ajoutée le ${fmtDateHuman(e.ajouteLe)}</div></div>
          <button class="icon-btn" title="Supprimer (recette cuisinée)" onclick="event.stopPropagation(); app.supprimerRecetteACuisiner('${e.id}')">${SVG_TRASH}</button>
        </div>`;
      }).join('') + `</div>`;
  },
  supprimerRecetteACuisiner(id){
    showConfirm('Retirer cette recette de « Recettes à cuisiner » ?', ()=>{
      const prev = this.db.recettesACuisiner;
      this.db.recettesACuisiner = this.db.recettesACuisiner.filter(x=>x.id!==id);
      if(!saveDBOrWarn(this.db)){ this.db.recettesACuisiner = prev; return; }
      this.renderRecettesACuisiner();
    });
  },
  renderAideRepasListesSauvegardees(){
    const wrap = document.getElementById('aide-repas-listes-sauvegardees');
    if(!wrap) return;
    const listes = (this.db.listesCourses||[]).slice().sort((a,b)=>(b.creeLe||'').localeCompare(a.creeLe||''));
    if(!listes.length){ wrap.innerHTML = ''; return; }
    const have = new Set(this.db.settings.ingredientsDisponibles||[]);
    wrap.innerHTML = `<div class="section-title" style="margin-top:0;">Tes listes de courses</div>` + listes.map(liste=>{
      const recettes = liste.recetteIds.map(id=>RECIPES.find(r=>r.id===id)).filter(Boolean);
      const noms = recettes.map(r=>r.nom).join(', ') || 'Recette(s) supprimée(s) depuis';
      const ingredientsUniques = new Set();
      recettes.forEach(r=>(r.ingredients||[]).forEach(ing=>{
        if(isStapleIngredient(ing.nom) || haveIngredient(ing.nom, have)) return;
        ingredientsUniques.add(ing.nom);
      }));
      const total = ingredientsUniques.size;
      const restants = Array.from(ingredientsUniques).filter(nom=>!liste.itemsCoches[nom]).length;
      return `<div class="card" style="margin-bottom:8px;">
        <div class="list-row" style="cursor:pointer;" onclick="app.openListeCourses('${liste.id}')">
          <div class="meta"><div class="t1">${escapeHtml(noms)}</div><div class="t2">${fmtDateHuman(liste.creeLe)} · ${restants}/${total} ingrédient${total>1?'s':''} restant${restants>1?'s':''} · pour ${liste.nombrePersonnes} personne${liste.nombrePersonnes>1?'s':''}</div></div>
          <div class="chev">›</div>
        </div>
      </div>`;
    }).join('');
  },
  openListeCourses(id){
    this._listeCoursesId = id;
    nav.push('view-liste-courses');
    this.renderListeCoursesDetail();
  },
  // La liste affichee est TOUJOURS recalculee a partir des recettes + du
  // nombre de personnes (jamais stockee telle quelle) : seuls l'identite des
  // recettes, le nombre de personnes et l'etat coche/pas coche de chaque
  // ingredient sont persistes -- cf. genererListeCourses/toggleListeCoursesItem.
  // Texte brut de la liste (articles NON coches), pour SMS / partage / copie.
  // Relit exactement ce que l'ecran affiche : meme agregation, memes noms
  // courts et memes unites, donc ce qu'on envoie = ce qu'on voit.
  _texteListeCourses(){
    const rows = Array.from(document.querySelectorAll('#liste-courses-items .list-row'));
    const lignes = [];
    rows.forEach(r=>{
      const cb = r.querySelector('input[type=checkbox]');
      if(cb && cb.checked) return;
      const nom = (r.querySelector('.t1')||{}).textContent || '';
      const qte = (r.querySelector('.chev')||{}).textContent || '';
      const t = nom.replace(/\s*\(optionnel\)\s*$/,' (optionnel)').trim();
      const q = qte.trim();
      let suffixe = '';
      if(q.indexOf(' · ')>-1){ const [c,g] = q.split(' · '); const n = (c.match(/^[\d½¼¾]+/)||[''])[0]; suffixe = ' x'+n+' ('+g+')'; }
      else if(q) suffixe = ' ('+q+')';
      if(t) lignes.push('- '+t+suffixe);
    });
    if(!lignes.length) return '';
    return 'Liste de courses :\n'+lignes.join('\n');
  },
  envoyerListeCoursesSms(){
    const txt = this._texteListeCourses();
    if(!txt){ toast('Rien à envoyer : tout est coché'); return; }
    // "sms:?&body=" ouvre Messages avec le texte pre-rempli (iPhone et Android) ;
    // on choisit le destinataire dans Messages. Pas d'envoi automatique.
    window.location.href = 'sms:?&body=' + encodeURIComponent(txt);
  },
  async partagerListeCourses(){
    const txt = this._texteListeCourses();
    if(!txt){ toast('Rien à partager : tout est coché'); return; }
    try{
      if(navigator.share){ await navigator.share({title:'Liste de courses', text:txt}); return; }
    }catch(e){ if(e && e.name==='AbortError') return; }
    try{
      await navigator.clipboard.writeText(txt);
      toast('Liste copiée ✅');
    }catch(e){
      toast('Copie impossible sur cet appareil');
    }
  },
  renderListeCoursesDetail(){
    const liste = this.db.listesCourses.find(x=>x.id===this._listeCoursesId);
    if(!liste){ nav.back(); return; }
    const recettes = liste.recetteIds.map(id=>RECIPES.find(r=>r.id===id)).filter(Boolean);
    document.getElementById('liste-courses-recettes').innerHTML = recettes.length
      ? recettes.map(r=>`<button type="button" class="link" style="display:block;text-align:left;padding:8px 0;width:100%;" onclick="app.openRecetteDetail('${r.id}', 'courses')">${escapeHtml(r.nom)}</button>`).join('')
      : '<p class="small-note" style="margin:8px 0;">Recette(s) introuvable(s) (peut-être supprimée depuis une mise à jour de l\'appli).</p>';

    const personnesInput = document.getElementById('liste-courses-personnes');
    if(document.activeElement !== personnesInput) personnesInput.value = liste.nombrePersonnes;

    // Agrege les ingredients de toutes les recettes choisies, chacune mise a
    // l'echelle du nombre de personnes indique (facteur propre a chaque
    // recette : nombrePersonnes / ses propres portions de base), en excluant
    // les basiques (toujours supposes disponibles) et ce qui est deja coche
    // comme disponible dans "Recettes a partir de mon frigo".
    const have = new Set(this.db.settings.ingredientsDisponibles||[]);
    const agg = new Map();
    const dejaChezToi = new Set();
    recettes.forEach(r=>{
      const facteur = liste.nombrePersonnes / (r.portions||1);
      (r.ingredients||[]).forEach(ing=>{
        if(isStapleIngredient(ing.nom)) return;
        if(haveIngredient(ing.nom, have)){ dejaChezToi.add(ing.nom); return; }
        const q = (Number(ing.quantite)||0) * facteur;
        if(agg.has(ing.nom)){
          const cur = agg.get(ing.nom);
          cur.quantite += q;
          cur.optionnel = cur.optionnel && !!ing.optionnel; // requis des qu'une recette en a besoin fermement
        } else {
          agg.set(ing.nom, {nom: ing.nom, quantite: q, optionnel: !!ing.optionnel});
        }
      });
    });
    const items = Array.from(agg.values()).sort((a,b)=> (a.optionnel-b.optionnel) || a.nom.localeCompare(b.nom,'fr'));
    const wrap = document.getElementById('liste-courses-items');
    // Le bouton "+" (ajout direct au suivi nutritionnel) n'a de sens que pour
    // un ingredient dont le nom EXACT existe dans FOOD_DB -- meme contrainte
    // de matching exact que le reste de l'appli (cf. openAddAlimentFromIngredient).
    wrap.innerHTML = items.length ? items.map(it=>{
      const coche = !!liste.itemsCoches[it.nom];
      const dansFoodDB = !!foodDbByName(it.nom);
      return `<div class="list-row" style="padding:9px 12px;${coche?'opacity:.45;':''}">
        <label style="display:flex;align-items:center;flex:1;min-width:0;cursor:pointer;">
          <input type="checkbox" value="${escapeHtml(it.nom)}" ${coche?'checked':''} onchange="app.toggleListeCoursesItem(this.value, this.checked)" style="width:19px;height:19px;flex-shrink:0;margin-right:10px;">
          <div class="meta"><div class="t1" style="font-weight:400;${coche?'text-decoration:line-through;':''}">${escapeHtml(ingShortName(it.nom))}${it.optionnel?' <span class="small-note" style="display:inline;">(optionnel)</span>':''}</div></div>
        </label>
        <div class="chev" style="font-size:13px;color:var(--text-dim);flex-shrink:0;text-align:right;">${ingBuyText(it.nom,it.quantite)}</div>
        ${dansFoodDB ? `<button class="icon-btn" title="Ajouter au suivi nutritionnel" data-nom="${escapeHtml(it.nom)}" data-qte="${Math.round(it.quantite)}" onclick="app.openAddAlimentFromIngredient(this.dataset.nom, this.dataset.qte)">${SVG_PLUS}</button>` : ''}
      </div>`;
    }).join('') : '<p class="empty">Tout ce qu\'il faut est déjà dans ton frigo !</p>';
    const dejaWrap = document.getElementById('liste-courses-deja');
    dejaWrap.innerHTML = dejaChezToi.size
      ? `<p class="small-note">✅ Déjà chez toi, non ajoutés à la liste : ${Array.from(dejaChezToi).map(n=>escapeHtml(n.toLowerCase())).join(', ')}</p>`
      : '';
    // Tient a jour le compteur "restants" affiche sur la carte de cette liste
    // dans "Tes listes de courses", au cas ou l'utilisateur y revient sans
    // repasser par l'ecran Aide au repas entre-temps.
    this.renderAideRepasListesSauvegardees();
  },
  changeListeCoursesPersonnes(v){
    const liste = this.db.listesCourses.find(x=>x.id===this._listeCoursesId);
    if(!liste) return;
    const n = Math.max(1, parseInt(v,10)||1);
    liste.nombrePersonnes = n;
    saveDBOrWarn(this.db);
    this.renderListeCoursesDetail();
  },
  toggleListeCoursesItem(nom, checked){
    const liste = this.db.listesCourses.find(x=>x.id===this._listeCoursesId);
    if(!liste) return;
    if(checked) liste.itemsCoches[nom] = true; else delete liste.itemsCoches[nom];
    saveDBOrWarn(this.db);
    this.renderListeCoursesDetail();
  },
  supprimerListeCourses(){
    const liste = this.db.listesCourses.find(x=>x.id===this._listeCoursesId);
    if(!liste) return;
    showConfirm('Supprimer cette liste de courses ?', ()=>{
      const prev = this.db.listesCourses;
      this.db.listesCourses = this.db.listesCourses.filter(x=>x.id!==liste.id);
      if(!saveDBOrWarn(this.db)){ this.db.listesCourses = prev; return; }
      nav.back();
      this.renderAideRepasListesSauvegardees();
    });
  },

  // mode 'frigo' (defaut) : ouverte depuis l'ecran "Recettes a partir de mon
  // frigo", chaque ingredient est marque possede/manquant/optionnel par
  // rapport a la selection en cours. mode 'courses' : ouverte depuis "Aide au
  // repas", la recette a ete choisie pour l'envie qu'on en a, pas pour ce
  // qu'on a deja -- la liste affichee est donc toujours COMPLETE (aucune
  // case a cocher, aucun rapport avec ingredientsDisponibles), comme une
  // vraie liste de courses, avec juste les basiques (sel/poivre/huile/eau)
  // sous-entendus deja disponibles et donc omis.
  openRecetteDetail(id, mode){
    const r = RECIPES.find(x=>x.id===id);
    if(!r) return;
    mode = mode==='courses' ? 'courses' : 'frigo';
    this._recetteDetailId = id;
    this._recetteDetailMode = mode;
    nav.push('view-recette-detail');
    document.getElementById('recette-detail-titre').textContent = r.nom;
    const have = new Set(mode==='frigo' ? (this.db.settings.ingredientsDisponibles||[]) : []);
    const {totals, manquantsDb} = computeRecipeTotals(r);
    const portions = r.portions||1;
    const parPortion = {cal: totals.cal/portions, prot: totals.prot/portions, gluc: totals.gluc/portions, lip: totals.lip/portions};
    const tags = [cuisineLabel(r.cuisine), ...(r.regimes||[]).map(g=>REGIME_LABELS[g]||g)].filter(Boolean);
    let ingHtml, legendeHtml, titreIngredients;
    if(mode==='courses'){
      // Liste de courses : les basiques toujours supposes disponibles ne sont
      // pas a acheter, on les omet. Tout le reste est a acheter, optionnel ou
      // non -- l'optionnel est juste signale comme "pas indispensable".
      const aAcheter = (r.ingredients||[]).filter(i=>!isStapleIngredient(i.nom));
      ingHtml = aAcheter.map(i=>`<div class="list-row" style="padding:8px 12px;">
        ${foodCategoryIconHTML(i.nom)}
        <div class="meta"><div class="t1" style="font-weight:400;">🛒 ${escapeHtml(ingShortName(i.nom))}${i.optionnel?' <span class="small-note" style="display:inline;">(optionnel)</span>':''}</div></div>
        <div class="chev" style="font-size:13px;color:var(--text-dim);">${ingQtyText(i.nom,i.quantite)}</div>
      </div>`).join('');
      legendeHtml = `<p class="small-note" style="margin:0 0 6px;">🛒 à acheter · les basiques (sel, poivre, huile, eau, épices sèches et condiments courants) sont supposés déjà disponibles et ne sont pas listés</p>`;
      titreIngredients = `Liste de courses (pour ${portions} portion${portions>1?'s':''})`;
    } else {
      const ingHtmlArr = (r.ingredients||[]).map(i=>{
        const staple = isStapleIngredient(i.nom);
        const ok = staple || haveIngredient(i.nom, have);
        // Un ingredient optionnel manquant ne bloque jamais la recette (cf.
        // matchRecipe, qui l'exclut des "requis") : lui mettre une croix rouge
        // au meme titre qu'un ingredient vraiment necessaire donnait
        // l'impression trompeuse qu'"il manque presque tout", alors que la
        // recette reste tout a fait realisable sans lui. On distingue donc
        // 3 etats : possede (✅), necessaire et manquant (❌), optionnel et
        // manquant (➖, neutre).
        const icon = ok ? '✅' : (i.optionnel ? '➖' : '❌');
        return `<div class="list-row" style="padding:8px 12px;">
          ${foodCategoryIconHTML(i.nom)}
          <div class="meta"><div class="t1" style="font-weight:400;">${icon} ${escapeHtml(ingShortName(i.nom))}${i.optionnel?' <span class="small-note" style="display:inline;">(optionnel)</span>':''}</div></div>
          <div class="chev" style="font-size:13px;color:var(--text-dim);">${ingQtyText(i.nom,i.quantite)}</div>
        </div>`;
      });
      ingHtml = ingHtmlArr.join('');
      legendeHtml = `<p class="small-note" style="margin:0 0 6px;">✅ tu l'as déjà · ❌ il te le faut · ➖ optionnel, tu peux t'en passer</p>`;
      titreIngredients = `Ingrédients (pour ${portions} portion${portions>1?'s':''})`;
    }
    const etapesHtml = (r.etapes||[]).map((e,i)=>`<li style="margin-bottom:8px;">${escapeHtml(e)}</li>`).join('');
    const mealOptions = (r.repas&&r.repas.length?r.repas:MEALS.map(m=>m.id)).map(id=>{
      const m = MEALS.find(x=>x.id===id); return m ? `<option value="${m.id}">${m.label}</option>` : '';
    }).join('');
    document.getElementById('recette-detail-contenu').innerHTML = `
      <p class="small-note" style="margin-top:0;">${tags.map(escapeHtml).join(' · ')}${r.difficulte?' · '+escapeHtml(r.difficulte):''}${r.portions?' · '+r.portions+' portion'+(r.portions>1?'s':''):''}</p>
      <div class="quickstats" style="margin:10px 0;">
        <div class="qs"><div class="v">${Math.round(parPortion.cal)}</div><div class="l">kcal / portion</div></div>
        <div class="qs"><div class="v">${Math.round(parPortion.prot)}g</div><div class="l">Prot.</div></div>
        <div class="qs"><div class="v">${Math.round(parPortion.gluc)}g</div><div class="l">Gluc.</div></div>
        <div class="qs"><div class="v">${Math.round(parPortion.lip)}g</div><div class="l">Lip.</div></div>
      </div>
      ${manquantsDb.length?`<p class="small-note">⚠️ Ingrédient(s) non reconnu(s) dans la base, exclu(s) du calcul : ${manquantsDb.map(escapeHtml).join(', ')}</p>`:''}
      <div class="section-title" style="margin-top:14px;">${titreIngredients}</div>
      ${legendeHtml}
      <div class="card">${ingHtml}</div>
      ${r.etapes&&r.etapes.length?`<div class="section-title">Préparation</div><div class="card" style="padding:14px 16px;"><ol style="margin:0;padding-left:18px;">${etapesHtml}</ol></div>`:''}
      ${r.emporter?`<div class="section-title">À emporter</div><div class="card" style="padding:12px 16px;"><p style="margin:0;font-size:14px;line-height:1.5;">🥪 ${escapeHtml(r.emporter)}</p></div>`:''}
      ${r.commentaire?`<p class="small-note">${escapeHtml(r.commentaire)}</p>`:''}
      <div class="section-title">Ajouter au journal</div>
      <div class="surface">
        <div class="row">
          <div class="field"><label>Portions mangées</label><input type="number" inputmode="decimal" id="recette-portions-mangees" value="1" min="0.25" step="0.25" onfocus="this.select()"></div>
          <div class="field"><label>Repas</label><select id="recette-detail-repas">${mealOptions}</select></div>
        </div>
        <button class="btn btn-secondary" style="margin-top:6px;" onclick="app.ajouterRecetteAuJournal()">Ajouter au journal</button>
      </div>
    `;
  },
  ajouterRecetteAuJournal(){
    const r = RECIPES.find(x=>x.id===this._recetteDetailId);
    if(!r) return;
    const portionsMangees = parseFloat(document.getElementById('recette-portions-mangees').value)||1;
    const mealId = document.getElementById('recette-detail-repas').value;
    const {totals} = computeRecipeTotals(r);
    const portions = r.portions||1;
    const fac = portionsMangees/portions;
    const entry = {
      id: uid(), date: this._nutriDate||todayISO(), mealId,
      nom: r.nom,
      cal: Math.round(totals.cal*fac), prot: Math.round(totals.prot*fac*10)/10,
      gluc: Math.round(totals.gluc*fac*10)/10, lip: Math.round(totals.lip*fac*10)/10,
      portion: portionsMangees+' portion'+(portionsMangees>1?'s':''),
      product100g: null, quantite: null,
    };
    this.db.journalAlimentaire.push(entry);
    if(!saveDBOrWarn(this.db)){ this.db.journalAlimentaire.pop(); return; }
    toast('Ajouté au journal ✅');
    nav.tab('nutrition');
    this.renderNutrition();
  },

  /* ---------- NUTRITION ---------- */
  renderNutrition(){
    const date = this._nutriDate || todayISO();
    this._nutriDate = date;
    document.getElementById('nutri-date').value = date;
    const _lbl = relativeDateLabel(date);
    document.getElementById('nutri-day-label-text').textContent = _lbl;
    const _rel = (date===todayISO() || _lbl==='Hier');
    const _sub = document.getElementById('nutri-day-sub'); if(_sub){ _sub.textContent = _rel ? fmtDateHuman(date) : ''; _sub.hidden = !_rel; }
    const _tb = document.getElementById('nutri-today-btn'); if(_tb) _tb.hidden = (date===todayISO());
    this.renderNutriWeekStrip(date);
    this.renderNutriNudge(date);
    this.renderNutriSummary(date);
    this.renderNutriHydratation(date);
    this.renderNutriDetailJour(date);
    this.renderNutriMeals(date);
  },
  // Rappel quand un jour precedent est vide ou nettement incomplet : ce sont
  // eux (week-ends surtout) qui faussent la moyenne et la lecture du poids.
  renderNutriNudge(date){
    const el = document.getElementById('nutri-nudge');
    if(!el) return;
    el.innerHTML = '';
    const j = this.db.journalAlimentaire || [];
    if(!j.length) return;
    const today = todayISO();
    const shift = (iso,n)=>{ const d = new Date(iso+'T12:00:00'); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
    const tot = d => j.filter(e=>e.date===d).reduce((a,e)=>a+(Number(e.cal)||0),0);
    const first = j.map(e=>e.date).sort()[0];
    const target = (date===today) ? shift(today,-1) : date;
    if(target>=today || target<first) return;
    const t = tot(target);
    if(t>=1100) return;
    const dow = new Date(target+'T12:00:00').getDay();
    const we = (dow===0||dow===6) ? ' Les week-ends sont les jours les plus souvent oubliés — et ceux où l’on mange le plus.' : '';
    const lbl = relativeDateLabel(target);
    const msg = t<=0
      ? `<b>${escapeHtml(lbl)}</b> n’est pas rempli.${we} Un jour vide fausse ta moyenne : complète-le, même approximativement.`
      : `<b>${escapeHtml(lbl)}</b> : seulement ${Math.round(t)} kcal saisis — journée incomplète ?${we}`;
    el.innerHTML = `<div class="nudge" role="status"><div style="flex:1">${msg}</div>${date===today?`<button type="button" class="nb" onclick="app.changeNutriDate('${target}')">Compléter</button>`:''}</div>`;
  },
  /* ---------- HYDRATATION ---------- */
  totalEauJour(date){
    return this.db.hydratation.filter(h=>h.date===date).reduce((s,h)=>s+(Number(h.ml)||0),0);
  },
  addEau(ml){
    const date = this._nutriDate || todayISO();
    this.db.hydratation.push({id:uid(), date, ml});
    if(!saveDBOrWarn(this.db)){ this.db.hydratation.pop(); return; }
    this.renderNutriHydratation(date);
  },
  // Retire la derniere prise ajoutee aujourd'hui (plutot qu'un solde negatif
  // arbitraire) : plus intuitif pour corriger une saisie en trop.
  undoLastEau(){
    const date = this._nutriDate || todayISO();
    const idx = this.db.hydratation.map((h,i)=>({h,i})).filter(x=>x.h.date===date).map(x=>x.i).pop();
    if(idx==null) return;
    const prev = this.db.hydratation;
    this.db.hydratation = this.db.hydratation.filter((_,i)=>i!==idx);
    if(!saveDBOrWarn(this.db)){ this.db.hydratation = prev; return; }
    this.renderNutriHydratation(date);
  },
  setEauObjectif(v){
    this.db.settings.objectifEauMl = v===''? 2000 : Math.max(0, Number(v));
    if(!saveDBOrWarn(this.db)) return;
    this.renderNutriHydratation(this._nutriDate || todayISO());
  },
  promptEauObjectif(){
    const cur = this.db.settings.objectifEauMl!=null ? this.db.settings.objectifEauMl : 2000;
    showPrompt('Objectif d’eau quotidien, en ml (actuellement '+cur+')', '2000', v=>{
      const n = Number(String(v).replace(',', '.'));
      if(!isFinite(n) || n<=0){ toast('Valeur invalide'); return; }
      this.setEauObjectif(String(Math.round(n)));
    });
  },
  renderNutriHydratation(date){
    const wrap = document.getElementById('nutri-hydratation');
    if(!wrap) return;
    const totalMl = this.totalEauJour(date);
    const objMl = this.db.settings.objectifEauMl!=null ? this.db.settings.objectifEauMl : 2000;
    const L = ml => (Math.round(ml/10)/100).toLocaleString('fr-FR');
    const pct = objMl>0 ? Math.max(0, Math.min(100, Math.round(totalMl/objMl*100))) : 0;
    wrap.innerHTML = `<div class="card hydra-card" style="margin:14px 0 0;">
      <div class="hy-head"><div class="hy-title">💧 Hydratation</div><div class="hy-val"><b>${L(totalMl)}</b> / ${L(objMl)} L</div></div>
      <div class="hy-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Hydratation du jour"><i style="width:${pct}%"></i></div>
      <div class="pill-row-4" style="margin-top:12px;">
        <button type="button" class="pill" onclick="app.addEau(150)" title="+150ml (verre)">${SVG_GLASS}+150ml</button>
        <button type="button" class="pill" onclick="app.addEau(330)" title="+330ml (canette)">${SVG_CAN}+330ml</button>
        <button type="button" class="pill" onclick="app.addEau(500)" title="+500ml">${SVG_BOTTLE}+500ml</button>
        <button type="button" class="pill" onclick="app.undoLastEau()" title="Annuler la dernière">${SVG_UNDO}</button>
      </div>
      <button type="button" class="link hy-obj" onclick="app.promptEauObjectif()">Objectif ${L(objMl)} L · modifier</button>
    </div>`;
  },
  // Carte "Detail du jour" (sucres/AG satures/fibres/sel cumules + additifs
  // detectes) — calculee uniquement a partir des aliments qui portent cette
  // donnee (scan code-barres ou recherche en ligne Open Food Facts) : la
  // base locale et les saisies manuelles n'ont pas ce detail, donc le total
  // serait faux/sous-estime si on l'affichait comme exhaustif. On le
  // precise explicitement, et on masque la carte s'il n'y a rien a montrer.
  renderNutriDetailJour(date){
    const wrap = document.getElementById('nutri-detail-jour');
    if(!wrap) return;
    const entries = this.db.journalAlimentaire.filter(e=>e.date===date);
    const withDetail = entries.filter(e=>{
      const p = e.product100g;
      return p && (p.sucres!=null || p.agSatures!=null || p.fibres!=null || p.sel!=null || (p.additifs && p.additifs.length));
    });
    const s = this.db.settings;
    const hasGoals = s.objectifSel!=null || s.objectifFibres!=null;
    // On garde la carte visible tant qu'un objectif sel/fibres est configure,
    // meme sans aucun aliment "detaille" aujourd'hui (sinon l'objectif
    // disparaissait completement des qu'on n'avait encore rien mange).
    if(!withDetail.length && !hasGoals){ wrap.innerHTML = ''; return; }
    let sucres=0, agSatures=0, fibres=0, sel=0;
    const additifsSet = new Set();
    withDetail.forEach(e=>{
      const p = e.product100g;
      const f = (e.quantite!=null ? Number(e.quantite) : 100) / 100;
      if(p.sucres!=null) sucres += p.sucres*f;
      if(p.agSatures!=null) agSatures += p.agSatures*f;
      if(p.fibres!=null) fibres += p.fibres*f;
      if(p.sel!=null) sel += p.sel*f;
      if(p.additifs) p.additifs.forEach(a=>additifsSet.add(a));
    });
    const rows = [
      {v:(Math.round(sucres*10)/10)+' g', l:'Sucres'},
      {v:(Math.round(agSatures*10)/10)+' g', l:'dont AG saturés'},
      {v:(Math.round(fibres*10)/10)+' g', l:'Fibres'},
      {v:(Math.round(sel*100)/100)+' g', l:'Sel'},
    ];
    const additifs = Array.from(additifsSet);
    const goalBars = [];
    if(s.objectifSel!=null) goalBars.push(objectifBarHTML('Sel', sel, s.objectifSel, 'g', true));
    if(s.objectifFibres!=null) goalBars.push(objectifBarHTML('Fibres', fibres, s.objectifFibres, 'g', false));
    wrap.innerHTML = `<div class="section-title" style="margin:22px 0 8px;display:flex;align-items:center;gap:6px;justify-content:space-between;">
        <span>Détail du jour</span>
        <button type="button" class="icon-btn" style="width:24px;height:24px;flex-shrink:0;" title="Comment ce total est calculé" onclick="this.closest('.section-title').nextElementSibling.querySelector('.info-text').classList.toggle('show')">${SVG_INFO}</button>
      </div>
      <div class="card">
        <p class="small-note info-text" style="margin-top:0;">Calculé sur ${withDetail.length}/${entries.length} aliment${entries.length>1?'s':''} du jour — uniquement ceux dont la source fournit ce niveau de détail (scan, recherche en ligne Open Food Facts, ou certaines fiches enrichies de la base locale comme le fast-food et CIQUAL). Les saisies manuelles et certains aliments génériques n'ont pas cette donnée, ce total n'est donc pas exhaustif.</p>
        <div class="quickstats">${rows.map(r=>`<div class="qs"><div class="v">${r.v}</div><div class="l">${r.l}</div></div>`).join('')}</div>
        ${additifs.length ? `<div style="margin-top:12px;"><label class="small-note" style="display:block;margin-bottom:6px;">Additifs détectés aujourd'hui</label><div class="pill-row">${additifs.map(a=>`<span class="pill" style="pointer-events:none;">${escapeHtml(a)}</span>`).join('')}</div></div>` : ''}
        ${goalBars.length ? `<div style="margin-top:14px;">${goalBars.join('')}</div>` : ''}
        ${goalBars.length ? `<p class="small-note" style="margin-top:2px;">Objectif${goalBars.length>1?'s':''} réglable${goalBars.length>1?'s':''} dans Profil &amp; objectif.</p>` : ''}
      </div>`;
  },
  changeNutriDate(v){ this._nutriDate = v || todayISO(); this.renderNutrition(); },
  // Fleches ‹ › autour de la bande de semaine : jusqu'ici, une fois sorti de
  // la semaine en cours, le seul moyen de consulter le journal etait le
  // selecteur de date natif cache derriere le libelle "Aujourd'hui ▾" — pas
  // assez visible/fiable selon les appareils (demande explicite de
  // Christophe : il n'arrivait pas a retrouver ses entrées passées une fois
  // la semaine terminee). Decale la date affichee de 7 jours, en conservant
  // le meme jour de la semaine, ce qui deplace la bande vers la semaine
  // precedente/suivante.
  prevNutriWeek(){
    const d = new Date((this._nutriDate||todayISO())+'T00:00:00');
    d.setDate(d.getDate()-7);
    this.changeNutriDate(dateToISO(d));
  },
  nextNutriWeek(){
    const d = new Date((this._nutriDate||todayISO())+'T00:00:00');
    d.setDate(d.getDate()+7);
    this.changeNutriDate(dateToISO(d));
  },
  // Bande "L M M J V S D" de la semaine contenant la date affichee, pour
  // acceder rapidement aux jours precedents (comme le selecteur de semaine
  // MyFitnessPal) sans passer par le calendrier natif. Le point sous la
  // lettre indique un jour ou au moins un aliment a ete consigne.
  renderNutriWeekStrip(date){
    const el = document.getElementById('nutri-week-strip');
    if(!el) return;
    const d = new Date(date+'T00:00:00');
    const dow = (d.getDay()+6)%7; // 0=lundi ... 6=dimanche
    const monday = new Date(d); monday.setDate(d.getDate()-dow);
    const LETTERS = ['L','M','M','J','V','S','D'];
    const todayIso = todayISO();
    let html = '';
    for(let i=0;i<7;i++){
      const day = new Date(monday); day.setDate(monday.getDate()+i);
      const iso = dateToISO(day);
      const hasData = this.db.journalAlimentaire.some(e=>e.date===iso);
      html += `<button type="button" class="wd ${iso===date?'active':''} ${iso===todayIso?'today':''}" onclick="app.changeNutriDate('${iso}')">
        <span>${LETTERS[i]}</span><span class="wd-dot ${hasData?'has':''}"></span>
      </button>`;
    }
    el.innerHTML = html;
  },
  // Ouvre le selecteur de date natif (pour aller au-dela de la semaine
  // affichee) depuis le libelle "Aujourd'hui ▾".
  openNutriDatePicker(){
    const input = document.getElementById('nutri-date');
    if(input.showPicker){ try{ input.showPicker(); return; }catch(e){} }
    input.focus();
  },
  // Carte "Calories" a la MyFitnessPal : grand nombre consomme/budget, reste
  // du jour bien visible, barre de progression horizontale, puis les 3
  // macros en colonnes avec leur propre barre — objectifs modifiables via
  // le lien vers Profil & objectif (section "Ajuster les macros").
  renderNutriSummary(date){
    const wrap = document.getElementById('nutri-summary');
    const profil = calculNutritionProfil();
    if(!profil){
      // Depuis que le poids a ete deplace dans "Suivi corporel" (separe de
      // "Profil & objectif"), completer l'un sans l'autre ne suffit plus a
      // debloquer le calcul — d'ou un message generique qui donnait
      // l'impression que rien ne se passait. On indique precisement ce qui
      // manque, avec un bouton direct vers le bon ecran pour chaque cas.
      const s = this.db.settings;
      const profilIncomplet = !s.sexe || !s.dateNaissance || s.taille==null;
      const poidsManquant = !latestPoidsKg();
      wrap.innerHTML = `<div class="card">
        <p class="empty">Pour voir ton budget calorique et tes macros, il manque${profilIncomplet && poidsManquant ? ' :' : ''} ${profilIncomplet?'ton profil (sexe, date de naissance, taille)':''}${profilIncomplet && poidsManquant?' et ':''}${poidsManquant?'une pesée récente':''}.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
          ${profilIncomplet?'<button class="btn btn-ghost" style="width:auto;padding:9px 12px;" onclick="nav.push(\'view-nutri-profil\'); app.renderNutriProfil();">⚙️ Compléter mon profil</button>':''}
          ${poidsManquant?'<button class="btn btn-ghost" style="width:auto;padding:9px 12px;" onclick="nav.push(\'view-nutri-corps\'); app.renderNutriCorps();">📏 Ajouter une pesée</button>':''}
        </div>
      </div>`;
      return;
    }
    const entries = this.db.journalAlimentaire.filter(e=>e.date===date);
    const cal = entries.reduce((s,e)=>s+(Number(e.cal)||0),0);
    const prot = entries.reduce((s,e)=>s+(Number(e.prot)||0),0);
    const gluc = entries.reduce((s,e)=>s+(Number(e.gluc)||0),0);
    const lip = entries.reduce((s,e)=>s+(Number(e.lip)||0),0);
    const sportReel = caloriesSportDuJour(date);
    const sport = this.db.settings.ajouterCaloriesSport ? sportReel : 0;
    const budget = profil.objectifCal + sport;
    const solde = budget - cal;
    const pctCal = budget>0 ? Math.min(100, Math.round(cal/budget*100)) : 0;
    const pctGluc = profil.macros.glucides>0 ? Math.min(100, Math.round(gluc/profil.macros.glucides*100)) : 0;
    const pctLip = profil.macros.lipides>0 ? Math.min(100, Math.round(lip/profil.macros.lipides*100)) : 0;
    const pctProt = profil.macros.proteines>0 ? Math.min(100, Math.round(prot/profil.macros.proteines*100)) : 0;
    // 4 anneaux concentrics (calories + les 3 macros), style "anneaux
    // d'activite" -- demande de Christophe pour voir les 4 mesures d'un
    // coup d'oeil au lieu de l'anneau calories + 3 barres separees.
    // Rayons fixes, cf. CSS .cc-rings (44/34/24/14, meme espacement).
    const ring = (r, val)=>{
      const circ = 2*Math.PI*r;
      const pct = Math.max(0, Math.min(100, val));
      return { circ: circ.toFixed(1), offset: (circ - circ*pct/100).toFixed(1) };
    };
    const rCal = ring(44, pctCal), rGluc = ring(34, pctGluc), rLip = ring(24, pctLip), rProt = ring(14, pctProt);
    wrap.innerHTML = `<div class="cal-card">
      ${profil.plancherApplique?'<p class="small-note" style="margin-bottom:8px;">⚠️ Objectif ajusté au minimum sûr.</p>':''}
      <div class="cc-head"><span>Calories</span>${sport>0?`<span>🔥 +${sport} kcal sport</span>`:(sportReel>0?`<span>🔥 ${sportReel} kcal brûlées</span>`:'')}</div>
      <div class="cc-main-line">
        <div class="cc-main">${Math.round(cal)}<small> / ${budget} kcal</small></div>
        <div class="cc-remain ${solde<0?'over':''}"><b>${Math.abs(Math.round(solde)).toLocaleString('fr-FR')} kcal</b> ${solde>=0?'restantes':'dépassées'}</div>
      </div>
      <div class="cc-rings-row">
        <div class="cc-rings-wrap">
          <svg class="cc-rings" viewBox="0 0 100 100" aria-hidden="true">
            <circle class="track" cx="50" cy="50" r="44"/>
            <circle class="track" cx="50" cy="50" r="34"/>
            <circle class="track" cx="50" cy="50" r="24"/>
            <circle class="track" cx="50" cy="50" r="14"/>
            <circle class="fill cal ${solde<0?'over':''}" cx="50" cy="50" r="44" stroke-dasharray="${rCal.circ}" stroke-dashoffset="${rCal.offset}"/>
            <circle class="fill gluc" cx="50" cy="50" r="34" stroke-dasharray="${rGluc.circ}" stroke-dashoffset="${rGluc.offset}"/>
            <circle class="fill lip" cx="50" cy="50" r="24" stroke-dasharray="${rLip.circ}" stroke-dashoffset="${rLip.offset}"/>
            <circle class="fill prot" cx="50" cy="50" r="14" stroke-dasharray="${rProt.circ}" stroke-dashoffset="${rProt.offset}"/>
          </svg>
        </div>
        <div class="cc-legend">
          ${this.legendItemHTML('cal', 'Calories', cal, budget, 'kcal')}
          ${this.legendItemHTML('gluc', 'Glucides', gluc, profil.macros.glucides, 'g')}
          ${this.legendItemHTML('lip', 'Lipides', lip, profil.macros.lipides, 'g')}
          ${this.legendItemHTML('prot', 'Protéines', prot, profil.macros.proteines, 'g')}
        </div>
      </div>
      <p class="small-note" style="margin-top:12px;">Budget = ${profil.objectifCal} kcal (objectif)${sport>0?` + ${sport} kcal brûlés en séance aujourd'hui`:''}.${(sport===0 && sportReel>0)?` Sport du jour : ${sportReel} kcal brûlées en séance, non ajoutées au budget (réglage « Ajouter le sport au budget »).`:''}</p>
      <button class="link" style="margin-top:15px;" onclick="nav.push('view-nutri-profil'); app.renderNutriProfil();">Paramétrer mes objectifs de macros</button>
    </div>`;
  },
  legendItemHTML(key, label, val, target, unit){
    return `<div class="cc-legend-item">
      <span class="dot ${key}"></span>
      <span>${label} <b>${Math.round(val)} / ${target}${unit}</b></span>
    </div>`;
  },
  // Sections ouvertes par repas (plus de carte encadrant chaque repas) :
  // titre + badge kcal, liste des aliments, action "+" discrete.
  renderNutriMeals(date){
    const wrap = document.getElementById('nutri-meals');
    wrap.innerHTML = MEALS.map(m=>{
      const entries = this.db.journalAlimentaire.filter(e=>e.date===date && e.mealId===m.id);
      const totalCal = entries.reduce((s,e)=>s+(Number(e.cal)||0),0);
      const rows = entries.length ? entries.map(e=>`
        <div class="list-row">
          <div class="meta" style="cursor:pointer" onclick="app.editAliment('${e.id}')"><div class="t1">${escapeHtml(e.nom)}</div><div class="t2">${Math.round(e.cal)||0} kcal${e.portion?' · '+escapeHtml(e.portion):''}</div></div>
          <button class="icon-btn" title="Modifier" onclick="app.editAliment('${e.id}')">${SVG_EDIT}</button>
          <button class="icon-btn" title="Supprimer" onclick="app.deleteAliment('${e.id}')">${SVG_TRASH}</button>
        </div>`).join('') : '<p class="empty">Rien enregistré</p>';
      return `<div class="card meal-card" style="margin:14px 0 0;">
        <div class="section-title with-action" style="margin:0 0 8px;">
          <span>${escapeHtml(m.label)}</span><span class="prog-badge">${Math.round(totalCal)} kcal</span>
        </div>
        ${rows}
        <div class="pill-row-2" style="margin-top:${entries.length?'10px':'0'};">
          <button type="button" class="pill" onclick="app.openAddAliment('${m.id}')">${SVG_PLUS}Ajouter un aliment</button>
          <button type="button" class="pill" onclick="app.openCopierRepas('${m.id}')">${SVG_COPY}Copier un repas</button>
        </div>
        ${entries.length?`<div class="pill-row" style="margin-top:8px;">
          <button type="button" class="pill" onclick="app.promptSaveRepasType('${m.id}')">${SVG_BOOKMARK}Enregistrer comme repas type</button>
        </div>`:''}
      </div>`;
    }).join('');
  },
  /* ---------- REPAS TYPES ---------- */
  promptSaveRepasType(mealId){
    const date = this._nutriDate || todayISO();
    const entries = this.db.journalAlimentaire.filter(e=>e.date===date && e.mealId===mealId);
    if(!entries.length) return;
    const label = (MEALS.find(m=>m.id===mealId)||{}).label || '';
    showPrompt(`Enregistrer ce ${label.toLowerCase()} (${entries.length} aliment${entries.length>1?'s':''}) comme repas type — sous quel nom ?`, 'Ex : Petit-déj protéiné', nom=>{
      this.saveRepasType(mealId, nom, entries);
    });
  },
  saveRepasType(mealId, nom, entries){
    const items = entries.map(e=>({nom:e.nom, cal:e.cal, prot:e.prot, gluc:e.gluc, lip:e.lip, portion:e.portion, product100g:e.product100g, quantite:e.quantite}));
    this.db.repasTypes.push({id:uid(), nom, items, createdAt: todayISO()});
    if(!saveDBOrWarn(this.db)){ this.db.repasTypes.pop(); return; }
    toast('Repas type enregistré ✅');
  },
  deleteRepasType(id){
    showConfirm('Supprimer ce repas type ? (les aliments déjà enregistrés dans ton journal ne sont pas touchés)', ()=>{
      const prev = this.db.repasTypes;
      this.db.repasTypes = this.db.repasTypes.filter(x=>x.id!==id);
      if(!saveDBOrWarn(this.db)){ this.db.repasTypes = prev; return; }
      toast('Repas type supprimé');
      this.renderRepasTypes();
    });
  },
  // Ajoute TOUS les aliments du repas type d'un coup au repas en cours
  // d'edition (contrairement aux favoris, pas de reprise/ajustement item par
  // item ici : c'est le principe du repas type, un bloc pret a l'emploi).
  addRepasType(id){
    const rt = this.db.repasTypes.find(x=>x.id===id);
    if(!rt || !this._nutriAdd) return;
    const date = this._nutriDate || todayISO();
    const mealId = this._nutriAdd.mealId;
    const prev = this.db.journalAlimentaire.slice();
    rt.items.forEach(it=>{
      this.db.journalAlimentaire.push({id:uid(), date, mealId, nom:it.nom, cal:it.cal, prot:it.prot, gluc:it.gluc, lip:it.lip, portion:it.portion, product100g:it.product100g, quantite:it.quantite});
    });
    if(!saveDBOrWarn(this.db)){ this.db.journalAlimentaire = prev; return; }
    toast(`Repas ajouté ✅ (${rt.items.length} aliment${rt.items.length>1?'s':''})`);
    this.stopBarcodeScan();
    nav.back();
    this.renderNutrition();
  },
  renderRepasTypes(){
    const wrap = document.getElementById('nutri-repastypes-zone');
    if(!wrap) return;
    const types = this.db.repasTypes;
    if(!types.length){ wrap.innerHTML = ''; return; }
    wrap.innerHTML = `<div class="section-title" style="margin-top:0;">Repas types</div>
      <div class="card">${types.map(rt=>{
        const cal = rt.items.reduce((s,it)=>s+(Number(it.cal)||0),0);
        return `<div class="list-row">
          <div class="meta" style="cursor:pointer" onclick="app.addRepasType('${rt.id}')"><div class="t1">${escapeHtml(rt.nom)}</div><div class="t2">${Math.round(cal)} kcal · ${rt.items.length} aliment${rt.items.length>1?'s':''}</div></div>
          <button class="icon-btn" title="Supprimer ce repas type" onclick="event.stopPropagation(); app.deleteRepasType('${rt.id}')">${SVG_TRASH}</button>
        </div>`;
      }).join('')}</div>`;
  },
  /* ---------- NUTRITION : COPIER UN REPAS (restes de la veille) ---------- */
  // Contrairement au repas type (bloc reutilisable manuellement nomme), ceci
  // copie directement le contenu REEL d'un repas deja enregistre a une autre
  // date -- pense pour le cas "il me reste du gratin d'hier soir", ou l'on
  // veut juste rejouer les memes aliments puis ajuster les quantites.
  openCopierRepas(targetMealId){
    const targetDate = this._nutriDate || todayISO();
    const veille = addDaysISO(targetDate, -1);
    this._copierRepas = {targetDate, targetMealId, sourceDate: veille, sourceMealId: targetMealId, selected: null};
    nav.push('view-copier-repas');
    this.renderCopierRepasScreen();
  },
  renderCopierRepasScreen(){
    const st = this._copierRepas;
    if(!st) return;
    document.getElementById('copier-repas-date').value = st.sourceDate;
    document.getElementById('copier-repas-meal').value = st.sourceMealId;
    const cibleLabel = (MEALS.find(m=>m.id===st.targetMealId)||{}).label || '';
    document.getElementById('copier-repas-cible').textContent = `${cibleLabel} — ${relativeDateLabel(st.targetDate)}`;
    const quickWrap = document.getElementById('copier-repas-quick-dates');
    const dOffset = n => addDaysISO(st.targetDate, -n);
    const quick = [{label:'Hier', date:dOffset(1)}, {label:'Avant-hier', date:dOffset(2)}];
    quickWrap.innerHTML = quick.map(q=>`<button type="button" class="pill ${st.sourceDate===q.date?'active':''}" onclick="app.setCopierRepasQuickDate('${q.date}')">${q.label}</button>`).join('');
    // Nouvelle recherche (changement de jour/repas source) : on reinitialise
    // la selection, elle sera re-remplie (tout coche par defaut) au prochain
    // renderCopierRepasPreview.
    st.selected = null;
    this.renderCopierRepasPreview();
  },
  setCopierRepasQuickDate(date){
    if(!this._copierRepas) return;
    this._copierRepas.sourceDate = date;
    this.renderCopierRepasScreen();
  },
  changeCopierRepasDate(v){
    if(!this._copierRepas || !v) return;
    this._copierRepas.sourceDate = v;
    this.renderCopierRepasScreen();
  },
  changeCopierRepasMeal(v){
    if(!this._copierRepas) return;
    this._copierRepas.sourceMealId = v;
    this._copierRepas.selected = null;
    this.renderCopierRepasPreview();
  },
  toggleCopierRepasItem(id, checked){
    const st = this._copierRepas;
    if(!st || !st.selected) return;
    if(checked) st.selected.add(id); else st.selected.delete(id);
    this.renderCopierRepasPreview();
  },
  toggleCopierRepasAll(allSelected){
    const st = this._copierRepas;
    if(!st) return;
    const entries = this.db.journalAlimentaire.filter(e=>e.date===st.sourceDate && e.mealId===st.sourceMealId);
    st.selected = new Set(allSelected ? entries.map(e=>e.id) : []);
    this.renderCopierRepasPreview();
  },
  renderCopierRepasPreview(){
    const st = this._copierRepas;
    if(!st) return;
    const wrap = document.getElementById('copier-repas-apercu');
    const btn = document.getElementById('copier-repas-btn');
    const entries = this.db.journalAlimentaire.filter(e=>e.date===st.sourceDate && e.mealId===st.sourceMealId);
    if(!entries.length){
      const mealLabel = (MEALS.find(m=>m.id===st.sourceMealId)||{}).label || '';
      wrap.innerHTML = `<p class="empty">Rien d'enregistré pour "${escapeHtml(mealLabel)}" le ${fmtDateHuman(st.sourceDate).toLowerCase()}.</p>`;
      btn.disabled = true;
      btn.textContent = 'Copier ici';
      return;
    }
    // Par defaut (premier affichage pour cette recherche) : tout est coche,
    // pour ne pas changer le comportement habituel -- l'utilisateur decoche
    // ensuite ce qu'il ne veut pas reprendre (aliments qui different un peu).
    if(!st.selected) st.selected = new Set(entries.map(e=>e.id));
    const nbSel = entries.filter(e=>st.selected.has(e.id)).length;
    const totalCal = entries.filter(e=>st.selected.has(e.id)).reduce((s,e)=>s+(Number(e.cal)||0),0);
    const toutCoche = nbSel===entries.length;
    wrap.innerHTML = `
      <div class="list-row" style="padding-top:2px;">
        <div class="meta"><button type="button" class="btn btn-ghost btn-sm" style="padding:4px 0;" onclick="app.toggleCopierRepasAll(${!toutCoche})">${toutCoche ? 'Tout décocher' : 'Tout cocher'}</button></div>
      </div>` +
      entries.map(e=>`
      <div class="list-row">
        <input type="checkbox" ${st.selected.has(e.id)?'checked':''} onchange="app.toggleCopierRepasItem('${e.id}', this.checked)" style="width:19px;height:19px;flex-shrink:0;">
        <div class="meta"><div class="t1">${escapeHtml(e.nom)}</div><div class="t2">${Math.round(e.cal)||0} kcal${e.portion?' · '+escapeHtml(e.portion):''}</div></div>
      </div>`).join('') + `<div class="list-row"><div class="meta"><div class="t1">Total sélectionné</div></div><div class="t2" style="font-weight:600;">${Math.round(totalCal)} kcal</div></div>`;
    btn.disabled = nbSel===0;
    btn.textContent = nbSel>0 ? `Copier ici (${nbSel} aliment${nbSel>1?'s':''})` : 'Copier ici';
  },
  confirmCopierRepas(){
    const st = this._copierRepas;
    if(!st || !st.selected) return;
    const sourceEntries = this.db.journalAlimentaire.filter(e=>e.date===st.sourceDate && e.mealId===st.sourceMealId && st.selected.has(e.id));
    if(!sourceEntries.length) return;
    const prev = this.db.journalAlimentaire.slice();
    sourceEntries.forEach(e=>{
      this.db.journalAlimentaire.push({
        id: uid(), date: st.targetDate, mealId: st.targetMealId,
        nom: e.nom, cal: e.cal, prot: e.prot, gluc: e.gluc, lip: e.lip,
        portion: e.portion, product100g: e.product100g, quantite: e.quantite,
      });
    });
    if(!saveDBOrWarn(this.db)){ this.db.journalAlimentaire = prev; return; }
    toast(`Repas copié ✅ (${sourceEntries.length} aliment${sourceEntries.length>1?'s':''})`);
    nav.back();
    this.renderNutrition();
  },
  deleteAliment(id){
    showConfirm('Supprimer cet aliment du journal ?', ()=>{
      const prev = this.db.journalAlimentaire;
      this.db.journalAlimentaire = this.db.journalAlimentaire.filter(e=>e.id!==id);
      if(!saveDBOrWarn(this.db)){ this.db.journalAlimentaire = prev; return; }
      this.renderNutrition();
    });
  },

  /* ---------- NUTRITION : AJOUT D'ALIMENT ---------- */
  openAddAliment(mealId){
    this._nutriAdd = {mealId, product100g:null, editId:null};
    document.getElementById('nutri-add-title').textContent = 'Ajouter — ' + (MEALS.find(m=>m.id===mealId)||{}).label;
    // Le selecteur de repas ne s'affiche que pour l'ajout depuis un
    // ingredient de liste de courses (cf. openAddAlimentFromIngredient) : ici
    // le repas est deja fixe par le bouton "+" sur lequel on a appuye, pas
    // besoin de le reproposer.
    document.getElementById('nutri-add-meal-wrap').style.display = 'none';
    ['nom','cal','prot','gluc','lip','portion'].forEach(k=>{ const el=document.getElementById('nutri-add-'+k); if(el) el.value=''; });
    document.getElementById('nutri-add-quantite').value = '';
    document.getElementById('nutri-add-quantite-wrap').style.display = 'none';
    const _ch = document.getElementById('nutri-add-chips'); if(_ch) _ch.innerHTML = '';
    const _sz = document.getElementById('nutri-add-sauces'); if(_sz) _sz.innerHTML = '';
    this._favManage = false;
    document.getElementById('nutri-add-hint').textContent = "Renseigne les valeurs pour la quantité que tu as mangée (pas forcément pour 100g).";
    document.getElementById('nutri-add-favori').checked = false;
    document.getElementById('nutri-scan-zone').style.display = 'none';
    document.getElementById('nutri-db-search').value = '';
    document.getElementById('nutri-db-results').innerHTML = '';
    document.getElementById('nutri-db-online-results').innerHTML = '';
    document.getElementById('nutri-db-online-zone').style.display = 'none';
    document.getElementById('nutri-add-save-btn').textContent = 'Ajouter au repas';
    this.renderFavoris();
    this.renderPlatsPerso();
    this.renderRepasTypes();
    this.renderNutriAddDetail();
    nav.push('view-nutri-add');
  },
  // Modifier un aliment deja enregistre dans le journal (jusqu'ici on ne
  // pouvait que le supprimer et le re-saisir en entier). Reutilise EXACTEMENT
  // le meme formulaire que l'ajout — seul saveAliment() change de
  // comportement (update au lieu de push) grace a _nutriAdd.editId.
  editAliment(id){
    const e = this.db.journalAlimentaire.find(x=>x.id===id);
    if(!e) return;
    // Si l'aliment avait ete ajoute a partir d'une base 100g (recherche
    // FOOD_DB ou scan code-barres), on recupere cette base pour permettre
    // de re-corriger la quantite (ex : "je reprends 50g") avec recalcul
    // automatique des macros — sinon on retombait sur les seules valeurs
    // deja mises a l'echelle, sans moyen de les rescaler proprement.
    this._nutriAdd = {mealId:e.mealId, product100g:e.product100g||null, editId:id};
    document.getElementById('nutri-add-title').textContent = 'Modifier — ' + (MEALS.find(m=>m.id===e.mealId)||{}).label;
    document.getElementById('nutri-add-meal-wrap').style.display = 'none';
    document.getElementById('nutri-add-nom').value = e.nom||'';
    document.getElementById('nutri-add-cal').value = e.cal||'';
    document.getElementById('nutri-add-prot').value = e.prot||'';
    document.getElementById('nutri-add-gluc').value = e.gluc||'';
    document.getElementById('nutri-add-lip').value = e.lip||'';
    document.getElementById('nutri-add-portion').value = e.portion||'';
    if(e.product100g){
      document.getElementById('nutri-add-quantite-wrap').style.display = 'block';
      document.getElementById('nutri-add-quantite').value = e.quantite!=null ? e.quantite : '';
      document.getElementById('nutri-add-hint').textContent = "Change la quantité (g) pour recalculer les macros automatiquement, ou corrige les valeurs directement.";
    } else {
      document.getElementById('nutri-add-quantite').value = '';
      document.getElementById('nutri-add-quantite-wrap').style.display = 'none';
      document.getElementById('nutri-add-hint').textContent = "Modifie les valeurs, puis enregistre.";
    }
    document.getElementById('nutri-add-favori').checked = false;
    document.getElementById('nutri-scan-zone').style.display = 'none';
    document.getElementById('nutri-db-search').value = '';
    document.getElementById('nutri-db-results').innerHTML = '';
    document.getElementById('nutri-db-online-results').innerHTML = '';
    document.getElementById('nutri-db-online-zone').style.display = 'none';
    document.getElementById('nutri-add-save-btn').textContent = 'Enregistrer les modifications';
    this._favManage = false;
    this.renderPortionChips();
    this.renderFavoris();
    this.renderPlatsPerso();
    // Pas de "repas types" en mode modification d'un aliment deja au journal
    // (ajouter tout un repas type n'a pas de sens ici, on corrige un seul
    // aliment) — la zone reste simplement vide.
    document.getElementById('nutri-repastypes-zone').innerHTML = '';
    this.renderNutriAddDetail();
    nav.push('view-nutri-add');
  },
  // Recherche dans la base d'aliments generiques embarquee (FOOD_DB, ~1800
  // entrees, valeurs pour 100g). 100% locale, aucun reseau requis — a la
  // difference du scan code-barres qui interroge Open Food Facts. Affiche
  // au plus 8 resultats pour rester lisible sur mobile.
  searchFoodDB(){
    const q = document.getElementById('nutri-db-search').value.trim();
    const wrap = document.getElementById('nutri-db-results');
    // Les resultats "en ligne" (Open Food Facts) d'une recherche precedente
    // ne correspondent plus au texte tape : on les efface a chaque nouvelle
    // frappe, et on affiche/masque le bouton de recherche en ligne selon
    // qu'il y a assez de texte pour lancer une requete.
    document.getElementById('nutri-db-online-results').innerHTML = '';
    document.getElementById('nutri-db-online-zone').style.display = q.length>=2 ? 'block' : 'none';
    if(q.length < 2){ wrap.innerHTML = ''; return; }
    // NFKD ne decompose pas les ligatures francaises \u0153/\u00e6 (ce sont des
    // lettres a part entiere en typographie francaise, pas des ligatures
    // de presentation) : on les normalise nous-memes en "oe"/"ae" pour que
    // "boeuf"/"oeuf" tapes sans ligature retrouvent bien "b\u0153uf"/"\u0153uf".
    // La ponctuation (virgules/parentheses dans les noms type "Poulet,
    // blanc, roti") est aussi retiree, et la recherche se fait par mots
    // (tous les mots tapes doivent apparaitre, dans n'importe quel ordre)
    // plutot que par sous-chaine exacte \u2014 sinon "poulet blanc" ne
    // retrouverait pas "Poulet, blanc, roti".
    const norm = s => s.toLowerCase().replace(/\u0153/g,'oe').replace(/\u00e6/g,'ae').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
    const nq = norm(q);
    const qTokens = nq.split(' ').filter(Boolean);
    // Classement : l'aliment "brut" qui commence par la requete (ex "Poulet,
    // blanc, roti" pour "poulet") doit remonter avant un plat compose qui
    // mentionne juste cet ingredient au passage (ex "Curry de poulet...").
    // Sans ca, taper "poulet" noyait les entrees simples sous des dizaines
    // de plats prepares tries alphabetiquement avant elles.
    const scored = [];
    FOOD_DB.forEach(f=>{
      const nf = norm(f.nom), nfa = f.alias ? nf+' '+norm(f.alias.join(' ')) : nf;
      if(!qTokens.every(t => nfa.includes(t))) return;
      let score = 2;
      if(nf.startsWith(nq)) score = 0;
      else if(nf.split(' ')[0]===qTokens[0]) score = 1;
      scored.push({f, score, len: nf.length});
    });
    scored.sort((a,b)=> a.score-b.score || a.len-b.len);
    const matches = scored.slice(0, 8).map(s=>s.f);
    if(!matches.length){ wrap.innerHTML = '<p class="empty" style="margin:8px 0;">Aucun résultat — utilise le scan code-barres ou saisis les valeurs manuellement ci-dessous.</p>'; return; }
    // Pour un produit "portion" (fast food), afficher les kcal de la
    // portion reelle plutot que /100g — "629 kcal (portion 278g)" est
    // parlant pour un Whopper, "226 kcal /100g" ne l'est pas du tout.
    wrap.innerHTML = `<div class="card" style="margin-bottom:12px;">${matches.map((f,i)=>{
      const sub = f.portionG
        ? `${Math.round(f.kcal*f.portionG/100)} kcal (portion ${f.portionG}g) · P ${Math.round(f.prot*f.portionG/100)}g · G ${Math.round(f.gluc*f.portionG/100)}g · L ${Math.round(f.lip*f.portionG/100)}g`
        : `${Math.round(f.kcal)} kcal /100g · P ${f.prot}g · G ${f.gluc}g · L ${f.lip}g`;
      return `<div class="list-row" style="cursor:pointer" onclick="app.selectFoodDBResult(${i})">
        ${foodCategoryIconHTML(f.nom)}
        <div class="meta"><div class="t1">${escapeHtml(f.nom)}</div><div class="t2">${sub}</div></div>
        <div class="chev">›</div>
      </div>`;
    }).join('')}</div>`;
    this._nutriDbMatches = matches;
  },
  selectFoodDBResult(i){
    const f = this._nutriDbMatches && this._nutriDbMatches[i];
    if(!f || !this._nutriAdd) return;
    // Certaines entrees de la base locale (fast food notamment) portent
    // desormais aussi le detail sucres/AG satures/fibres/sel, sourcee sur
    // les fiches officielles des enseignes — meme convention /100g que
    // product100g issu d'Open Food Facts, donc renderNutriAddDetail()
    // l'affiche automatiquement sans code specifique.
    const product100g = {
      cal:f.kcal, prot:f.prot, gluc:f.gluc, lip:f.lip, portionG:f.portionG||null,
      sucres: f.sucres!=null?f.sucres:null,
      agSatures: f.agSatures!=null?f.agSatures:null,
      fibres: f.fibres!=null?f.fibres:null,
      sel: f.sel!=null?f.sel:null,
    };
    this._nutriAdd.product100g = product100g;
    document.getElementById('nutri-add-nom').value = f.nom;
    document.getElementById('nutri-add-quantite-wrap').style.display = 'block';
    // Pour un produit "portion" (fast food : personne ne pese son burger),
    // la quantite par defaut est le poids reel de la portion vendue plutot
    // que 100g — recalcFromQuantite() se charge alors de mettre a l'echelle
    // les macros a partir des valeurs /100g stockees, exactement comme pour
    // un changement de quantite manuel.
    if(product100g.portionG){
      document.getElementById('nutri-add-quantite').value = product100g.portionG;
      document.getElementById('nutri-add-hint').textContent = "Valeurs officielles pour la portion vendue ("+product100g.portionG+" g) — ajuste la quantité si tu en as mangé plus ou moins.";
    } else if(foodPortionPresets(f.nom, null).length){
      const _p = foodPortionPresets(f.nom, null);
      document.getElementById('nutri-add-quantite').value = (_p[1]||_p[0]).g;
      document.getElementById('nutri-add-hint').textContent = "Valeurs pour 100 ml — choisis ton format (verre, demi, dose…) ou saisis les ml bus. L’alcool pur compte dans les calories (7 kcal/g) même s’il n’apparaît pas dans les macros.";
    } else {
      document.getElementById('nutri-add-quantite').value = 100;
      document.getElementById('nutri-add-hint').textContent = "Valeurs pour 100 g — indique la quantité consommée pour recalculer.";
    }
    document.getElementById('nutri-db-search').value = f.nom;
    document.getElementById('nutri-db-results').innerHTML = '';
    this.recalcFromQuantite();
  },
  // Repere raisonnable pour l'heure a laquelle on ajoute un ingredient au
  // suivi (l'utilisateur peut toujours changer via le selecteur affiche) --
  // evite de systematiquement retomber sur "Petit-dejeuner" par defaut.
  defaultMealIdNow(){
    const h = new Date().getHours();
    if(h < 11) return 'petit-dej';
    if(h < 15) return 'dejeuner';
    if(h < 19) return 'collation';
    return 'diner';
  },
  // Ajout direct au journal depuis un ingredient de la liste de courses (cf.
  // #liste-courses-items) : on connait deja le nom EXACT (celui de la
  // recette / FOOD_DB), donc pas besoin de repasser par la recherche --
  // seule nouveaute par rapport aux autres points d'entree du formulaire, il
  // faut laisser choisir le repas (petit-dej/dejeuner/diner/collation)
  // puisqu'il n'est pas deja fixe par un bouton "+" de repas particulier.
  openAddAlimentFromIngredient(nom, quantite){
    const f = foodDbByName(nom);
    if(!f){ toast("Aliment introuvable dans la base — ajoute-le manuellement depuis Nutrition."); return; }
    const mealId = this.defaultMealIdNow();
    this.openAddAliment(mealId);
    // Contrairement au "+" depuis l'onglet Nutrition (un seul niveau de
    // pile), on arrive ici depuis "Aide au repas" > "Liste de courses" >
    // "Ajouter un aliment" (3 niveaux) : apres enregistrement, on revient a
    // la liste de courses plutot que de sauter sur l'onglet Nutrition, pour
    // pouvoir enchainer l'ajout d'autres ingredients de la meme liste sans
    // perdre le fil. Cf. saveAliment().
    this._nutriAdd.returnTo = 'liste-courses';
    document.getElementById('nutri-add-title').textContent = 'Ajouter au suivi';
    document.getElementById('nutri-add-meal-wrap').style.display = 'block';
    document.getElementById('nutri-add-meal').value = mealId;
    const product100g = {
      cal:f.kcal, prot:f.prot, gluc:f.gluc, lip:f.lip, portionG:f.portionG||null,
      sucres: f.sucres!=null?f.sucres:null,
      agSatures: f.agSatures!=null?f.agSatures:null,
      fibres: f.fibres!=null?f.fibres:null,
      sel: f.sel!=null?f.sel:null,
    };
    this._nutriAdd.product100g = product100g;
    document.getElementById('nutri-add-nom').value = f.nom;
    document.getElementById('nutri-add-quantite-wrap').style.display = 'block';
    const q = Math.max(1, Math.round(parseFloat(quantite)||100));
    document.getElementById('nutri-add-quantite').value = q;
    document.getElementById('nutri-db-search').value = f.nom;
    document.getElementById('nutri-add-hint').textContent = "Quantité reprise de la liste de courses — ajuste-la si tu en as mangé plus ou moins, et choisis le repas.";
    this.recalcFromQuantite();
  },
  changeNutriAddMeal(mealId){
    if(!this._nutriAdd) return;
    this._nutriAdd.mealId = mealId;
  },
  // Recherche EN LIGNE dans Open Food Facts par nom (contrairement au scan
  // code-barres, qui cible un produit precis par son code). Complement
  // deliberement manuel (bouton, pas de recherche automatique a chaque
  // frappe) : ca reste un vrai appel reseau, pas instantane comme la base
  // locale, et on ne veut pas spammer l'API a chaque caractere tape. Tout
  // resultat de cette recherche a le detail complet (sucres/AG satures/
  // fibres/sel/additifs), exactement comme un produit scanne, puisque
  // c'est la meme source — cf. buildProduct100gFromOFF().
  async searchOpenFoodFactsOnline(){
    const q = document.getElementById('nutri-db-search').value.trim();
    if(q.length < 2) return;
    const wrap = document.getElementById('nutri-db-online-results');
    wrap.innerHTML = '<p class="small-note" style="margin:8px 0;">Recherche en ligne…</p>';
    try{
      const url = 'https://world.openfoodfacts.org/cgi/search.pl?search_terms='+encodeURIComponent(q)+'&search_simple=1&action=process&json=1&page_size=8&fields=product_name,nutriments,additives_tags,code';
      const res = await fetch(url);
      const data = await res.json();
      const products = Array.isArray(data && data.products) ? data.products : [];
      // Ecarte les fiches incompletes (nom ou calories manquants) plutot que
      // d'afficher un resultat inexploitable ou trompeur.
      const usable = products.filter(p => p.product_name && p.nutriments && (p.nutriments['energy-kcal_100g']!=null || p.nutriments['energy-kcal']!=null));
      if(!usable.length){ wrap.innerHTML = '<p class="empty" style="margin:8px 0;">Aucun résultat en ligne pour cette recherche.</p>'; return; }
      this._nutriOnlineMatches = usable;
      wrap.innerHTML = `<div class="card" style="margin-top:8px;">${usable.map((p,i)=>{
        const n = p.nutriments;
        const kcal = n['energy-kcal_100g']!=null ? Number(n['energy-kcal_100g']) : Number(n['energy-kcal']);
        return `<div class="list-row" style="cursor:pointer" onclick="app.selectOnlineResult(${i})">
          <div class="meta"><div class="t1">${escapeHtml(p.product_name)}</div><div class="t2">${Math.round(kcal)} kcal /100g</div></div>
          <div class="chev">›</div>
        </div>`;
      }).join('')}</div>`;
    }catch(e){
      wrap.innerHTML = '<p class="empty" style="margin:8px 0;">Recherche en ligne indisponible (pas de réseau ?).</p>';
    }
  },
  selectOnlineResult(i){
    const p = this._nutriOnlineMatches && this._nutriOnlineMatches[i];
    if(!p || !this._nutriAdd) return;
    const product100g = this.buildProduct100gFromOFF(p);
    this._nutriAdd.product100g = product100g;
    document.getElementById('nutri-add-nom').value = p.product_name;
    document.getElementById('nutri-add-quantite-wrap').style.display = 'block';
    document.getElementById('nutri-add-quantite').value = 100;
    document.getElementById('nutri-add-hint').textContent = "Valeurs pour 100 g (Open Food Facts) — indique la quantité consommée pour recalculer.";
    document.getElementById('nutri-db-search').value = p.product_name;
    document.getElementById('nutri-db-results').innerHTML = '';
    document.getElementById('nutri-db-online-results').innerHTML = '';
    document.getElementById('nutri-db-online-zone').style.display = 'none';
    this.recalcFromQuantite();
  },
  // Favoris : bandeau horizontal compact (une ligne) au lieu d'une carte
  // de N lignes qui repoussait tout le formulaire vers le bas. "Gérer"
  // bascule en mode suppression (les pastilles deviennent des corbeilles).
  renderFavoris(){
    const wrap = document.getElementById('nutri-favoris-zone');
    const favs = this.db.alimentsFavoris;
    if(!favs.length){ wrap.innerHTML = ''; this._favManage = false; return; }
    const man = !!this._favManage;
    wrap.innerHTML = `<div class="favhead"><div class="section-title">Favoris (${favs.length})</div><button type="button" onclick="app._favManage=!app._favManage; app.renderFavoris()">${man?'Terminé':'Gérer'}</button></div>
      <div class="favstrip">${favs.map(f=>man
        ? `<button type="button" class="favchip del" onclick="app.deleteFavori('${f.id}')" aria-label="Retirer ${escapeHtml(f.nom)} des favoris"><span class="fn">${escapeHtml(f.nom)}</span>${SVG_TRASH}</button>`
        : `<button type="button" class="favchip" onclick="app.addAlimentFromFavori('${f.id}')"><span class="fn">${escapeHtml(f.nom)}</span><span class="fk">${Math.round(f.cal)||0} kcal</span></button>`
      ).join('')}</div>`;
  },
  deleteFavori(favId){
    showConfirm('Retirer cet aliment des favoris ?', ()=>{
      const prev = this.db.alimentsFavoris;
      this.db.alimentsFavoris = this.db.alimentsFavoris.filter(x=>x.id!==favId);
      if(!saveDBOrWarn(this.db)){ this.db.alimentsFavoris = prev; return; }
      toast('Retiré des favoris');
      this.renderFavoris();
    });
  },
  // Reprendre un favori NE l'ajoute plus directement au journal : on remplit
  // le formulaire (comme pour un resultat de recherche) pour laisser
  // corriger la quantite avant de valider — on ne mange jamais exactement la
  // meme quantite a chaque fois. Si le favori vient d'une base 100g (recherche
  // FOOD_DB, scan, recherche en ligne), le champ quantite reapparait avec
  // recalcul automatique des macros (et du detail nutritionnel eventuel),
  // exactement comme pour un aliment du journal qu'on modifie. Sinon (favori
  // issu d'une saisie manuelle, pas de base par 100g connue), les valeurs
  // restent editables directement, sans champ quantite.
  addAlimentFromFavori(favId){
    const f = this.db.alimentsFavoris.find(x=>x.id===favId);
    if(!f || !this._nutriAdd) return;
    document.getElementById('nutri-add-nom').value = f.nom;
    document.getElementById('nutri-db-search').value = '';
    document.getElementById('nutri-db-results').innerHTML = '';
    document.getElementById('nutri-db-online-results').innerHTML = '';
    document.getElementById('nutri-db-online-zone').style.display = 'none';
    if(f.product100g){
      this._nutriAdd.product100g = f.product100g;
      document.getElementById('nutri-add-quantite-wrap').style.display = 'block';
      document.getElementById('nutri-add-quantite').value = f.quantite || f.product100g.portionG || 100;
      document.getElementById('nutri-add-hint').textContent = "Ajuste la quantité si tu en manges plus ou moins que la dernière fois.";
      this.recalcFromQuantite();
    } else {
      this._nutriAdd.product100g = null;
      document.getElementById('nutri-add-quantite-wrap').style.display = 'none';
      document.getElementById('nutri-add-cal').value = f.cal;
      document.getElementById('nutri-add-prot').value = f.prot;
      document.getElementById('nutri-add-gluc').value = f.gluc;
      document.getElementById('nutri-add-lip').value = f.lip;
      document.getElementById('nutri-add-portion').value = f.portion || '';
      document.getElementById('nutri-add-hint').textContent = "Ajuste les valeurs si tu en manges plus ou moins que la dernière fois.";
      this.renderNutriAddDetail();
    }
  },
  /* ---------- NUTRITION : PLATS MAISON (plusieurs ingredients cumules) ----------
     Demande explicite de Christophe (27/09) : construire un plat (ex.
     "Lasagnes maison") en cumulant plusieurs ingredients de FOOD_DB, le
     nommer, et le retrouver tel quel les fois suivantes -- SANS decouper en
     parts (une seule entree globale a chaque reprise, choix explicite de
     Christophe plutot que le modele "part fixe" qu'il aurait aussi pu
     choisir). Le total (cal/prot/gluc/lip) est fige a l'enregistrement,
     exactement comme un favori -- pas de recalcul dynamique depuis FOOD_DB
     a chaque reprise, pour rester robuste si un nom d'aliment de la base
     venait a changer plus tard. */
  renderPlatsPerso(){
    const wrap = document.getElementById('nutri-plats-perso-zone');
    if(!wrap) return;
    const plats = this.db.platsPerso;
    if(!plats.length){ wrap.innerHTML = ''; return; }
    wrap.innerHTML = `<div class="section-title" style="margin-top:0;">Mes plats</div>
      <div class="card">${plats.map(p=>`
        <div class="list-row">
          <div class="meta" style="cursor:pointer" onclick="app.addAlimentFromPlatPerso('${p.id}')"><div class="t1">${escapeHtml(p.nom)}</div><div class="t2">${Math.round(p.cal)||0} kcal · ${(p.ingredients||[]).length} ingrédient${(p.ingredients||[]).length>1?'s':''}</div></div>
          <button class="icon-btn" title="Supprimer ce plat" onclick="event.stopPropagation(); app.deletePlatPerso('${p.id}')">${SVG_TRASH}</button>
        </div>`).join('')}</div>`;
  },
  deletePlatPerso(platId){
    showConfirm('Supprimer ce plat ?', ()=>{
      const prev = this.db.platsPerso;
      this.db.platsPerso = this.db.platsPerso.filter(x=>x.id!==platId);
      if(!saveDBOrWarn(this.db)){ this.db.platsPerso = prev; return; }
      toast('Plat supprimé');
      this.renderPlatsPerso();
    });
  },
  // Comme addAlimentFromFavori (branche "sans base 100g") : remplit le
  // formulaire d'ajout avec le total fige du plat, editable avant de
  // valider -- pas de champ quantite (le plat compte comme une seule
  // entree globale, choix explicite de Christophe).
  addAlimentFromPlatPerso(platId){
    const p = this.db.platsPerso.find(x=>x.id===platId);
    if(!p || !this._nutriAdd) return;
    this._nutriAdd.product100g = null;
    document.getElementById('nutri-add-nom').value = p.nom;
    document.getElementById('nutri-db-search').value = '';
    document.getElementById('nutri-db-results').innerHTML = '';
    document.getElementById('nutri-db-online-results').innerHTML = '';
    document.getElementById('nutri-db-online-zone').style.display = 'none';
    document.getElementById('nutri-add-quantite-wrap').style.display = 'none';
    document.getElementById('nutri-add-cal').value = p.cal;
    document.getElementById('nutri-add-prot').value = p.prot;
    document.getElementById('nutri-add-gluc').value = p.gluc;
    document.getElementById('nutri-add-lip').value = p.lip;
    document.getElementById('nutri-add-portion').value = p.portion || '';
    document.getElementById('nutri-add-hint').textContent = "Ajuste les valeurs si besoin (portion différente, ingrédient en plus/moins ce jour-là).";
    this.renderNutriAddDetail();
  },
  openPlatBuilder(){
    this._platBuilder = { ingredients: [] };
    document.getElementById('plat-nom').value = '';
    document.getElementById('plat-ing-search').value = '';
    document.getElementById('plat-ing-results').innerHTML = '';
    document.getElementById('plat-scan-zone').style.display = 'none';
    this.renderPlatBuilder();
    nav.push('view-nutri-plat-new');
  },
  // Recherche identique a searchFoodDB (meme base FOOD_DB, meme logique de
  // classement), mais alimente la liste d'ingredients du plat en cours de
  // construction au lieu de remplir un formulaire "aliment unique".
  searchPlatIngredient(){
    const q = document.getElementById('plat-ing-search').value.trim();
    const wrap = document.getElementById('plat-ing-results');
    if(q.length < 2){ wrap.innerHTML = ''; return; }
    const norm = s => s.toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
    const nq = norm(q);
    const qTokens = nq.split(' ').filter(Boolean);
    const scored = [];
    FOOD_DB.forEach(f=>{
      const nf = norm(f.nom), nfa = f.alias ? nf+' '+norm(f.alias.join(' ')) : nf;
      if(!qTokens.every(t => nfa.includes(t))) return;
      let score = 2;
      if(nf.startsWith(nq)) score = 0;
      else if(nf.split(' ')[0]===qTokens[0]) score = 1;
      scored.push({f, score, len: nf.length});
    });
    scored.sort((a,b)=> a.score-b.score || a.len-b.len);
    const matches = scored.slice(0, 8).map(s=>s.f);
    if(!matches.length){ wrap.innerHTML = '<p class="empty" style="margin:8px 0;">Aucun résultat.</p>'; return; }
    wrap.innerHTML = `<div class="card" style="margin-bottom:12px;">${matches.map((f,i)=>{
      const sub = f.portionG
        ? `${Math.round(f.kcal*f.portionG/100)} kcal (portion ${f.portionG}g) · P ${Math.round(f.prot*f.portionG/100)}g · G ${Math.round(f.gluc*f.portionG/100)}g · L ${Math.round(f.lip*f.portionG/100)}g`
        : `${Math.round(f.kcal)} kcal /100g · P ${f.prot}g · G ${f.gluc}g · L ${f.lip}g`;
      return `<div class="list-row" style="cursor:pointer" onclick="app.addPlatIngredientResult(${i})">
        ${foodCategoryIconHTML(f.nom)}
        <div class="meta"><div class="t1">${escapeHtml(f.nom)}</div><div class="t2">${sub}</div></div>
        <div class="chev">›</div>
      </div>`;
    }).join('')}</div>`;
    this._platIngMatches = matches;
  },
  addPlatIngredientResult(i){
    const f = this._platIngMatches && this._platIngMatches[i];
    if(!f || !this._platBuilder) return;
    this._platBuilder.ingredients.push({
      nom: f.nom,
      per100g: {cal:f.kcal||0, prot:f.prot||0, gluc:f.gluc||0, lip:f.lip||0},
      quantite: f.portionG || 100,
    });
    document.getElementById('plat-ing-search').value = '';
    document.getElementById('plat-ing-results').innerHTML = '';
    this.renderPlatBuilder();
  },
  removePlatIngredient(idx){
    if(!this._platBuilder) return;
    this._platBuilder.ingredients.splice(idx,1);
    this.renderPlatBuilder();
  },
  updatePlatIngredientQuantite(idx, val){
    if(!this._platBuilder) return;
    const ing = this._platBuilder.ingredients[idx];
    if(!ing) return;
    ing.quantite = parseFloat(val)||0;
    this.renderPlatBuilder();
  },
  platBuilderTotals(){
    const ings = (this._platBuilder && this._platBuilder.ingredients) || [];
    const t = {cal:0, prot:0, gluc:0, lip:0};
    ings.forEach(ing=>{
      const fac = (ing.quantite||0)/100;
      t.cal += ing.per100g.cal*fac; t.prot += ing.per100g.prot*fac;
      t.gluc += ing.per100g.gluc*fac; t.lip += ing.per100g.lip*fac;
    });
    return t;
  },
  renderPlatBuilder(){
    const ings = (this._platBuilder && this._platBuilder.ingredients) || [];
    const wrap = document.getElementById('plat-ing-liste');
    const emptyMsg = document.getElementById('plat-ing-empty');
    if(emptyMsg) emptyMsg.hidden = ings.length>0;
    if(wrap){
      wrap.innerHTML = ings.map((ing,idx)=>{
        const fac = (ing.quantite||0)/100;
        const cal = Math.round(ing.per100g.cal*fac);
        return `<div class="list-row">
          ${foodCategoryIconHTML(ing.nom)}
          <div class="meta"><div class="t1">${escapeHtml(ing.nom)}</div><div class="t2">${cal} kcal</div></div>
          <div class="field" style="max-width:80px;margin:0;"><input type="number" inputmode="numeric" value="${ing.quantite}" onchange="app.updatePlatIngredientQuantite(${idx}, this.value)"></div>
          <span style="font-size:12px;color:var(--text-dim);margin-left:4px;">g</span>
          <button class="icon-btn" title="Retirer" onclick="app.removePlatIngredient(${idx})">${SVG_TRASH}</button>
        </div>`;
      }).join('');
    }
    const t = this.platBuilderTotals();
    const totEl = document.getElementById('plat-totaux');
    if(totEl){
      totEl.innerHTML = `
        <div class="stat-tile accent"><div class="v">${Math.round(t.cal)}</div><div class="l">kcal</div></div>
        <div class="stat-tile"><div class="v">${Math.round(t.prot)} g</div><div class="l">Protéines</div></div>
        <div class="stat-tile"><div class="v">${Math.round(t.gluc)} g</div><div class="l">Glucides</div></div>
        <div class="stat-tile"><div class="v">${Math.round(t.lip)} g</div><div class="l">Lipides</div></div>
      `;
    }
  },
  savePlatPerso(){
    const nom = document.getElementById('plat-nom').value.trim();
    const ings = (this._platBuilder && this._platBuilder.ingredients) || [];
    if(!nom){ toast('Indique un nom pour ce plat'); return; }
    if(!ings.length){ toast('Ajoute au moins un ingrédient'); return; }
    const t = this.platBuilderTotals();
    const plat = {
      id: uid(), nom,
      cal: Math.round(t.cal), prot: Math.round(t.prot*10)/10, gluc: Math.round(t.gluc*10)/10, lip: Math.round(t.lip*10)/10,
      portion: ings.length+' ingrédient'+(ings.length>1?'s':''),
      ingredients: ings.map(i=>({nom:i.nom, quantite:i.quantite})),
    };
    const prev = this.db.platsPerso;
    this.db.platsPerso = [...this.db.platsPerso, plat];
    if(!saveDBOrWarn(this.db)){ this.db.platsPerso = prev; return; }
    toast('Plat enregistré ✅');
    this.renderPlatsPerso();
    nav.back();
  },
  saveAliment(){
    const nom = document.getElementById('nutri-add-nom').value.trim();
    if(!nom){ toast('Indique un nom'); return; }
    const cal = parseFloat(document.getElementById('nutri-add-cal').value)||0;
    const prot = parseFloat(document.getElementById('nutri-add-prot').value)||0;
    const gluc = parseFloat(document.getElementById('nutri-add-gluc').value)||0;
    const lip = parseFloat(document.getElementById('nutri-add-lip').value)||0;
    const portion = document.getElementById('nutri-add-portion').value.trim();
    const mealId = this._nutriAdd ? this._nutriAdd.mealId : MEALS[0].id;
    const editId = this._nutriAdd ? this._nutriAdd.editId : null;
    // Si l'aliment vient d'une base 100g (recherche FOOD_DB ou scan), on
    // garde cette base + la quantite saisie avec l'entree : c'est ce qui
    // permet de rouvrir l'aliment plus tard et de corriger juste la
    // quantite (ex : "je reprends 50g") avec un recalcul automatique,
    // plutot que de devoir soit tout resaisir, soit recalculer a la main.
    const product100g = this._nutriAdd ? this._nutriAdd.product100g : null;
    const quantite = product100g ? (parseFloat(document.getElementById('nutri-add-quantite').value)||null) : null;
    if(editId){
      // Modification d'un aliment existant : on met a jour l'entree en place
      // (memes id/date/mealId), au lieu d'en creer une nouvelle.
      const idx = this.db.journalAlimentaire.findIndex(x=>x.id===editId);
      if(idx===-1){ toast('Aliment introuvable'); return; }
      const prev = this.db.journalAlimentaire[idx];
      const updated = {...prev, nom, cal, prot, gluc, lip, portion, product100g, quantite};
      this.db.journalAlimentaire[idx] = updated;
      if(document.getElementById('nutri-add-favori').checked){
        // On garde aussi product100g/quantite (quand ils existent) pour que
        // reprendre ce favori plus tard permette de choisir une quantite
        // differente au lieu de re-ajouter mecaniquement la meme portion —
        // cf. addAlimentFromFavori().
        this.db.alimentsFavoris.push({id:uid(), nom, cal, prot, gluc, lip, portion, product100g, quantite});
      }
      if(!saveDBOrWarn(this.db)){ this.db.journalAlimentaire[idx] = prev; return; }
      toast('Modifié ✅');
    } else {
      const entry = {id:uid(), date:this._nutriDate||todayISO(), mealId, nom, cal, prot, gluc, lip, portion, product100g, quantite};
      this.db.journalAlimentaire.push(entry);
      if(document.getElementById('nutri-add-favori').checked){
        // On garde aussi product100g/quantite (quand ils existent) pour que
        // reprendre ce favori plus tard permette de choisir une quantite
        // differente au lieu de re-ajouter mecaniquement la meme portion —
        // cf. addAlimentFromFavori().
        this.db.alimentsFavoris.push({id:uid(), nom, cal, prot, gluc, lip, portion, product100g, quantite});
      }
      if(!saveDBOrWarn(this.db)){ this.db.journalAlimentaire.pop(); return; }
      toast('Ajouté ✅');
    }
    this.stopBarcodeScan();
    // Ajout depuis un ingredient de la liste de courses (cf.
    // openAddAlimentFromIngredient) : on revient sur la liste de courses
    // plutot que sur l'onglet Nutrition, pour pouvoir enchainer d'autres
    // ingredients de la meme liste. L'onglet Nutrition se remettra a jour
    // tout seul a la prochaine ouverture (nav.tab appelle toujours
    // renderNutrition()).
    const returnToListe = this._nutriAdd && this._nutriAdd.returnTo === 'liste-courses';
    nav.back();
    if(returnToListe) this.renderListeCoursesDetail();
    else this.renderNutrition();
  },
  renderPortionChips(){
    const box = document.getElementById('nutri-add-chips');
    if(!box) return;
    const ctx = this._nutriAdd;
    const nom = (document.getElementById('nutri-add-nom')||{}).value;
    const presets = (ctx && ctx.product100g) ? foodPortionPresets(nom, ctx.product100g.portionG) : [];
    const q = parseFloat(document.getElementById('nutri-add-quantite').value);
    box.innerHTML = presets.map(p=>`<button type="button" class="pchip${q===p.g?' on':''}" onclick="app.setPortionG(${p.g})">${escapeHtml(p.l)}</button>`).join('');
    this.renderSauces();
  },
  // Sauces des enseignes : compteur par sauce, leurs kcal/macros s'AJOUTENT
  // a l'aliment. Stockees dans product100g.sauces => suivent l'entree du
  // journal, les favoris et la modification sans code supplementaire.
  renderSauces(){
    const z = document.getElementById('nutri-add-sauces');
    if(!z) return;
    const ctx = this._nutriAdd;
    const nom = (document.getElementById('nutri-add-nom')||{}).value;
    if(!ctx || !ctx.product100g || !foodHasSauces(nom)){ z.innerHTML = ''; return; }
    const sa = ctx.product100g.sauces || {};
    const tot = ffSauceData(sa);
    z.innerHTML = `<div class="sauces-box"><div class="sb-h"><b>Sauces</b><span>${tot.n? '+'+Math.round(tot.cal)+' kcal ('+tot.n+' sauce'+(tot.n>1?'s':'')+')' : 'ajoutées aux calories'}</span></div>
      <div class="sauces-grid">${FF_SAUCES.map(s=>{
        const f = foodDbByName(s.db); if(!f) return '';
        const c = Number(sa[s.k])||0;
        const kc = Math.round(f.kcal*(f.portionG||25)/100);
        return `<div class="sauce-t${c?' on':''}"><div class="sn">${s.l} <span class="sk">${kc} kcal</span></div>
          <div class="sc"><button type="button" aria-label="Retirer une sauce ${s.l}" ${c?'':'disabled'} onclick="app.setSauce('${s.k}',-1)">−</button><span>${c}</span><button type="button" aria-label="Ajouter une sauce ${s.l}" onclick="app.setSauce('${s.k}',1)">+</button></div></div>`;
      }).join('')}</div></div>`;
  },
  setSauce(k, d){
    const ctx = this._nutriAdd;
    if(!ctx || !ctx.product100g) return;
    // copie : product100g peut etre partage avec un favori / une entree du journal
    const sa = {...(ctx.product100g.sauces||{})};
    sa[k] = Math.max(0, Math.min(9, (Number(sa[k])||0) + d));
    if(!sa[k]) delete sa[k];
    ctx.product100g = {...ctx.product100g, sauces: sa};
    this.recalcFromQuantite();
  },
  setPortionG(g){
    document.getElementById('nutri-add-quantite').value = g;
    this.recalcFromQuantite();
  },
  recalcFromQuantite(){
    const ctx = this._nutriAdd;
    if(!ctx || !ctx.product100g){ this.renderPortionChips(); return; }
    this.renderPortionChips();
    const q = parseFloat(document.getElementById('nutri-add-quantite').value);
    if(!q){ return; }
    const p = ctx.product100g;
    const f = q/100;
    const sx = ffSauceData(p.sauces);
    document.getElementById('nutri-add-cal').value = Math.round((p.cal||0)*f + sx.cal);
    document.getElementById('nutri-add-prot').value = Math.round(((p.prot||0)*f + sx.prot)*10)/10;
    document.getElementById('nutri-add-gluc').value = Math.round(((p.gluc||0)*f + sx.gluc)*10)/10;
    document.getElementById('nutri-add-lip').value = Math.round(((p.lip||0)*f + sx.lip)*10)/10;
    document.getElementById('nutri-add-portion').value = q+' g' + (sx.n ? ' + sauce '+sx.parts.join(', ') : '');
    this.renderNutriAddDetail();
  },
  // Bloc "detail nutritionnel" (sucres/AG satures/fibres/sel + additifs) —
  // uniquement rempli quand product100g vient d'un scan Open Food Facts ;
  // masque sinon (recherche locale ou saisie manuelle, qui n'ont pas cette
  // donnee). Mis a l'echelle avec la meme quantite que les macros
  // principales, recalcule a chaque changement de quantite.
  renderNutriAddDetail(){
    const wrap = document.getElementById('nutri-add-detail-wrap');
    if(!wrap) return;
    const ctx = this._nutriAdd;
    const p = ctx && ctx.product100g;
    const hasDetail = p && (p.sucres!=null || p.agSatures!=null || p.fibres!=null || p.sel!=null || (p.additifs && p.additifs.length));
    if(!hasDetail){ wrap.style.display = 'none'; return; }
    wrap.style.display = 'block';
    const q = parseFloat(document.getElementById('nutri-add-quantite').value) || 100;
    const f = q/100;
    const rows = [];
    if(p.sucres!=null) rows.push({v: (Math.round(p.sucres*f*10)/10)+' g', l:'Sucres'});
    if(p.agSatures!=null) rows.push({v: (Math.round(p.agSatures*f*10)/10)+' g', l:'dont AG saturés'});
    if(p.fibres!=null) rows.push({v: (Math.round(p.fibres*f*10)/10)+' g', l:'Fibres'});
    if(p.sel!=null) rows.push({v: (Math.round(p.sel*f*100)/100)+' g', l:'Sel'});
    document.getElementById('nutri-add-detail-stats').innerHTML = rows.map(r=>`<div class="qs"><div class="v">${r.v}</div><div class="l">${r.l}</div></div>`).join('');
    const additifsWrap = document.getElementById('nutri-add-additifs-wrap');
    if(p.additifs && p.additifs.length){
      additifsWrap.style.display = 'block';
      document.getElementById('nutri-add-additifs').innerHTML = p.additifs.map(a=>`<span class="pill" style="pointer-events:none;">${escapeHtml(a)}</span>`).join('');
    } else {
      additifsWrap.style.display = 'none';
    }
  },

  /* ---------- NUTRITION : SCAN CODE-BARRES (Open Food Facts) ----------
     Deux points d'entree possibles : l'ecran "Ajouter un aliment" (cible
     'aliment', comportement historique) et l'ecran "Creer un plat" (cible
     'plat', ajoute au 29/09 -- demande explicite de Christophe : "il faut
     que l'on puisse scanner les produits aussi" pour composer un plat).
     Les deux cibles ont chacune leur propre zone/DOM de scan (deux ecrans
     distincts restent tous les deux presents dans le DOM, un seul <video>
     actif a la fois via _scanTarget) mais partagent la meme logique
     camera/decodage -- seule la destination du produit scanne differe,
     geree dans onBarcodeDecoded(). */
  _SCAN_TARGETS: {
    aliment: {zone:'nutri-scan-zone', videoWrap:'nutri-scan-video-wrap', video:'nutri-scan-video', manual:'nutri-scan-manual-code'},
    plat: {zone:'plat-scan-zone', videoWrap:'plat-scan-video-wrap', video:'plat-scan-video', manual:'plat-scan-manual-code'},
  },
  startBarcodeScan(target){
    target = target || 'aliment';
    this._scanTarget = target;
    const ids = this._SCAN_TARGETS[target];
    if(typeof Html5Qrcode==='undefined'){ toast("Scanner indisponible (pas de réseau ?)"); return; }
    document.getElementById(ids.zone).style.display = 'block';
    const wrap = document.getElementById(ids.videoWrap);
    wrap.innerHTML = '<div id="'+ids.video+'"></div>';
    this._html5Qrcode = new Html5Qrcode(ids.video);
    const onDecode = (code)=>this.onBarcodeDecoded(code);
    const scanConfig = {fps:10, qrbox:{width:250,height:150}};
    // .catch() garde le vrai type d'erreur (err.name : NotAllowedError,
    // NotFoundError, NotReadableError, OverconstrainedError, SecurityError,
    // ...) au lieu de tout regrouper sous un seul message generique --
    // indispensable pour diagnostiquer a distance un telephone qu'on n'a
    // pas sous la main.
    const fail = (err)=>{
      console.error('Scan code-barres — echec ouverture camera :', err);
      const reason = err && err.name ? ' ('+err.name+')' : '';
      toast("Impossible d'accéder à la caméra"+reason);
      this.stopBarcodeScan();
    };
    // Un seul essai, avec la contrainte minimale (facingMode uniquement).
    // Historique : une version precedente tentait d'abord une resolution
    // "ideal" plus elevee puis retentait sur la MEME instance Html5Qrcode
    // en cas d'echec, dans l'espoir d'ameliorer la mise au point sur
    // certains iPhone. Sur le terrain ca a provoque une regression plus
    // grave : sur iOS, quand le 1er essai echoue en cours de demarrage, le
    // flux camera qu'il a deja obtenu peut ne pas etre libere avant le 2e
    // essai, qui trouve alors la camera "occupee" et echoue a son tour --
    // meme sur un telephone qui fonctionnait tres bien avant. Un seul essai
    // simple est plus fiable que deux essais qui se marchent dessus.
    this._html5Qrcode.start(
      {facingMode:'environment'},
      scanConfig, onDecode, ()=>{}
    ).catch(fail);
  },
  stopBarcodeScan(){
    const ids = this._SCAN_TARGETS[this._scanTarget || 'aliment'];
    document.getElementById(ids.zone).style.display = 'none';
    if(this._html5Qrcode){
      this._html5Qrcode.stop().catch(()=>{}).finally(()=>{ this._html5Qrcode=null; });
    }
  },
  // Repli manuel quand la camera ne fait pas la mise au point (limite
  // materielle/iOS sur certains modeles, hors de portee d'un correctif JS —
  // cf. l'absence de controle fiable du focus dans getUserMedia sous
  // Safari/WebKit) : on saisit directement les chiffres imprimes sous le
  // code-barres et on reutilise la meme recherche Open Food Facts que le
  // scan camera.
  submitManualBarcode(){
    const ids = this._SCAN_TARGETS[this._scanTarget || 'aliment'];
    const input = document.getElementById(ids.manual);
    const code = (input.value || '').trim().replace(/\s+/g,'');
    if(!code || !/^\d{6,14}$/.test(code)){
      toast('Code invalide : uniquement des chiffres (8 à 13 en général)');
      return;
    }
    input.value = '';
    this.onBarcodeDecoded(code);
  },
  // Construit l'objet product100g (macros /100g + detail sucres/AG satures/
  // fibres/sel + additifs) a partir d'un produit Open Food Facts brut —
  // factorise entre le scan code-barres (onBarcodeDecoded) et la recherche
  // en ligne par nom (searchOpenFoodFactsOnline), qui recoivent tous les
  // deux la meme forme de reponse ("nutriments" + "additives_tags").
  buildProduct100gFromOFF(p){
    const n = p.nutriments || {};
    return {
      cal: n['energy-kcal_100g']!=null ? Number(n['energy-kcal_100g']) : (n['energy-kcal']!=null?Number(n['energy-kcal']):0),
      prot: Number(n['proteins_100g'])||0,
      gluc: Number(n['carbohydrates_100g'])||0,
      lip: Number(n['fat_100g'])||0,
      sucres: n['sugars_100g']!=null ? Number(n['sugars_100g']) : null,
      agSatures: n['saturated-fat_100g']!=null ? Number(n['saturated-fat_100g']) : null,
      fibres: n['fiber_100g']!=null ? Number(n['fiber_100g']) : null,
      sel: n['salt_100g']!=null ? Number(n['salt_100g']) : null,
      additifs: Array.isArray(p.additives_tags) ? p.additives_tags.map(t=>String(t).replace(/^en:/,'').toUpperCase()) : [],
    };
  },
  async onBarcodeDecoded(code){
    const target = this._scanTarget || 'aliment';
    this.stopBarcodeScan();
    toast('Recherche du produit…');
    try{
      const res = await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json');
      const data = await res.json();
      if(!data || data.status!==1 || !data.product){ toast('Produit introuvable'); return; }
      const p = data.product;
      const product100g = this.buildProduct100gFromOFF(p);
      // Cible "plat" : le produit scanne devient un ingredient de plus dans
      // le plat en cours de construction (meme forme que addPlatIngredientResult),
      // pas un remplissage du formulaire "aliment unique".
      if(target==='plat'){
        if(!this._platBuilder) this._platBuilder = {ingredients:[]};
        this._platBuilder.ingredients.push({
          nom: p.product_name || 'Produit scanné',
          per100g: {cal:product100g.cal||0, prot:product100g.prot||0, gluc:product100g.gluc||0, lip:product100g.lip||0},
          cats: (Array.isArray(p.categories_tags) ? p.categories_tags.slice(0,20).join(' ') : ''),
          quantite: 100,
        });
        this.renderPlatBuilder();
        toast('Ingrédient ajouté ✅');
        return;
      }
      if(!this._nutriAdd) this._nutriAdd = {mealId: MEALS[0].id};
      this._nutriAdd.product100g = product100g;
      document.getElementById('nutri-add-nom').value = p.product_name || 'Produit scanné';
      document.getElementById('nutri-add-quantite-wrap').style.display = 'block';
      document.getElementById('nutri-add-quantite').value = 100;
      document.getElementById('nutri-add-hint').textContent = "Valeurs pour 100 g — indique la quantité consommée pour recalculer.";
      document.getElementById('nutri-add-portion').value = '100 g';
      this.recalcFromQuantite();
    }catch(e){
      toast('Erreur réseau, réessaie');
    }
  },

  /* ---------- SUIVI CORPOREL : POIDS + MENSURATIONS ---------- */
  // Vue dediee (accessible depuis Nutrition), regroupant le poids (deplace
  // ici depuis l'ancien onglet Nutrition, qui devenait charge entre le
  // journal alimentaire et ce suivi) et les mensurations (tour de taille,
  // hanches, poitrine, bras, cuisses). Les deux vivent ensemble car ce sont
  // des mesures corporelles periodiques au meme rythme (pesee/metre ruban),
  // utiles a la fois pour juger le regime (taille qui baisse) et
  // l'entrainement (bras/cuisses qui montent) — cf. discussion avec
  // Christophe sur le meilleur emplacement pour ce suivi.
  renderNutriCorps(){
    const info = document.getElementById('mens-info');
    if(info && !info.firstChild) info.innerHTML = infoBtnHTML(MENS_HELP);
    this.renderWeightModule();
    this.renderPoidsChart();
    this.renderMensurationsModule();
  },
  _pesees(){
    return this.db.pesees.filter(p=>p && p.date && isFinite(p.poids)).slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0));
  },
  _mensSorted(){
    return this.db.mensurations.filter(m=>m && m.date).slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0));
  },
  _refreshCorps(){
    this.renderNutriCorps();
    if(this._hist) this.renderCorpsHist();
  },
  // Carte "Poids actuel" : le resultat d'abord. Variation sur 7 j / 30 j /
  // depuis la premiere pesee, progression vers l'objectif et rythme reel
  // compare au rythme vise (Profil & objectif). Purement de la presentation :
  // rien n'est ecrit en base ici.
  renderWeightModule(){
    const el = document.getElementById('nutri-weight-module');
    if(!el) return;
    const ps = this._pesees();
    if(!ps.length){
      el.innerHTML = `<div class="weight-module"><div class="wm-eyebrow">Poids actuel</div><div class="wm-value">—</div>
        <p class="small-note" style="margin-top:6px;">Ajoute ta première pesée pour voir ta tendance, ton rythme et ta progression vers l’objectif.</p></div>`;
      return;
    }
    const st = this.db.settings;
    const first = ps[0], last = ps[ps.length-1];
    const obj = (st.objectifPoids!=null && st.objectifPoids!=='' && isFinite(st.objectifPoids)) ? Number(st.objectifPoids) : null;
    const toward = v => {            // classe de couleur d'une variation, selon le sens de l'objectif
      if(v==null) return 'none';
      if(obj==null || Math.abs(v)<0.1) return '';
      return ((obj<last.poids && v<0) || (obj>last.poids && v>0)) ? 'good' : 'bad';
    };
    const d7 = weightDeltaVs(ps,7,3), d30 = weightDeltaVs(ps,30,7), dAll = ps.length>1 ? round1(last.poids-first.poids) : null;
    const tile = (k,v)=>`<div class="wm-d"><div class="k">${k}</div><div class="v ${toward(v)}">${fmtSigned(v,'kg')}</div></div>`;
    let goal = '';
    if(obj!=null){
      const total = first.poids - obj, done = first.poids - last.poids, reste = round1(last.poids - obj);
      const reached = Math.abs(reste)<0.05 || (total>0 && last.poids<=obj) || (total<0 && last.poids>=obj);
      let pct = Math.abs(total)<0.05 ? (reached?100:0) : Math.max(0, Math.min(100, Math.round(done/total*100)));
      if(reached) pct = 100;
      goal = `<div class="wm-goal">
        <div class="wg-head"><span>Objectif ${obj} kg</span><span>${reached?'Atteint':'Reste '+Math.abs(reste)+' kg'}</span></div>
        <div class="wg-track"><div class="wg-fill" style="width:${pct}%;"></div></div>
        <div class="wg-head" style="margin:6px 0 0;"><span>Depuis ${first.poids} kg (${fmtDayShort(first.date)})</span><span>${pct} %</span></div>
      </div>`;
    }
    // Rythme reel vs rythme vise
    const rate = weightRatePerWeek(ps);
    let target = null, targetLabel = 'Rythme visé';
    if(st.objectifRythme!=null && st.objectifRythme!=='' && isFinite(st.objectifRythme) && Number(st.objectifRythme)!==0){
      target = Number(st.objectifRythme);
    } else if(obj!=null && st.objectifDate){
      const days = daysBetweenISO(last.date, st.objectifDate);
      if(days>=7){ target = (obj-last.poids)/(days/7); targetLabel = 'Rythme requis pour ta date cible'; }
    }
    let rateHTML;
    if(rate==null){
      rateHTML = `<div class="wm-rate faint">Rythme réel : il faut au moins 3 pesées sur 10 jours pour le calculer.</div>`;
    } else {
      let status = '';
      if(target!=null){
        const tol = 0.15, diff = rate - target;
        if(rate*target<0 && Math.abs(rate)>tol) status = `<span class="st bad">Sens inverse de l’objectif</span>`;
        else if(Math.abs(diff)<=tol) status = `<span class="st good">Dans la cible</span>`;
        else {
          const slower = target<0 ? rate>target : rate<target;
          status = `<span class="st ${slower?'bad':''}">${slower?'Plus lent que prévu':'Plus rapide que prévu'}</span>`;
        }
      }
      rateHTML = `<div class="wm-rate">Rythme réel (4 sem.) : <b>${fmtSigned(rate,'kg/sem')}</b>${target!=null?` · ${targetLabel.toLowerCase()} : <b>${fmtSigned(target,'kg/sem')}</b>`:''}${status?`<div style="margin-top:4px;">${status}</div>`:''}</div>`;
    }
    el.innerHTML = `<div class="weight-module">
      <div class="wm-eyebrow">Poids actuel</div>
      <div class="wm-top"><div class="wm-value">${last.poids} kg</div></div>
      <div class="wm-sub">Pesée du ${fmtDayShort(last.date)}${last.date===todayISO()?' (aujourd’hui)':''}</div>
      <div class="wm-deltas">${tile('7 jours',d7)}${tile('30 jours',d30)}${tile('Depuis le début',dAll)}</div>
      ${goal}${rateHTML}
    </div>`;
  },
  setCorpsRange(n){ this._corpsRange = n; this.renderPoidsChart(); },
  renderPoidsChart(){
    const el = document.getElementById('nutri-poids-chart');
    if(!el) return;
    const range = this._corpsRange==null ? 90 : this._corpsRange;
    [30,90,0].forEach(r=>{ const b=document.getElementById('corps-range-'+r); if(b) b.classList.toggle('active', r===range); });
    const ps = this._pesees();
    if(!ps.length){ el.innerHTML = '<p class="empty">Pas encore de pesée</p>'; return; }
    const avgs = movingAvg7(ps);
    const from = range ? addDaysISO(ps[ps.length-1].date, -range) : null;
    const pts = [];
    ps.forEach((p,i)=>{ if(!from || p.date>=from) pts.push({date:p.date, value:p.poids, avg:avgs[i]}); });
    const st = this.db.settings;
    const obj = (st.objectifPoids!=null && st.objectifPoids!=='' && isFinite(st.objectifPoids)) ? Number(st.objectifPoids) : null;
    el.innerHTML = trendChartSVG(pts, {avg:true, objective:obj});
  },

  /* ----- Saisie d'une pesee (feuille du bas) ----- */
  openPeseeSheet(date){
    const p = date ? this.db.pesees.find(x=>x.date===date) : null;
    this._peseeOrig = p ? p.date : null;
    const last = latestPoidsKg();
    document.getElementById('pesee-sheet-title').textContent = p ? 'Modifier la pesée' : 'Nouvelle pesée';
    const inp = document.getElementById('nutri-nouvelle-pesee');
    inp.value = p ? p.poids : '';
    inp.placeholder = last!=null ? String(last) : '0';
    const d = document.getElementById('nutri-pesee-date');
    d.max = todayISO(); d.value = p ? p.date : todayISO();
    const _hh = document.getElementById('nutri-pesee-heure');
    if(_hh){ const n = new Date(); _hh.value = p ? (p.heure||'') : String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'); }
    document.getElementById('pesee-del').style.display = p ? '' : 'none';
    Sheets.open('pesee-overlay');
    if(!p) setTimeout(()=>{ try{ inp.focus(); }catch(e){} }, 380);
  },
  closePeseeSheet(){ Sheets.close('pesee-overlay'); },
  savePesee(){
    const val = parseFloat(String(document.getElementById('nutri-nouvelle-pesee').value).replace(',','.'));
    if(!isFinite(val) || val<20 || val>400){ toast('Indique un poids valide (20 à 400 kg)'); return; }
    const date = document.getElementById('nutri-pesee-date').value || todayISO();
    if(date>todayISO()){ toast('La date ne peut pas être dans le futur'); return; }
    const prev = this.db.pesees, orig = this._peseeOrig;
    const old = prev.find(p=>p.date===orig) || prev.find(p=>p.date===date);
    const replaced = prev.some(p=>p.date===date && p.date!==orig);
    this.db.pesees = prev.filter(p=>p.date!==date && p.date!==orig);
    const _heure = (document.getElementById('nutri-pesee-heure')||{}).value || '';
    const _np = {id: (old&&old.id)||uid(), date, poids: Math.round(val*100)/100};
    if(/^\d{2}:\d{2}$/.test(_heure)) _np.heure = _heure;
    this.db.pesees.push(_np);
    if(!saveDBOrWarn(this.db)){ this.db.pesees = prev; return; }
    this.closePeseeSheet();
    toast(orig ? 'Pesée modifiée ✅' : (replaced ? 'Pesée du jour remplacée ✅' : 'Pesée enregistrée ✅'));
    this._refreshCorps();
  },
  deletePesee(){
    const orig = this._peseeOrig;
    const p = this.db.pesees.find(x=>x.date===orig);
    if(!p) return;
    showConfirm(`Supprimer la pesée de ${p.poids} kg du ${fmtDayShort(p.date)} ?`, ()=>{
      const prev = this.db.pesees;
      this.db.pesees = prev.filter(x=>x.date!==orig);
      if(!saveDBOrWarn(this.db)){ this.db.pesees = prev; return; }
      this.closePeseeSheet();
      toast('Pesée supprimée');
      this._refreshCorps();
    });
  },

  /* ----- Saisie d'un releve de mensurations (feuille du bas) ----- */
  // Un releve = une date + jusqu'a 5 mesures (cm). Les zones laissees vides
  // ne sont pas enregistrees. Si la date choisie a deja un releve, ses
  // valeurs sont chargees : l'enregistrement le remplace (modification).
  openMensSheet(date){
    const rel = date ? this.db.mensurations.find(m=>m.date===date) : null;
    this._mensOrig = rel ? rel.date : null;
    document.getElementById('mens-sheet-title').textContent = rel ? 'Modifier le relevé' : 'Nouveau relevé';
    const si = document.getElementById('mens-sheet-info');
    if(si && !si.firstChild) si.innerHTML = infoBtnHTML(MENS_HELP);
    const d = document.getElementById('mens-date');
    d.max = todayISO(); d.value = rel ? rel.date : todayISO();
    const all = this._mensSorted();
    BODY_PARTS.forEach(bp=>{
      const inp = document.getElementById('mens-'+bp.key);
      inp.value = rel && rel[bp.key]!=null ? rel[bp.key] : '';
      const lastV = all.filter(m=>m[bp.key]!=null).slice(-1)[0];
      inp.placeholder = lastV ? String(lastV[bp.key]) : '0';
    });
    document.getElementById('mens-del').style.display = rel ? '' : 'none';
    Sheets.open('mens-overlay');
  },
  closeMensSheet(){ Sheets.close('mens-overlay'); },
  mensSheetDateChanged(){
    const date = document.getElementById('mens-date').value;
    const rel = this.db.mensurations.find(m=>m.date===date);
    if(rel) BODY_PARTS.forEach(bp=>{ document.getElementById('mens-'+bp.key).value = rel[bp.key]!=null ? rel[bp.key] : ''; });
    document.getElementById('mens-del').style.display = rel ? '' : 'none';
  },
  // Alerte (non bloquante) quand un tour varie plus qu'il n'est plausible depuis
  // le relevé précédent : tolérance qui grandit avec le temps écoulé. Un écart
  // aussi grand vient presque toujours d'un point de mesure différent, pas du corps.
  mensWarnings(date, vals){
    const out = [];
    const olds = this.db.mensurations.filter(m=>m.date<date);
    BODY_PARTS.forEach(bp=>{
      if(vals[bp.key]==null) return;
      const prev = olds.filter(m=>m[bp.key]!=null).sort((a,b)=>a.date<b.date?1:-1)[0];
      if(!prev) return;
      const days = Math.max(1, Math.round((new Date(date+'T00:00:00')-new Date(prev.date+'T00:00:00'))/86400000));
      const w = days/7;
      const membre = (bp.key==='bras' || bp.key==='cuisses');
      const tol = membre ? 1.5+0.4*w : 2.5+0.7*w;
      const d = Math.round((vals[bp.key]-prev[bp.key])*10)/10;
      if(Math.abs(d) > tol){
        const dur = days<14 ? days+' j' : Math.round(w)+' sem.';
        out.push(`• ${bp.label} : ${d>0?'+':''}${String(d).replace('.',',')} cm en ${dur} (${prev[bp.key]} → ${vals[bp.key]}). Écart inhabituel.`);
      }
    });
    return out;
  },
  saveMensuration(){
    const date = document.getElementById('mens-date').value || todayISO();
    if(date>todayISO()){ toast('La date ne peut pas être dans le futur'); return; }
    const vals = {};
    for(const bp of BODY_PARTS){
      const raw = String(document.getElementById('mens-'+bp.key).value).replace(',','.');
      if(raw==='') continue;
      const v = parseFloat(raw);
      if(!isFinite(v) || v<5 || v>300){ toast(bp.label+' : valeur invalide (5 à 300 cm)'); return; }
      vals[bp.key] = Math.round(v*10)/10;
    }
    if(!Object.keys(vals).length){ toast('Renseigne au moins une mesure'); return; }
    const warns = this.mensWarnings(date, vals);
    if(warns.length && !this._mensForce){
      showConfirm(warns.join('\n') + '\n\nVérifie le point de mesure (bouton ⓘ), puis enregistre quand même si c’est bon.', ()=>{ this._mensForce = true; try{ this.saveMensuration(); } finally { this._mensForce = false; } }, 'Enregistrer');
      return;
    }
    const prev = this.db.mensurations, orig = this._mensOrig;
    const old = prev.find(m=>m.date===orig) || prev.find(m=>m.date===date);
    this.db.mensurations = prev.filter(m=>m.date!==date && m.date!==orig);
    this.db.mensurations.push(Object.assign({id:(old&&old.id)||uid(), date}, vals));
    if(!saveDBOrWarn(this.db)){ this.db.mensurations = prev; return; }
    this.closeMensSheet();
    toast(orig ? 'Relevé modifié ✅' : 'Mensurations enregistrées ✅');
    this._refreshCorps();
  },
  deleteMensuration(){
    const date = document.getElementById('mens-date').value;
    const rel = this.db.mensurations.find(m=>m.date===date);
    if(!rel) return;
    showConfirm(`Supprimer le relevé de mensurations du ${fmtDayShort(date)} ?`, ()=>{
      const prev = this.db.mensurations;
      this.db.mensurations = prev.filter(m=>m.date!==date);
      if(!saveDBOrWarn(this.db)){ this.db.mensurations = prev; return; }
      this.closeMensSheet();
      toast('Relevé supprimé');
      this._refreshCorps();
    });
  },

  // Tuiles par zone : derniere valeur + ecart avec la mesure precedente de
  // la meme zone. Un appui ouvre l'historique et la courbe de cette zone.
  renderMensurationsModule(){
    const el = document.getElementById('mens-module');
    if(!el) return;
    const all = this._mensSorted();
    if(!all.length){
      el.innerHTML = '<p class="empty" style="padding:18px 10px;">Aucun relevé pour l’instant. Touche « + Mensurations » pour commencer.</p>';
      return;
    }
    const goodDir = {taille:-1, hanches:-1};      // seules la taille et les hanches ont un "bon" sens evident
    el.innerHTML = '<div class="mens-grid">' + BODY_PARTS.map(bp=>{
      const w = all.filter(m=>m[bp.key]!=null && isFinite(m[bp.key]));
      if(!w.length) return `<button type="button" class="mens-tile empty" onclick="app.openMensSheet()"><span class="mt-l">${bp.label.replace('Tour de ','')}</span><span class="mt-v">—</span><span class="mt-d">Pas encore mesuré</span></button>`;
      const last = w[w.length-1], prev = w.length>1 ? w[w.length-2] : null;
      let dHTML = `<span class="mt-d">Relevé du ${fmtDayShort(last.date)}</span>`;
      if(prev){
        const d = round1(last[bp.key]-prev[bp.key]);
        const cls = (goodDir[bp.key] && Math.abs(d)>=0.1) ? (d*goodDir[bp.key]>0 ? 'good' : 'bad') : '';
        dHTML = `<span class="mt-d ${cls}">${fmtSigned(d,'cm')} <span style="font-weight:600;color:var(--text-faint);">depuis le ${fmtDayShort(prev.date)}</span></span>`;
      }
      return `<button type="button" class="mens-tile" onclick="app.openCorpsHist('mens','${bp.key}')"><span class="mt-l">${bp.label.replace('Tour de ','')}</span><span class="mt-v">${last[bp.key]}<small>cm</small></span>${dHTML}</button>`;
    }).join('') + '</div>';
  },

  /* ----- Historique (feuille du bas) : pesees ou une zone de mensuration ----- */
  openCorpsHist(kind, key){
    this._hist = {kind, key};
    this.renderCorpsHist();
    Sheets.open('corps-hist-overlay');
  },
  closeCorpsHist(){ this._hist = null; Sheets.close('corps-hist-overlay'); },
  renderCorpsHist(){
    const h = this._hist; if(!h) return;
    const body = document.getElementById('corps-hist-body'), title = document.getElementById('corps-hist-title');
    let rows = [], unit, chart = '', onclick;
    if(h.kind==='poids'){
      title.textContent = 'Historique des pesées';
      rows = this._pesees().map(p=>({date:p.date, v:p.poids, h:p.heure||''}));
      unit = 'kg'; onclick = d=>`app.openPeseeSheet('${d}')`;
    } else {
      const bp = BODY_PARTS.find(b=>b.key===h.key);
      title.textContent = bp.label;
      rows = this._mensSorted().filter(m=>m[h.key]!=null).map(m=>({date:m.date, v:m[h.key]}));
      unit = 'cm'; onclick = d=>`app.openMensSheet('${d}')`;
      if(rows.length) chart = `<div class="hist-chart">${trendChartSVG(rows.map(r=>({date:r.date, value:r.v})), {})}</div>`;
    }
    if(!rows.length){ body.innerHTML = '<p class="empty">Aucune donnée</p>'; return; }
    const goodDir = (h.kind==='mens' && (h.key==='taille'||h.key==='hanches')) ? -1 : 0;
    const list = rows.map((r,i)=>{
      const prev = i>0 ? rows[i-1] : null;
      const d = prev ? round1(r.v-prev.v) : null;
      const cls = (d!=null && goodDir && Math.abs(d)>=0.1) ? (d*goodDir>0?'good':'bad') : '';
      return {r, d, cls};
    }).reverse().map(({r,d,cls})=>`<div class="list-row hist-row" role="button" tabindex="0" onclick="${onclick(r.date)}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${onclick(r.date)}}">
        <div class="meta"><div class="t1">${r.v} ${unit}</div><div class="t2">${fmtDateHuman(r.date)}${r.h?' · '+r.h:''}</div></div>
        ${d!=null?`<div class="hd ${cls}">${fmtSigned(d,unit)}</div>`:''}
        <div class="chev">›</div>
      </div>`).join('');
    body.innerHTML = chart + list + '<p class="small-note" style="margin-top:10px;">Touche une ligne pour la modifier ou la supprimer.</p>';
  },

  /* ---------- NUTRITION : STATISTIQUES ---------- */
  // Moyennes sur 7 jours (chiffres) + tendances 14 jours (visuel), calories
  // et les 3 macros — reutilise exactement les memes champs du journal
  // alimentaire que renderNutriSummary, juste agreges sur plusieurs jours.
  renderNutriStats(){
    const s7 = computeNutriWindowStats(7);
    const s14 = computeNutriWindowStats(14);
    const profil = calculNutritionProfil();
    document.getElementById('nutri-stats-avg').innerHTML = `
      <div class="qs accent"><div class="v">${s7.avgCal}</div><div class="l">Cal / jour</div></div>
      <div class="qs"><div class="v">${s7.avgGluc}g</div><div class="l">Glucides / j</div></div>
      <div class="qs"><div class="v">${s7.avgLip}g</div><div class="l">Lipides / j</div></div>
      <div class="qs"><div class="v">${s7.avgProt}g</div><div class="l">Protéines / j</div></div>
    `;
    let adherenceTxt = `${s7.loggedCount} jour${s7.loggedCount>1?'s':''} suivi${s7.loggedCount>1?'s':''} sur les 7 derniers`;
    if(profil && s7.loggedCount>0){
      const diff = s7.avgCal - profil.objectifCal;
      adherenceTxt += ` · moyenne ${diff>=0?'+':''}${diff} cal vs objectif hors sport`;
    }
    document.getElementById('nutri-stats-adherence').innerHTML = `<p class="small-note" style="margin:10px 2px 0;">${adherenceTxt}</p>`;
    const calPoints = s14.perDay.map(d=>({label:d.date.slice(5), value:Math.round(d.cal)}));
    document.getElementById('nutri-stats-cal-chart').innerHTML = barChartSVG(calPoints);
    scrollChartToEnd('nutri-stats-cal-chart');
    const macroCharts = [
      {label:'Glucides', key:'gluc', color:'var(--accent-2)'},
      {label:'Lipides', key:'lip', color:'color-mix(in srgb, var(--accent) 45%, var(--accent-2))'},
      {label:'Protéines', key:'prot', color:'var(--accent)'},
    ];
    document.getElementById('nutri-stats-macros').innerHTML = macroCharts.map((m,i)=>{
      const pts = s14.perDay.map(d=>({label:d.date.slice(5), value:Math.round(d[m.key])}));
      return `<div class="section-title">${m.label} (g) — 14 derniers jours</div><div class="surface"><div class="chart-wrap" id="nutri-stats-macro-${i}">${barChartSVG(pts, m.color)}</div></div>`;
    }).join('');
    macroCharts.forEach((m,i)=> scrollChartToEnd('nutri-stats-macro-'+i));
  },

  /* ---------- NUTRITION : PROFIL & OBJECTIF ---------- */
  renderNutriProfil(){
    const s = this.db.settings;
    document.getElementById('nutri-sexe-homme').classList.toggle('active', s.sexe==='homme');
    document.getElementById('nutri-sexe-femme').classList.toggle('active', s.sexe==='femme');
    document.getElementById('nutri-naissance').value = s.dateNaissance || '';
    document.getElementById('nutri-taille').value = s.taille!=null ? s.taille : '';
    const niveauWrap = document.getElementById('nutri-niveau-activite');
    const niveauActuel = s.niveauActivite || 3;
    niveauWrap.innerHTML = NIVEAUX_ACTIVITE.map(n=>`
      <button type="button" class="${n.id===niveauActuel?'active':''}" onclick="app.setNutriField('niveauActivite',${n.id})">
        ${escapeHtml(n.label)}<span class="sub">${escapeHtml(n.desc)}</span>
      </button>`).join('');
    document.getElementById('nutri-objectif-poids').value = s.objectifPoids!=null ? s.objectifPoids : '';
    document.getElementById('nutri-objectif-date').value = s.objectifDate || '';
    document.getElementById('nutri-objectif-rythme').value = s.objectifRythme!=null ? s.objectifRythme : '';
    document.getElementById('nutri-override-proteines').value = s.proteinesOverride!=null ? s.proteinesOverride : '';
    document.getElementById('nutri-override-lipides').value = s.lipidesOverride!=null ? s.lipidesOverride : '';
    document.getElementById('nutri-override-glucides').value = s.glucidesOverride!=null ? s.glucidesOverride : '';
    document.getElementById('nutri-objectif-sel').value = s.objectifSel!=null ? s.objectifSel : '';
    document.getElementById('nutri-objectif-fibres').value = s.objectifFibres!=null ? s.objectifFibres : '';
    this.renderNutriCalculResultat();
  },
  setNutriField(field, value){
    const s = this.db.settings;
    if(['objectifPoids','proteinesOverride','lipidesOverride','glucidesOverride','objectifSel','objectifFibres'].includes(field)){
      s[field] = value===''? null : Number(value);
    } else if(field==='taille'){
      s.taille = value===''? null : Number(value);
    } else if(field==='niveauActivite'){
      s.niveauActivite = Number(value);
    } else if(field==='objectifRythme'){
      s.objectifRythme = value===''? null : Number(value);
    } else {
      s[field] = value===''? null : value;
    }
    if(!saveDBOrWarn(this.db)) return;
    if(field==='sexe'){
      document.getElementById('nutri-sexe-homme').classList.toggle('active', s.sexe==='homme');
      document.getElementById('nutri-sexe-femme').classList.toggle('active', s.sexe==='femme');
    }
    if(field==='niveauActivite'){
      document.querySelectorAll('#nutri-niveau-activite button').forEach((b,i)=>{
        b.classList.toggle('active', NIVEAUX_ACTIVITE[i].id===s.niveauActivite);
      });
    }
    this.renderNutriCalculResultat();
  },
  renderNutriCalculResultat(){
    const el = document.getElementById('nutri-calcul-resultat');
    const profil = calculNutritionProfil();
    if(!profil){
      const poidsManquant = !latestPoidsKg();
      el.innerHTML = `<p class="empty">Renseigne ton sexe, ta date de naissance et ta taille ci-dessus${poidsManquant?', puis ajoute une pesée récente':''}.</p>
        ${poidsManquant?'<button class="btn btn-ghost" style="width:auto;padding:9px 12px;margin-top:8px;" onclick="nav.push(\'view-nutri-corps\'); app.renderNutriCorps();">📏 Ajouter une pesée (Suivi corporel)</button>':''}`;
      return;
    }
    el.innerHTML = `<div class="stat-grid">
      <div class="stat-tile"><div class="v">${profil.bmr}</div><div class="l">Métabolisme de base (kcal)</div></div>
      <div class="stat-tile"><div class="v">${profil.tdee}</div><div class="l">Dépense totale estimée (kcal)</div></div>
      <div class="stat-tile accent"><div class="v">${profil.objectifCal}</div><div class="l">Objectif calorique / jour</div></div>
      <div class="stat-tile"><div class="v">${profil.age} ans</div><div class="l">Âge · ${profil.poids} kg</div></div>
    </div>
    ${profil.plancherApplique?'<p class="small-note" style="margin-top:10px;">⚠️ L\'objectif a été relevé jusqu\'au plancher de sécurité (métabolisme de base minimum). Une perte plus rapide ne serait pas sûre.</p>':''}
    <p class="small-note" style="margin-top:10px;">Macros cibles : ${profil.macros.proteines} g protéines · ${profil.macros.glucides} g glucides · ${profil.macros.lipides} g lipides.</p>`;
  },

  /* ---------- STATS ---------- */
  renderStats(){
    this.renderRegularity();
    const sel = document.getElementById('stats-exo-select');
    sel.innerHTML = allExerciseNames().map(n=>`<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
    if(!this._statsExo){
      const lastLog = this.db.seances.slice().sort((a,b)=> a.date<b.date?1:(a.date>b.date?-1:0)).find(l=>l.exercices && l.exercices.some(e=>e.series && e.series.some(x=>x.poids>0)));
      const pick = lastLog && lastLog.exercices.find(e=>e.series && e.series.some(x=>x.poids>0));
      if(pick) this._statsExo = pick.exercice;
    }
    if(this._statsExo && Array.from(sel.options).some(o=>o.value===this._statsExo)) sel.value = this._statsExo;
    this.renderStatsExo();
    this.renderStatsFilter();
    this.renderStatsVolume();
    this.renderRecords();
  },
  renderRegularity(){
    const logs = this.db.seances;
    const today = todayISO();
    const since7 = addDaysISO(today, -7), since30 = addDaysISO(today, -30);
    const c7 = logs.filter(l=>l.date>=since7).length;
    const c30 = logs.filter(l=>l.date>=since30).length;
    const weekKeys = new Set(logs.map(l=>isoWeekKey(l.date)));
    let streak = 0;
    if(logs.length){
      const mostRecentDate = logs.slice().sort((a,b)=> a.date<b.date?1:-1)[0].date;
      let cursorISO = mostRecentDate;
      while(true){
        const k = isoWeekKey(cursorISO);
        if(weekKeys.has(k)){ streak++; cursorISO = addDaysISO(cursorISO, -7); } else break;
      }
    }
    document.getElementById('stats-regularity').innerHTML = `
      <div class="qs"><div class="v">${logs.length}</div><div class="l">Séances au total</div></div>
      <div class="qs"><div class="v">${c7}</div><div class="l">7 derniers jours</div></div>
      <div class="qs"><div class="v">${c30}</div><div class="l">30 derniers jours</div></div>
      <div class="qs accent"><div class="v">${streak}</div><div class="l">Semaines d'affilée</div></div>
    `;
  },
  renderStatsExo(){
    const name = document.getElementById('stats-exo-select').value;
    if(!name) { document.getElementById('stats-exo-chart').innerHTML = ''; return; }
    this._statsExo = name;
    const entries = this.db.seances.filter(s=>s.exercices && s.exercices.some(e=>e.exercice===name))
      .slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0));
    const points = entries.map(l=>{
      const ex = l.exercices.find(e=>e.exercice===name);
      const max = Math.max(0, ...ex.series.map(s=>s.poids||0));
      return {label:l.date.slice(5), value:max};
    }).filter(p=>p.value>0);
    document.getElementById('stats-exo-chart').innerHTML = lineChartSVG(points) + `<button class="link" style="margin-top:10px;" onclick="app.showExoHistory('${encodeURIComponent(name)}')">Voir le détail complet</button>`;
    scrollChartToEnd('stats-exo-chart');
  },
  renderStatsFilter(){
    const filterWrap = document.getElementById('stats-volume-filter');
    if(!filterWrap) return;
    const opts = [{id:'all',label:'Tous'}, ...PROGRAMS.filter(p=>p.id!==FREE_CARDIO_PROGRAM_ID && p.id!==FREE_MUSCU_PROGRAM_ID).map(p=>({id:p.id,label:p.nom}))];
    this._volumeFilter = this._volumeFilter || 'all';
    filterWrap.innerHTML = opts.map(o=>`<button type="button" class="pill ${this._volumeFilter===o.id?'active':''}" aria-pressed="${this._volumeFilter===o.id}" onclick="app.setVolumeFilter('${o.id}')">${escapeHtml(o.label)}</button>`).join('');
    const act = filterWrap.querySelector('.pill.active');
    if(act) filterWrap.scrollLeft = Math.max(0, act.offsetLeft - (filterWrap.clientWidth - act.offsetWidth)/2);
  },
  // Ne re-rend plus toute la page (ce qui reinitialisait le selecteur
  // d'exercice) : seulement les pastilles et le graphique de volume.
  setVolumeFilter(id){ this._volumeFilter = id; this.renderStatsFilter(); this.renderStatsVolume(); },
  renderStatsVolume(){
    const filter = this._volumeFilter || 'all';
    const logs = this.db.seances.filter(l=> (filter==='all'||l.programmeId===filter) && l.exercices && l.exercices.length)
      .slice().sort((a,b)=> a.date<b.date?-1:(a.date>b.date?1:0)).slice(-14);
    const points = logs.map(l=>{
      const vol = l.exercices.reduce((sum,e)=> sum + e.series.reduce((s2,serie)=> s2 + (serie.poids||0)*(serie.reps||0), 0), 0);
      return {label:l.date.slice(5), value:Math.round(vol)};
    });
    document.getElementById('stats-volume-chart').innerHTML = barChartSVG(points);
    scrollChartToEnd('stats-volume-chart');
  },
  // Records personnels affiches comme un classement (leaderboard) plutot
  // qu'une simple liste de texte — meme calcul de 1RM estime (Epley) qu'avant.
  renderRecords(){
    const names = allExerciseNames();
    const best = names.map(name=>{
      let b = null;
      this.db.seances.forEach(l=>{
        const ex = l.exercices && l.exercices.find(e=>e.exercice===name);
        if(!ex) return;
        ex.series.forEach(s=>{
          if(s.poids!=null && (!b || s.poids>b.poids)) b = {name, poids:s.poids, reps:s.reps||1, date:l.date};
        });
      });
      return b;
    }).filter(Boolean);
    best.sort((a,b)=> Math.round(b.poids*(1+b.reps/30)) - Math.round(a.poids*(1+a.reps/30)));
    const MEDALS = ['🥇','🥈','🥉'];
    const rows = best.map((r,i)=>{
      const rm = Math.round(r.poids*(1+r.reps/30));
      return `<div class="lb-row">
        <div class="lb-rank">${MEDALS[i]||'🏆'}</div>
        <div class="lb-info"><div class="lb-name">${escapeHtml(r.name)}</div><div class="lb-sub">${r.poids}kg × ${r.reps} le ${fmtDateHuman(r.date)}</div></div>
        <div class="lb-value">${rm}kg</div>
      </div>`;
    }).join('');
    document.getElementById('stats-records').innerHTML = rows || '<p class="empty">Pas encore de charges enregistrées</p>';
  },

  /* ---------- REGLAGES ---------- */
  renderSettings(){
    document.getElementById('set-formats-avances').checked = !!this.db.settings.formatsAvances;
    document.getElementById('set-wakelock').checked = this.db.settings.garderEcranAllume !== false;
    document.getElementById('set-sport-budget').checked = this.db.settings.ajouterCaloriesSport !== false;
    { const on = !!this.db.settings.fonctionsIA; document.getElementById('set-ia').checked = on; document.getElementById('set-ia-link').style.display = on ? '' : 'none'; document.getElementById('set-ia-toggle-row').classList.toggle('last', !on); }
    document.getElementById('set-prenom').value = this.db.settings.prenom || '';
    const isLight = this.db.settings.theme==='light';
    document.getElementById('set-theme-dark').classList.toggle('active', !isLight);
    document.getElementById('set-theme-light').classList.toggle('active', isLight);
    const v = APP_BUILD_VERSION, ver = document.getElementById('set-version');
    if(ver && /^\d{14}$/.test(v)){
      const d = new Date(Date.UTC(+v.slice(0,4), +v.slice(4,6)-1, +v.slice(6,8), +v.slice(8,10), +v.slice(10,12)));
      ver.textContent = d.toLocaleDateString('fr-FR',{day:'numeric',month:'long'}) + ' · ' + d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
    }
    this.renderMaxs();
  },
  openRestore(){
    const f = document.getElementById('import-file'); if(f) f.value = '';
    const t = document.getElementById('import-text'); if(t) t.value = '';
    Sheets.open('restore-overlay');
  },
  closeRestore(){ Sheets.close('restore-overlay'); },
  setTheme(v){
    this.db.settings.theme = v==='light' ? 'light' : 'dark';
    if(!saveDBOrWarn(this.db)) return;
    applyTheme(this.db);
    this.renderSettings();
  },
  toggleFormatsAvances(v){
    this.db.settings.formatsAvances = !!v;
    if(!saveDBOrWarn(this.db)) return;
    toast(v ? 'Formats de séance avancés activés' : 'Formats de séance avancés désactivés');
  },
  /* ---------- MES MAXS (programmes bases sur un %) ---------- */
  renderMaxs(){
    const maxs = this.db.settings.maxs || {};
    MAX_LIFTS.forEach(lift=>{
      const el = document.getElementById('set-max-'+lift.slug);
      if(el) el.value = maxs[lift.nom]!=null ? maxs[lift.nom] : '';
    });
  },
  setMax(exercice, v){
    if(!this.db.settings.maxs) this.db.settings.maxs = {};
    this.db.settings.maxs[exercice] = v===''? null : Number(v);
    if(!saveDBOrWarn(this.db)) return;
    toast('Max enregistré');
  },
  /* ---------- MES PROGRAMMES (visibilite sur l'ecran Sport) ---------- */
  renderProgrammesVisibilite(){
    const wrap = document.getElementById('set-programmes-liste');
    if(!wrap) return;
    const visibles = new Set(this.db.settings.programmesVisibles||[]);
    const realPrograms = PROGRAMS.filter(p=>p.id!==FREE_CARDIO_PROGRAM_ID && p.id!==FREE_MUSCU_PROGRAM_ID);
    wrap.innerHTML = realPrograms.map(p=>{
      const catClass = categorieClass(p.categorie);
      const catLabel = categorieLabel(p.categorie);
      const t2Parts = [p.seances.length+' séances', p.niveau, catLabel].filter(Boolean);
      return `
      <div class="list-row">
        <div class="tile-icon ${catClass}">${SVG_DUMBBELL}</div>
        <label style="display:flex;align-items:center;gap:10px;flex:1;cursor:pointer;min-width:0;">
          <div class="meta"><div class="t1">${escapeHtml(p.nom)}</div><div class="t2">${escapeHtml(t2Parts.join(' · '))}</div></div>
          <input type="checkbox" style="width:18px;height:18px;flex-shrink:0;" ${visibles.has(p.id)?'checked':''} onchange="app.toggleProgrammeVisible('${p.id}', this.checked)">
        </label>
      </div>`;
    }).join('');
  },
  toggleProgrammeVisible(id, visible){
    const set = new Set(this.db.settings.programmesVisibles||[]);
    if(visible) set.add(id); else set.delete(id);
    this.db.settings.programmesVisibles = Array.from(set);
    if(!saveDBOrWarn(this.db)) return;
  },
  toggleRaw(){
    const ta = document.getElementById('raw-export');
    const showing = ta.style.display==='block';
    if(!showing) ta.value = JSON.stringify(this.db, null, 2);
    ta.style.display = showing?'none':'block';
  },
  // Genere un vrai fichier .json telechargeable (Blob + lien temporaire), pour
  // que "Restaurer depuis un fichier" (un <input type="file">) ait quelque
  // chose de selectionnable — le presse-papiers/texte brut ne suffisent pas
  // sur mobile, ou l'app ne propose pas de "coller" dans un champ fichier.
  downloadBackup(){
    const data = JSON.stringify(this.db, null, 2);
    const blob = new Blob([data], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ma-muscu-sauvegarde-'+todayISO()+'.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
    toast('Fichier de sauvegarde téléchargé');
  },

  /* ---------- ANALYSE PAR IA (copier / coller) ----------
     Aucune cle API, aucun appel reseau : l'appli fabrique un texte (profil,
     seances, poids, nutrition + consignes + format de reponse JSON) que
     l'utilisateur colle dans SON IA (abonnement existant), puis relit la
     reponse ici. L'IA ne modifie JAMAIS les cibles caloriques ni le
     plancher de securite : ses propositions de charge sont affichees a
     cote de l'objectif de double progression de l'appli, jamais a sa place. */
  iaNorm(t){ return String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim(); },
  iaOpen(){
    if(!this._ia) this._ia = {periode:4, du:null, au:null, inclure:{seances:true, nutrition:true, corps:true}, objet:{charges:true, nutrition:true, general:false}};
    document.getElementById('ia-contexte').value = this.db.settings.iaContexte || '';
    document.getElementById('ia-reponse').value = '';
    document.getElementById('ia-result').innerHTML = '';
    document.getElementById('ia-share').style.display = (navigator.share ? '' : 'none');
    nav.push('view-ia');
    this.iaRefresh();
    this.iaRenderHistory();
  },
  iaSet(grp, key){
    const st = this._ia;
    if(grp==='periode') st.periode = (key==='perso' ? 'perso' : Number(key)); else st[grp][key] = !st[grp][key];
    if(grp==='periode' && key==='perso'){ const t=todayISO(); st.du = st.du || addDaysISO(t,-28); st.au = st.au || t; }
    this.iaRefresh();
  },
  iaDates(){
    const st = this._ia;
    st.du = document.getElementById('ia-du').value || null;
    st.au = document.getElementById('ia-au').value || null;
    this.iaRefresh();
  },
  iaRange(){
    const st = this._ia, t = todayISO();
    if(st.periode==='perso'){
      let a = st.du || addDaysISO(t,-28), b = st.au || t;
      if(a>b){ const x=a; a=b; b=x; }
      const lim = addDaysISO(b,-365); if(a<lim) a = lim;
      const jours = Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000)+1;
      return {since:a, until:b, jours, label:`du ${a} au ${b}`};
    }
    const w = st.periode;
    return {since:addDaysISO(t,-7*w), until:t, jours:7*w, label:`${w} dernières semaines`};
  },
  iaSaveContexte(v){
    this.db.settings.iaContexte = String(v||'').trim().slice(0,600);
    saveDBOrWarn(this.db);
    this.iaRefresh();
  },
  iaChips(id, items, isOn, grp){
    document.getElementById(id).innerHTML = items.map(([k,l])=>`<button type="button" class="pchip${isOn(k)?' on':''}" onclick="app.iaSet('${grp}','${k}')">${escapeHtml(l)}</button>`).join('');
  },
  iaRefresh(){
    const st = this._ia; if(!st) return;
    this.iaChips('ia-periode', [[4,'4 sem.'],[8,'8 sem.'],[12,'12 sem.'],['perso','Dates']], k=>st.periode===k, 'periode');
    const dr = document.getElementById('ia-dates'); dr.style.display = st.periode==='perso' ? 'flex' : 'none';
    if(st.periode==='perso'){ const r0=this.iaRange(); document.getElementById('ia-du').value = r0.since; document.getElementById('ia-au').value = r0.until; }
    this.iaChips('ia-inclure', [['seances','Séances & charges'],['nutrition','Nutrition'],['corps','Poids & mensurations']], k=>st.inclure[k], 'inclure');
    this.iaChips('ia-objet', [['charges','Charges de ma prochaine séance'],['nutrition','Conseils alimentation'],['general','Analyse générale']], k=>st.objet[k], 'objet');
    const _ch = document.getElementById('ia-ctx-hint'); if(_ch) _ch.style.display = (this.db.settings.iaContexte||'').trim() ? 'none' : 'block';
    const r = this.iaBuildPrompt();
    document.getElementById('ia-prompt-view').value = r.text;
    document.getElementById('ia-size').textContent = `≈ ${r.text.length.toLocaleString('fr-FR')} caractères · ${r.nSeances} séance${r.nSeances>1?'s':''} · ${r.nJours} jour${r.nJours>1?'s':''} d’alimentation`;
  },
  iaBuildPrompt(){
    const st = this._ia, db = this.db, s = db.settings;
    const RG = this.iaRange(), today = RG.until, since = RG.since;
    const fmt = n => (Math.round(n*10)/10).toString().replace('.',',');
    const L = [];
    const poids = latestPoidsKg();
    const age = ageFromDateNaissance(s.dateNaissance);
    const pr = calculNutritionProfil();
    const niv = NIVEAUX_ACTIVITE.find(n=>n.id===(s.niveauActivite||3));
    L.push('PROFIL');
    L.push(`- ${s.sexe||'sexe non renseigné'}, ${age!=null?age+' ans':'âge non renseigné'}, ${s.taille?s.taille+' cm':'taille non renseignée'}, poids actuel ${poids?fmt(poids)+' kg':'non renseigné'}`);
    if(s.objectifPoids) L.push(`- Objectif de poids : ${s.objectifPoids} kg${s.objectifDate?' au '+s.objectifDate:''}${(s.objectifRythme!=null&&s.objectifRythme!=='')?' (rythme '+s.objectifRythme+' kg/semaine)':''}`);
    if(niv) L.push(`- Activité quotidienne hors séances : ${niv.label}`);
    let plancher = null;
    if(pr){
      plancher = Math.max(pr.bmr, s.sexe==='homme'?1500:1200);
      L.push(`- Cibles de l’appli : ${pr.objectifCal} kcal/jour (métabolisme de base ${pr.bmr}, dépense estimée ${pr.tdee}${pr.plancherApplique?', plancher de sécurité appliqué':''}) ; protéines ${pr.macros.proteines} g, glucides ${pr.macros.glucides} g, lipides ${pr.macros.lipides} g`);
    }
    const maxs = Object.entries(s.maxs||{}).filter(([k,v])=>Number(v)>0);
    if(maxs.length) L.push('- Maxs renseignés : '+maxs.map(([k,v])=>k+' '+v+' kg').join(', '));
    if(s.iaContexte) L.push('- Contexte donné par moi : '+s.iaContexte);

    const names = new Set();
    let nSeances = 0;
    if(st.inclure.seances){
      const logs = db.seances.filter(l=>l.date>=since && l.date<=today).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
      L.push('', `SÉANCES (${RG.label}, de la plus ancienne à la plus récente ; format poids×reps par série)`);
      logs.forEach(l=>{
        const prog = PROGRAMS.find(p=>p.id===l.programmeId);
        let plan = '';
        if(prog && prog.semaines){
          const sw = semaineAtDate(l.programmeId, l.date);
          const wk = (sw && prog.semaines[sw-1]) || null;
          if(wk) plan = ` · ${plCycles(l.programmeId).length>1?'cycle '+plCycleNum(l.programmeId,l.date)+', ':''}semaine ${sw}/${prog.semaines.length} du plan du coach (${prog.id==='powerlifting-mateo' ? 'charges en % du max' : wk.rpe}${wk.allegee?', semaine allégée':''})`;
        }
        const head = `${l.date} · ${l.course ? 'Course à pied · niveau '+l.course.niveau : (l.programmeId===FREE_MUSCU_PROGRAM_ID && l.seanceNumero===2 ? 'Test de max' : (prog?prog.nom:l.programmeId)+' séance '+l.seanceNumero)}${plan}`
          + (l.dureeMin?` · ${l.dureeMin} min`:'') + (l.caloriesMontre?` · ${l.caloriesMontre} kcal actives (montre)`:'');
        const lines = [];
        (l.exercices||[]).forEach(e=>{
          const _sr = (e.series||[]).filter(x=>x && x.poids!=null && x.reps!=null).map(x=>fmt(x.poids)+'×'+x.reps);
          const ser = []; _sr.forEach(t=>{ const l=ser[ser.length-1]; if(l && l.t===t) l.n++; else ser.push({t,n:1}); });
          ser.forEach((o,i)=>{ ser[i] = o.n>1 ? o.t+' ×'+o.n : o.t; });
          if(ser.length){ lines.push(`    ${e.exercice} : ${ser.join(', ')}${e.ressenti?' (ressenti : '+({facile:'facile',ok:'correct',dur:'dur'}[e.ressenti]||e.ressenti)+')':''}${(e.sangles||(e.series||[]).some(x=>x&&x.sangles))?' (avec sangles)':''}`); names.add(e.exercice); }
        });
        if(l.cardio && l.cardio.blocs){
          const c = l.cardio.blocs.filter(b=>b && (b.duree||b.distance)).map(b=>`${b.type} ${b.duree?b.duree+' min':''}${b.distance?' '+b.distance+' km':''}`.trim());
          if(c.length) lines.push('    cardio : '+c.join(' + '));
        }
        if(l.course){
          const cc = l.course, dz = cc.douleur||{};
          const zl = (dz.zone && dz.zone!=='aucune') ? ({genou:'genou',tibia:'tibia',mollet:'mollet/Achille',hanche:'hanche',pied:'pied'}[dz.zone]||dz.zone)+(dz.sous?' ('+dz.sous+')':'')+' '+dz.intens+'/10'+(dz.quand?' '+(dz.quand==='pendant'?'pendant':'après'):'') : 'aucune douleur';
          lines.push('    reprise de la course : niveau '+cc.niveau+'/18, '+(cc.lieu==='tapis' ? 'tapis'+(cc.tapis?' ('+cc.tapis.course+' km/h course, '+cc.tapis.marche+' km/h marche, pente '+cc.tapis.pente+' %)':'') : 'extérieur')+' ; douleur : '+zl+((dz.alertes&&dz.alertes.length)?' + alertes '+dz.alertes.join(', '):'')+' ; effort : '+({facile:'trop facile',juste:'juste bien',dur:'trop dur'}[cc.effort]||'?')+' ; verdict '+cc.couleur+(cc.lendemain?' ; lendemain : '+({plus:'plus de douleur',encore:'encore un peu',pire:'pire'}[cc.lendemain]||cc.lendemain):''));
        }
        if(lines.length){ nSeances++; L.push('- '+head); lines.forEach(x=>L.push(x)); }
      });
      if(!nSeances) L.push('- (aucune séance enregistrée sur la période)');
    }
    if(st.inclure.seances && typeof v3IaRecup==='function') v3IaRecup(L, since, today);
    if(st.inclure.corps){
      const pes = db.pesees.slice().sort((a,b)=>a.date<b.date?-1:1);
      const before = pes.filter(p=>p.date<since).slice(-1);
      const inP = pes.filter(p=>p.date>=since && p.date<=today);
      L.push('', 'POIDS (kg)');
      const all = before.concat(inP);
      L.push(all.length ? '- '+all.map(p=>`${p.date} ${fmt(p.poids)}${p.heure?' ('+p.heure+')':''}`).join(' ; ') : '- (aucune pesée)');
      const mens = db.mensurations.slice().sort((a,b)=>a.date<b.date?-1:1).filter(m=>m.date<=today).slice(-4);
      if(mens.length){
        L.push('', 'MENSURATIONS (cm)');
        mens.forEach(m=>L.push('- '+m.date+' : '+BODY_PARTS.filter(bp=>m[bp.key]!=null).map(bp=>bp.label.replace('Tour de ','')+' '+m[bp.key]).join(', ')));
      }
    }
    let nJours = 0;
    if(st.inclure.nutrition){
      const perDay = [];
      for(let i=0;i<RG.jours;i++){
        const iso = addDaysISO(since, i), en = db.journalAlimentaire.filter(e=>e.date===iso);
        perDay.push({date:iso, logged:en.length>0, cal:en.reduce((a,e)=>a+(Number(e.cal)||0),0), prot:en.reduce((a,e)=>a+(Number(e.prot)||0),0), gluc:en.reduce((a,e)=>a+(Number(e.gluc)||0),0), lip:en.reduce((a,e)=>a+(Number(e.lip)||0),0)});
      }
      const lg = perDay.filter(d=>d.logged), av = k=>lg.length?Math.round(lg.reduce((a,d)=>a+d[k],0)/lg.length):0;
      const w = {perDay, loggedCount:lg.length, avgCal:av('cal'), avgProt:av('prot'), avgGluc:av('gluc'), avgLip:av('lip')};
      nJours = w.loggedCount;
      L.push('', `ALIMENTATION (${RG.label} ; kcal / protéines / glucides / lipides par jour renseigné)`);
      L.push(`- ${w.loggedCount} jours renseignés sur ${RG.jours} ; moyenne ${w.avgCal} kcal, P ${w.avgProt} g, G ${w.avgGluc} g, L ${w.avgLip} g`);
      w.perDay.filter(d=>d.logged).forEach(d=>{
        const sp = caloriesSportDuJour(d.date);
        const inc = (d.cal < 1000 || (pr && d.cal < 0.5*pr.objectifCal)) ? ' ⚠ journée probablement incomplète' : '';
        L.push(`  ${d.date} : ${Math.round(d.cal)} kcal, P ${Math.round(d.prot)}, G ${Math.round(d.gluc)}, L ${Math.round(d.lip)}${inc}${sp?' (+ dépense sport estimée '+sp+' kcal)':''}`);
      });
      const cnt = {};
      db.journalAlimentaire.filter(e=>e.date>=since && e.date<=today).forEach(e=>{ cnt[e.nom] = (cnt[e.nom]||0)+1; });
      const top = Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([n,c])=>n+' ×'+c);
      if(top.length) L.push('- Aliments les plus fréquents : '+top.join(' ; '));
    }
    const o = st.objet;
    const asks = [];
    if(o.charges) asks.push('Propose la charge et le nombre de répétitions de ma PROCHAINE séance, exercice par exercice (champ "objectifs").');
    if(o.nutrition) asks.push('Donne des repères d’alimentation d’après mon journal et mon objectif (champ "nutrition").');
    if(o.general) asks.push('Fais une analyse générale de ma progression : régularité, poids, mensurations, plateaux.');
    const q = ((document.getElementById('ia-question')||{}).value||'').trim();
    if(q) asks.push('Ma question : '+q);
    if(!asks.length) asks.push('Fais une analyse générale de mes données.');

    const head = [
      'Tu es un coach de musculation et de nutrition sportive, rigoureux et honnête. Voici mes données, saisies dans mon application de suivi (IronNutra). Ne me flatte pas : signale les plateaux, les incohérences de saisie, les jours manquants et les risques.',
      '',
      'MA DEMANDE',
      ...asks.map(a=>'- '+a),
      '',
      'RÈGLES',
      '- Appuie-toi uniquement sur les séries réellement réalisées ci-dessous.',
      '- Charges : pas d’augmentation de plus de 5 % par rapport à ma dernière séance sur l’exercice (environ +2,5 kg au maximum sur un exercice de base), sauf changement de machine que je te signale. En cas de doute, garde la charge actuelle. Si une machine est au maximum, propose plutôt plus de répétitions ou un tempo plus lent.',
      '- Quand une séance indique une semaine de plan du coach (RPE cible ou charges en % du max), ce plan est imposé : ne le contredis pas, ne propose que des ajustements prudents et dis explicitement quand tu t’y conformes.',
      '- Si les jours marqués « probablement incomplète » font douter du journal alimentaire, dis-le avant de tirer des conclusions sur les calories.',
      '- Utilise EXACTEMENT les noms d’exercices écrits dans mes données.',
      '- Nutrition : repères généraux, pas de prescription médicale' + (plancher?'. Ne propose jamais moins de '+plancher+' kcal par jour':'') + '.',
      '- Si les données sont insuffisantes pour conclure, dis-le clairement plutôt que d’inventer.',
      '',
      'FORMAT DE RÉPONSE',
      '1) Une analyse courte en français (10 lignes maximum).',
      '2) À la fin, un unique bloc ```json respectant exactement ce schéma (poids en kg avec un point décimal, aucun texte après le bloc) :',
      '```json',
      '{"analyse":"résumé en 2 phrases","objectifs":[{"exercice":"nom exact","poids":82.5,"reps":8,"note":"raison en une phrase"}],"conseils":["conseil entraînement ou récupération"],"nutrition":["repère alimentaire"]}',
      '```',
      '',
      '--- MES DONNÉES (exportées le '+todayISO()+') ---',
    ];
    return {text: head.concat([''], L).join('\n'), nSeances, nJours, names:[...names]};
  },
  iaCopy(){
    const t = this.iaBuildPrompt().text;
    const done = ()=>toast('Copié — colle-le dans ton IA ✅');
    const fb = ()=>{ const ta=document.getElementById('ia-prompt-view'); ta.value=t; ta.closest('details').open=true; ta.focus(); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){ toast('Sélectionne le texte et copie-le'); } };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done).catch(fb); else fb();
  },
  iaShare(){
    if(!navigator.share) return;
    navigator.share({title:'Mes données IronNutra', text:this.iaBuildPrompt().text}).catch(()=>{});
  },
  iaExercicePool(){
    const m = new Map();
    const add = n=>{ if(n){ const k=this.iaNorm(n); if(k && !m.has(k)) m.set(k,n); } };
    allCatalogExerciceNames().forEach(add);
    this.db.seances.forEach(l=>(l.exercices||[]).forEach(e=>add(e.exercice)));
    PROGRAMS.forEach(p=>(p.seances||[]).forEach(se=>(se.exercices||[]).forEach(e=>add(e.exercice))));
    return m;
  },
  iaRead(){
    const raw = document.getElementById('ia-reponse').value || '';
    const out = document.getElementById('ia-result');
    if(!raw.trim()){ toast('Colle d’abord la réponse de l’IA'); return; }
    let jsonTxt = null;
    const m = raw.match(/```json\s*([\s\S]*?)```/i) || raw.match(/```\s*(\{[\s\S]*?\})\s*```/);
    if(m) jsonTxt = m[1]; else { const a=raw.indexOf('{'), b=raw.lastIndexOf('}'); if(a>=0 && b>a) jsonTxt = raw.slice(a,b+1); }
    let data = null;
    if(jsonTxt){
      try{ data = JSON.parse(jsonTxt); }catch(e){
        try{ data = JSON.parse(jsonTxt.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/,\s*([}\]])/g,'$1')); }catch(e2){ data = null; }
      }
    }
    if(!data || typeof data!=='object'){
      out.innerHTML = `<div class="card"><p style="margin:0;">Je ne trouve pas de bloc JSON exploitable dans cette réponse. Redemande à l’IA : « Redonne uniquement le bloc JSON final, au format demandé ».</p></div>`;
      return;
    }
    const pool = this.iaExercicePool();
    const objs = (Array.isArray(data.objectifs)?data.objectifs:[]).map(o=>{
      const key = this.iaNorm(o && o.exercice);
      const nom = pool.get(key) || null;
      const poids = Number(String((o&&o.poids)).replace(',','.'));
      const reps = (o && o.reps!=null && o.reps!=='') ? parseInt(o.reps,10) : null;
      const r = {nom, nomIA:String((o&&o.exercice)||'?'), poids, reps, note:String((o&&o.note)||'').slice(0,160), ok:true, warn:'', info:''};
      if(!nom){ r.ok=false; r.warn='Exercice non reconnu : ignoré.'; return r; }
      if(!isFinite(poids) || poids<0 || poids>500){ r.ok=false; r.warn='Charge invalide : ignorée.'; return r; }
      if(reps!=null && (!isFinite(reps) || reps<1 || reps>60)) r.reps = null;
      const last = getLastPerformance(nom);
      const lastMax = last ? Math.max(0,...(last.series||[]).filter(x=>x&&x.poids!=null).map(x=>x.poids)) : 0;
      if(lastMax>0){
        const d = (poids-lastMax)/lastMax*100;
        r.info = `Dernière fois : ${lastMax} kg (${d>=0?'+':''}${Math.round(d)} %)`;
        if(d>10){ r.warn = `Saut de +${Math.round(d)} % : au-dessus du repère de prudence (+5 %). Décoché par défaut.`; r.check = false; }
      } else r.info = 'Pas d’historique pour comparer.';
      return r;
    });
    this._iaParsed = {analyse:String(data.analyse||'').slice(0,600), objs, conseils:(Array.isArray(data.conseils)?data.conseils:[]).map(String).slice(0,8), nutrition:(Array.isArray(data.nutrition)?data.nutrition:[]).map(String).slice(0,8)};
    this.iaRenderResult();
  },
  iaRenderResult(){
    const P = this._iaParsed, out = document.getElementById('ia-result');
    if(!P) { out.innerHTML=''; return; }
    const rows = P.objs.map((o,i)=>`
      <div class="list-row" style="align-items:flex-start;">
        <input type="checkbox" id="ia-chk-${i}" ${o.ok && o.check!==false?'checked':''} ${o.ok?'':'disabled'} style="width:19px;height:19px;flex-shrink:0;margin-top:3px;">
        <div class="meta"><div class="t1">${escapeHtml(o.nom||o.nomIA)}</div>
          <div class="t2"><b>${o.ok?o.poids+' kg'+(o.reps?' × '+o.reps:''):'—'}</b>${o.note?' · '+escapeHtml(o.note):''}</div>
          ${o.info?`<div class="ia-ok">${escapeHtml(o.info)}</div>`:''}${o.warn?`<div class="ia-warn">⚠️ ${escapeHtml(o.warn)}</div>`:''}</div>
      </div>`).join('');
    const ul = a=>a.length?`<ul class="ia-ul">${a.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul>`:'';
    out.innerHTML = `
      ${P.analyse?`<div class="section-title">Analyse</div><div class="card"><p style="margin:0;line-height:1.5;">${escapeHtml(P.analyse)}</p></div>`:''}
      ${P.objs.length?`<div class="section-title">Objectifs de charge proposés</div><div class="card">${rows}<p class="small-note" style="margin:10px 0 0;">Ils s’afficheront en « 🤖 Objectif IA » dans ta prochaine séance, à côté de l’objectif habituel de l’appli (qui reste calculé par l’appli). Ils disparaissent après la séance suivante.</p></div>`:''}
      ${P.conseils.length?`<div class="section-title">Conseils entraînement</div><div class="card">${ul(P.conseils)}</div>`:''}
      ${P.nutrition.length?`<div class="section-title">Repères alimentation</div><div class="card">${ul(P.nutrition)}<p class="small-note" style="margin:10px 0 0;">Simples repères : tes cibles caloriques et le plancher de sécurité de l’appli ne sont jamais modifiés par l’IA.</p></div>`:''}
      <button class="btn btn-primary" onclick="app.iaApply()">Enregistrer${P.objs.some(o=>o.ok)?' (objectifs cochés + conseils)':''}</button>
      <div style="height:12px;"></div>`;
  },
  iaApply(){
    const P = this._iaParsed; if(!P) return;
    const prevO = JSON.stringify(this.db.iaObjectifs||{}), prevC = JSON.stringify(this.db.iaConseils||[]);
    const date = todayISO(); let n = 0;
    this.db.iaObjectifs = this.db.iaObjectifs || {};
    P.objs.forEach((o,i)=>{
      const el = document.getElementById('ia-chk-'+i);
      if(o.ok && el && el.checked){ this.db.iaObjectifs[o.nom] = {poids:o.poids, reps:o.reps, note:o.note, date}; n++; }
    });
    this.db.iaConseils = [{id:uid(), date, analyse:P.analyse, conseils:P.conseils, nutrition:P.nutrition, nObjectifs:n}].concat(this.db.iaConseils||[]).slice(0,10);
    if(!saveDBOrWarn(this.db)){ this.db.iaObjectifs = JSON.parse(prevO); this.db.iaConseils = JSON.parse(prevC); return; }
    toast(n?`${n} objectif${n>1?'s':''} IA enregistré${n>1?'s':''} ✅`:'Conseils enregistrés ✅');
    this._iaParsed = null;
    document.getElementById('ia-result').innerHTML = '';
    document.getElementById('ia-reponse').value = '';
    this.iaRenderHistory();
  },
  iaObjectifActif(nom, L){
    const o = (this.db.iaObjectifs||{})[nom]; if(!o) return null;
    // L'objectif vaut jusqu'a la SEANCE SUIVANTE de cet exercice (date strictement posterieure).
    const fait = this.db.seances.some(x=>x.id!==(L&&L.id) && x.date>o.date && (x.exercices||[]).some(e=>e.exercice===nom && (e.series||[]).some(z=>z && z.poids!=null && z.reps!=null)));
    return fait ? null : o;
  },
  iaClearObjectifs(){
    showConfirm('Retirer tous les objectifs IA en cours ?', ()=>{
      const prev = this.db.iaObjectifs; this.db.iaObjectifs = {};
      if(!saveDBOrWarn(this.db)){ this.db.iaObjectifs = prev; return; }
      this.iaRenderHistory();
    });
  },
  iaRenderHistory(){
    const w = document.getElementById('ia-history'); if(!w) return;
    const act = Object.keys(this.db.iaObjectifs||{}).filter(k=>this.iaObjectifActif(k,null));
    const h = (this.db.iaConseils||[])[0];
    let html = '';
    if(act.length) html += `<div class="section-title">Objectifs IA en cours (${act.length})</div><div class="card">${act.map(k=>{const o=this.db.iaObjectifs[k]; return `<div class="list-row"><div class="meta"><div class="t1">${escapeHtml(k)}</div><div class="t2">${o.poids} kg${o.reps?' × '+o.reps:''}</div></div></div>`;}).join('')}<button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px;" onclick="app.iaClearObjectifs()">Tout retirer</button></div>`;
    if(h){
      const ul = a=>(a&&a.length)?`<ul class="ia-ul">${a.map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul>`:'';
      html += `<div class="section-title">Dernière analyse · ${escapeHtml(fmtDateHuman(h.date))}</div><div class="card">${h.analyse?`<p style="margin:0 0 6px;line-height:1.5;">${escapeHtml(h.analyse)}</p>`:''}${ul(h.conseils)}${ul(h.nutrition)}</div>`;
    }
    w.innerHTML = html;
  },
  exportCopy(){
    const data = JSON.stringify(this.db);
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(data).then(()=>toast('Copié dans le presse-papiers')).catch(()=>this.fallbackCopy());
    } else this.fallbackCopy();
  },
  fallbackCopy(){
    const ta = document.getElementById('raw-export');
    ta.style.display='block'; ta.value = JSON.stringify(this.db, null, 2); ta.select();
    try{ document.execCommand('copy'); toast('Copié'); }catch(e){ toast('Sélectionne le texte et copie-le manuellement'); }
  },
  // Logique de restauration partagee entre "Restaurer depuis un fichier"
  // (importFile, via FileReader) et "Restaurer depuis le texte colle"
  // (importText, texte tape/colle directement) : les deux mettent la main
  // sur EXACTEMENT le meme JSON attendu (celui produit par downloadBackup/
  // exportCopy/toggleRaw), donc la meme validation/fusion doit s'appliquer
  // quelle que soit la source.
  restoreFromJSONString(raw){
    showConfirm('Cela va remplacer toutes tes données actuelles par ce contenu. Continuer ?', ()=>{
      try{
        const data = JSON.parse(raw);
        if(!data || !Array.isArray(data.seances)) throw new Error('format inattendu (pas de liste "seances")');
        this.db = Object.assign(defaultDB(), data, {settings: Object.assign({forceCardioDateDebut:null}, data.settings||{})});
        if(!saveDBOrWarn(this.db)) return;
        toast('Données restaurées ✅');
        this.closeRestore();
        nav.tab('home');
      }catch(err){ alert('Contenu invalide : '+err.message); }
    });
  },
  importFile(){
    const input = document.getElementById('import-file');
    const file = input.files && input.files[0];
    if(!file){ toast('Choisis d\'abord un fichier'); return; }
    const reader = new FileReader();
    reader.onload = (e)=> this.restoreFromJSONString(e.target.result);
    reader.readAsText(file);
  },
  importText(){
    const raw = document.getElementById('import-text').value.trim();
    if(!raw){ toast('Colle d\'abord le texte de ta sauvegarde'); return; }
    this.restoreFromJSONString(raw);
  },
  resetAll(){
    showConfirm('Supprimer définitivement toutes tes séances et réglages ? Cette action est irréversible.', ()=>{
      this.db = defaultDB();
      saveDBOrWarn(this.db);
      toast('Données réinitialisées');
      nav.tab('home');
    });
  },
};

function isoWeekKey(dateStr){
  const d = new Date(dateStr+'T00:00:00');
  d.setHours(0,0,0,0);
  d.setDate(d.getDate()+3-((d.getDay()+6)%7));
  const week1 = new Date(d.getFullYear(),0,4);
  const weekNo = 1+Math.round(((d-week1)/86400000-3+((week1.getDay()+6)%7))/7);
  return d.getFullYear()+'-W'+weekNo;
}

/* ===================== MISE A JOUR AUTOMATIQUE =====================
   L'appli tourne comme une page web statique en cache sur le telephone
   (icone ecran d'accueil / PWA) : sans ce mecanisme, une nouvelle version
   uploadee sur GitHub Pages peut ne jamais s'afficher sans manipulation
   manuelle (suppression d'icone, vidage de cache...). On verifie donc,
   a chaque ouverture/retour au premier plan, si la version en ligne
   differe de celle chargee — et on propose un simple bouton "Mettre à
   jour" (jamais de rechargement automatique/forcé, pour ne jamais couper
   une saisie de séance en cours). Aucune donnee n'est lue ni modifiee
   par ce mecanisme : il compare uniquement un identifiant de build.
   Silencieux et sans effet si hors-ligne ou en local (file://). */
let updateCheckInFlight = false;
function checkForUpdate(){
  if(location.protocol === 'file:') return;
  if(updateCheckInFlight) return;
  updateCheckInFlight = true;
  const bustUrl = location.pathname + '?v=' + Date.now();
  fetch(bustUrl, {cache: 'no-store'})
    .then(r => r.text())
    .then(html => {
      if(!html.includes(APP_BUILD_VERSION)){
        const b = document.getElementById('update-banner');
        if(b) b.classList.add('show');
      }
    })
    .catch(()=>{ /* hors-ligne ou erreur reseau : on retentera au prochain retour au premier plan */ })
    .finally(()=>{ updateCheckInFlight = false; });
}
function applyUpdate(){
  location.href = location.pathname + '?v=' + Date.now();
}


/* ===================== COURSE : reprise de la course a pied =====================
   Programme par NIVEAUX (18), pas par semaines datees : on monte quand les
   sorties se passent bien (douleur + effort), on repete ou on recule sinon.
   Toutes les sorties sont aussi enregistrees comme des seances de "Cardio
   libre" (type course a pied) -> historique, stats, calories, export IA
   fonctionnent sans code en double. Donnees propres : db.course.
   Ce n'est pas un avis medical ; l'appli propose, l'utilisateur decide. */
const COURSE_MAX = 18;
// run/walk en secondes ; {cont:min} = course continue. Echauffement 5 min de
// marche avant, retour au calme 5 min de marche apres (toujours).
const COURSE_LEVELS = [null,
  {n:1, reps:6, run:60,  walk:180}, {n:2, reps:7, run:60,  walk:120}, {n:3, reps:6, run:90,  walk:120},
  {n:4, reps:7, run:90,  walk:90 }, {n:5, reps:6, run:120, walk:90 }, {n:6, reps:4, run:210, walk:120},
  {n:7, reps:4, run:240, walk:90 }, {n:8, reps:3, run:360, walk:120}, {n:9, reps:2, run:600, walk:120},
  {n:10, cont:20}, {n:11, cont:25}, {n:12, cont:30}, {n:13, cont:35}, {n:14, cont:40},
  {n:15, cont:45}, {n:16, cont:50}, {n:17, cont:55}, {n:18, cont:60}
];
const COURSE_JALONS = {12:'30 min', 15:'45 min', 18:'1 h'};
const COURSE_ZONES = [{k:'genou',l:'Genou'},{k:'tibia',l:'Tibia'},{k:'mollet',l:'Mollet / Achille'},{k:'hanche',l:'Hanche'},{k:'pied',l:'Pied'},{k:'aucune',l:'Aucune'}];
const COURSE_SOUS_GENOU = [{k:'devant',l:'Devant'},{k:'exterieur',l:'Extérieur'},{k:'interieur',l:'Intérieur'},{k:'derriere',l:'Derrière'}];
const COURSE_ALERTES = [{k:'aigue',l:'Douleur aiguë'},{k:'boiterie',l:'Boiterie'},{k:'gonflement',l:'Gonflement'},{k:'nuit',l:'Douleur la nuit'}];
const COURSE_TAPIS_DEFAUT = {marche:5.5, course:7.0, pente:0.5};

function courseFmtSec(s){ const m=Math.floor(s/60), r=s%60; return m ? (r ? m+' min '+r : m+' min') : r+' s'; }
function courseFmtClock(s){ s=Math.max(0,Math.round(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function courseFmtNum(x){ return String(Math.round(x*10)/10).replace('.',','); }
function courseFmtSpeed(x){ return (Math.round(x*10)/10).toFixed(1).replace('.',','); }
function courseSegments(n, tapis){
  const L = COURSE_LEVELS[n], sp = tapis || COURSE_TAPIS_DEFAUT, seg = [];
  seg.push({kind:'warm', sec:300, speed:sp.marche, label:'Échauffement'});
  if(L.cont){
    seg.push({kind:'run', sec:L.cont*60, speed:sp.course, label:'Course continue', idx:1, total:1});
  } else {
    for(let i=1;i<=L.reps;i++){
      seg.push({kind:'run', sec:L.run, speed:sp.course, label:'Course', idx:i, total:L.reps});
      seg.push({kind:'walk', sec:L.walk, speed:sp.marche, label:'Marche', idx:i, total:L.reps});
    }
  }
  seg.push({kind:'cool', sec:300, speed:sp.marche, label:'Retour au calme'});
  return seg;
}
function courseTotalSec(n){ return courseSegments(n).reduce((a,s)=>a+s.sec,0); }
function courseRunMin(n){ const L=COURSE_LEVELS[n]; return L.cont ? L.cont : Math.round(L.reps*L.run/6)/10; }
function courseLevelTitle(n){ const L=COURSE_LEVELS[n]; return L.cont ? L.cont+' min de course continue' : L.reps+' × ('+courseFmtSec(L.run)+' de course, '+courseFmtSec(L.walk)+' de marche)'; }
function courseDaysBetween(a, b){ return Math.round((new Date(b+'T00:00:00') - new Date(a+'T00:00:00'))/86400000); }

Object.assign(app, {
  /* ---------- etat ---------- */
  courseState(){ const c = this.db && this.db.course; return (c && c.actif) ? c : null; },
  courseStartLevel(depart, sensible){ const t = {arret:[3,1], irregulier:[5,3], regulier:[7,5]}[depart] || [3,1]; return sensible ? t[1] : t[0]; },
  // Plancher d'adaptation : pas de course continue (niveau 10+) avant le temps
  // qu'il faut aux tendons, meme si tout parait facile (rythme "naturel" :
  // 2 sorties par niveau, a 2 sorties/semaine ; plus court en mode standard).
  courseGate(level){
    const C = this.courseState();
    if(!C || level < 10) return {bloque:false};
    let w = Math.ceil((level - C.niveauDepart) * 2 / Math.max(2, C.profil.sorties||2));
    if(!C.profil.sensible) w = Math.ceil(w * 0.75);
    const need = w * 7, days = courseDaysBetween(C.dateDebut, todayISO());
    return days >= need ? {bloque:false} : {bloque:true, jours:need-days, semaines:w};
  },
  courseLegsRecent(){
    const t = todayISO(), y = addDaysISO(t, -1), LEG = ['quadriceps','ischios','fessiers','mollets'];
    const hit = {};
    (this.db.seances||[]).forEach(l=>{
      if(l.date!==t && l.date!==y) return;
      const n = new Set();
      (l.exercices||[]).forEach(e=>{
        if(LEG.includes(muscleGroupOf(e.exercice)) && (e.series||[]).some(s=>s && Number(s.poids)>0)) n.add(e.exercice);
      });
      if(n.size>=2) hit[l.date===t ? 'auj' : 'hier'] = true;
    });
    return hit.auj ? "aujourd’hui" : (hit.hier ? 'hier' : null);
  },

  /* ---------- carte Sport + ouverture ---------- */
  courseRenderCard(){
    const el = document.getElementById('course-card-sub'); if(!el) return;
    const C = this.courseState();
    el.textContent = C ? ('Niveau '+C.niveau+' / '+COURSE_MAX) : 'Reprise progressive';
  },
  courseOpen(){
    nav.push('view-course');
    this.courseRender();
  },

  /* ---------- ecran Course ---------- */
  courseRender(){
    const box = document.getElementById('course-body'); if(!box) return;
    const C = this.courseState();
    if(!C){
      box.innerHTML = `
        <div class="cr-card hl">
          <div class="cr-title" style="margin-top:0;">Reprise de la course</div>
          <div class="cr-note">Un programme en 18 niveaux, de 1 min de course entrecoupée de marche jusqu’à 1 h en continu. Tu montes quand tes sorties se passent bien, tu répètes ou tu recules si tu as mal.</div>
          <div class="cr-note">Sur tapis (avec vitesses et pente) ou en extérieur. Pas de GPS ni de compte : tout reste sur ton téléphone.</div>
          <button type="button" class="btn btn-primary" style="margin-top:16px;" onclick="app.courseOpenSetup(false)">Commencer</button>
        </div>
        <p class="cr-note small" style="text-align:center;">Ceci n’est pas un avis médical. En cas de douleur persistante, consulte un médecin ou un kiné.</p>`;
      return;
    }
    const n = C.niveau, segs = courseSegments(n, C.tapis);
    let html = '';
    // Sortie en cours / a enregistrer
    if(C.enCours){
      html += C.enCours.fin!=null
        ? `<div class="cr-warn green" style="margin-top:0;margin-bottom:14px;"><span>✅</span><div style="flex:1;"><b>Sortie terminée</b>, il reste à noter tes articulations.<div style="margin-top:8px;"><button type="button" class="btn btn-primary btn-sm" onclick="app.courseOpenAfter()">Terminer l’enregistrement</button></div></div></div>`
        : `<div class="cr-warn green" style="margin-top:0;margin-bottom:14px;"><span>⏱️</span><div style="flex:1;"><b>Sortie en cours</b> (niveau ${C.enCours.niveau}).<div style="margin-top:8px;"><button type="button" class="btn btn-primary btn-sm" onclick="app.courseResumeRun()">Reprendre le minuteur</button></div></div></div>`;
    }
    // Suivi du lendemain
    const pend = this.coursePendingLendemain();
    if(pend){
      const z = COURSE_ZONES.find(x=>x.k===pend.zone);
      html += `<div class="cr-card hl"><div class="cr-lbl">Suivi d’hier</div>
        <div style="font-size:16px;font-weight:800;">Comment va ${z && z.k!=='aucune' ? 'ton '+escapeHtml(z.l.toLowerCase().replace(' / achille','')) : 'ta douleur'} ce matin ?</div>
        <div class="cr-note">Sortie du ${escapeHtml(relativeDateLabel(pend.date).toLowerCase())}, douleur ${pend.intens}/10. Une douleur encore présente le lendemain fait répéter le niveau.</div>
        <div class="cr-chips" style="margin-top:12px;">
          <button type="button" class="cr-chip" onclick="app.courseLendemain('${pend.id}','plus')">Plus de douleur</button>
          <button type="button" class="cr-chip" onclick="app.courseLendemain('${pend.id}','encore')">Encore un peu</button>
          <button type="button" class="cr-chip" onclick="app.courseLendemain('${pend.id}','pire')">Pire qu’hier</button>
        </div></div>`;
    }
    // Carte du niveau
    const warns = [];
    const legs = this.courseLegsRecent();
    if(legs) warns.push(`<div class="cr-warn"><span>⚠️</span><div><b>Séance de jambes ${legs}.</b> Pour tes articulations, laisse environ 48 h entre une séance de jambes lourde et la course.</div></div>`);
    const last = (C.sorties||[]).slice(-1)[0];
    if(last && courseDaysBetween(last.date, todayISO())<=0) warns.push(`<div class="cr-warn"><span>⚠️</span><div><b>Sortie déjà faite aujourd’hui.</b> Laisse au moins 48 h entre deux sorties de course.</div></div>`);
    else if(last && courseDaysBetween(last.date, todayISO())===1) warns.push(`<div class="cr-warn"><span>⚠️</span><div><b>Dernière sortie hier.</b> Laisse au moins 48 h entre deux sorties : mieux vaut attendre demain.</div></div>`);
    if(last && last.couleur==='rouge' && courseDaysBetween(last.date, todayISO())<4) warns.push(`<div class="cr-warn red"><span>🛑</span><div><b>Dernière sortie en rouge.</b> Prends quelques jours de repos avant de repartir. Si la douleur persiste, consulte.</div></div>`);
    const lieux = C.profil.lieux || ['tapis'];
    const lieu = lieux.includes(C.lieu) ? C.lieu : lieux[0];
    const segHtml = (()=>{
      // apercu compact : echauffement, 3 premiers blocs, "...", retour au calme
      const L = COURSE_LEVELS[n];
      if(L.cont) return `<b style="flex:3;">5'</b><b class="r" style="flex:${Math.max(6, Math.min(14, L.cont/3))};">${L.cont} min</b><b style="flex:3;">5'</b>`;
      const mn = L.run/60, mw = L.walk/60;
      let s = `<b style="flex:3;">5'</b>`;
      const show = Math.min(3, L.reps);
      for(let i=0;i<show;i++){ s += `<b class="r" style="flex:${Math.max(2,mn*2)};">${courseFmtSec(L.run).replace(' min ',"'").replace(' min',"'").replace(' s','"')}</b><b style="flex:${Math.max(2,mw*2)};">${courseFmtSec(L.walk).replace(' min ',"'").replace(' min',"'").replace(' s','"')}</b>`; }
      if(L.reps>show) s += `<b style="flex:1.5;">…</b>`;
      return s + `<b style="flex:3;">5'</b>`;
    })();
    html += `<div class="cr-card hl">
      <div class="cr-row"><span class="cr-pill">Niveau ${n} / ${COURSE_MAX}</span><span style="margin-left:auto;font-size:13px;color:var(--text-dim);font-weight:700;">≈ ${Math.round(courseTotalSec(n)/60)} min au total</span></div>
      <div class="cr-title">${escapeHtml(courseLevelTitle(n))}</div>
      <div class="cr-note">Allure « je peux parler » (effort 4 à 5 sur 10). La vitesse est un repère, pas un objectif.</div>
      <div class="cr-seg">${segHtml}</div>
      <div class="cr-ms"><span>Échauffement</span><span>${courseFmtNum(courseRunMin(n))} min de course</span><span>Retour au calme</span></div>
      ${warns.join('')}
      ${lieux.length>1 ? `<div class="cr-chips" style="margin-top:14px;">${lieux.map(l=>`<button type="button" class="cr-chip ${lieu===l?'on':''}" onclick="app.courseSetLieu('${l}')">${l==='tapis'?'Tapis':'Extérieur'}</button>`).join('')}</div>` : ''}
      <button type="button" class="btn btn-primary" style="margin-top:14px;" onclick="app.courseStart()" ${C.enCours?'disabled':''}>Démarrer la sortie</button>
    </div>`;
    // Tapis
    if(lieu==='tapis'){
      const T = C.tapis;
      html += `<div class="cr-card"><div class="cr-lbl">Réglages du tapis</div>
        ${this._courseStepper('Marche', courseFmtSpeed(T.marche)+' km/h', "marche")}
        ${this._courseStepper('Course', courseFmtSpeed(T.course)+' km/h', "course")}
        ${this._courseStepper('Pente', courseFmtSpeed(T.pente)+' %', "pente")}
        <div class="cr-note small">Valeurs de départ : règle-les sur ton tapis (marche rapide confortable, course où tu peux parler). 0 % si ton tapis ne fait pas les demi-pourcents. L’appli ne change jamais la vitesse toute seule et ne la monte pas en même temps que la durée.</div></div>`;
    } else {
      html += `<div class="cr-card"><div class="cr-lbl">En extérieur</div><div class="cr-note" style="margin-top:0;">Pas de vitesse à tenir : reste à un effort où tu peux parler. Chemin ou piste plutôt que bitume dur si possible, et évite les descentes raides. Avec ta montre, tu peux suivre l’allure, l’appli ne l’exige pas.</div></div>`;
    }
    // Progression
    const gateN = this.courseGate(n+1 > COURSE_MAX ? COURSE_MAX : n+1);
    let ladder = '';
    for(let i=1;i<=COURSE_MAX;i++) ladder += `<i class="${i<n?'d':(i===n?'c':'')}"></i>`;
    const nextJalon = [12,15,18].find(j=>j>=n);
    html += `<div class="cr-card"><div class="cr-lbl">Ta progression <button type="button" class="info-btn" title="Comment ça marche" onclick="app.openInfo(this)" data-info="${escapeHtml(this.courseRulesText())}">i</button></div>
      <div class="cr-ladder">${ladder}</div>
      <div class="cr-ms"><span>Niveau 1</span><span>Niv. 12 · 30 min continu</span><span>Niv. 15 · 45 min</span><span>18 · 1 h</span></div>
      <div class="cr-note">${C.vertsDeSuite||0} / 2 sortie${(C.vertsDeSuite||0)>1?'s':''} verte${(C.vertsDeSuite||0)>1?'s':''} sur ce niveau. ${nextJalon ? 'Prochain jalon : niveau '+nextJalon+' ('+COURSE_JALONS[nextJalon]+').' : ''}</div>
      ${gateN.bloque && n<COURSE_MAX ? `<div class="cr-note small">La course continue ne s’ouvre pas avant environ ${gateN.semaines} semaines depuis ton début, même si tout te paraît facile (encore ${gateN.jours} jours pour le niveau ${n+1}).</div>` : ''}
    </div>`;
    // Sorties
    const rec = (C.sorties||[]).slice(-6).reverse();
    html += `<div class="cr-card"><div class="cr-lbl">Mes dernières sorties</div>` + (rec.length ? rec.map(s=>{
      const z = COURSE_ZONES.find(x=>x.k===s.zone);
      const pain = (s.zone && s.zone!=='aucune') ? (z?z.l:s.zone)+' '+s.intens+'/10' : 'aucune douleur';
      return `<div class="cr-hist"><span class="cr-dot ${s.couleur}"></span><div style="flex:1;min-width:0;"><div class="t1">Niveau ${s.niveau} · ${s.min} min · ${s.lieu==='tapis'?'tapis':'extérieur'}</div><div class="t2">${escapeHtml(relativeDateLabel(s.date))} · ${escapeHtml(pain)}${s.lendemain==='encore'?' · encore le lendemain':(s.lendemain==='pire'?' · pire le lendemain':'')}</div></div></div>`;
    }).join('') : `<div class="cr-note" style="margin-top:0;">Aucune sortie pour l’instant.</div>`) + `</div>`;
    // Reglages
    html += `<div class="cr-card"><div class="cr-lbl">Réglages de la course</div>
      <div class="cr-row"><div style="flex:1;font-size:14.5px;font-weight:700;">${C.profil.sorties} sorties par semaine · ${C.profil.sensible?'articulations sensibles':'mode standard'}<div class="cr-note small" style="margin-top:2px;">Objectif ${C.profil.objectif===60?'1 h':C.profil.objectif+' min'} sans s’arrêter</div></div><button type="button" class="btn btn-secondary btn-sm" onclick="app.courseOpenSetup(true)">Modifier</button></div>
      <div class="cr-step"><span class="nm">Niveau actuel</span><button type="button" aria-label="Niveau précédent" onclick="app.courseNiveauAdj(-1)">−</button><span class="v">${n}</span><button type="button" aria-label="Niveau suivant" onclick="app.courseNiveauAdj(1)">+</button></div>
      <div class="cr-note small">Tu peux choisir ton niveau toi-même. L’appli te prévient si tu vas bien au-delà de ce qu’elle recommande.</div>
      <button type="button" class="btn btn-danger" style="margin-top:14px;" onclick="app.courseReset()">Recommencer la course à zéro</button></div>
      <p class="cr-note small" style="text-align:center;">Ceci n’est pas un avis médical. En cas de douleur persistante, de gonflement ou de douleur la nuit, consulte un médecin ou un kiné.</p>`;
    box.innerHTML = html;
  },
  _courseStepper(nom, val, champ){
    return `<div class="cr-step"><span class="nm">${nom}</span><button type="button" aria-label="${nom} moins" onclick="app.courseTapisAdj('${champ}',-1)">−</button><span class="v">${val}</span><button type="button" aria-label="${nom} plus" onclick="app.courseTapisAdj('${champ}',1)">+</button></div>`;
  },
  courseRulesText(){
    const C = this.courseState(); const sens = !C || C.profil.sensible;
    return 'Après chaque sortie tu notes ta douleur (zone, intensité de 0 à 10) et ton effort. VERT : 0 à 2 → après 2 sorties vertes, niveau suivant. ORANGE : 3'+(sens?'':' à 4')+' → on répète le niveau. ROUGE : '+(sens?'4':'5')+' ou plus, ou douleur aiguë, boiterie, gonflement, douleur la nuit → on recule d’un niveau et un repos est conseillé. Une douleur encore présente le lendemain matin fait répéter le niveau. Si 2 sorties vertes et trop faciles, l’appli te propose de sauter un niveau (tu décides). La course continue de 30 min ne s’ouvre pas avant plusieurs semaines, car les tendons s’adaptent plus lentement que le souffle. Ces seuils sont des repères prudents, pas un avis médical.';
  },
  coursePendingLendemain(){
    const C = this.courseState(); if(!C) return null;
    const s = (C.sorties||[]).slice(-1)[0];
    if(!s || s.lendemain || !s.zone || s.zone==='aucune') return null;
    const d = courseDaysBetween(s.date, todayISO());
    return (d>=1 && d<=3) ? s : null;
  },
  courseSetLieu(l){ const C = this.courseState(); if(!C) return; C.lieu = l; saveDB(this.db); this.courseRender(); },
  courseTapisAdj(champ, dir){
    const C = this.courseState(); if(!C) return;
    const lim = {marche:[3,7,0.5], course:[5,14,0.5], pente:[0,3,0.5]}[champ]; if(!lim) return;
    const v = Math.round((C.tapis[champ] + dir*lim[2])*10)/10;
    if(v<lim[0] || v>lim[1]) return;
    if(champ==='pente' && v>2 && dir>0) toast('Au-delà de 2 %, on charge davantage mollets et tendons d’Achille.');
    C.tapis[champ] = v; saveDB(this.db); this.courseRender();
  },
  courseNiveauAdj(dir){
    const C = this.courseState(); if(!C) return;
    const v = C.niveau + dir; if(v<1 || v>COURSE_MAX) return;
    const apply = ()=>{ C.niveau = v; C.vertsDeSuite = 0; C.facilesDeSuite = 0; C.orangesDeSuite = 0; saveDB(this.db); this.courseRender(); this.courseRenderCard(); };
    const g = dir>0 ? this.courseGate(v) : {bloque:false};
    if(dir>0 && g.bloque) showConfirm('Le niveau '+v+' est de la course continue : il ne s’ouvre normalement pas avant environ '+g.semaines+' semaines (encore '+g.jours+' jours). Tes tendons s’adaptent plus lentement que ton souffle. Passer quand même ?', apply, 'Passer quand même');
    else apply();
  },
  courseReset(){
    showConfirm('Recommencer la course à zéro ? Ton niveau et ton suivi de course sont effacés. Tes séances déjà enregistrées restent dans l’historique.', ()=>{
      this.courseStopTimers();
      this.db.course = {actif:false};
      saveDB(this.db); this.courseRender(); this.courseRenderCard();
    });
  },

  /* ---------- inscription / modification des choix ---------- */
  courseOpenSetup(edit){
    const C = this.courseState();
    const musc = (this.db.seances||[]).filter(l=>l.programmeId!==FREE_CARDIO_PROGRAM_ID && l.date>=addDaysISO(todayISO(),-28) && (l.exercices||[]).length).length;
    const reco = musc>=12 ? 2 : 3;   // 3 seances de muscu/sem. ou plus -> 2 sorties conseillees
    this._cs = edit && C
      ? {edit:true, depart:C.profil.depart, sensible:C.profil.sensible, sorties:C.profil.sorties, lieux:(C.profil.lieux||['tapis']).slice(), objectif:C.profil.objectif, reco}
      : {edit:false, depart:'arret', sensible:true, sorties:Math.min(reco,3), lieux:['tapis','exterieur'], objectif:60, reco};
    this.courseSetupRender();
    Sheets.open('course-setup-overlay');
  },
  courseCloseSetup(){ Sheets.close('course-setup-overlay'); this._cs = null; },
  courseSetupSet(k, v){
    const S = this._cs; if(!S) return;
    if(k==='lieu'){ const i = S.lieux.indexOf(v); if(i>=0){ if(S.lieux.length>1) S.lieux.splice(i,1); } else S.lieux.push(v); }
    else S[k] = v;
    this.courseSetupRender();
  },
  courseSetupRender(){
    const S = this._cs, box = document.getElementById('course-setup-body'); if(!S||!box) return;
    const opt = (k, val, titre, sub)=>`<button type="button" class="cr-opt ${S[k]===val?'on':''}" onclick="app.courseSetupSet('${k}','${val}')"><span class="dt"></span><span>${titre}${sub?`<small>${sub}</small>`:''}</span></button>`;
    const start = this.courseStartLevel(S.depart, S.sensible);
    box.innerHTML = `
      ${S.edit ? '' : `<div class="cr-note" style="margin-top:0;">Quelques questions pour choisir ton niveau de départ. Tu pourras tout modifier ensuite.</div>`}
      <div class="cr-lbl" style="margin-top:14px;">Où en es-tu ?</div>
      ${opt('depart','arret','Je ne cours plus depuis plus d’un an','On commence par une alternance course/marche courte')}
      ${opt('depart','irregulier','Je cours un peu, de façon irrégulière','')}
      ${opt('depart','regulier','Je cours déjà régulièrement','')}
      <div class="cr-lbl" style="margin-top:18px;">Articulations</div>
      <button type="button" class="cr-opt ${S.sensible?'on':''}" onclick="app.courseSetupSet('sensible',${!S.sensible})"><span class="dt"></span><span>Articulations sensibles<small>Genoux, chevilles, tibias… Progression plus lente, seuil de douleur plus strict (rouge dès 4/10).</small></span></button>
      <div class="cr-lbl" style="margin-top:18px;">Sorties par semaine</div>
      <div class="cr-chips">${[2,3,4].map(k=>`<button type="button" class="cr-chip ${S.sorties===k?'on':''}" onclick="app.courseSetupSet('sorties',${k})">${k}${k===S.reco?' <span class="cr-tag">conseillé</span>':''}</button>`).join('')}</div>
      <div class="cr-note small">Au moins 48 h entre deux sorties. Si tu fais aussi de la musculation, l’appli évite de coller la course à tes séances de jambes.</div>
      <div class="cr-lbl" style="margin-top:18px;">Où cours-tu ?</div>
      <div class="cr-chips">${['tapis','exterieur'].map(l=>`<button type="button" class="cr-chip ${S.lieux.includes(l)?'on':''}" onclick="app.courseSetupSet('lieu','${l}')">${l==='tapis'?'Tapis':'Extérieur'}</button>`).join('')}</div>
      <div class="cr-lbl" style="margin-top:18px;">Ton objectif</div>
      <div class="cr-chips">${[30,45,60].map(k=>`<button type="button" class="cr-chip ${S.objectif===k?'on':''}" onclick="app.courseSetupSet('objectif',${k})">${k===60?'1 h sans m’arrêter':k+' min'}</button>`).join('')}</div>
      <div class="cr-note small">L’objectif s’atteint par paliers (30, 45 puis 60 min) : compte plusieurs mois, sans date imposée.</div>
      <button type="button" class="btn btn-primary" style="margin-top:18px;" onclick="app.courseSetupSave()">${S.edit ? 'Enregistrer' : 'Commencer au niveau '+start}</button>
      <p class="cr-note small" style="text-align:center;">Ceci n’est pas un avis médical. En cas de douleur persistante, consulte un médecin ou un kiné.</p>`;
  },
  courseSetupSave(){
    const S = this._cs; if(!S) return;
    const profil = {depart:S.depart, sensible:S.sensible, sorties:S.sorties, lieux:S.lieux.slice(), objectif:S.objectif};
    if(S.edit && this.db.course && this.db.course.actif){
      this.db.course.profil = profil;
      if(!profil.lieux.includes(this.db.course.lieu)) this.db.course.lieu = profil.lieux[0];
    } else {
      const niv = this.courseStartLevel(S.depart, S.sensible);
      this.db.course = {actif:true, dateDebut:todayISO(), profil, niveau:niv, niveauDepart:niv, vertsDeSuite:0, facilesDeSuite:0, orangesDeSuite:0,
        tapis:Object.assign({}, COURSE_TAPIS_DEFAUT), lieu:profil.lieux[0], sorties:[], enCours:null};
    }
    saveDBOrWarn(this.db);
    this.courseCloseSetup();
    this.courseRender(); this.courseRenderCard();
  },

  /* ---------- minuteur ---------- */
  _courseSegsOf(R){ return courseSegments(R.niveau, R.lieu==='tapis' ? R.tapis : null); },
  courseStart(){
    const C = this.courseState(); if(!C || C.enCours) return;
    // Geste utilisateur : debloque le son (iOS) avant que le minuteur tourne seul.
    try{ this._unlockRestTimerAudio(); }catch(e){}
    const lieux = C.profil.lieux || ['tapis'];
    const lieu = lieux.includes(C.lieu) ? C.lieu : lieux[0];
    C.enCours = {start:Date.now(), pausedMs:0, pausedAt:null, niveau:C.niveau, lieu, tapis:Object.assign({}, C.tapis), date:todayISO(), fin:null};
    saveDB(this.db);
    this._courseBeepStart();
    this.courseResumeRun();
  },
  courseResumeRun(){
    const C = this.courseState(); if(!C || !C.enCours || C.enCours.fin!=null) return;
    try{ this._unlockRestTimerAudio(); }catch(e){}
    this._courseIdx = null; this._courseWarned = false; this._courseLastTick = Date.now();
    clearInterval(this._courseInt);
    nav.push('view-course-run');
    this._courseBuildRun();
    this._courseInt = setInterval(()=>this._courseTick(), 250);
    this._courseTick();
    this._courseWakeLock(true);
  },
  _courseBuildRun(){
    const R = this.db.course.enCours;
    document.getElementById('cr-run-lieu').textContent = R.lieu==='tapis' ? 'Tapis · pente '+courseFmtSpeed(R.tapis.pente)+' %' : 'Extérieur';
    document.getElementById('cr-run-pause').textContent = R.pausedAt ? 'Reprendre' : 'Pause';
    document.getElementById('cr-run-tip').innerHTML = '<b>Reste à un effort où tu peux parler.</b> Si une douleur apparaît, passe en marche : tu pourras la noter à la fin.';
  },
  _courseTick(){
    const C = this.courseState(), R = C && C.enCours;
    if(!R || R.fin!=null){ clearInterval(this._courseInt); this._courseWakeLock(false); return; }
    const segs = this._courseSegsOf(R), total = segs.reduce((a,s)=>a+s.sec,0);
    const nowReal = Date.now();
    const ref = R.pausedAt || nowReal;
    const el = Math.max(0, (ref - R.start - R.pausedMs)/1000);
    if(el >= total){ this._courseFinish(true); return; }
    let acc = 0, idx = 0;
    for(let i=0;i<segs.length;i++){ if(el < acc + segs[i].sec){ idx = i; break; } acc += segs[i].sec; }
    const seg = segs[idx], rem = Math.ceil(acc + seg.sec - el);
    const gap = nowReal - (this._courseLastTick||nowReal); this._courseLastTick = nowReal;
    if(this._courseIdx!==null && idx!==this._courseIdx){
      // Signal seulement si le changement vient d'avoir lieu (pas apres une veille).
      if(gap < 3000 && !R.pausedAt) this._courseCue(seg.kind==='run' ? 'run' : 'walk');
      this._courseWarned = false;
    }
    this._courseIdx = idx;
    const nxt = segs[idx+1];
    if(!R.pausedAt && nxt && rem<=10 && !this._courseWarned){
      this._courseWarned = true;
      if(gap < 3000) this._courseBeep([[660,0.08]]);
    }
    // affichage
    const isRun = seg.kind==='run';
    const ph = document.getElementById('cr-run-phase');
    ph.textContent = seg.kind==='warm' ? 'ÉCHAUFFEMENT' : (seg.kind==='cool' ? 'RETOUR AU CALME' : (isRun ? 'COURSE' : 'MARCHE'));
    ph.className = 'cr-phase' + (isRun ? '' : ' walk');
    document.getElementById('cr-run-time').textContent = courseFmtClock(rem);
    const pill = seg.total ? ('NIVEAU '+R.niveau+' · '+(seg.total>1 ? 'INTERVALLE '+seg.idx+' / '+seg.total : 'COURSE CONTINUE')) : ('NIVEAU '+R.niveau);
    document.getElementById('cr-run-pill').textContent = pill;
    document.getElementById('cr-run-speed').innerHTML = R.lieu==='tapis' ? courseFmtSpeed(seg.speed)+' km/h <span>· pente '+courseFmtSpeed(R.tapis.pente)+' %</span>' : '<span>Effort où tu peux parler</span>';
    document.getElementById('cr-run-bar').style.width = Math.min(100, ((el-acc)/seg.sec*100)).toFixed(1)+'%';
    const nm = document.getElementById('cr-run-next-name'), sb = document.getElementById('cr-run-next-sub');
    if(nxt){
      nm.textContent = nxt.kind==='cool' ? 'Retour au calme' : (nxt.kind==='run' ? 'Course' : 'Marche') + (R.lieu==='tapis' ? ' · '+courseFmtSpeed(nxt.speed)+' km/h' : '');
      sb.textContent = 'dans '+courseFmtClock(rem) + (R.lieu==='tapis' ? ' · rappel 10 s avant pour régler le tapis' : '');
    } else { nm.textContent = 'Fin de la sortie'; sb.textContent = 'dans '+courseFmtClock(rem); }
    document.getElementById('cr-run-next').classList.toggle('soon', !!nxt && rem<=10);
    document.getElementById('cr-run-elapsed').textContent = courseFmtClock(el)+' / '+courseFmtClock(total);
  },
  courseTogglePause(){
    const C = this.courseState(), R = C && C.enCours; if(!R || R.fin!=null) return;
    try{ this._unlockRestTimerAudio(); }catch(e){}
    if(R.pausedAt){ R.pausedMs += Date.now() - R.pausedAt; R.pausedAt = null; this._courseLastTick = Date.now(); }
    else R.pausedAt = Date.now();
    saveDB(this.db);
    document.getElementById('cr-run-pause').textContent = R.pausedAt ? 'Reprendre' : 'Pause';
    this._courseTick();
  },
  courseStop(){
    const C = this.courseState(), R = C && C.enCours; if(!R || R.fin!=null) return;
    showConfirm('Terminer la sortie maintenant ? Tu pourras noter tes articulations juste après.', ()=>this._courseFinish(false), 'Terminer');
  },
  _courseFinish(auto){
    const C = this.courseState(), R = C && C.enCours; if(!R || R.fin!=null) return;
    const segs = this._courseSegsOf(R), total = segs.reduce((a,s)=>a+s.sec,0);
    const ref = R.pausedAt || Date.now();
    R.fin = Math.min(total, Math.max(1, Math.round((ref - R.start - R.pausedMs)/1000)));
    R.planifie = total;
    saveDB(this.db);
    this.courseStopTimers();
    try{ document.getElementById('cr-run-phase').textContent='TERMINÉ'; document.getElementById('cr-run-phase').className='cr-phase'; document.getElementById('cr-run-time').textContent='0:00'; }catch(e){}
    if(auto) this._courseBeep([[880,0.15],[880,0.15],[1175,0.3]], 0.22);
    this.courseOpenAfter();
  },
  courseStopTimers(){ clearInterval(this._courseInt); this._courseInt = null; this._courseWakeLock(false); },
  _courseWakeLock(on){
    try{
      if(!on){ if(this._courseWL){ this._courseWL.release().catch(()=>{}); this._courseWL = null; } return; }
      if(!('wakeLock' in navigator) || this._courseWL || this._courseWLPending) return;
      this._courseWLPending = true;
      navigator.wakeLock.request('screen').then(wl=>{ this._courseWLPending=false; this._courseWL = wl; wl.addEventListener('release', ()=>{ if(this._courseWL===wl) this._courseWL=null; }); }).catch(()=>{ this._courseWLPending=false; });
    }catch(e){ this._courseWLPending=false; }
  },
  _courseCue(kind){
    try{ if(navigator.vibrate) navigator.vibrate(kind==='run' ? [250,100,250] : [400]); }catch(e){}
    this._courseBeep(kind==='run' ? [[988,0.14],[1319,0.18]] : [[784,0.14],[587,0.2]], 0.2);
  },
  _courseBeepStart(){ this._courseBeep([[880,0.12]]); },
  _courseBeep(notes, gap){
    try{
      const Ctx = window.AudioContext || window.webkitAudioContext; if(!Ctx) return;
      if(!this._audioCtx) this._audioCtx = new Ctx();
      const ctx = this._audioCtx; if(ctx.state==='suspended') ctx.resume().catch(()=>{});
      let t = 0;
      notes.forEach(([f,d])=>{
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, ctx.currentTime+t);
        g.gain.exponentialRampToValueAtTime(0.8, ctx.currentTime+t+0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+t+d);
        o.start(ctx.currentTime+t); o.stop(ctx.currentTime+t+d+0.03);
        t += (gap||d+0.06);
      });
    }catch(e){}
  },

  /* ---------- apres la sortie : douleurs, effort, decision ---------- */
  courseOpenAfter(){
    const C = this.courseState(), R = C && C.enCours; if(!R || R.fin==null) return;
    if(!this._ca) this._ca = {zone:'aucune', sous:null, intens:0, quand:'apres', alertes:[], effort:'juste', parle:true, distance:'', step:'form', res:null, vitesse:false};
    this.courseAfterRender();
    Sheets.open('course-after-overlay');
  },
  courseCloseAfter(){ Sheets.close('course-after-overlay'); this.courseRender(); },
  courseAfterSet(k, v){
    const A = this._ca; if(!A) return;
    if(k==='alerte'){ const i = A.alertes.indexOf(v); if(i>=0) A.alertes.splice(i,1); else A.alertes.push(v); }
    else if(k==='zone'){ A.zone = v; if(v==='aucune'){ A.intens = 0; A.sous = null; A.alertes = []; } else { if(A.intens===0) A.intens = 1; if(v!=='genou') A.sous = null; } }
    else if(k==='distance'){ A.distance = v; return; }
    else A[k] = v;
    this.courseAfterRender();
  },
  courseAfterRender(){
    const A = this._ca, C = this.courseState(), R = C && C.enCours, box = document.getElementById('course-after-body'); if(!A||!R||!box) return;
    const min = Math.max(1, Math.round(R.fin/60));
    if(A.step==='result') return this.courseAfterRenderResult();
    const chip = (k,val,label,on)=>`<button type="button" class="cr-chip ${on?'on':''}" onclick="app.courseAfterSet('${k}','${val}')">${label}</button>`;
    const sc = Array.from({length:11}, (_,i)=>`<button type="button" class="${A.intens===i?'on '+(i>=(C.profil.sensible?4:5)?'hi':(i<=2?'lo':'')):''}" onclick="app.courseAfterSet('intens',${i})" ${A.zone==='aucune'?'disabled':''}>${i}</button>`).join('');
    box.innerHTML = `
      <div class="cr-note" style="margin-top:0;">Niveau ${R.niveau} · ${min} min${R.fin<(R.planifie||R.fin)*0.75?' (sortie écourtée)':''} · ${R.lieu==='tapis'?'tapis':'extérieur'}</div>
      <div class="cr-lbl" style="margin-top:14px;">Zone de douleur</div>
      <div class="cr-chips">${COURSE_ZONES.map(z=>chip('zone',z.k,z.l,A.zone===z.k)).join('')}</div>
      ${A.zone==='genou' ? `<div class="cr-lbl" style="margin-top:14px;">Où dans le genou</div><div class="cr-chips">${COURSE_SOUS_GENOU.map(z=>chip('sous',z.k,z.l,A.sous===z.k)).join('')}</div>` : ''}
      ${A.zone!=='aucune' ? `
        <div class="cr-lbl" style="margin-top:14px;">Intensité (0 à 10)</div><div class="cr-scale">${sc}</div>
        <div class="cr-lbl" style="margin-top:14px;">Quand</div><div class="cr-chips">${chip('quand','pendant','Pendant',A.quand==='pendant')}${chip('quand','apres','Après',A.quand==='apres')}</div>
        <div class="cr-lbl" style="margin-top:14px;">Signaux d’alerte</div><div class="cr-chips">${COURSE_ALERTES.map(a=>`<button type="button" class="cr-chip ${A.alertes.includes(a.k)?'on':''}" onclick="app.courseAfterSet('alerte','${a.k}')">${a.l}</button>`).join('')}</div>` : ''}
      <div class="cr-lbl" style="margin-top:18px;">Et l’effort ?</div>
      <div class="cr-chips">${chip('effort','facile','Trop facile',A.effort==='facile')}${chip('effort','juste','Juste bien',A.effort==='juste')}${chip('effort','dur','Trop dur',A.effort==='dur')}</div>
      <button type="button" class="cr-opt ${A.parle?'on':''}" onclick="app.courseAfterSet('parle',${!A.parle})"><span class="dt"></span><span>J’aurais pu parler en phrases entières</span></button>
      ${R.lieu==='exterieur' ? `<div class="field" style="margin-top:14px;"><label>Distance (km), si tu l’as</label><input type="text" inputmode="decimal" placeholder="ex. 3,2" value="${escapeHtml(A.distance)}" oninput="app.courseAfterSet('distance',this.value)"></div>` : ''}
      <button type="button" class="btn btn-primary" style="margin-top:18px;" onclick="app.courseAfterDecide()">Voir la décision</button>`;
  },
  // Calcule couleur + decision (fonction pure : n'ecrit rien).
  courseCompute(A, R, C){
    const sens = C.profil.sensible, n = C.niveau;
    const intens = A.zone==='aucune' ? 0 : A.intens;
    let couleur = 'vert';
    if(A.alertes.length || intens >= (sens?4:5)) couleur = 'rouge';
    else if(intens >= 3) couleur = 'orange';
    const incomplet = R.planifie && R.fin < R.planifie*0.75;
    let verts = C.vertsDeSuite||0, faciles = C.facilesDeSuite||0, oranges = C.orangesDeSuite||0;
    let action = 'repete', vers = n, prop = null, msg = '', titre = '';
    if(couleur==='rouge'){
      action = 'recule'; vers = Math.max(1, n-1); verts = faciles = oranges = 0;
      titre = n>1 ? 'On recule au niveau '+vers : 'On reste au niveau 1';
      msg = (A.alertes.length ? 'Un signal d’alerte ('+A.alertes.map(a=>COURSE_ALERTES.find(x=>x.k===a).l.toLowerCase()).join(', ')+') passe avant tout. ' : 'Douleur à '+intens+'/10 : au-dessus de ton seuil. ')
        + 'Prends quelques jours de repos avant de repartir. Si ça persiste, ou en cas de gonflement ou de douleur la nuit, consulte un médecin ou un kiné.';
    } else if(couleur==='orange'){
      verts = 0; faciles = 0; oranges += 1;
      titre = 'On répète le niveau '+n;
      msg = (A.effort==='facile' ? 'Tu l’as trouvée facile, mais la douleur prime : ' : '') + 'douleur à '+intens+'/10, on ne monte pas. Si elle a disparu demain matin, la prochaine sortie reste normale.';
      if(oranges>=2 && n>1){ prop = {type:'recul', vers:n-1}; msg += ' Deux sorties orange de suite : je te conseille de reculer d’un niveau.'; }
    } else if(incomplet){
      titre = 'Sortie écourtée : on garde le niveau '+n;
      msg = 'Tu n’as pas fait au moins les trois quarts de la séance, elle ne compte pas pour monter de niveau.';
    } else {
      oranges = 0; verts += 1; faciles = (A.effort==='facile' && A.parle) ? faciles+1 : 0;
      if(n>=COURSE_MAX){ titre = 'Tu es au dernier niveau'; msg = 'Objectif atteint : continue à courir 1 h en gardant un effort où tu peux parler.'; }
      else if(verts>=2){
        const g1 = this.courseGate(n+1);
        if(g1.bloque){ action = 'bloque'; verts = 2; titre = 'On garde le niveau '+n+' pour l’instant'; msg = 'Deux sorties vertes, mais la course continue du niveau '+(n+1)+' ne s’ouvre pas avant environ '+g1.semaines+' semaines depuis ton début (encore '+g1.jours+' jours). Tes tendons s’adaptent plus lentement que ton souffle.'; }
        else {
          action = 'monte'; vers = n+1; titre = 'Niveau suivant : '+vers; msg = 'Deux sorties vertes : tu montes d’un niveau.'; verts = faciles = 0;
          if(A.effort==='facile' && A.parle && (C.facilesDeSuite||0)+1>=2 && n+2<=COURSE_MAX && !this.courseGate(n+2).bloque){
            prop = {type:'saut', vers:n+2}; msg = 'Deux sorties faciles et sans douleur : tu peux aller plus vite que prévu.';
          }
        }
      } else {
        titre = 'On répète le niveau '+n; msg = 'Encore une sortie verte sur ce niveau pour monter.';
      }
    }
    const sugVit = (action==='repete' || action==='bloque') && couleur==='vert' && !incomplet && A.effort==='facile' && A.parle && R.lieu==='tapis';
    return {couleur, action, vers, prop, titre, msg, intens, incomplet:!!incomplet, verts, faciles, oranges, sugVit};
  },
  courseAfterDecide(){
    const A = this._ca, C = this.courseState(), R = C && C.enCours; if(!A||!R) return;
    A.res = this.courseCompute(A, R, C); A.step = 'result'; A.vitesse = false;
    this.courseAfterRender();
  },
  courseAfterRenderResult(){
    const A = this._ca, C = this.courseState(), R = C.enCours, r = A.res, box = document.getElementById('course-after-body');
    const lab = {vert:'VERT', orange:'ORANGE', rouge:'ROUGE'}[r.couleur];
    const p = r.prop;
    let btns = '';
    if(p && p.type==='saut') btns = `<div class="cr-note" style="margin-top:14px;">Passer directement au niveau ${p.vers} (en sautant le niveau ${r.vers}) ?<br><b>${escapeHtml(courseLevelTitle(p.vers))}</b></div>
      <button type="button" class="btn btn-primary" style="margin-top:10px;" onclick="app.courseAfterSave('prop')">Oui, niveau ${p.vers}</button>
      <button type="button" class="btn btn-secondary" style="margin-top:10px;" onclick="app.courseAfterSave('base')">Non, niveau ${r.vers} comme prévu</button>`;
    else if(p && p.type==='recul') btns = `<button type="button" class="btn btn-primary" style="margin-top:14px;" onclick="app.courseAfterSave('prop')">Reculer au niveau ${p.vers}</button>
      <button type="button" class="btn btn-secondary" style="margin-top:10px;" onclick="app.courseAfterSave('base')">Rester au niveau ${C.niveau}</button>`;
    else btns = `<button type="button" class="btn btn-primary" style="margin-top:14px;" onclick="app.courseAfterSave('base')">Enregistrer</button>`;
    box.innerHTML = `
      <div class="cr-verdict ${r.couleur}"><span class="cr-vp">${lab}</span>
        <div style="font-size:17px;font-weight:800;margin-top:8px;">${escapeHtml(r.titre)}</div>
        <div class="cr-note" style="color:var(--text);opacity:.85;">${escapeHtml(r.msg)}</div></div>
      ${r.sugVit ? `<button type="button" class="cr-opt ${A.vitesse?'on':''}" onclick="app.courseAfterSet('vitesse',${!A.vitesse})"><span class="dt"></span><span>Essayer +0,5 km/h en course (${courseFmtSpeed(C.tapis.course)} → ${courseFmtSpeed(C.tapis.course+0.5)})<small>Sortie facile sur un niveau où la durée n’augmente pas : le bon moment pour tester un peu plus vite.</small></span></button>` : ''}
      ${btns}
      <button type="button" class="btn btn-ghost" style="margin-top:6px;" onclick="app.courseAfterBack()">‹ Modifier mes réponses</button>`;
  },
  courseAfterBack(){ if(this._ca){ this._ca.step = 'form'; this.courseAfterRender(); } },
  courseAfterSave(choice){
    const A = this._ca, C = this.courseState(), R = C && C.enCours; if(!A||!R||!A.res) return;
    const r = A.res, avant = C.niveau;
    let apres = r.vers;
    if(choice==='prop' && r.prop) apres = r.prop.vers;
    else if(r.action==='recule') apres = r.vers;
    else if(r.action==='monte') apres = r.vers;
    else apres = C.niveau;
    const min = Math.max(1, Math.round(R.fin/60));
    const dist = parseFloat(String(A.distance||'').replace(',','.'));
    const L = {
      id: uid(), programmeId: FREE_CARDIO_PROGRAM_ID, seanceNumero: 1, date: R.date, notes: '',
      startedAt: R.start, endedAt: Date.now(), intensite: ({facile:4, juste:5, dur:7})[A.effort]||5, dureeMin: null, circuitAbdosDureeMin: null,
      exercices: [],
      cardio: {blocs:[{type:'course a pied', duree:min, distance:(isFinite(dist)&&dist>0&&dist<200)?dist:null}], ressenti:({facile:'facile', juste:'moyen', dur:'difficile'})[A.effort]||'moyen'},
      course: {niveau:R.niveau, lieu:R.lieu, tapis:R.lieu==='tapis'?R.tapis:null, planifieSec:R.planifie||null, realSec:R.fin,
        douleur:{zone:A.zone, sous:A.sous, intens:r.intens, quand:A.quand, alertes:A.alertes.slice()},
        effort:A.effort, parle:A.parle, couleur:r.couleur, action:r.action, lendemain:null, niveauAvant:avant, niveauApres:apres}
    };
    this.db.seances.push(L);
    C.sorties = C.sorties||[];
    C.sorties.push({id:L.id, date:R.date, niveau:R.niveau, lieu:R.lieu, min, couleur:r.couleur, zone:A.zone, intens:r.intens, lendemain:null, niveauAvant:avant, niveauApres:apres});
    if(C.sorties.length>60) C.sorties = C.sorties.slice(-60);
    const changed = apres!==avant;
    C.niveau = apres;
    if(changed){ C.vertsDeSuite = 0; C.facilesDeSuite = 0; C.orangesDeSuite = 0; }
    else { C.vertsDeSuite = r.verts; C.facilesDeSuite = r.faciles; C.orangesDeSuite = r.oranges; }
    if(A.vitesse && r.sugVit) C.tapis.course = Math.round((C.tapis.course+0.5)*10)/10;
    C.enCours = null;
    this._ca = null;
    saveDBOrWarn(this.db);
    Sheets.close('course-after-overlay');
    if(nav.stack[nav.stack.length-1]==='view-course-run') nav.back();
    this.courseRender(); this.courseRenderCard();
    toast(changed ? 'Sortie enregistrée · niveau '+apres : 'Sortie enregistrée');
  },

  /* ---------- suivi du lendemain ---------- */
  courseLendemain(id, rep){
    const C = this.courseState(); if(!C) return;
    const s = (C.sorties||[]).find(x=>x.id===id); if(!s) return;
    s.lendemain = rep;
    const L = (this.db.seances||[]).find(x=>x.id===id);
    if(L && L.course) L.course.lendemain = rep;
    if(rep!=='plus' && s.couleur==='vert'){
      s.couleur = 'orange'; if(L && L.course) L.course.couleur = 'orange';
      if(C.niveau===s.niveauApres && s.niveauApres>s.niveauAvant) C.niveau = s.niveauAvant;
      C.vertsDeSuite = 0; C.facilesDeSuite = 0;
      toast('Douleur encore présente : on répète le niveau '+C.niveau);
    } else if(rep==='pire'){
      toast('Douleur pire : repos conseillé quelques jours, consulte si ça persiste');
    }
    saveDBOrWarn(this.db);
    this.courseRender(); this.courseRenderCard();
  }
});
// La carte Sport affiche le niveau courant : on l'actualise a chaque rendu de l'ecran Sport.
(function(){
  const _rs = app.renderSport;
  app.renderSport = function(){ _rs.apply(this, arguments); try{ this.courseRenderCard(); }catch(e){} };
  document.addEventListener('visibilitychange', ()=>{
    if(document.visibilityState==='visible'){
      const C = app.courseState && app.courseState();
      if(C && C.enCours && C.enCours.fin==null && app._courseInt){ app._courseWakeLock(true); app._courseTick(); }
    }
  });
})();



/* ===== NUTRITION : pages Favoris et Mes plats ===== */
const _platLegacyFill = app.addAlimentFromPlatPerso;
const _platLegacyChips = app.renderPortionChips;
const _platLegacyBuilder = app.renderPlatBuilder;
const _platLegacyRecalc = app.recalcFromQuantite;
// ---- Rendement de cuisson (poids cuit / poids cru) ----
// Plat mijote / gratine : les jus de viande et de legumes RESTENT dans le plat (seule l'evaporation
// compte : viande ~x0,9, pas x0,75 comme a la poele). Valeurs moyennes usuelles : pates ~x2,2, riz
// ~x2,5... estimation a quelques % pres, suffisante pour ramener des grammes manges en ratio du plat.
// Coefficient par TYPE d'aliment, a appliquer quand l'aliment est cru / sec.
function yieldForType(t){
  if(/pâtes|pates|spaghetti|tagliatelle|macaroni|penne|fusilli|coquillette|vermicelle|nouille|lasagne/.test(t)) return 2.2;
  if(/\briz\b/.test(t)) return 2.5;
  if(/semoule|couscous|boulgour|bulgur|\bblé\b/.test(t)) return 2.3;
  if(/quinoa|millet|sarrasin|amarante|épeautre|orge/.test(t)) return 2.7;
  if(/haricot vert|haricots verts/.test(t)) return 0.95;
  if(/lentille|pois chiche|haricot|fève|pois cassé|flageolet/.test(t)) return 2.4;
  if(/épinard|champignon|oseille/.test(t)) return 0.8;
  if(/viande|bœuf|boeuf|porc|veau|agneau|poulet|dinde|canard|lapin|steak|haché|saucisse|lardon|bacon|volaille|merguez|chipolata|escalope/.test(t)) return 0.9;
  if(/poisson|saumon|cabillaud|thon|colin|merlu|truite|crevette|moule|lieu|dorade|bar\b/.test(t)) return 0.95;
  if(/courgette|aubergine|poivron|oignon|tomate|poireau|chou|brocoli|\bail\b|blette|endive|fenouil/.test(t)) return 0.95;
  if(/œuf|oeuf/.test(t)) return 0.95;
  return 1;
}
const _COOKED_WORDS = /cuit|cuite|cuits|cuites|précuit|precuit|cuisiné|cuisine|micro-?ondes?|express|conserve|boîte|boite|appertis|grillé|grille|rôti|roti|poêlé|braisé|bouilli|vapeur/;
const _DRY_STARCH = /pâtes|pates|spaghetti|tagliatelle|macaroni|penne|fusilli|coquillette|vermicelle|nouille|\briz\b|semoule|couscous|boulgour|bulgur|quinoa|millet|sarrasin|épeautre|orge|lentille|pois chiche|pois cassé|flageolet|haricot|fève/;
const _MEAT_RAW_SOLD = /lardon|saucisse|merguez|chipolata|steak|haché|hache|escalope|filet de (poulet|dinde|porc)|viande|côte|cote|bacon/;
const _MEAT_NOT_RAW = /knack|strasbourg|francfort|saucisson|chorizo|jambon|blanc de poulet|tranche|sec\b|séché|seche|végétal|vegetal|vegan|végé/;
// Etat de l'ingredient : true si cru / sec (donc a convertir en poids cuit).
// Ordre : choix manuel > "cru" dans le nom > produit sec (feculent/legumineuse a forte densite
// energetique, typique des produits scannes) > viande vendue a cuire (lardons, saucisses fraiches...).
function ingEstCru(ing){
  if(ing.etat==='cru') return true;
  if(ing.etat==='cuit') return false;
  const n = String(ing.nom||'').toLowerCase();
  const txt = n+' '+String(ing.cats||'').toLowerCase().replace(/en:|fr:/g,' ').replace(/-/g,' ');
  if(/\b(cru|crue|crus|crues)\b/.test(n) || /à cuire|a cuire/.test(n)) return true;
  if(_COOKED_WORDS.test(txt)) return false;
  const kcal = ing.per100g && Number(ing.per100g.cal);
  if(_DRY_STARCH.test(txt) && (/dried|dehydrated|dry\b/.test(txt) || (kcal && kcal>=250))) return true;
  if(_MEAT_RAW_SOLD.test(n) && !_MEAT_NOT_RAW.test(n)) return true;
  return false;
}
// Rendement applique a un ingredient (1 si deja cuit / pret a manger).
function ingYield(ing){
  if(!ingEstCru(ing)) return 1;
  return yieldForType((String(ing.nom||'')+' '+String(ing.cats||'')).toLowerCase().replace(/en:|fr:/g,' ').replace(/-/g,' '));
}
// Eau ajoutee en ingredient (eau du robinet, minerale...) : compte dans le poids du plat, mais
// l'eau ABSORBEE par les ingredients crus (lentilles, pates, riz... deja convertis en poids cuit
// par cookYield) est deduite pour ne pas la compter deux fois.
function isEauIngredient(nom){
  return /^eau(?! de vie| de coco| aromatis| gazeuse aromatis| tonique| vitamin)/i.test(String(nom||'').trim());
}
function platPoidsEstime(ings){
  let w = 0, eau = 0, absorbee = 0;
  (ings||[]).forEach(i=>{
    const q = Number(i.quantite)||0;
    if(isEauIngredient(i.nom)){ eau += q; return; }
    const y = ingYield(i);
    w += q*y;
    if(y>1) absorbee += q*(y-1);
  });
  // Eau non absorbee : une partie s'evapore pendant la cuisson (hypothese : 40 %), le reste fait la sauce.
  return w + Math.max(0, eau - absorbee) * 0.6;
}
// Poids total d'un plat : poids saisi a la main, sinon estimation depuis les ingredients.
function platPoids(p){
  if(p && p.poidsManuel && p.poidsTotal>0) return p.poidsTotal;
  if(p && p.ingredients && p.ingredients.length) return platPoidsEstime(p.ingredients);
  return (p && p.poidsTotal>0) ? p.poidsTotal : 0;
}
Object.assign(app,{
  _fmtMacros(o){
    return Math.round(o.cal)||0 ? ((Math.round(o.cal)||0)+' kcal · P '+(Math.round((o.prot||0)*10)/10)+' · G '+(Math.round((o.gluc||0)*10)/10)+' · L '+(Math.round((o.lip||0)*10)/10)) : ((Math.round(o.cal)||0)+' kcal');
  },
  /* --- boutons de l'ecran d'ajout + liste de la page Favoris --- */
  renderFavoris(){
    const favs = this.db.alimentsFavoris || [];
    const n = favs.length;
    const c = document.getElementById('nutri-duo-fav-n'); if(c) c.textContent = n ? n+' aliment'+(n>1?'s':'') : 'Aucun pour l’instant';
    const wrap = document.getElementById('nutri-fav-liste'); if(!wrap) return;
    if(!n){ wrap.innerHTML = '<p class="empty">Aucun favori pour l’instant.<br>Ajoutes-en un avec le bouton ci-dessus, ou coche « Enregistrer comme aliment favori » en ajoutant un aliment.</p>'; return; }
    const sorted = favs.slice().sort((a,b)=>String(a.nom).localeCompare(String(b.nom),'fr'));
    wrap.innerHTML = '<div class="card">'+sorted.map(f=>`
      <div class="list-row">
        <div class="meta" style="cursor:pointer" onclick="app.useFavori('${f.id}')"><div class="t1">${escapeHtml(f.nom)}</div><div class="t2">${this._fmtMacros(f)}${f.portion?' · '+escapeHtml(f.portion):''}</div></div>
        <button class="icon-btn" title="Modifier ce favori" onclick="event.stopPropagation(); app.openFavForm('${f.id}')">${SVG_EDIT}</button>
        <button class="icon-btn" title="Retirer ce favori" onclick="event.stopPropagation(); app.deleteFavori('${f.id}')">${SVG_TRASH}</button>
      </div>`).join('')+'</div>';
  },
  renderPlatsPerso(){
    const plats = this.db.platsPerso || [];
    const n = plats.length;
    const c = document.getElementById('nutri-duo-plats-n'); if(c) c.textContent = n ? n+' plat'+(n>1?'s':'') : 'Aucun pour l’instant';
    const wrap = document.getElementById('nutri-plats-liste'); if(!wrap) return;
    if(!n){ wrap.innerHTML = '<p class="empty">Aucun plat pour l’instant.<br>Crée-en un en cumulant plusieurs ingrédients (ex : lasagnes maison).</p>'; return; }
    const sorted = plats.slice().sort((a,b)=>String(a.nom).localeCompare(String(b.nom),'fr'));
    wrap.innerHTML = '<div class="card">'+sorted.map(p=>{
      const k = (p.ingredients||[]).length;
      return `
      <div class="list-row">
        <div class="meta" style="cursor:pointer" onclick="app.usePlat('${p.id}')"><div class="t1">${escapeHtml(p.nom)}</div><div class="t2">${platPoids(p)>0 ? Math.round(platPoids(p))+' g · '+Math.round(p.cal/platPoids(p)*100)+' kcal/100 g' : Math.round(p.cal)+' kcal'} · ${k} ingrédient${k>1?'s':''}</div></div>
        <button class="icon-btn" title="Modifier ce plat" onclick="event.stopPropagation(); app.openPlatBuilder('${p.id}')">${SVG_EDIT}</button>
        <button class="icon-btn" title="Supprimer ce plat" onclick="event.stopPropagation(); app.deletePlatPerso('${p.id}')">${SVG_TRASH}</button>
      </div>`;}).join('')+'</div>';
  },
  openFavoris(){ this.renderFavoris(); nav.push('view-nutri-favoris'); },
  openPlats(){ this.renderPlatsPerso(); nav.push('view-nutri-plats'); },
  useFavori(id){ nav.back(); this.addAlimentFromFavori(id); },
  usePlat(id){ nav.back(); this.addAlimentFromPlatPerso(id); },

  /* --- feuille Ajouter / Modifier un favori --- */
  openFavForm(id){
    const f = id ? (this.db.alimentsFavoris||[]).find(x=>x.id===id) : null;
    if(id && !f) return;
    this._ff = { id: f ? f.id : null, product100g: f && f.product100g ? JSON.parse(JSON.stringify(f.product100g)) : null };
    document.getElementById('ff-title').textContent = f ? 'Modifier le favori' : 'Nouveau favori';
    document.getElementById('ff-search').value = '';
    document.getElementById('ff-res').innerHTML = '';
    const set=(k,v)=>{ document.getElementById('ff-'+k).value = (v==null?'':v); };
    set('nom', f?f.nom:''); set('cal', f?f.cal:''); set('prot', f?f.prot:''); set('gluc', f?f.gluc:''); set('lip', f?f.lip:''); set('portion', f?f.portion:'');
    const wrap = document.getElementById('ff-qte-wrap');
    if(this._ff.product100g){ wrap.style.display='block'; set('qte', f.quantite!=null?f.quantite:''); } else { wrap.style.display='none'; set('qte',''); }
    Sheets.open('fav-form-overlay');
  },
  closeFavForm(){ Sheets.close('fav-form-overlay'); this._ff = null; },
  ffSearch(){
    const q = document.getElementById('ff-search').value.trim();
    const wrap = document.getElementById('ff-res');
    if(q.length < 2){ wrap.innerHTML=''; return; }
    const norm = s => s.toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
    const nq = norm(q), qt = nq.split(' ').filter(Boolean), sc = [];
    FOOD_DB.forEach(f=>{ const nf = norm(f.nom), nfa = f.alias ? nf+' '+norm(f.alias.join(' ')) : nf; if(!qt.every(t=>nfa.includes(t))) return; sc.push({f, s: nf.startsWith(nq)?0:(nf.split(' ')[0]===qt[0]?1:2), len:nf.length}); });
    sc.sort((a,b)=>a.s-b.s||a.len-b.len);
    const m = sc.slice(0,6).map(x=>x.f); this._ffMatches = m;
    if(!m.length){ wrap.innerHTML='<p class="empty" style="margin:6px 0;padding:8px;">Aucun résultat. Saisis les valeurs à la main ci-dessous.</p>'; return; }
    wrap.innerHTML = '<div class="card" style="margin-bottom:12px;">'+m.map((f,i)=>{
      const sub = f.portionG ? Math.round(f.kcal*f.portionG/100)+' kcal (portion '+f.portionG+' g)' : Math.round(f.kcal)+' kcal /100g';
      return `<div class="list-row" style="cursor:pointer" onclick="app.ffPick(${i})">${foodCategoryIconHTML(f.nom)}<div class="meta"><div class="t1">${escapeHtml(f.nom)}</div><div class="t2">${sub}</div></div><div class="chev">›</div></div>`;
    }).join('')+'</div>';
  },
  ffPick(i){
    const f = this._ffMatches && this._ffMatches[i]; if(!f || !this._ff) return;
    this._ff.product100g = { cal:f.kcal, prot:f.prot, gluc:f.gluc, lip:f.lip, portionG:f.portionG||null,
      sucres:f.sucres!=null?f.sucres:null, agSatures:f.agSatures!=null?f.agSatures:null, fibres:f.fibres!=null?f.fibres:null, sel:f.sel!=null?f.sel:null };
    document.getElementById('ff-nom').value = f.nom;
    document.getElementById('ff-qte-wrap').style.display = 'block';
    const pr = foodPortionPresets(f.nom, null);
    document.getElementById('ff-qte').value = f.portionG ? f.portionG : (pr.length ? (pr[1]||pr[0]).g : 100);
    document.getElementById('ff-search').value = '';
    document.getElementById('ff-res').innerHTML = '';
    this.ffRecalc();
  },
  ffRecalc(){
    const F = this._ff; if(!F || !F.product100g) return;
    const q = parseFloat(document.getElementById('ff-qte').value); if(!q) return;
    const p = F.product100g, f = q/100, sx = ffSauceData(p.sauces);
    document.getElementById('ff-cal').value = Math.round((p.cal||0)*f + sx.cal);
    document.getElementById('ff-prot').value = Math.round(((p.prot||0)*f + sx.prot)*10)/10;
    document.getElementById('ff-gluc').value = Math.round(((p.gluc||0)*f + sx.gluc)*10)/10;
    document.getElementById('ff-lip').value = Math.round(((p.lip||0)*f + sx.lip)*10)/10;
    document.getElementById('ff-portion').value = q+' g' + (sx.n ? ' + sauce '+sx.parts.join(', ') : '');
  },
  // Saisie manuelle des macros : on abandonne le lien avec la base /100 g
  // (sinon la reprise du favori ecraserait les valeurs corrigees a la main).
  ffManual(){
    if(this._ff && this._ff.product100g){ this._ff.product100g = null; document.getElementById('ff-qte-wrap').style.display = 'none'; }
  },
  ffSave(){
    const F = this._ff; if(!F) return;
    const nom = document.getElementById('ff-nom').value.trim();
    if(!nom){ toast('Indique un nom'); return; }
    const num = k => parseFloat(document.getElementById('ff-'+k).value)||0;
    const product100g = F.product100g || null;
    const quantite = product100g ? (parseFloat(document.getElementById('ff-qte').value)||null) : null;
    const rec = { nom, cal:num('cal'), prot:num('prot'), gluc:num('gluc'), lip:num('lip'), portion:document.getElementById('ff-portion').value.trim(), product100g, quantite };
    const prev = this.db.alimentsFavoris;
    if(F.id){
      this.db.alimentsFavoris = prev.map(x=>x.id===F.id ? Object.assign({}, x, rec) : x);
    } else {
      this.db.alimentsFavoris = prev.concat([Object.assign({id:uid()}, rec)]);
    }
    if(!saveDBOrWarn(this.db)){ this.db.alimentsFavoris = prev; return; }
    toast(F.id ? 'Favori modifié ✅' : 'Favori ajouté ✅');
    this.closeFavForm();
    this.renderFavoris();
  },

  /* --- plats : creation + modification --- */
  openPlatBuilder(editId){
    const p = editId ? (this.db.platsPerso||[]).find(x=>x.id===editId) : null;
    this._platBuilder = { ingredients: [], editId: p ? p.id : null };
    if(p){
      // Ingredients : valeurs /100 g memorisees si presentes, sinon retrouvees dans la
      // base ; pour les anciens plats dont un ingredient n'est plus retrouvable, on
      // repartit le reste du total du plat (les totaux restent identiques tant qu'on
      // ne change rien).
      const ings = (p.ingredients||[]).map(i=>{
        let per = i.per100g || null;
        if(!per){ const f = foodDbByName(i.nom); if(f) per = {cal:f.kcal||0, prot:f.prot||0, gluc:f.gluc||0, lip:f.lip||0}; }
        return {nom:i.nom, quantite:i.quantite||0, per100g:per, etat:i.etat, cats:i.cats};
      });
      const known = ings.filter(i=>i.per100g), unk = ings.filter(i=>!i.per100g);
      if(unk.length){
        const sum = {cal:0,prot:0,gluc:0,lip:0};
        known.forEach(i=>{ const f=i.quantite/100; ['cal','prot','gluc','lip'].forEach(k=>sum[k]+=i.per100g[k]*f); });
        const qtot = unk.reduce((a,i)=>a+i.quantite,0);
        unk.forEach(i=>{
          const share = qtot>0 ? i.quantite/qtot : 1/unk.length;
          const per = {}; ['cal','prot','gluc','lip'].forEach(k=>{ const rest=Math.max(0,(p[k]||0)-sum[k])*share; per[k] = i.quantite>0 ? rest/i.quantite*100 : 0; });
          i.per100g = per;
        });
      }
      this._platBuilder.ingredients = ings;
    }
    document.getElementById('plat-nom').value = p ? p.nom : '';
    document.getElementById('plat-poids').value = (p && p.poidsManuel && p.poidsTotal>0) ? p.poidsTotal : '';
    document.getElementById('plat-parts').value = (p && p.parts) ? p.parts : '';
    document.getElementById('plat-ing-search').value = '';
    document.getElementById('plat-ing-results').innerHTML = '';
    document.getElementById('plat-scan-zone').style.display = 'none';
    document.getElementById('plat-title').textContent = p ? 'Modifier le plat' : 'Créer un plat';
    document.getElementById('plat-save-btn').textContent = p ? 'Enregistrer les modifications' : 'Enregistrer le plat';
    this.renderPlatBuilder();
    nav.push('view-nutri-plat-new');
  },
  savePlatPerso(){
    const nom = document.getElementById('plat-nom').value.trim();
    const ings = (this._platBuilder && this._platBuilder.ingredients) || [];
    if(!nom){ toast('Indique un nom pour ce plat'); return; }
    if(!ings.length){ toast('Ajoute au moins un ingrédient'); return; }
    const t = this.platBuilderTotals();
    const editId = this._platBuilder.editId;
    const rec = {
      nom,
      cal: Math.round(t.cal), prot: Math.round(t.prot*10)/10, gluc: Math.round(t.gluc*10)/10, lip: Math.round(t.lip*10)/10,
      portion: ings.length+' ingrédient'+(ings.length>1?'s':''),
      ingredients: ings.map(i=>({nom:i.nom, quantite:i.quantite, per100g:i.per100g, etat:i.etat||undefined, cats:i.cats||undefined})),
    };
    const somme = platPoidsEstime(ings);
    const saisi = parseFloat(document.getElementById('plat-poids').value)||0;
    rec.poidsManuel = saisi>0;
    rec.poidsTotal = Math.round((saisi>0 ? saisi : somme)*10)/10;
    const parts = parseInt(document.getElementById('plat-parts').value,10);
    rec.parts = parts>1 ? parts : null;
    const prev = this.db.platsPerso;
    this.db.platsPerso = editId ? prev.map(x=>x.id===editId ? Object.assign({}, x, rec) : x) : prev.concat([Object.assign({id:uid()}, rec)]);
    if(!saveDBOrWarn(this.db)){ this.db.platsPerso = prev; return; }
    toast(editId ? 'Plat modifié ✅' : 'Plat enregistré ✅');
    this.renderPlatsPerso();
    nav.back();
  },

  /* --- reprise d'un plat : on saisit les grammes manges, le ratio se fait seul --- */
  addAlimentFromPlatPerso(platId){
    const p = this.db.platsPerso.find(x=>x.id===platId);
    if(!p || !this._nutriAdd) return;
    const W = platPoids(p);
    if(!(W>0)) return _platLegacyFill.call(this, platId);
    this._nutriAdd.product100g = { cal:p.cal/W*100, prot:(p.prot||0)/W*100, gluc:(p.gluc||0)/W*100, lip:(p.lip||0)/W*100, portionG:null, platW:W, platParts:p.parts||null, platManuel:!!p.poidsManuel };
    document.getElementById('nutri-add-nom').value = p.nom;
    document.getElementById('nutri-db-search').value = '';
    document.getElementById('nutri-db-results').innerHTML = '';
    document.getElementById('nutri-db-online-results').innerHTML = '';
    document.getElementById('nutri-db-online-zone').style.display = 'none';
    document.getElementById('nutri-add-quantite-wrap').style.display = 'block';
    document.getElementById('nutri-add-quantite').value = Math.round(W);
    this._nutriAdd.platHint = "Le plat entier pèse ≈ "+Math.round(W)+" g"+(p.poidsManuel?"":" (estimé)")+" : indique les grammes que tu as mangés, les calories et macros se calculent seuls.";
    document.getElementById('nutri-add-hint').textContent = this._nutriAdd.platHint;
    this.recalcFromQuantite();
  },
  // Pastilles de portion pour un plat : entier, moitie, tiers, quart.
  renderPortionChips(){
    _platLegacyChips.call(this);
    const ctx = this._nutriAdd, W = ctx && ctx.product100g && ctx.product100g.platW;
    const box = document.getElementById('nutri-add-chips');
    if(!W || !box) return;
    const q = parseFloat(document.getElementById('nutri-add-quantite').value);
    const N = ctx.product100g.platParts;
    const opts = N ? [['Entier',1],['1 part',1/N],['2 parts',2/N],['½ part',1/(2*N)]] : [['Entier',1],['½',1/2],['⅓',1/3],['¼',1/4]];
    box.innerHTML = opts.map(([l,f])=>{ const g=Math.round(W*f); return `<button type="button" class="pchip${q===g?' on':''}" onclick="app.setPortionG(${g})">${l} · ${g} g</button>`; }).join('');
  },
  // Apres chaque recalcul : si le poids du plat est ESTIME (pas pese), on affiche la fourchette
  // de calories correspondant a +/-15 % sur ce poids. Pas de fourchette si la quantite est un
  // nombre entier (ou demi) de parts : dans ce cas le resultat est exact.
  recalcFromQuantite(){
    _platLegacyRecalc.call(this);
    const ctx = this._nutriAdd, p = ctx && ctx.product100g;
    if(!p || !p.platW || !ctx.platHint) return;
    const hint = document.getElementById('nutri-add-hint');
    const q = parseFloat(document.getElementById('nutri-add-quantite').value);
    const cal = parseFloat(document.getElementById('nutri-add-cal').value);
    let txt = ctx.platHint;
    if(!p.platManuel && q>0 && cal>0){
      const nb = p.platParts ? q/(p.platW/p.platParts) : 0;
      const exact = p.platParts && Math.abs(nb*2-Math.round(nb*2))<0.02;
      const entier = Math.abs(q-p.platW)<1;
      if(!exact && !entier) txt += " Fourchette : "+Math.round(cal/1.15)+" à "+Math.round(cal/0.85)+" kcal (le poids du plat est estimé à ±15 %).";
    }
    if(hint) hint.textContent = txt;
  },
  renderPlatBuilder(){
    _platLegacyBuilder.call(this);
    this.renderPlatRatio();
  },
  togglePlatEtat(idx){
    const ing = this._platBuilder && this._platBuilder.ingredients[idx]; if(!ing) return;
    ing.etat = ingEstCru(ing) ? 'cuit' : 'cru';
    this.renderPlatBuilder();
  },
  renderPlatRatio(){
    const ings = (this._platBuilder && this._platBuilder.ingredients) || [];
    const est = platPoidsEstime(ings);
    const inp = document.getElementById('plat-poids'); if(!inp) return;
    inp.placeholder = est>0 ? 'Estimé : '+Math.round(est) : '';
    // indication cru -> cuit sous chaque ingredient converti
    const rows = document.querySelectorAll('#plat-ing-liste .list-row');
    ings.forEach((ing,idx)=>{
      const t2 = rows[idx] && rows[idx].querySelector('.t2'); if(!t2) return;
      const q = Number(ing.quantite)||0;
      let extra = '';
      if(isEauIngredient(ing.nom)) extra = ' · eau absorbée déduite, 40 % du reste évaporé';
      else {
        const raw = ingEstCru(ing);
        const type = yieldForType((String(ing.nom||'')+' '+String(ing.cats||'')).toLowerCase().replace(/en:|fr:/g,' ').replace(/-/g,' '));
        if(type!==1){
          extra = ' · <button type="button" class="etat-chip" onclick="app.togglePlatEtat('+idx+')">'+(raw ? 'cru ≈ '+Math.round(q*type)+' g cuit' : 'déjà cuit')+' ⇄</button>';
        }
      }
      t2.innerHTML = Math.round(ing.per100g.cal*q/100)+' kcal'+extra;
    });
    const manuel = parseFloat(inp.value)>0;
    const W = manuel ? parseFloat(inp.value) : est;
    const t = this.platBuilderTotals();
    const note = document.getElementById('plat-estim'); 
    if(note) note.textContent = W>0 ? ('Poids du plat fini : ≈ '+Math.round(W)+' g'+(manuel?' (saisi)':' (estimé depuis tes ingrédients)')) : '';
    const el = document.getElementById('plat-ratio'); if(!el) return;
    el.textContent = W>0 ? ('Soit '+Math.round(t.cal/W*100)+' kcal pour 100 g de plat · P '+(Math.round(t.prot/W*1000)/10)+' · G '+(Math.round(t.gluc/W*1000)/10)+' · L '+(Math.round(t.lip/W*1000)/10)+' g') : '';
  }
});
;(window.IRON_LOADED=window.IRON_LOADED||{})['app.js']='de509e3844';
