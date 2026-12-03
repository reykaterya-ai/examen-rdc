import type {
  AppSettings,
  CourseSubject,
  ExamAttempt,
  PastExamSession,
  PaymentRecord,
  Question,
  StudentUser,
} from '../types/exetat.ts';
import { EXTRA_SEED_COURSES, EXTRA_SEED_QUESTIONS } from './seedCatalogExtra.ts';

export const SEED_SETTINGS: AppSettings = {
  usdToCdf: 2500,
  subscriptionUsd: 2,
  subscriptionDurationDays: 30,
  updatedAt: '2026-11-29T08:00:00.000Z',
};

export const SEED_COURSES: CourseSubject[] = [
  {
    id: 'maths',
    title: 'Mathématiques',
    option: 'Scientifique',
    shortDescription:
      'Nombres complexes, intégrales, probabilités et analyse réelle conformes au programme national EPSP.',
    estimatedSizeKb: 48,
    chapters: [
      {
        id: 'maths-ch1',
        number: 1,
        title: 'Nombres Complexes et Forme Trigonométrique',
        durationMinutes: 18,
        isFreePreview: true,
        videoDurationLabel: '3 min 15 s',
        videoSlides: [
          {
            title: '1. Forme algébrique et module',
            durationSec: 45,
            visualFormula: 'z = a + bi   |   |z| = √(a² + b²)',
            bulletPoints: [
              'Un nombre complexe s’écrit z = a + bi avec i² = -1.',
              'Le conjugué est z̄ = a - bi ; le produit z·z̄ = a² + b².',
              'Le module |z| mesure la distance OM dans le plan complexe.',
            ],
            narration:
              "À l'Examen d'État, la première étape consiste toujours à calculer le module r = racine carrée de a carré plus b carré avant d'identifier l'argument thêta.",
          },
          {
            title: '2. Forme trigonométrique et formule de Moivre',
            durationSec: 50,
            visualFormula: 'z = r(cos θ + i sin θ)  ⇒  zⁿ = rⁿ(cos nθ + i sin nθ)',
            bulletPoints: [
              'cos θ = a / r et sin θ = b / r permettent de trouver l’argument principal θ.',
              'La formule de Moivre simplifie le calcul des puissances élevées zⁿ.',
              'Très fréquent dans les items de Math-Physique et Commerciale.',
            ],
            narration:
              "Grâce à la formule de Moivre, élever un complexe à la puissance n revient à élever son module à la puissance n et à multiplier son argument par n.",
          },
          {
            title: '3. Racines n-ièmes et résolution dans ℂ',
            durationSec: 45,
            visualFormula: 'Δ = b² - 4ac < 0  ⇒  z = (-b ± i√|Δ|) / 2a',
            bulletPoints: [
              'Si le discriminant Δ est négatif, l’équation du 2e degré admet deux racines complexes conjuguées.',
              'Les racines n-ièmes forment un polygone régulier inscrit dans le cercle de rayon ⁿ√r.',
            ],
            narration:
              'Pour toute équation du second degré à coefficients réels avec delta négatif, remplacez simplement le signe moins sous la racine par i.',
          },
        ],
        lessonText: [
          "L'ensemble des nombres complexes ℂ prolonge ℝ en introduisant le nombre imaginaire i tel que i² = -1. Tout nombre complexe z s'écrit de manière unique sous la forme algébrique z = a + bi, où a = Re(z) est la partie réelle et b = Im(z) est la partie imaginaire.",
          "Dans le plan muni d'un repère orthonormé (O, u⃗, v⃗), le point M(a, b) est l'image de z. Le module de z est la longueur OM = |z| = √(a² + b²). L'argument θ = arg(z) vérifie cos θ = a/|z| et sin θ = b/|z|.",
          "Pour passer aux puissances et aux racines à l'Exetat, on privilégie la forme trigonométrique z = r(cos θ + i sin θ) ou exponentielle z = r·e^(iθ). Le produit multiplie les modules et additionne les arguments : arg(z₁·z₂) = arg(z₁) + arg(z₂) [2π].",
        ],
        summaryPoints: [
          'i² = -1, i³ = -i, i⁴ = 1.',
          'Module : |z| = √(a² + b²) et |z₁ / z₂| = |z₁| / |z₂|.',
          'Formule de Moivre : [r(cos θ + i sin θ)]ⁿ = rⁿ(cos nθ + i sin nθ).',
          'Équation az² + bz + c = 0 avec Δ < 0 : z₁,₂ = (-b ± i√(-Δ)) / (2a).',
        ],
        exercises: [
          {
            id: 'maths-ch1-ex1',
            question: 'Calculer le module et un argument de z = 1 + i√3.',
            hint: 'Calculez d’abord r = √(1² + (√3)²), puis identifiez cos θ et sin θ.',
            solution:
              'r = √(1 + 3) = √4 = 2. cos θ = 1/2 et sin θ = √3/2, donc θ = π/3 rad (ou 60°). Ainsi z = 2(cos π/3 + i sin π/3).',
          },
          {
            id: 'maths-ch1-ex2',
            question: 'Résoudre dans ℂ l’équation z² - 2z + 5 = 0.',
            hint: 'Calculez Δ = (-2)² - 4(1)(5).',
            solution:
              'Δ = 4 - 20 = -16 = (4i)². Les solutions sont z₁ = (2 - 4i)/2 = 1 - 2i et z₂ = 1 + 2i.',
          },
        ],
      },
      {
        id: 'maths-ch2',
        number: 2,
        title: 'Primitives et Calcul Intégral',
        durationMinutes: 22,
        isFreePreview: false,
        videoDurationLabel: '3 min 40 s',
        videoSlides: [
          {
            title: '1. Primitives usuelles à connaître par cœur',
            durationSec: 50,
            visualFormula: '∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C   (n ≠ -1)',
            bulletPoints: [
              'La primitive de u’/u est ln|u| + C.',
              'La primitive de u’·eᵘ est eᵘ + C.',
              'La primitive de cos(ax+b) est (1/a)sin(ax+b) + C.',
            ],
            narration:
              "Vérifiez toujours votre primitive en la dérivant mentalement : si la dérivée redonne la fonction de départ, votre calcul est juste.",
          },
          {
            title: '2. Intégrale définie et intégration par parties',
            durationSec: 55,
            visualFormula: '∫ₐᵇ u·v’ dx = [u·v]ₐᵇ - ∫ₐᵇ u’·v dx',
            bulletPoints: [
              'Théorème fondamental : ∫ₐᵇ f(x)dx = F(b) - F(a).',
              'Utilisez l’intégration par parties pour les produits polynôme × exponentielle ou polynôme × ln(x).',
            ],
            narration:
              "Pour choisir u dans l'intégration par parties, retenez l'ordre de priorité ALPES : Arcsin, Logarithme, Polynôme, Exponentielle, Sinus.",
          },
        ],
        lessonText: [
          "Une fonction F est une primitive de f sur un intervalle I si F est dérivable sur I et F'(x) = f(x) pour tout x ∈ I. Si f est continue sur [a, b], l'intégrale définie vaut ∫ₐᵇ f(x)dx = F(b) - F(a).",
          "Géométriquement, lorsque f(x) ≥ 0 sur [a, b], ∫ₐᵇ f(x)dx représente l'aire du domaine délimité par la courbe de f, l'axe des abscisses et les droites x = a et x = b (en unités d'aire).",
          "L'intégration par parties découle de la dérivée d'un produit : (uv)' = u'v + uv'. Elle est incontournable pour calculer ∫ x·eˣ dx ou ∫ ln(x) dx.",
        ],
        summaryPoints: [
          '∫₁ˣ (1/t) dt = ln(x) pour x > 0.',
          'Linéarité : ∫ (αf + βg) = α∫f + β∫g.',
          'Relation de Chasles : ∫ₐᶜ f = ∫ₐᵇ f + ∫ᵇᶜ f.',
        ],
        exercises: [
          {
            id: 'maths-ch2-ex1',
            question: 'Calculer I = ∫₀¹ (3x² + 2x) dx.',
            hint: 'Trouvez une primitive F(x) de 3x² + 2x puis calculez F(1) - F(0).',
            solution: 'F(x) = x³ + x². Donc I = (1³ + 1²) - (0 + 0) = 2.',
          },
        ],
      },
      {
        id: 'maths-ch3',
        number: 3,
        title: 'Probabilités Conditionnelles et Loi Binomiale',
        durationMinutes: 16,
        isFreePreview: false,
        videoDurationLabel: '2 min 50 s',
        videoSlides: [
          {
            title: '1. Probabilité conditionnelle P(A|B)',
            durationSec: 45,
            visualFormula: 'P_B(A) = P(A ∩ B) / P(B)',
            bulletPoints: [
              'Deux événements A et B sont indépendants si P(A ∩ B) = P(A)·P(B).',
              'Formule des probabilités totales : utile avec les arbres pondérés.',
            ],
            narration:
              "Dessinez toujours un arbre pondéré propre au brouillon : la somme des probabilités partant d'un même nœud vaut toujours 1.",
          },
          {
            title: '2. Schéma de Bernoulli et Loi Binomiale B(n, p)',
            durationSec: 45,
            visualFormula: 'P(X = k) = C(n, k) · pᵏ · (1 - p)ⁿ⁻ᵏ',
            bulletPoints: [
              'Espérance mathématique : E(X) = n·p.',
              'Variance : V(X) = n·p·(1 - p).',
            ],
            narration:
              'La loi binomiale s’applique dès qu’on répète n fois de manière indépendante une épreuve à deux issues : succès ou échec.',
          },
        ],
        lessonText: [
          "Lorsqu'on dispose d'une information préalable (événement B réalisé avec P(B) > 0), la probabilité que A se réalise sachant B est P_B(A) = P(A ∩ B) / P(B).",
          "Une variable aléatoire X suit une loi binomiale de paramètres n et p (notée B(n, p)) lorsqu'elle compte le nombre de succès lors de n épreuves de Bernoulli identiques et indépendantes de probabilité de succès p.",
        ],
        summaryPoints: [
          '0 ≤ P(A) ≤ 1 et P(Ā) = 1 - P(A).',
          'P(A ∪ B) = P(A) + P(B) - P(A ∩ B).',
          'Pour B(n, p) : E(X) = np et σ(X) = √(np(1-p)).',
        ],
        exercises: [
          {
            id: 'maths-ch3-ex1',
            question:
              'Une urne contient 3 boules bleues et 2 boules jaunes. On tire 2 boules sans remise. Quelle est la probabilité d’obtenir 2 boules bleues ?',
            hint: 'Utilisez les probabilités conditionnelles : P(B₁) × P(B₂ | B₁).',
            solution:
              'P(B₁) = 3/5. Sachant B₁, il reste 2 bleues sur 4 boules : P(B₂|B₁) = 2/4 = 1/2. Donc P = (3/5) × (1/2) = 3/10 = 0,3.',
          },
        ],
      },
    ],
  },
  {
    id: 'physique',
    title: 'Physique',
    option: 'Scientifique',
    shortDescription:
      'Mécanique de Newton, champ électromagnétique, courant alternatif et optique géométrique.',
    estimatedSizeKb: 36,
    chapters: [
      {
        id: 'physique-ch1',
        number: 1,
        title: 'Cinématique et Dynamique (Lois de Newton)',
        durationMinutes: 20,
        isFreePreview: true,
        videoDurationLabel: '3 min 05 s',
        videoSlides: [
          {
            title: '1. Principe fondamental de la dynamique',
            durationSec: 45,
            visualFormula: '∑ F⃗ = m · a⃗',
            bulletPoints: [
              '1re loi (Inertie) : si ∑F⃗ = 0⃗, la vitesse reste constante.',
              '2e loi : la somme des forces extérieures égale la masse fois l’accélération.',
              '3e loi : F⃗(A/B) = -F⃗(B/A).',
            ],
            narration:
              'Commencez chaque problème de mécanique en isolant le système et en faisant le bilan complet des forces sur un schéma clair.',
          },
          {
            title: '2. Chute libre et mouvement rectiligne uniformément varié',
            durationSec: 45,
            visualFormula: 'x(t) = ½ a·t² + v₀·t + x₀',
            bulletPoints: [
              'Relation indépendante du temps : v² - v₀² = 2a(x - x₀).',
              'En chute libre verticale sans frottement, a = g ≈ 9,81 m/s² (souvent pris égal à 10 m/s² à l’Exetat).',
            ],
            narration:
              'Vérifiez toujours dans l’énoncé de l’Examen d’État si l’on vous demande de prendre g = 9,8 m/s² ou g = 10 m/s².',
          },
        ],
        lessonText: [
          "En mécanique classique, l'étude d'un solide repose sur le choix d'un référentiel galiléen. La position, la vitesse v = dx/dt et l'accélération a = dv/dt permettent de décrire intégralement le mouvement.",
          "La deuxième loi de Newton relie les causes du mouvement (les forces en Newtons) à son effet (l'accélération en m/s²) : ∑F⃗ = m·a⃗. Sur un plan incliné d'angle α sans frottement, la composante motrice du poids vaut P·sin(α) = m·g·sin(α).",
        ],
        summaryPoints: [
          'Unités SI : masse en kg, force en N, accélération en m/s², énergie en J.',
          'Énergie cinétique : Ec = ½ m·v².',
          'Théorème de l’énergie cinétique : ΔEc = ∑ W(F⃗).',
        ],
        exercises: [
          {
            id: 'physique-ch1-ex1',
            question:
              'Un corps de masse 4 kg glisse sans frottement sur un plan incliné de 30° (g = 10 m/s²). Calculer son accélération.',
            hint: 'Projetez le poids P = mg parallèlement au plan incliné : m·g·sin(30°) = m·a.',
            solution: 'a = g·sin(30°) = 10 × 0,5 = 5 m/s².',
          },
        ],
      },
      {
        id: 'physique-ch2',
        number: 2,
        title: 'Courant Alternatif Sinusoïdal et Circuit RLC',
        durationMinutes: 19,
        isFreePreview: false,
        videoDurationLabel: '3 min 20 s',
        videoSlides: [
          {
            title: '1. Grandeurs efficaces et impédance Z',
            durationSec: 50,
            visualFormula: 'Z = √(R² + (Lω - 1/(Cω))²)',
            bulletPoints: [
              'Tension efficace : U = U_max / √2.',
              'Pulsation : ω = 2πf (en rad/s), avec f = 50 Hz sur le réseau SNEL en RDC.',
            ],
            narration:
              'Attention au piège classique : les multimètres mesurent les valeurs efficaces U et I, jamais les amplitudes maximales.',
          },
          {
            title: '2. Résonance d’intensité',
            durationSec: 40,
            visualFormula: 'Lω₀ = 1 / (Cω₀)  ⇒  ω₀ = 1 / √(LC)',
            bulletPoints: [
              'À la résonance, l’impédance est minimale : Z = R.',
              'Le déphasage φ vaut 0 et le courant I est maximal.',
            ],
            narration:
              'À la résonance, la réactance inductive L oméga compense exactement la réactance capacitive 1 sur C oméga.',
          },
        ],
        lessonText: [
          "Un courant alternatif sinusoïdal varie selon la loi i(t) = I_max·sin(ωt). En RD Congo, la fréquence standard distribuée par la SNEL est de 50 Hz, soit une pulsation ω = 100π rad/s.",
          "Dans un circuit RLC série alimenté par une tension efficace U, l'impédance totale Z joue le rôle de résistance généralisée : U = Z·I. La puissance active moyenne consommée est P = U·I·cos(φ), où cos(φ) = R / Z est le facteur de puissance.",
        ],
        summaryPoints: [
          'Loi d’Ohm en alternatif : U = Z · I.',
          'Facteur de puissance : cos φ = R / Z.',
          'Résonance : LCω₀² = 1.',
        ],
        exercises: [
          {
            id: 'physique-ch2-ex1',
            question:
              'Calculer la valeur efficace d’une tension sinusoïdale d’amplitude U_max = 311 V.',
            hint: 'Divisez U_max par √2 ≈ 1,414.',
            solution: 'U = 311 / 1,414 ≈ 220 V.',
          },
        ],
      },
    ],
  },
  {
    id: 'francais',
    title: 'Français & Dissertation',
    option: 'Toutes',
    shortDescription:
      'Méthodologie complète de la dissertation, grammaire normative et littérature négro-africaine.',
    estimatedSizeKb: 42,
    chapters: [
      {
        id: 'francais-ch1',
        number: 1,
        title: 'Méthodologie de la Dissertation à l’Examen d’État',
        durationMinutes: 15,
        isFreePreview: true,
        videoDurationLabel: '2 min 45 s',
        videoSlides: [
          {
            title: '1. Analyser le sujet et poser la problématique',
            durationSec: 45,
            visualFormula: 'Amorce  →  Citation/Sujet  →  Problématique  →  Plan',
            bulletPoints: [
              'Soulignez les mots-clés et identifiez la consigne (discuter, expliquer, commenter).',
              'Évitez les introductions générales (« Depuis la nuit des temps... »).',
            ],
            narration:
              "Une bonne introduction est la moitié de la note : elle doit amener le sujet avec précision et formuler une question centrale claire.",
          },
          {
            title: '2. Structurer le développement dialectique',
            durationSec: 45,
            visualFormula: 'Thèse (Oui)  →  Antithèse (Limites)  →  Synthèse (Dépassement)',
            bulletPoints: [
              'Chaque paragraphe = 1 idée directrice + 1 explication + 1 exemple littéraire précis.',
              'Soignez les phrases de transition entre les parties.',
            ],
            narration:
              'Ne confondez jamais thèse et antithèse avec deux listes d’exemples : chaque partie doit répondre directement à votre problématique.',
          },
        ],
        lessonText: [
          "La dissertation de français à l'Examen d'État évalue trois compétences : la compréhension fine d'un sujet littéraire ou culturel, la rigueur de l'argumentation et la correction de la langue française.",
          "L'introduction comporte obligatoirement quatre étapes : une entrée en matière (amorce), la présentation du sujet (reformulation ou citation exacte si elle est courte), la problématique et l'annonce du plan.",
          "Pour illustrer vos arguments, puisez dans les œuvres au programme en RDC : V.Y. Mudimbe (Entre les eaux), Zamenga Batukezanga, Léopold Sédar Senghor, Aimé Césaire, Camara Laye ou Albert Camus.",
        ],
        summaryPoints: [
          'Introduction = Amorce + Sujet + Problématique + Plan.',
          'Paragraphe argumentatif = Idée + Explication + Exemple cité.',
          'Conclusion = Bilan des parties + Réponse claire + Ouverture.',
        ],
        exercises: [
          {
            id: 'francais-ch1-ex1',
            question:
              'Quel type de plan convient au sujet : « La littérature africaine doit-elle uniquement dénoncer les maux de la société ? Discutez. »',
            hint: 'Observez le verbe de consigne « Discutez » et l’adverbe restrictif « uniquement ».',
            solution:
              'Un plan dialectique : I. Oui, la littérature engagée joue un rôle majeur de dénonciation (Césaire, Sony Labou Tansi). II. Cependant, elle a aussi une fonction esthétique, identitaire et de divertissement (Senghor, contes). III. Synthèse : engagement et beauté poétique sont complémentaires.',
          },
        ],
      },
      {
        id: 'francais-ch2',
        number: 2,
        title: 'La Négritude et les Écrivains Congolais',
        durationMinutes: 17,
        isFreePreview: false,
        videoDurationLabel: '3 min 00 s',
        videoSlides: [
          {
            title: '1. Les fondateurs de la Négritude',
            durationSec: 45,
            visualFormula: 'Césaire (Cahier, 1939)  ·  Senghor  ·  Damas',
            bulletPoints: [
              'Aimé Césaire forge le mot « Négritude » en 1939 dans le Cahier d’un retour au pays natal.',
              'Léopold Sédar Senghor célèbre la culture et le rythme africains.',
            ],
            narration:
              'Retenez bien les trois pères de la Négritude et leurs œuvres phares, très souvent interrogés dans les QCM de Culture Littéraire.',
          },
          {
            title: '2. Figures majeures de la littérature congolaise',
            durationSec: 45,
            visualFormula: 'Mudimbe  ·  Sony Labou Tansi  ·  Zamenga  ·  Lomami Tchibamba',
            bulletPoints: [
              'Paul Lomami Tchibamba : Ngando (1948), pionnier du roman congolais.',
              'V.Y. Mudimbe : Entre les eaux (1973), crise de conscience intellectuelle.',
              'Zamenga Batukezanga : Carte postale, Les Hauts et les Bas (littérature populaire).',
            ],
            narration:
              'La littérature congolaise occupe une place centrale à l’Exetat : maîtrisez les titres exacts et les thèmes de Lomami Tchibamba, Mudimbe et Zamenga.',
          },
        ],
        lessonText: [
          "Né à Paris dans les années 1930 autour de la revue L'Étudiant Noir, le mouvement de la Négritude réhabilite la dignité et les valeurs culturelles du monde noir face à la colonisation.",
          "En République Démocratique du Congo, Paul Lomami Tchibamba ouvre la voie avec Ngando (le crocodile) en 1948. Plus tard, V.Y. Mudimbe approfondit la réflexion philosophique (Entre les eaux), tandis que Zamenga Batukezanga touche un vaste public en décrivant avec réalisme et humour la vie quotidienne à Kinshasa et dans le Bas-Congo.",
        ],
        summaryPoints: [
          '1939 : Cahier d’un retour au pays natal (Aimé Césaire).',
          '1948 : Ngando de Paul Lomami Tchibamba.',
          '1973 : Entre les eaux de Valentin-Yves Mudimbe.',
        ],
        exercises: [
          {
            id: 'francais-ch2-ex1',
            question: 'Qui est l’auteur du roman congolais pionnier « Ngando » (1948) ?',
            hint: 'Il a remporté le premier prix littéraire à Bruxelles en 1948.',
            solution: 'Paul Lomami Tchibamba.',
          },
        ],
      },
    ],
  },
  {
    id: 'biochimie',
    title: 'Biologie & Chimie',
    option: 'Scientifique',
    shortDescription:
      'Génétique mendélienne, division cellulaire, chimie organique et équilibres acido-basiques.',
    estimatedSizeKb: 40,
    chapters: [
      {
        id: 'biochimie-ch1',
        number: 1,
        title: 'Génétique Mendélienne et Division Cellulaire',
        durationMinutes: 19,
        isFreePreview: true,
        videoDurationLabel: '3 min 10 s',
        videoSlides: [
          {
            title: '1. Mitose vs Méiose',
            durationSec: 45,
            visualFormula: 'Mitose : 2n → 2 × (2n)   |   Méiose : 2n → 4 × (n)',
            bulletPoints: [
              'La mitose assure la croissance et le renouvellement des cellules somatiques.',
              'La méiose produit 4 gamètes haploïdes (n chromosomes) génétiquement différents.',
            ],
            narration:
              'Retenez que la mitose conserve le nombre de chromosomes 2n, alors que la méiose le divise par deux pour former les gamètes.',
          },
          {
            title: '2. Lois de Mendel et croisements F1 / F2',
            durationSec: 45,
            visualFormula: 'F2 (monohybridisme) : 3/4 Phénotype dominant · 1/4 Récessif',
            bulletPoints: [
              '1re loi : uniformité des hybrides en F1.',
              '2e loi : disjonction des allèles en F2 (proportions 3:1 ou 1:2:1 si codominance).',
            ],
            narration:
              'Pour réussir un exercice de génétique à l’Exetat, dressez toujours l’échiquier de croisement (tableau de Punnett) avant de conclure.',
          },
        ],
        lessonText: [
          "L'information génétique est portée par l'ADN organisé en chromosomes dans le noyau cellulaire. Chez l'être humain, 2n = 46 chromosomes (22 paires d'autosomes et 1 paire de gonosomes XX ou XY).",
          "En génétique mendélienne, un croisement entre deux lignées pures différentes donne une génération F1 uniforme (100% hétérozygotes Aa). L'autofécondation ou le croisement F1 × F1 donne une génération F2 où réapparaît le caractère récessif dans la proportion 1/4 (25%).",
        ],
        summaryPoints: [
          'Phases de la mitose : Prophase, Métaphase, Anaphase, Télophase (PMAT).',
          'Test-cross : croisement avec un individu double récessif pour déterminer un génotype.',
          'Dihybridisme indépendant en F2 : proportions phénotypiques 9 : 3 : 3 : 1.',
        ],
        exercises: [
          {
            id: 'biochimie-ch1-ex1',
            question:
              'On croise deux individus hétérozygotes Aa × Aa (A dominant sur a). Quelle est la probabilité d’obtenir un individu de phénotype récessif [a] ?',
            hint: 'Les génotypes possibles sont AA (1/4), Aa (2/4), aa (1/4).',
            solution: 'Seul le génotype aa donne le phénotype [a], soit une probabilité de 1/4 (25%).',
          },
        ],
      },
      {
        id: 'biochimie-ch2',
        number: 2,
        title: 'Acides, Bases, pH et Dosages',
        durationMinutes: 18,
        isFreePreview: false,
        videoDurationLabel: '2 min 55 s',
        videoSlides: [
          {
            title: '1. Définition du pH et échelle à 25°C',
            durationSec: 45,
            visualFormula: 'pH = -log[H₃O⁺]   |   Ke = [H₃O⁺][OH⁻] = 10⁻¹⁴',
            bulletPoints: [
              'Solution acide : pH < 7 ; neutre : pH = 7 ; basique : pH > 7.',
              'Acide fort (HCl) totalement dissocié : pH = -log(Ca).',
            ],
            narration:
              'Lorsque la concentration en H3O+ est divisée par 10 lors d’une dilution d’acide fort, le pH augmente exactement d’une unité.',
          },
          {
            title: '2. Équivalence d’un titrage acido-basique',
            durationSec: 40,
            visualFormula: 'Ca · Va = Cb · Vb (monoacide / monobase)',
            bulletPoints: [
              'À l’équivalence, les réactifs sont mélangés dans les proportions stœchiométriques.',
              'La relation Ca·Va = Cb·Vb permet de déterminer la concentration inconnue.',
            ],
            narration:
              'Vérifiez toujours la stœchiométrie de l’équation bilan avant d’appliquer Ca Va = Cb Vb.',
          },
        ],
        lessonText: [
          "Selon Brønsted, un acide est une espèce chimique capable de céder un proton H⁺, et une base est capable d'en capter un. L'eau pure s'auto-ionise selon 2 H₂O ⇌ H₃O⁺ + OH⁻ avec Ke = 10⁻¹⁴ à 25°C.",
          "Un dosage acido-basique permet de déterminer la concentration inconnue d'une solution grâce au point d'équivalence repéré par un indicateur coloré ou un pH-mètre.",
        ],
        summaryPoints: [
          'Acide fort : pH = -log(C).',
          'Base forte : pH = 14 + log(C).',
          'À l’équivalence : n(acide versé) = n(base initiale).',
        ],
        exercises: [
          {
            id: 'biochimie-ch2-ex1',
            question: 'Calculer le pH d’une solution d’acide chlorhydrique HCl à 0,01 mol/L.',
            hint: 'HCl est un acide fort et 0,01 = 10⁻².',
            solution: 'pH = -log(10⁻²) = 2.',
          },
        ],
      },
    ],
  },
  {
    id: 'commerciale',
    title: 'Économie & Comptabilité OHADA',
    option: 'Commerciale et gestion',
    shortDescription:
      'Système comptable OHADA révisé, bilan, compte de résultat, monnaie et mathématiques financières.',
    estimatedSizeKb: 38,
    chapters: [
      {
        id: 'commerciale-ch1',
        number: 1,
        title: 'Le Bilan et le Compte de Résultat (SYSCOHADA)',
        durationMinutes: 20,
        isFreePreview: true,
        videoDurationLabel: '3 min 00 s',
        videoSlides: [
          {
            title: '1. Structure du Bilan OHADA',
            durationSec: 45,
            visualFormula: 'ACTIF (Emplois) = PASSIF (Ressources)',
            bulletPoints: [
              'Actif : Actif immobilisé (Classe 2) + Actif circulant (Classes 3 & 4) + Trésorerie-Actif (Classe 5).',
              'Passif : Capitaux propres (Classe 1) + Dettes financières + Passif circulant.',
            ],
            narration:
              "Dans le système comptable OHADA en vigueur en RDC, l'égalité fondamentale Actif égale Passif doit toujours être vérifiée.",
          },
          {
            title: '2. Détermination du Résultat Net',
            durationSec: 45,
            visualFormula: 'Résultat Net = Produits (Classe 7) - Charges (Classe 6 & 8)',
            bulletPoints: [
              'Si Produits > Charges : Bénéfice (+).',
              'Si Charges > Produits : Perte (-).',
            ],
            narration:
              'Ne confondez jamais les comptes de bilan (classes 1 à 5) avec les comptes de gestion (classes 6, 7 et 8).',
          },
        ],
        lessonText: [
          "Depuis l'adhésion de la RD Congo à l'espace OHADA, les entreprises utilisent le plan comptable SYSCOHADA révisé. Le bilan photographie le patrimoine de l'entreprise à une date donnée : les biens possédés à l'Actif et leur origine de financement au Passif.",
          "Le compte de résultat mesure la performance sur un exercice (12 mois) en confrontant les charges engagées (Classe 6) et les produits générés (Classe 7).",
        ],
        summaryPoints: [
          'Classes 1 à 5 : Comptes de Bilan.',
          'Classes 6 à 8 : Comptes de Gestion (Charges et Produits).',
          'Fonds de Roulement (FR) = Ressources Stables - Actif Immobilisé.',
        ],
        exercises: [
          {
            id: 'commerciale-ch1-ex1',
            question:
              'Une entreprise à Lubumbashi possède un Actif immobilisé de 12 000 USD et des Ressources stables de 15 500 USD. Calculer son Fonds de Roulement (FR).',
            hint: 'FR = Ressources Stables - Actif Immobilisé.',
            solution: 'FR = 15 500 - 12 000 = +3 500 USD (équilibre financier positif).',
          },
        ],
      },
      {
        id: 'commerciale-ch2',
        number: 2,
        title: 'Intérêts Simples, Escompte et Taux de Change',
        durationMinutes: 16,
        isFreePreview: false,
        videoDurationLabel: '2 min 40 s',
        videoSlides: [
          {
            title: '1. Formule de l’intérêt simple',
            durationSec: 45,
            visualFormula: 'I = (C · t · n) / 36 000   (n en jours)',
            bulletPoints: [
              'C : capital en USD ou CDF ; t : taux annuel en %.',
              'Diviseur 100 pour n en années, 1 200 pour n en mois, 36 000 pour n en jours.',
            ],
            narration:
              'Attention au dénominateur : 36 000 lorsque la durée est en jours, 1 200 lorsqu’elle est en mois.',
          },
        ],
        lessonText: [
          "Les opérations commerciales à court terme (moins d'un an) utilisent l'intérêt simple et l'escompte commercial. La valeur acquise vaut Va = C + I.",
          "En économie congolaise, la maîtrise des conversions entre le dollar américain (USD) et le franc congolais (CDF) via le taux indicatif de la Banque Centrale du Congo (BCC) est essentielle pour évaluer les factures et les soldes commerciaux.",
        ],
        summaryPoints: [
          'Intérêt en jours : I = (C × t × j) / 36 000.',
          'Escompte commercial : e = (V × t × j) / 36 000.',
          'Valeur actuelle commerciale : a = V - e.',
        ],
        exercises: [
          {
            id: 'commerciale-ch2-ex1',
            question:
              'Calculer l’intérêt produit par 1 200 USD placés à 6% l’an pendant 90 jours.',
            hint: 'Appliquez I = (1200 × 6 × 90) / 36000.',
            solution: 'I = 648 000 / 36 000 = 18 USD.',
          },
        ],
      },
    ],
  },
  {
    id: 'pedagogie',
    title: 'Pédagogie & Psychologie',
    option: 'Pédagogie',
    shortDescription:
      'Didactique générale et spéciale, psychologie du développement, méthodes actives et évaluation.',
    estimatedSizeKb: 34,
    chapters: [
      {
        id: 'pedagogie-ch1',
        number: 1,
        title: 'Les Courants Pédagogiques et Méthodes Actives',
        durationMinutes: 16,
        isFreePreview: true,
        videoDurationLabel: '2 min 45 s',
        videoSlides: [
          {
            title: '1. De la pédagogie traditionnelle aux méthodes actives',
            durationSec: 45,
            visualFormula: 'Magistrocentrisme  →  Pédocentrisme (Élève au centre)',
            bulletPoints: [
              'John Dewey : « Learning by doing » (apprendre en agissant).',
              'Ovide Decroly : méthode globale et centres d’intérêt.',
              'Maria Montessori : matériel sensoriel et autonomie.',
            ],
            narration:
              'L’École Nouvelle place l’élève au centre de l’apprentissage : l’enseignant devient un guide et un facilitateur.',
          },
          {
            title: '2. Principes didactiques fondamentaux',
            durationSec: 40,
            visualFormula: 'Intuition  ·  Motivation  ·  Adaptation  ·  Coordination',
            bulletPoints: [
              'Aller du concret vers l’abstrait, du connu vers l’inconnu.',
              'L’Approche Par Compétences (APC) est adoptée dans les programmes de la RDC.',
            ],
            narration:
              'À l’Exetat, retenez bien les auteurs associés à chaque méthode active : Dewey, Decroly, Montessori, Freinet et Piaget.',
          },
        ],
        lessonText: [
          "La pédagogie est la science et l'art de l'éducation de l'enfant. Contrairement aux méthodes traditionnelles centrées sur le maître (magistrocentrisme), la pédagogie moderne (pédocentrisme) s'appuie sur les besoins et l'activité de l'apprenant.",
          "En RD Congo, la didactique moderne privilégie l'Approche Par Compétences (APC) et les situations-problèmes qui rendent l'élève acteur de son propre savoir.",
        ],
        summaryPoints: [
          'Comenius (XVIIe) : père de la didactique moderne (La Grande Didactique).',
          'Jean Piaget : stades du développement cognitif (sensori-moteur, préopératoire, opérations concrètes, opérations formelles).',
          'Célestin Freinet : imprimerie scolaire et texte libre.',
        ],
        exercises: [
          {
            id: 'pedagogie-ch1-ex1',
            question:
              'À quel pédagogue associe-t-on le concept des « centres d’intérêt » et la méthode globale de lecture ?',
            hint: 'Médecin et pédagogue belge.',
            solution: 'Ovide Decroly.',
          },
        ],
      },
    ],
  },
  {
    id: 'culture',
    title: 'Culture Générale & Civisme',
    option: 'Toutes',
    shortDescription:
      'Institutions de la RD Congo, géographie nationale, histoire contemporaine et actualité africaine.',
    estimatedSizeKb: 30,
    chapters: [
      {
        id: 'culture-ch1',
        number: 1,
        title: 'Institutions et Géographie Économique de la RDC',
        durationMinutes: 14,
        isFreePreview: true,
        videoDurationLabel: '2 min 35 s',
        videoSlides: [
          {
            title: '1. Les quatre institutions de la République (Constitution 2006)',
            durationSec: 45,
            visualFormula: 'Président  ·  Parlement  ·  Gouvernement  ·  Cours & Tribunaux',
            bulletPoints: [
              'Le Parlement est bicaméral : Assemblée Nationale et Sénat.',
              'La RDC compte 26 provinces depuis le découpage territorial effectif de 2015.',
            ],
            narration:
              'Attention à une question classique de l’Exetat : la Constitution du 18 février 2006 cite exactement quatre institutions politiques nationales.',
          },
          {
            title: '2. Bassins miniers et hydroélectricité',
            durationSec: 40,
            visualFormula: 'Grand Katanga (Cuivre/Cobalt)  ·  Inga (Kongo-Central)',
            bulletPoints: [
              'Haut-Katanga et Lualaba : cuivre, cobalt (1er producteur mondial).',
              'Kasaï : diamant ; Kivu & Ituri : or, cassitérite, coltan.',
              'Barrages d’Inga I et II sur le fleuve Congo.',
            ],
            narration:
              'Maîtrisez la carte des 26 provinces et leurs chefs-lieux ainsi que les principales ressources stratégiques du pays.',
          },
        ],
        lessonText: [
          "La République Démocratique du Congo s'étend sur 2 345 409 km² et compte 26 provinces, dont la Ville-Province de Kinshasa. Selon l'article 68 de la Constitution du 18 février 2006, les institutions de la République sont : le Président de la République, le Parlement, le Gouvernement et les Cours et Tribunaux.",
          "Le fleuve Congo (4 700 km) constitue une artère vitale de transport et d'énergie hydroélectrique (site d'Inga). La RDC détient également la majorité des réserves mondiales de cobalt et joue un rôle clé dans la transition énergétique mondiale.",
        ],
        summaryPoints: [
          'Superficie RDC : 2 345 409 km² · 9 pays frontaliers.',
          '26 provinces (dont Kinshasa) · Devise : Justice – Paix – Travail.',
          'Organisations régionales : UA, SADC, CEEAC, EAC, CIRGL.',
        ],
        exercises: [
          {
            id: 'culture-ch1-ex1',
            question: 'Combien de pays partagent une frontière terrestre avec la RD Congo ?',
            hint: 'Comptez du Congo-Brazzaville jusqu’à la Tanzanie et l’Angola.',
            solution:
              '9 pays : République du Congo, RCA, Soudan du Sud, Ouganda, Rwanda, Burundi, Tanzanie, Zambie et Angola.',
          },
        ],
      },
    ],
  },
  ...EXTRA_SEED_COURSES,
];

export const SEED_QUESTIONS: Question[] = [
  // Mathématiques
  {
    id: 'q-m1',
    subjectId: 'maths',
    subjectTitle: 'Mathématiques',
    option: 'Scientifique',
    chapterTitle: 'Nombres Complexes',
    year: '2024',
    difficulty: 'Exetat',
    isFreePreview: true,
    prompt: 'Le module du nombre complexe z = (3 - 4i) / (1 + 2i) est égal à :',
    choices: ['√5', '5 / √5', '√25 / 5', '5'],
    correctIndex: 0,
    explanation:
      '|z| = |3 - 4i| / |1 + 2i| = √(9 + 16) / √(1 + 4) = 5 / √5 = √5.',
  },
  {
    id: 'q-m2',
    subjectId: 'maths',
    subjectTitle: 'Mathématiques',
    option: 'Scientifique',
    chapterTitle: 'Nombres Complexes',
    year: '2023',
    difficulty: 'Moyen',
    isFreePreview: true,
    prompt: 'Dans ℂ, la somme des racines de l’équation 2z² - 6z + 13 = 0 vaut :',
    choices: ['-3', '3', '13/2', '6'],
    correctIndex: 1,
    explanation:
      'Pour az² + bz + c = 0, la somme des racines est S = -b/a = -(-6)/2 = 3.',
  },
  {
    id: 'q-m3',
    subjectId: 'maths',
    subjectTitle: 'Mathématiques',
    option: 'Scientifique',
    chapterTitle: 'Calcul Intégral',
    year: '2024',
    difficulty: 'Exetat',
    prompt: 'La valeur de l’intégrale ∫₁ᵉ (1 / x) dx est :',
    choices: ['0', 'e', '1', 'ln(2)'],
    correctIndex: 2,
    explanation:
      'Une primitive de 1/x sur [1, e] est ln(x). Donc [ln(x)]₁ᵉ = ln(e) - ln(1) = 1 - 0 = 1.',
  },
  {
    id: 'q-m4',
    subjectId: 'maths',
    subjectTitle: 'Mathématiques',
    option: 'Scientifique',
    chapterTitle: 'Calcul Intégral',
    year: '2025',
    difficulty: 'Exetat',
    prompt: 'Une primitive de f(x) = 2x · e^(x²) qui s’annule en x = 0 est :',
    choices: ['e^(x²) - 1', 'e^(x²)', '2e^(x²) - 2', 'x²·e^(x²)'],
    correctIndex: 0,
    explanation:
      "f est de la forme u'·eᵘ avec u = x². Ses primitives sont e^(x²) + C. F(0) = 0 ⇒ 1 + C = 0 ⇒ C = -1.",
  },
  {
    id: 'q-m5',
    subjectId: 'maths',
    subjectTitle: 'Mathématiques',
    option: 'Scientifique',
    chapterTitle: 'Probabilités',
    year: '2024',
    difficulty: 'Moyen',
    prompt:
      'On lance un dé équilibré à 6 faces. Quelle est la probabilité d’obtenir un nombre pair sachant que le résultat est ≥ 3 ?',
    choices: ['1/2', '2/3', '1/3', '3/4'],
    correctIndex: 0,
    explanation:
      'Les issues ≥ 3 sont {3, 4, 5, 6} (4 issues). Parmi elles, les pairs sont {4, 6} (2 issues). Donc P = 2/4 = 1/2.',
  },
  // Physique
  {
    id: 'q-p1',
    subjectId: 'physique',
    subjectTitle: 'Physique',
    option: 'Scientifique',
    chapterTitle: 'Lois de Newton',
    year: '2024',
    difficulty: 'Exetat',
    isFreePreview: true,
    prompt:
      'Une pierre est lâchée sans vitesse initiale d’une hauteur de 20 m (g = 10 m/s²). Sa vitesse en touchant le sol vaut :',
    choices: ['10 m/s', '20 m/s', '40 m/s', '200 m/s'],
    correctIndex: 1,
    explanation:
      'v² = 2gh = 2 × 10 × 20 = 400, donc v = √400 = 20 m/s.',
  },
  {
    id: 'q-p2',
    subjectId: 'physique',
    subjectTitle: 'Physique',
    option: 'Scientifique',
    chapterTitle: 'Circuit RLC',
    year: '2023',
    difficulty: 'Exetat',
    prompt:
      'Dans un circuit RLC série à la résonance d’intensité (R = 50 Ω, U = 100 V), l’intensité efficace vaut :',
    choices: ['0,5 A', '2 A', '5 A', '5 000 A'],
    correctIndex: 1,
    explanation:
      'À la résonance, Z = R = 50 Ω. Donc I = U / R = 100 / 50 = 2 A.',
  },
  {
    id: 'q-p3',
    subjectId: 'physique',
    subjectTitle: 'Physique',
    option: 'Scientifique',
    chapterTitle: 'Lois de Newton',
    year: '2025',
    difficulty: 'Facile',
    prompt: "L'unité légale de l'énergie mécanique dans le Système International est :",
    choices: ['Le Watt (W)', 'Le Newton (N)', 'Le Joule (J)', 'Le Pascal (Pa)'],
    correctIndex: 2,
    explanation:
      'Le Joule (J) mesure le travail et toute forme d’énergie. Le Watt mesure la puissance (J/s).',
  },
  // Français
  {
    id: 'q-f1',
    subjectId: 'francais',
    subjectTitle: 'Français & Dissertation',
    option: 'Toutes',
    chapterTitle: 'Littérature Congolaise',
    year: '2024',
    difficulty: 'Exetat',
    isFreePreview: true,
    prompt: 'Le roman « Entre les eaux » (1973), traitant du déchirement d’un prêtre africain, a été écrit par :',
    choices: [
      'Sony Labou Tansi',
      'Valentin-Yves Mudimbe',
      'Henri Lopes',
      'Zamenga Batukezanga',
    ],
    correctIndex: 1,
    explanation:
      'V.Y. Mudimbe a publié « Entre les eaux » en 1973, œuvre majeure de la littérature congolaise inscrite au programme de 6e.',
  },
  {
    id: 'q-f2',
    subjectId: 'francais',
    subjectTitle: 'Français & Dissertation',
    option: 'Toutes',
    chapterTitle: 'Dissertation & Grammaire',
    year: '2023',
    difficulty: 'Moyen',
    isFreePreview: true,
    prompt: 'Dans la phrase « Les copies que le professeur a corrigées sont propres », le participe passé s’accorde avec :',
    choices: [
      'Le sujet « le professeur »',
      'Le COD « que » mis pour « les copies »',
      'L’adjectif « propres »',
      'Il reste invariable',
    ],
    correctIndex: 1,
    explanation:
      'Avec l’auxiliaire « avoir », le participe passé s’accorde en genre et en nombre avec le COD (« les copies », fém. plur.) placé avant le verbe.',
  },
  {
    id: 'q-f3',
    subjectId: 'francais',
    subjectTitle: 'Français & Dissertation',
    option: 'Toutes',
    chapterTitle: 'Négritude',
    year: '2025',
    difficulty: 'Facile',
    prompt: 'Lequel de ces auteurs n’appartient PAS au trio fondateur de la Négritude ?',
    choices: [
      'Léopold Sédar Senghor',
      'Aimé Césaire',
      'Léon-Gontran Damas',
      'Ahmadou Kourouma',
    ],
    correctIndex: 3,
    explanation:
      'Le trio fondateur de la Négritude réunit Senghor, Césaire et Damas. Ahmadou Kourouma appartient à la génération postcoloniale (« Les Soleils des indépendances »).',
  },
  // Bio-Chimie
  {
    id: 'q-b1',
    subjectId: 'biochimie',
    subjectTitle: 'Biologie & Chimie',
    option: 'Scientifique',
    chapterTitle: 'Génétique',
    year: '2024',
    difficulty: 'Exetat',
    isFreePreview: true,
    prompt: 'Au cours de la division cellulaire, la séparation des chromatides sœurs a lieu pendant :',
    choices: ['La prophase', 'La métaphase', 'L’anaphase', 'La télophase'],
    correctIndex: 2,
    explanation:
      'À l’anaphase de la mitose, les centromères se clivent et les chromatides sœurs migrent vers les pôles opposés.',
  },
  {
    id: 'q-b2',
    subjectId: 'biochimie',
    subjectTitle: 'Biologie & Chimie',
    option: 'Scientifique',
    chapterTitle: 'Acides et Bases',
    year: '2024',
    difficulty: 'Moyen',
    prompt: 'On dilue 10 fois une solution d’acide fort de pH = 2. Le nouveau pH est égal à :',
    choices: ['1', '2,5', '3', '12'],
    correctIndex: 2,
    explanation:
      'Pour un acide fort, diluer 10 fois augmente le pH d’une unité : 2 + 1 = 3.',
  },
  {
    id: 'q-b3',
    subjectId: 'biochimie',
    subjectTitle: 'Biologie & Chimie',
    option: 'Scientifique',
    chapterTitle: 'Génétique',
    year: '2023',
    difficulty: 'Exetat',
    prompt:
      'Dans un dihybridisme à gènes indépendants (F1 × F1), quelles proportions phénotypiques obtient-on en F2 ?',
    choices: ['3 : 1', '1 : 2 : 1', '9 : 3 : 3 : 1', '1 : 1 : 1 : 1'],
    correctIndex: 2,
    explanation:
      'La troisième loi de Mendel donne quatre phénotypes dans les proportions classiques 9/16, 3/16, 3/16 et 1/16.',
  },
  // Commerciale
  {
    id: 'q-c1',
    subjectId: 'commerciale',
    subjectTitle: 'Économie & Comptabilité OHADA',
    option: 'Commerciale et gestion',
    chapterTitle: 'SYSCOHADA',
    year: '2024',
    difficulty: 'Exetat',
    isFreePreview: true,
    prompt: 'Dans le plan comptable SYSCOHADA, à quelle classe appartiennent les comptes de Trésorerie ?',
    choices: ['Classe 2', 'Classe 4', 'Classe 5', 'Classe 7'],
    correctIndex: 2,
    explanation:
      'Classe 1 : Ressources durables ; 2 : Actif immobilisé ; 3 : Stocks ; 4 : Tiers ; 5 : Trésorerie (Banque, Caisse, Mobile Money).',
  },
  {
    id: 'q-c2',
    subjectId: 'commerciale',
    subjectTitle: 'Économie & Comptabilité OHADA',
    option: 'Commerciale et gestion',
    chapterTitle: 'Mathématiques Financières',
    year: '2025',
    difficulty: 'Moyen',
    prompt: 'Un capital de 2 000 USD placé au taux annuel simple de 9% pendant 4 mois rapporte :',
    choices: ['45 USD', '60 USD', '180 USD', '90 USD'],
    correctIndex: 1,
    explanation:
      'I = (C × t × m) / 1 200 = (2 000 × 9 × 4) / 1 200 = 72 000 / 1 200 = 60 USD.',
  },
  // Pédagogie
  {
    id: 'q-ped1',
    subjectId: 'pedagogie',
    subjectTitle: 'Pédagogie & Psychologie',
    option: 'Pédagogie',
    chapterTitle: 'Courants Pédagogiques',
    year: '2024',
    difficulty: 'Exetat',
    isFreePreview: true,
    prompt: 'Selon Jean Piaget, le stade de la pensée abstraite et hypothético-déductive (à partir de 11-12 ans) est le stade :',
    choices: [
      'Sensori-moteur',
      'Préopératoire',
      'Des opérations concrètes',
      'Des opérations formelles',
    ],
    correctIndex: 3,
    explanation:
      'À partir de 11-12 ans, l’adolescent accède au stade des opérations formelles, capable de raisonner sur des hypothèses abstraites.',
  },
  {
    id: 'q-ped2',
    subjectId: 'pedagogie',
    subjectTitle: 'Pédagogie & Psychologie',
    option: 'Pédagogie',
    chapterTitle: 'Didactique',
    year: '2023',
    difficulty: 'Moyen',
    prompt: 'L’expression « Learning by doing » (apprendre en agissant) résume la pensée pédagogique de :',
    choices: ['John Dewey', 'Jean-Jacques Rousseau', 'Johann Pestalozzi', 'Ivan Pavlov'],
    correctIndex: 0,
    explanation:
      'Le philosophe et pédagogue américain John Dewey est le chef de file du pragmatisme éducatif (« Learning by doing »).',
  },
  // Culture Générale
  {
    id: 'q-cg1',
    subjectId: 'culture',
    subjectTitle: 'Culture Générale & Civisme',
    option: 'Toutes',
    chapterTitle: 'Institutions RDC',
    year: '2024',
    difficulty: 'Exetat',
    isFreePreview: true,
    prompt: 'Combien de provinces compte officiellement la République Démocratique du Congo depuis le découpage territorial de 2015 ?',
    choices: ['11 provinces', '24 provinces', '26 provinces', '32 provinces'],
    correctIndex: 2,
    explanation:
      'La Constitution de 2006 prévoit 25 provinces plus la ville de Kinshasa à statut de province, soit 26 provinces au total.',
  },
  {
    id: 'q-cg2',
    subjectId: 'culture',
    subjectTitle: 'Culture Générale & Civisme',
    option: 'Toutes',
    chapterTitle: 'Géographie RDC',
    year: '2025',
    difficulty: 'Facile',
    prompt: 'Quel est le chef-lieu de la province du Kongo-Central ?',
    choices: ['Boma', 'Matadi', 'Mbanza-Ngungu', 'Moanda'],
    correctIndex: 1,
    explanation:
      'Matadi, principal port maritime fluvial du pays sur le fleuve Congo, est le chef-lieu du Kongo-Central.',
  },
  ...EXTRA_SEED_QUESTIONS,
];

export const SEED_USERS: StudentUser[] = [
  {
    id: 'usr-1',
    email: 'kanku.mutombo@exetat.cd',
    phone: '+243814502190',
    fullName: 'Kanku Mutombo',
    province: 'Kinshasa',
    option: 'Scientifique',
    subscriptionStatus: 'active',
    subscriptionExpiresAt: '2026-12-28T12:00:00.000Z',
    createdAt: '2026-11-10T09:30:00.000Z',
    lastActiveAt: '2026-11-28T10:15:00.000Z',
  },
  {
    id: 'usr-2',
    email: 'amina.furaha@exetat.cd',
    phone: '+243992184032',
    fullName: 'Amina Furaha',
    province: 'Nord-Kivu',
    option: 'Scientifique',
    subscriptionStatus: 'active',
    subscriptionExpiresAt: '2026-12-22T14:00:00.000Z',
    createdAt: '2026-11-15T14:20:00.000Z',
    lastActiveAt: '2026-11-27T18:45:00.000Z',
  },
  {
    id: 'usr-3',
    email: 'ilunga.kabongo@exetat.cd',
    phone: '+243897610455',
    fullName: 'Ilunga Kabongo',
    province: 'Haut-Katanga',
    option: 'Commerciale et gestion',
    subscriptionStatus: 'free',
    subscriptionExpiresAt: null,
    createdAt: '2026-11-24T11:10:00.000Z',
    lastActiveAt: '2026-11-28T07:50:00.000Z',
  },
];

export const SEED_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-1',
    userId: 'usr-1',
    userName: 'Kanku Mutombo',
    phone: '+243814502190',
    provider: 'M-Pesa',
    currency: 'USD',
    amount: 2,
    amountUsdEquivalent: 2,
    exchangeRateUsed: 2500,
    reference: 'MP261110-8841',
    status: 'completed',
    createdAt: '2026-11-10T09:35:00.000Z',
  },
  {
    id: 'pay-2',
    userId: 'usr-2',
    userName: 'Amina Furaha',
    phone: '+243992184032',
    provider: 'Airtel Money',
    currency: 'CDF',
    amount: 5000,
    amountUsdEquivalent: 2,
    exchangeRateUsed: 2500,
    reference: 'AM261115-3194',
    status: 'completed',
    createdAt: '2026-11-15T14:25:00.000Z',
  },
  {
    id: 'pay-3',
    userId: 'usr-1',
    userName: 'Kanku Mutombo',
    phone: '+243814502190',
    provider: 'Orange Money',
    currency: 'USD',
    amount: 2,
    amountUsdEquivalent: 2,
    exchangeRateUsed: 2500,
    reference: 'OM261012-4410',
    status: 'completed',
    createdAt: '2026-10-12T10:15:00.000Z',
  },
];

export const SEED_ATTEMPTS: ExamAttempt[] = [
  {
    id: 'att-1',
    userId: 'usr-1',
    type: 'mock_exam',
    subjectId: 'all',
    title: 'Examen Blanc Complet — Scientifique',
    score: 8,
    total: 10,
    percentage: 80,
    durationSeconds: 740,
    completedAt: '2026-11-27T16:40:00.000Z',
  },
];

export const SEED_PAST_EXAMS: PastExamSession[] = [
  {
    id: 'exam-2025-301-com',
    title: 'Série préparatoire 2025 · Commerciale et gestion (Code 301)',
    year: '2025',
    option: 'Commerciale et gestion',
    optionCode: '301',
    subjectId: 'commerciale',
    subjectTitle: 'Économie & Comptabilité OHADA',
    sessionType: 'Série d’entraînement',
    isVerifiedOfficial: false,
    sourceNote: 'Série d’entraînement conforme au programme E.32 — prête pour l’import des items officiels EPST 2025.',
    createdAt: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'exam-2024-102-math',
    title: 'Série préparatoire 2024 · Scientifique (Code 102)',
    year: '2024',
    option: 'Scientifique',
    optionCode: '102',
    subjectId: 'maths',
    subjectTitle: 'Mathématiques',
    sessionType: 'Série d’entraînement',
    isVerifiedOfficial: false,
    sourceNote: 'Série d’entraînement conforme au programme national — prête pour les items officiels EPST 2024.',
    createdAt: '2026-11-20T09:05:00.000Z',
  },
  {
    id: 'exam-2023-201-ped',
    title: 'Série préparatoire 2023 · Pédagogie générale (Code 201)',
    year: '2023',
    option: 'Pédagogie',
    optionCode: '201',
    subjectId: 'pedagogie',
    subjectTitle: 'Pédagogie & Psychologie',
    sessionType: 'Série d’entraînement',
    isVerifiedOfficial: false,
    sourceNote: 'Série d’entraînement conforme au programme national — prête pour les items officiels EPST 2023.',
    createdAt: '2026-11-20T09:10:00.000Z',
  },
  {
    id: 'exam-2022-904-rdm',
    title: 'Série préparatoire 2022 · Construction (Code 904)',
    year: '2022',
    option: 'Construction',
    optionCode: '904',
    subjectId: 'const-rdm',
    subjectTitle: 'Résistance des matériaux',
    sessionType: 'Série d’entraînement',
    isVerifiedOfficial: false,
    sourceNote: 'Série d’entraînement conforme au programme technique industriel — prête pour les items officiels EPST 2022.',
    createdAt: '2026-11-20T09:15:00.000Z',
  },
];
