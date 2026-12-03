import { getOptionCode } from '../lib/exetatCatalog.ts';
import type { CourseSubject, OptionSection, Question } from '../types/exetat.ts';

interface TopicSeed {
  id: string;
  title: string;
  option: OptionSection;
  shortDescription: string;
  ch1Title: string;
  ch1Formula: string;
  ch1Bullets: string[];
  ch1Lesson: string[];
  ch1Summary: string[];
  ch1ExerciseQ: string;
  ch1ExerciseHint: string;
  ch1ExerciseSol: string;
  ch2Title: string;
  ch2Formula: string;
  ch2Bullets: string[];
  ch2Lesson: string[];
  ch2Summary: string[];
  ch2ExerciseQ: string;
  ch2ExerciseHint: string;
  ch2ExerciseSol: string;
  q1Prompt: string;
  q1Choices: string[];
  q1Correct: number;
  q1Exp: string;
  q2Prompt: string;
  q2Choices: string[];
  q2Correct: number;
  q2Exp: string;
}

function buildTopic(t: TopicSeed): { course: CourseSubject; questions: Question[] } {
  const optionCode = getOptionCode(t.option);
  const course: CourseSubject = {
    id: t.id,
    title: t.title,
    option: t.option,
    optionCode,
    shortDescription: t.shortDescription,
    estimatedSizeKb: 38,
    chapters: [
      {
        id: `${t.id}-ch1`,
        number: 1,
        title: t.ch1Title,
        durationMinutes: 18,
        isFreePreview: true,
        videoDurationLabel: '2 min 45 s',
        videoSlides: [
          {
            title: `1. Notions fondamentales — ${t.ch1Title}`,
            durationSec: 50,
            visualFormula: t.ch1Formula,
            bulletPoints: t.ch1Bullets,
            narration: `${t.ch1Title} : maîtrisez les principes essentiels demandés à l'Examen d'État en République Démocratique du Congo.`,
          },
          {
            title: '2. Méthode et points clés Exetat',
            durationSec: 45,
            visualFormula: t.title,
            bulletPoints: t.ch1Summary.slice(0, 3),
            narration:
              'Retenez les définitions exactes, les unités normalisées et vérifiez toujours la cohérence de votre réponse.',
          },
        ],
        lessonText: t.ch1Lesson,
        summaryPoints: t.ch1Summary,
        exercises: [
          {
            id: `${t.id}-ch1-ex1`,
            question: t.ch1ExerciseQ,
            hint: t.ch1ExerciseHint,
            solution: t.ch1ExerciseSol,
          },
        ],
      },
      {
        id: `${t.id}-ch2`,
        number: 2,
        title: t.ch2Title,
        durationMinutes: 20,
        isFreePreview: false,
        videoDurationLabel: '3 min 10 s',
        videoSlides: [
          {
            title: `1. Approfondissement — ${t.ch2Title}`,
            durationSec: 55,
            visualFormula: t.ch2Formula,
            bulletPoints: t.ch2Bullets,
            narration: `Ce second chapitre sur ${t.ch2Title} prépare directement aux questions pratiques des épreuves nationales.`,
          },
        ],
        lessonText: t.ch2Lesson,
        summaryPoints: t.ch2Summary,
        exercises: [
          {
            id: `${t.id}-ch2-ex1`,
            question: t.ch2ExerciseQ,
            hint: t.ch2ExerciseHint,
            solution: t.ch2ExerciseSol,
          },
        ],
      },
    ],
  };

  const questions: Question[] = [
    {
      id: `q-${t.id}-1`,
      subjectId: t.id,
      subjectTitle: t.title,
      option: t.option,
      optionCode,
      chapterTitle: t.ch1Title,
      year: '2025',
      difficulty: 'Exetat',
      sourceType: 'entrainement',
      sourceReference: 'Série d’entraînement conforme au programme national E.32',
      isFreePreview: true,
      prompt: t.q1Prompt,
      choices: t.q1Choices,
      correctIndex: t.q1Correct,
      explanation: t.q1Exp,
    },
    {
      id: `q-${t.id}-2`,
      subjectId: t.id,
      subjectTitle: t.title,
      option: t.option,
      optionCode,
      chapterTitle: t.ch2Title,
      year: '2024',
      difficulty: 'Moyen',
      sourceType: 'entrainement',
      sourceReference: 'Série d’entraînement conforme au programme national E.32',
      isFreePreview: false,
      prompt: t.q2Prompt,
      choices: t.q2Choices,
      correctIndex: t.q2Correct,
      explanation: t.q2Exp,
    },
  ];

  return { course, questions };
}

const TOPIC_SEEDS: TopicSeed[] = [
  // ENSEIGNEMENT GÉNÉRAL — LITTÉRAIRE
  {
    id: 'litt-philo',
    title: 'Philosophie & Logique',
    option: 'Littéraire',
    shortDescription:
      'Philosophie morale, logique formelle, épistémologie et philosophie africaine au programme Exetat.',
    ch1Title: 'Conscience, Liberté et Responsabilité',
    ch1Formula: 'Liberté = Autonomie rationnelle + Responsabilité morale',
    ch1Bullets: [
      'Descartes : le « Cogito » fonde la certitude de la conscience pensante.',
      'Sartre : « L’existence précède l’essence » engage la responsabilité totale.',
      'Kant : l’impératif catégorique commande le devoir moral universel.',
    ],
    ch1Lesson: [
      "En 6e Littéraire, la réflexion philosophique sur l'homme part de la conscience comme faculté de se saisir soi-même et de juger ses actes. Pour Descartes, « Je pense, donc je suis » constitue la première vérité indubitable.",
      "La liberté ne signifie pas l'absence de règles, mais la capacité d'agir selon la raison et le devoir (Kant). Être libre implique d'assumer les conséquences morales et sociales de ses choix.",
    ],
    ch1Summary: [
      'Conscience psychologique vs conscience morale.',
      'Déterminisme vs libre arbitre.',
      'Impératif catégorique kantien : agir par devoir universalisable.',
    ],
    ch1ExerciseQ:
      "Expliquez brièvement en quoi la formule de Kant « Agis uniquement d'après la maxime qui fait que tu puisses vouloir qu'elle devienne une loi universelle » fonde la morale.",
    ch1ExerciseHint: "Pensez à la différence entre un intérêt égoïste et une règle valable pour tous.",
    ch1ExerciseSol:
      "Un acte est moral si la règle qui le guide peut être appliquée par tous sans contradiction (ex. : tenir sa promesse).",
    ch2Title: 'Logique Formelle et Philosophie Africaine',
    ch2Formula: 'Syllogisme : Majeure + Mineure ⇒ Conclusion valide',
    ch2Bullets: [
      'Principes logiques : identité, non-contradiction et tiers exclu.',
      'Débats africains : Tempels, Kagame, Hountondji et Eboussi Boulaga.',
    ],
    ch2Lesson: [
      "La logique formelle étudie la validité du raisonnement indépendamment de la vérité matérielle des propositions. Le syllogisme catégorique associe deux prémisses (majeure et mineure) à une conclusion nécessaire.",
      "La philosophie africaine contemporaine interroge l'ethnophilosophie (Placide Tempels) et promeut une pensée critique universelle ancrée dans les réalités africaines.",
    ],
    ch2Summary: [
      'Les 3 principes logiques fondamentaux d’Aristote.',
      'Règles de validité d’un syllogisme.',
      'Critique de l’ethnophilosophie par Paulin Hountondji.',
    ],
    ch2ExerciseQ:
      'Vérifiez la validité : « Tous les hommes sont mortels. Or Socrate est un homme. Donc Socrate est mortel. »',
    ch2ExerciseHint: 'Identifiez le moyen terme (« homme ») dans les deux prémisses.',
    ch2ExerciseSol:
      'Syllogisme valide en Barbara (AAA-1) : le moyen terme « homme » est universel dans la majeure.',
    q1Prompt: 'Quel philosophe est l’auteur de la formule « L’existence précède l’essence » ?',
    q1Choices: ['Emmanuel Kant', 'Jean-Paul Sartre', 'René Descartes', 'Baruch Spinoza'],
    q1Correct: 1,
    q1Exp:
      'Jean-Paul Sartre résume l’existentialisme par cette formule : l’homme existe d’abord, puis se définit par ses actes.',
    q2Prompt: 'Quel principe logique énonce qu’une proposition ne peut pas être vraie et fausse en même temps ?',
    q2Choices: [
      'Principe de causalité',
      'Principe de non-contradiction',
      'Principe d’induction',
      'Principe d’analogie',
    ],
    q2Correct: 1,
    q2Exp:
      'Le principe de non-contradiction d’Aristote interdit d’affirmer et de nier simultanément le même attribut sous le même rapport.',
  },
  {
    id: 'litt-latin',
    title: 'Latin & Littérature Classique',
    option: 'Littéraire',
    shortDescription:
      'Déclinaisons, conjugaisons, syntaxe des cas et analyse de textes latins classiques.',
    ch1Title: 'Les 5 Déclinaisons et Fonctions des Cas',
    ch1Formula: 'Rosa, -ae | Dominus, -i | Rex, regis | Manus, -us | Dies, -ei',
    ch1Bullets: [
      'Nominatif : sujet et attribut du sujet ; Accusatif : COD.',
      'Génitif : complément du nom (donne le radical de la déclinaison).',
      'Datif : COI ; Ablatif : compléments circonstanciels.',
    ],
    ch1Lesson: [
      "En latin, la fonction grammaticale d'un nom est indiquée par sa désinence casuelle et non par sa place dans la phrase. On identifie la déclinaison d'un nom grâce à son génitif singulier (-ae, -i, -is, -us, -ei).",
      "À l'Examen d'État, la version latine exige d'abord de repérer le verbe principal, puis le sujet au nominatif et le COD à l'accusatif avant de rattacher les compléments au génitif, datif et ablatif.",
    ],
    ch1Summary: [
      'Génitif singulier identifie la déclinaison (1re -ae, 2e -i, 3e -is, 4e -us, 5e -ei).',
      'Accusatif sans préposition = COD ; avec ad/in = mouvement vers un lieu.',
      'Ablatif absolu = participe + nom à l’ablatif formant une circonstancielle.',
    ],
    ch1ExerciseQ: 'À quelle déclinaison appartient « miles, militis » (soldat) et quel est son génitif pluriel ?',
    ch1ExerciseHint: 'Regardez la terminaison du génitif singulier « -is ».',
    ch1ExerciseSol: '3e déclinaison (imparisyllabique). Génitif pluriel : militum.',
    ch2Title: 'Propositions Subordonnées et Styles Classiques',
    ch2Formula: 'Ut + subjonctif = but / conséquence | Cum + subj. = temps / cause',
    ch2Bullets: [
      'La proposition infinitive exprime les paroles ou pensées rapportées.',
      'Auteurs au programme : Cicéron, César, Virgile et Sénèque.',
    ],
    ch2Lesson: [
      "La proposition infinitive se compose d'un sujet à l'accusatif et d'un verbe à l'infinitif (ex. : « Dico te venisse » = Je dis que tu es venu). Elle dépend d'un verbe de déclaration ou de pensée.",
      "La conjonction « ut » suivie du subjonctif exprime le but (« pour que ») ou la conséquence (« de sorte que »), tandis que « ut » suivi de l'indicatif signifie « comme » ou « dès que ».",
    ],
    ch2Summary: [
      'Infinitive : verbe introducteur + sujet à l’accusatif + verbe à l’infinitif.',
      'Cum historique (+ subjonctif imparfait/PQP) = « alors que / comme ».',
      'Principaux thèmes cicéroniens : éloquence et devoir civique.',
    ],
    ch2ExerciseQ: 'Traduisez : « Caesar milites hortatur ut fortiter pugnent. »',
    ch2ExerciseHint: 'hortatur = exhorte ; ut + subjonctif = à ce que / pour que.',
    ch2ExerciseSol: 'César exhorte les soldats à combattre courageusement.',
    q1Prompt: 'Quel cas latin sert principalement à indiquer le complément du nom ?',
    q1Choices: ['Le datif', 'Le génitif', 'L’ablatif', 'Le vocatif'],
    q1Correct: 1,
    q1Exp:
      'Le génitif marque l’appartenance ou le complément du nom (ex. : liber Petri = le livre de Pierre).',
    q2Prompt: 'Dans une proposition infinitive latine, à quel cas se met le sujet de l’infinitif ?',
    q2Choices: ['Nominatif', 'Génitif', 'Accusatif', 'Ablatif'],
    q2Correct: 2,
    q2Exp:
      'La règle classique de la proposition infinitive impose que le sujet de l’infinitif soit à l’accusatif.',
  },

  // ENSEIGNEMENT NORMAL — ÉDUCATION PHYSIQUE
  {
    id: 'eps-anatomie',
    title: 'Anatomie & Physiologie du Sport',
    option: 'Éducation physique',
    shortDescription:
      'Système musculo-squelettique, appareil cardiorespiratoire et métabolisme énergétique à l’effort.',
    ch1Title: 'Appareil Locomoteur et Contraction Musculaire',
    ch1Formula: 'ATP → ADP + Pi + Énergie mécanique',
    ch1Bullets: [
      'Le squelette humain adulte compte 206 os reliés par des articulations.',
      'Contraction isotonique (mouvement) vs contraction isométrique (statique).',
      'Filaments d’actine et de myosine glissent grâce aux ions Ca²⁺ et à l’ATP.',
    ],
    ch1Lesson: [
      "L'appareil locomoteur associe le système passif (os, cartilages, ligaments) et le système actif (muscles striés squelettiques et tendons). Les articulations mobiles (diarthroses) permettent l'amplitude des gestes sportifs.",
      "Pendant l'effort physique, le muscle transforme l'énergie chimique de l'ATP en énergie mécanique et thermique. L'échauffement élève la température musculaire et prévient les déchirures.",
    ],
    ch1Summary: [
      '206 os ; trois types d’articulations : mobiles, semi-mobiles, fixes.',
      'Muscle agoniste réalise le mouvement ; antagoniste s’y oppose.',
      'Filières : anaérobie alactique (sprint), lactique (400 m), aérobie (endurance).',
    ],
    ch1ExerciseQ:
      'Quelle filière énergétique prédomine lors d’une course d’endurance de 5 000 mètres ?',
    ch1ExerciseHint: 'Effort prolongé supérieur à 3 minutes en présence d’oxygène.',
    ch1ExerciseSol:
      'La filière aérobie, qui utilise l’oxygène pour oxyder le glycogène et les lipides.',
    ch2Title: 'Système Cardiorespiratoire et VO2max',
    ch2Formula: 'Qc = FC × VES   |   FC max ≈ 220 - âge',
    ch2Bullets: [
      'Débit cardiaque Qc = Fréquence cardiaque × Volume d’éjection systolique.',
      'La VO2max mesure la consommation maximale d’oxygène à l’effort.',
    ],
    ch2Lesson: [
      "L'adaptation à l'entraînement aérobie diminue la fréquence cardiaque de repos (bradycardie du sportif) et augmente le volume d'éjection systolique. Le débit cardiaque s'accroît pour alimenter les muscles actifs.",
      "La récupération active favorise l'élimination du lactate accumulé et le retour progressif à l'homéostasie.",
    ],
    ch2Summary: [
      'Qc = FC × VES (en L/min).',
      'VO2max exprimée en mL/min/kg.',
      'L’entraînement régulier augmente la capacité vitale pulmonaire.',
    ],
    ch2ExerciseQ: 'Calculez le débit cardiaque pour FC = 150 bpm et VES = 0,10 L.',
    ch2ExerciseHint: 'Multipliez FC par VES.',
    ch2ExerciseSol: 'Qc = 150 × 0,10 = 15 L/min.',
    q1Prompt: 'Combien d’os compte le squelette humain adulte ?',
    q1Choices: ['186 os', '206 os', '226 os', '246 os'],
    q1Correct: 1,
    q1Exp: 'Le squelette humain adulte comprend exactement 206 os.',
    q2Prompt: 'Quelle formule donne le débit cardiaque Qc ?',
    q2Choices: ['FC / VES', 'FC + VES', 'FC × VES', 'VES - FC'],
    q2Correct: 2,
    q2Exp:
      'Le débit cardiaque est le produit de la fréquence cardiaque (FC) par le volume d’éjection systolique (VES).',
  },
  {
    id: 'eps-didactique',
    title: 'Didactique & Règlements Sportifs',
    option: 'Éducation physique',
    shortDescription:
      'Conduite de leçon d’EPS, méthodologie de l’entraînement et règlements d’athlétisme et sports collectifs.',
    ch1Title: 'Structure d’une Séance d’EPS Scolaire',
    ch1Formula: 'Mise en train (15%) → Corps de leçon (70%) → Retour au calme (15%)',
    ch1Bullets: [
      'Prise en main et échauffement général puis spécifique.',
      'Corps de leçon : progression pédagogique du simple au complexe.',
      'Retour au calme, étirements doux et bilan avec les élèves.',
    ],
    ch1Lesson: [
      "En Éducation Physique, la séance scolaire suit trois phases strictes : la mise en train (appel, consignes de sécurité, échauffement), le corps de la leçon (exercices progressifs et situations d'application) et le retour au calme.",
      "L'enseignant veille à l'intensité adaptée à l'âge des apprenants, au placement visuel de la classe et à l'hygiène sportive.",
    ],
    ch1Summary: [
      '3 phases obligatoires : mise en train, corps de leçon, retour au calme.',
      'Principes didactiques : progressivité, sécurité, participation maximale.',
      'Évaluation formative motrice et comportementale.',
    ],
    ch1ExerciseQ: 'Citez trois objectifs de la phase d’échauffement avant une séance de saut en longueur.',
    ch1ExerciseHint: 'Pensez aux muscles, articulations et concentration.',
    ch1ExerciseSol:
      '1) Élever la température musculaire et articulaire ; 2) Prévenir les blessures (claquages, entorses) ; 3) Préparer la coordination nerveuse.',
    ch2Title: 'Athlétisme et Sports Collectifs (Règlements)',
    ch2Formula: 'Relais 4 × 100 m : zone de transmission = 30 m',
    ch2Bullets: [
      'Faux départ en sprint éliminatoire en compétition officielle.',
      'Dimensions officielles et fautes clés en football, basketball et volleyball.',
    ],
    ch2Lesson: [
      "Les épreuves d'athlétisme se répartissent en courses (vitesse, demi-fond, haies, relais), sauts (longueur, hauteur, triple saut) et lancers (poids, javelot, disque).",
      "En sports collectifs, le maître d'EPS doit connaître les règles d'arbitrage scolaire : durée des périodes, nombre de joueurs (11 en football, 5 en basketball, 6 en volleyball) et fautes techniques.",
    ],
    ch2Summary: [
      'Basketball : 5 joueurs sur le terrain, 4 quart-temps de 10 min (FIBA).',
      'Volleyball : 6 joueurs, set en 25 points avec 2 points d’écart.',
      'Saut en longueur : mordure interdite sur la planche d’appel.',
    ],
    ch2ExerciseQ: 'Combien de joueurs par équipe se trouvent simultanément sur un terrain de volleyball ?',
    ch2ExerciseHint: 'Trois en zone avant, trois en zone arrière.',
    ch2ExerciseSol: '6 joueurs par équipe sur le terrain.',
    q1Prompt: 'Quelle est la première phase d’une leçon d’Éducation Physique ?',
    q1Choices: [
      'Le retour au calme',
      'La mise en train et l’échauffement',
      'La compétition finale',
      'L’évaluation sommative',
    ],
    q1Correct: 1,
    q1Exp:
      'Toute séance d’EPS débute par la mise en train (prise en main et échauffement) afin de préparer l’organisme à l’effort.',
    q2Prompt: 'En règles FIBA (basketball), combien de joueurs par équipe jouent sur le terrain ?',
    q2Choices: ['5 joueurs', '6 joueurs', '7 joueurs', '11 joueurs'],
    q2Correct: 0,
    q2Exp: 'Une équipe de basketball aligne 5 joueurs simultanément sur le parquet.',
  },

  // TECHNIQUE INDUSTRIELLE — CONSTRUCTION (8 MATIÈRES EXPLICITES)
  {
    id: 'const-dessin',
    title: 'Dessin technique',
    option: 'Construction',
    shortDescription:
      'Projections orthogonales, coupes, cotation normalisée et plans d’architecture et de génie civil.',
    ch1Title: 'Projections Orthogonales et Échelles',
    ch1Formula: 'Échelle = Dimension sur le dessin / Dimension réelle',
    ch1Bullets: [
      'Méthode européenne de projection (vue de face, dessus, gauche).',
      'Échelles usuelles bâtiment : 1:100 (plan de masse), 1:50 (exécution), 1:20 (détail).',
      'Types de traits normalisés : fort continu, fin interrompu, mixte fin.',
    ],
    ch1Lesson: [
      "Le dessin technique de construction obéit aux normes ISO afin que tout technicien puisse lire un plan sans ambiguïté. En méthode européenne (symbole du cône tronqué à droite), la vue de dessus se place sous la vue de face et la vue de gauche à droite.",
      "Les échelles de réduction permettent de représenter un bâtiment sur format A4 ou A3. À l'échelle 1:50, 1 cm sur le papier correspond à 50 cm (0,50 m) dans la réalité.",
    ],
    ch1Summary: [
      'Échelle 1:50 : 2 cm sur le plan = 1 m réel.',
      'Trait continu fort : arêtes visibles ; trait interrompu : arêtes cachées.',
      'Trait mixte fin : axes de symétrie et plans de coupe.',
    ],
    ch1ExerciseQ:
      'Un mur mesure 6,50 m de longueur réelle. Quelle longueur mesure-t-il sur un plan à l’échelle 1:50 ?',
    ch1ExerciseHint: 'Convertissez 6,50 m en cm (650 cm) puis divisez par 50.',
    ch1ExerciseSol: '650 / 50 = 13 cm (130 mm) sur le plan.',
    ch2Title: 'Coupes Verticales, Plans de Coffrage et Cotation',
    ch2Formula: 'Hachures à 45° : maçonnerie / béton coupé',
    ch2Bullets: [
      'La coupe verticale montre les hauteurs sous plafond, dalles et fondations.',
      'Cotation en bâtiment : centimètres (< 1 m) ou mètres (≥ 1 m) ou millimètres en béton armé.',
    ],
    ch2Lesson: [
      "Une coupe architecturale résulte d'un plan sécant vertical traversant l'ouvrage. Les parties tranchées sont représentées par un trait fort et des hachures normalisées selon le matériau (béton armé, brique, bois, sol).",
      "La cotation indique les cotes extérieures (nu à nu, axes, baies) et les cotes de niveau (niveau fini ±0,00).",
    ],
    ch2Summary: [
      'Le plan de masse situe le bâtiment sur la parcelle.',
      'La coupe verticale indique les cotes d’altitude et épaisseurs de planchers.',
      'Toujours orienter le plan avec la flèche Nord.',
    ],
    ch2ExerciseQ: 'Quelle est la signification du repère de niveau « +2,80 » sur une coupe de bâtiment ?',
    ch2ExerciseHint: 'La référence ±0,00 est généralement le sol fini du rez-de-chaussée.',
    ch2ExerciseSol:
      'Il indique une hauteur de 2,80 mètres au-dessus du niveau de référence ±0,00.',
    q1Prompt: 'Sur un plan à l’échelle 1:50, quelle distance réelle représente un segment de 4 cm ?',
    q1Choices: ['0,80 m', '2,00 m', '4,00 m', '20,00 m'],
    q1Correct: 1,
    q1Exp: '4 cm × 50 = 200 cm = 2,00 mètres réels.',
    q2Prompt: 'En dessin technique (méthode européenne), quel type de trait représente une arête cachée ?',
    q2Choices: [
      'Trait continu fort',
      'Trait interrompu fin (pointillé)',
      'Trait mixte fort',
      'Trait à main levée',
    ],
    q2Correct: 1,
    q2Exp: 'Les arêtes et contours cachés sont tracés en trait interrompu fin normalisé.',
  },
  {
    id: 'const-assainissement',
    title: 'Assainissement',
    option: 'Construction',
    shortDescription:
      'Collecte des eaux usées et pluviales, dimensionnement des canalisations, fosses septiques et drainage.',
    ch1Title: 'Eaux Usées, Eaux Pluviales et Pentes d’Écoulement',
    ch1Formula: 'V = (1/n) · R_h^(2/3) · I^(1/2)   (Formule de Manning-Strickler)',
    ch1Bullets: [
      'Distinction EU (eaux usées), EV (eaux vannes) et EP (eaux pluviales).',
      'Système séparatif vs système unitaire.',
      'Pente minimale d’autocurage : 1% à 3% pour éviter les dépôts.',
    ],
    ch1Lesson: [
      "L'assainissement vise à collecter, évacuer et traiter les eaux usées domestiques (eaux ménagères et eaux vannes) ainsi que les eaux pluviales afin de protéger la santé publique et prévenir les inondations et l'érosion.",
      "Une canalisation gravitaire doit respecter une pente minimale (généralement 1,5 cm/m à 3 cm/m pour les branchements PVC) afin d'assurer l'autocurage (vitesse supérieure à 0,6 m/s).",
    ],
    ch1Summary: [
      'EU = cuisine/douche ; EV = toilettes ; EP = toitures/cours.',
      'Regard de visite obligatoire à chaque changement de direction ou de pente.',
      'Pente minimale d’autocurage ≥ 1% (1 cm par mètre).',
    ],
    ch1ExerciseQ:
      'Un collecteur d’eaux usées de 24 m de long a une pente de 2%. Quel est le dénivelé entre l’amont et l’aval ?',
    ch1ExerciseHint: 'Dénivelé = Longueur × Pente (2% = 0,02).',
    ch1ExerciseSol: 'Δh = 24 m × 0,02 = 0,48 m (soit 48 cm).',
    ch2Title: 'Fosse Septique, Puisard et Traitement Autonome',
    ch2Formula: 'Fosse septique (décantation + digestion anaérobie) → Puisard / Épandage',
    ch2Bullets: [
      'Ne jamais raccorder les eaux pluviales dans une fosse septique.',
      'Ventilation haute indispensable pour évacuer les gaz (H₂S, CH₄).',
    ],
    ch2Lesson: [
      "En assainissement individuel, la fosse toutes eaux reçoit les eaux vannes et ménagères prétraitées (bac à graisse). Les matières solides décantent sous forme de boues et subissent une fermentation anaérobie.",
      "À la sortie de la fosse, l'effluent clarifié est infiltré dans le sol via un puits perdu (puisard) ou un lit d'épandage souterrain, implanté à distance réglementaire des puits d'eau potable.",
    ],
    ch2Summary: [
      'Bac à graisse placé en amont pour les eaux de cuisine.',
      'Les eaux de pluie (EP) vont directement vers les caniveaux ou puisards séparés.',
      'Distance de sécurité ≥ 15 à 35 m entre puisard et point d’eau.',
    ],
    ch2ExerciseQ: 'Pourquoi est-il interdit de diriger les eaux de pluie dans une fosse septique ?',
    ch2ExerciseHint: 'Pensez au débit brutal lors d’un orage tropical.',
    ch2ExerciseSol:
      'L’afflux massif d’eau de pluie lessiverait la fosse, remettrait les boues en suspension et colmaterait le puisard.',
    q1Prompt: 'Quel est le dénivelé total d’un tuyau d’assainissement de 30 m posé avec une pente de 1,5% ?',
    q1Choices: ['0,15 m', '0,30 m', '0,45 m', '1,50 m'],
    q1Correct: 2,
    q1Exp: '30 m × (1,5 / 100) = 0,45 m (45 cm).',
    q2Prompt: 'Quel ouvrage place-t-on à chaque changement de direction ou jonction de conduites enterrées ?',
    q2Choices: ['Un siphon de sol', 'Un regard de visite', 'Une crépine', 'Un clapet antiretour'],
    q2Correct: 1,
    q2Exp: 'Les regards de visite permettent l’inspection, le curage et le raccordement des canalisations.',
  },
  {
    id: 'const-beton',
    title: 'Béton',
    option: 'Construction',
    shortDescription:
      'Constituants, formulation et dosage du béton, béton armé, armatures, enrobage et mise en œuvre.',
    ch1Title: 'Constituants et Dosage du Béton',
    ch1Formula: 'Béton = Ciment + Sable + Gravier + Eau (E/C ≈ 0,45 à 0,55)',
    ch1Bullets: [
      'Dosage courant pour béton armé : 350 kg/m³ de ciment (7 sacs de 50 kg).',
      'Béton de propreté : dosé à 150 kg/m³ ; gros béton : 250 kg/m³.',
      'Un excès d’eau chute fortement la résistance mécanique à 28 jours.',
    ],
    ch1Lesson: [
      "Le béton est un matériau composite obtenu par mélange homogène de ciment (liant hydraulique), d'eau, de granulats fins (sable) et de gros granulats (gravier/concassé). Sa résistance caractéristique se mesure à 28 jours sur éprouvette cylindrique (fc28).",
      "Le rapport Eau/Ciment (E/C) gouverne à la fois l'ouvrabilité (mesurée au cône d'Abrams) et la résistance finale. La cure du béton consiste à le maintenir humide durant les premiers jours pour éviter la fissuration de retrait.",
    ],
    ch1Summary: [
      '1 sac de ciment courant = 50 kg → 350 kg/m³ = 7 sacs/m³.',
      'Cône d’Abrams mesure l’affaissement (consistance du béton frais).',
      'Vibration du béton chasse les bulles d’air et assure la compacité.',
    ],
    ch1ExerciseQ: 'Combien de sacs de ciment de 50 kg faut-il pour couler 4 m³ de béton armé dosé à 350 kg/m³ ?',
    ch1ExerciseHint: 'Masse totale = 4 × 350 kg ; divisez ensuite par 50 kg.',
    ch1ExerciseSol: '4 × 350 = 1 400 kg de ciment. 1 400 / 50 = 28 sacs.',
    ch2Title: 'Béton Armé : Rôle des Aciers et Enrobage',
    ch2Formula: 'Béton résiste à la compression | Acier résiste à la traction',
    ch2Bullets: [
      'Aciers haute adhérence (HA FeE400 / FeE500) dans les zones tendues.',
      'Étriers et cadres reprennent l’effort tranchant dans les poutres.',
      'Enrobage minimal : 2,5 cm à 5 cm selon l’exposition pour éviter la corrosion.',
    ],
    ch2Lesson: [
      "Le béton non armé résiste très bien à la compression mais rompt rapidement en traction. On associe donc des barres d'acier dans la zone tendue (partie inférieure d'une poutre sur deux appuis, partie supérieure d'une console).",
      "Les aciers longitudinaux reprennent les moments fléchissants, tandis que les armatures transversales (cadres, étriers) reprennent l'effort tranchant et empêchent le flambement des barres comprimées.",
    ],
    ch2Summary: [
      'Poutre simplement appuyée : aciers principaux tendus en fibre inférieure.',
      'Poteau : armatures longitudinales + cadres transversaux.',
      'Enrobage protège l’acier contre l’oxydation et l’incendie.',
    ],
    ch2ExerciseQ: 'Où place-t-on les armatures principales tendues dans une poutre console (encastrée à un bout) ?',
    ch2ExerciseHint: 'Quand une console fléchit vers le bas, quelle fibre s’allonge ?',
    ch2ExerciseSol: 'En fibre supérieure (partie haute), car c’est la zone tendue d’une console.',
    q1Prompt: 'Quel essai de chantier mesure l’ouvrabilité (consistance) du béton frais ?',
    q1Choices: [
      'L’essai Proctor',
      'L’essai au cône d’Abrams',
      'L’essai Los Angeles',
      'L’essai de traction sur acier',
    ],
    q1Correct: 1,
    q1Exp: 'L’affaissement au cône d’Abrams (slump test) caractérise la plasticité du béton frais.',
    q2Prompt: 'Pour 2 m³ de béton armé dosé à 350 kg/m³, combien de sacs de ciment de 50 kg sont nécessaires ?',
    q2Choices: ['7 sacs', '10 sacs', '14 sacs', '20 sacs'],
    q2Correct: 2,
    q2Exp: '2 m³ × 350 kg/m³ = 700 kg ; 700 / 50 = 14 sacs de 50 kg.',
  },
  {
    id: 'const-electricite',
    title: 'Électricité',
    option: 'Construction',
    shortDescription:
      'Installations électriques du bâtiment, schémas unifilaires, calibres de protection et mise à la terre.',
    ch1Title: 'Circuits Éclairage, Prises et Schémas du Bâtiment',
    ch1Formula: 'P = U · I · cos φ   |   S = 1,5 mm² (éclairage) ; 2,5 mm² (prises)',
    ch1Bullets: [
      'Couleurs normalisées : Bleu = Neutre, Vert-Jaune = Terre, Rouge/Marron = Phase.',
      'Section minimale : 1,5 mm² (disjoncteur 10A/16A) pour éclairage ; 2,5 mm² (16A/20A) pour prises.',
      'Montages : simple allumage, double allumage, va-et-vient, télérupteur.',
    ],
    ch1Lesson: [
      "Dans une construction, l'installation électrique basse tension (220-230 V monophasé ou 380-400 V triphasé) est subdivisée en circuits spécialisés protégés au tableau général.",
      "Le va-et-vient permet de commander un point lumineux depuis deux endroits distincts (couloir, chambre), tandis que le télérupteur est utilisé à partir de trois points de commande avec des boutons-poussoirs.",
    ],
    ch1Summary: [
      'Montage va-et-vient = 2 interrupteurs reliés par 2 navettes.',
      'Éclairage : fil 1,5 mm² ; Prises 16A : fil 2,5 mm² ; Cuisinière : 6 mm².',
      'Interrupteur toujours branché sur le conducteur de Phase.',
    ],
    ch1ExerciseQ: 'Calculez le courant absorbé par un chauffe-eau de 2 200 W sous 220 V (cos φ = 1).',
    ch1ExerciseHint: 'Utilisez I = P / U.',
    ch1ExerciseSol: 'I = 2 200 / 220 = 10 A. On le protège par un disjoncteur adapté (16 A) sur fil 2,5 mm².',
    ch2Title: 'Protection Différentielle et Mise à la Terre',
    ch2Formula: 'IΔn = 30 mA (protection des personnes contre les contacts indirects)',
    ch2Bullets: [
      'Disjoncteur magnétothermique protège les câbles contre surcharges et courts-circuits.',
      'Interrupteur différentiel 30 mA protège les personnes contre l’électrocution.',
      'Prise de terre par piquet ou boucle en fond de fouille.',
    ],
    ch2Lesson: [
      "La mise à la terre relie toutes les masses métalliques des appareils et du bâtiment à un piquet ou une ceinture en cuivre enterrée en fond de fouille.",
      "Associée à un dispositif différentiel haute sensibilité (30 mA), la terre coupe instantanément l'alimentation dès qu'un courant de fuite apparaît.",
    ],
    ch2Summary: [
      '30 mA = seuil de protection des personnes dans les locaux d’habitation.',
      'Conducteur de protection (PE) toujours vert-jaune.',
      'Boucle de terre posée au fond des tranchées de fondation.',
    ],
    ch2ExerciseQ: 'Quelle est la couleur normalisée du conducteur de terre (PE) dans un bâtiment ?',
    ch2ExerciseHint: 'Couleur bicolore obligatoire.',
    ch2ExerciseSol: 'Vert-jaune.',
    q1Prompt: 'Quelle section minimale de conducteur en cuivre utilise-t-on pour un circuit de prises 16 A ?',
    q1Choices: ['0,75 mm²', '1,5 mm²', '2,5 mm²', '6 mm²'],
    q1Correct: 2,
    q1Exp: 'Les circuits de prises de courant 16 A/20 A nécessitent au minimum du fil de 2,5 mm².',
    q2Prompt: 'Quel appareil protège spécifiquement les personnes contre les courants de fuite à la terre ?',
    q2Choices: [
      'Le fusible gG',
      'Le disjoncteur différentiel 30 mA',
      'Le télérupteur',
      'Le compteur d’énergie',
    ],
    q2Correct: 1,
    q2Exp:
      'Le dispositif différentiel 30 mA détecte la différence de courant entre phase et neutre et coupe le circuit en cas de fuite.',
  },
  {
    id: 'const-graphostatique',
    title: 'Graphostatique',
    option: 'Construction',
    shortDescription:
      'Composition graphique des forces, polygone funiculaire, réactions d’appuis et méthode de Cremona.',
    ch1Title: 'Polygone des Forces et Polygone Funiculaire',
    ch1Formula: 'Équilibre graphique : Polygone des forces fermé + Funiculaire fermé',
    ch1Bullets: [
      'Représentation d’une force à une échelle choisie (ex. : 1 cm = 10 kN).',
      'Dynamique des forces : somme vectorielle R = ΣF.',
      'Polygone funiculaire détermine la ligne d’action exacte de la résultante.',
    ],
    ch1Lesson: [
      "La graphostatique résout les problèmes d'équilibre des structures par le tracé géométrique précis. Pour un système de forces coplanaires non concourantes, le dynamique donne l'intensité et la direction de la résultante R.",
      "En choisissant un pôle O et en traçant les rayons polaires 1, 2, 3..., on reporte ces parallèles sur l'épure de situation pour former le polygone funiculaire dont l'intersection des côtés extrêmes localise la ligne d'action de R.",
    ],
    ch1Summary: [
      'Équilibre = polygone des forces fermé ET polygone funiculaire fermé.',
      'La ligne de fermeture du funiculaire donne le rayon polaire séparant Ra et Rb.',
      'Précision dépend de l’échelle des forces et de l’échelle des longueurs.',
    ],
    ch1ExerciseQ:
      'À l’échelle 1 cm = 5 kN, quelle longueur de vecteur représente une charge verticale de 35 kN ?',
    ch1ExerciseHint: 'Divisez 35 kN par 5 kN/cm.',
    ch1ExerciseSol: '35 / 5 = 7 cm dirigé verticalement vers le bas.',
    ch2Title: 'Épure de Cremona pour les Treillis (Fermes)',
    ch2Formula: 'n barres + 3 réactions = 2 × nœuds (treillis isostatique)',
    ch2Bullets: [
      'Application aux fermes de charpente métallique ou en bois.',
      'On progresse de nœud en nœud comportant au maximum 2 inconnues.',
      'Permet de distinguer les barres tendues (tirants) des barres comprimées.',
    ],
    ch2Lesson: [
      "L'épure de Cremona permet de déterminer graphiquement l'effort normal dans toutes les barres d'une ferme articulée (treillis) en superposant les polygones d'équilibre de chaque nœud.",
      "Après avoir déterminé les réactions d'appuis, on parcourt chaque nœud dans un sens constant (horaire ou antihoraire). Le sens des flèches sur le nœud indique si la barre travaille en traction (flèche sortante) ou en compression (flèche entrante).",
    ],
    ch2Summary: [
      'Nœud de départ : max 2 barres inconnues.',
      'Sens de parcours identique pour tous les nœuds (notation de Bow).',
      'Flèche vers le nœud = compression ; flèche qui s’éloigne = traction.',
    ],
    ch2ExerciseQ:
      'Une ferme comporte 6 nœuds. Combien de barres doit-elle posséder pour être isostatique avec 3 réactions d’appuis ?',
    ch2ExerciseHint: 'Utilisez b + 3 = 2n.',
    ch2ExerciseSol: 'b = 2(6) - 3 = 12 - 3 = 9 barres.',
    q1Prompt: 'En graphostatique, à quoi sert le polygone funiculaire pour un système de forces parallèles ?',
    q1Choices: [
      'À calculer le poids propre du béton',
      'À trouver la position de la ligne d’action de la résultante ou les réactions d’appuis',
      'À mesurer la dureté de l’acier',
      'À tracer les courbes de niveau',
    ],
    q1Correct: 1,
    q1Exp:
      'Le polygone funiculaire localise la droite d’action de la résultante et permet, via sa ligne de fermeture, de trouver les réactions d’appuis.',
    q2Prompt: 'Quelle méthode graphique détermine les efforts dans les barres d’une ferme de toiture ?',
    q2Choices: [
      'La méthode d’Abrams',
      'L’épure de Cremona',
      'La courbe de Gauss',
      'Le diagramme de Mollier',
    ],
    q2Correct: 1,
    q2Exp: 'L’épure de Cremona résout graphiquement l’équilibre nœud par nœud des treillis plans.',
  },
  {
    id: 'const-mecanique',
    title: 'Mécanique appliquée',
    option: 'Construction',
    shortDescription:
      'Statique des solides, moments, centre de gravité, moment quadratique et équilibre des appuis.',
    ch1Title: 'Équilibre Statique et Réactions d’Appuis',
    ch1Formula: 'ΣFx = 0  |  ΣFy = 0  |  ΣM/O = 0',
    ch1Bullets: [
      'Appui simple (rouleau) = 1 inconnue ; articulation = 2 inconnues ; encastrement = 3 inconnues.',
      'Moment d’une force : M = F × bras de levier d (en N·m ou kN·m).',
      'Une charge répartie q (kN/m) sur L équivaut à Q = q·L appliquée au milieu.',
    ],
    ch1Lesson: [
      "En mécanique appliquée au bâtiment, tout ouvrage ou élément porteur immobile satisfait aux trois équations d'équilibre de la statique plane : somme des forces horizontales nulle, somme des forces verticales nulle et somme des moments nulle par rapport à tout point.",
      "Pour déterminer les réactions d'une poutre sur deux appuis simples A et B, on écrit d'abord ΣM/A = 0 afin d'isoler directement la réaction RB, puis ΣFy = 0 pour trouver RA.",
    ],
    ch1Summary: [
      '3 équations d’équilibre plan : ΣFx = 0, ΣFy = 0, ΣM = 0.',
      'Charge uniformément répartie q sur L → résultante q·L à L/2.',
      'Unité SI du moment : Newton-mètre (N·m) ou kN·m.',
    ],
    ch1ExerciseQ:
      'Une poutre AB de portée L = 6 m supporte une charge ponctuelle P = 12 kN à 2 m de A. Calculez les réactions RA et RB.',
    ch1ExerciseHint: 'Écrivez ΣM/A = 0 : RB × 6 - 12 × 2 = 0.',
    ch1ExerciseSol: 'RB = (12 × 2) / 6 = 4 kN. Puis RA = 12 - 4 = 8 kN.',
    ch2Title: 'Centre de Gravité et Moment Quadratique',
    ch2Formula: 'I_x = b · h³ / 12  (section rectangulaire b × h)',
    ch2Bullets: [
      'Centre de gravité d’une section composée (T, L, I) par moments statiques.',
      'Théorème de Huygens : I = I_G + A · d².',
    ],
    ch2Lesson: [
      "Les propriétés géométriques des sections (aire A, centre de gravité G, moment quadratique I) conditionnent la rigidité des poutres et poteaux.",
      "Pour une poutre rectangulaire de largeur b et hauteur h, le moment quadratique vaut bh³/12 : augmenter la hauteur h accroît la rigidité au cube !",
    ],
    ch2Summary: [
      'x_G = Σ(A_i · x_i) / ΣA_i et y_G = Σ(A_i · y_i) / ΣA_i.',
      'Section rectangulaire : I = b·h³/12.',
      'Théorème de Huygens permet de déplacer l’axe de référence.',
    ],
    ch2ExerciseQ: 'Calculez le moment quadratique I_x d’une poutre rectangulaire de largeur b = 20 cm et hauteur h = 30 cm.',
    ch2ExerciseHint: 'Appliquez I_x = (b × h³) / 12.',
    ch2ExerciseSol: 'I_x = (20 × 30³) / 12 = (20 × 27 000) / 12 = 45 000 cm⁴.',
    q1Prompt:
      'Une poutre de 5 m sur deux appuis A et B porte une charge centrée de 20 kN au milieu. Que valent RA et RB ?',
    q1Choices: ['RA = 5 kN ; RB = 15 kN', 'RA = 10 kN ; RB = 10 kN', 'RA = 20 kN ; RB = 0', 'RA = 12 kN ; RB = 8 kN'],
    q1Correct: 1,
    q1Exp: 'Par symétrie d’une charge centrée au milieu, chaque appui reprend la moitié : 20 / 2 = 10 kN.',
    q2Prompt: 'Quelle est la formule du moment quadratique d’un rectangle de base b et de hauteur h ?',
    q2Choices: ['b · h / 2', 'b² · h / 12', 'b · h³ / 12', 'π · d⁴ / 64'],
    q2Correct: 2,
    q2Exp: 'Le moment quadratique par rapport à l’axe neutre horizontal d’un rectangle est I = b·h³ / 12.',
  },
  {
    id: 'const-rdm',
    title: 'Résistance des matériaux',
    option: 'Construction',
    shortDescription:
      'Sollicitations simples (traction, compression, cisaillement), loi de Hooke et flexion des poutres.',
    ch1Title: 'Traction, Compression et Loi de Hooke',
    ch1Formula: 'σ = N / S ≤ σ_adm   |   σ = E · ε   (ε = ΔL / L)',
    ch1Bullets: [
      'Contrainte normale σ = Effort normal N / Aire de la section S (en MPa = N/mm²).',
      'Loi de Hooke dans le domaine élastique : ΔL = (N · L) / (E · S).',
      'Condition de sécurité : σ_max ≤ R_e / s (coefficient de sécurité s).',
    ],
    ch1Lesson: [
      "La Résistance des Matériaux (RDM) vérifie qu'un élément de structure ne rompt pas et ne se déforme pas excessivement sous les charges. En traction ou compression simple, la contrainte normale σ est uniforme sur la section droite : σ = N / S.",
      "Un Mégapascal (1 MPa) équivaut exactement à 1 N/mm². Le module d'Young E caractérise la rigidité du matériau (E ≈ 210 000 MPa pour l'acier).",
    ],
    ch1Summary: [
      '1 MPa = 1 N/mm² = 10⁶ N/m².',
      'Condition de résistance : N / S ≤ σ_adm.',
      'Allongement ΔL = N·L / (E·S).',
    ],
    ch1ExerciseQ:
      'Une barre d’acier de section S = 200 mm² supporte une traction N = 30 000 N. Calculez la contrainte σ en MPa.',
    ch1ExerciseHint: 'Divisez N (en N) par S (en mm²) pour obtenir directement des MPa.',
    ch1ExerciseSol: 'σ = 30 000 / 200 = 150 MPa.',
    ch2Title: 'Flexion Simple : Effort Tranchant V et Moment Fléchissant M',
    ch2Formula: 'dM/dx = V   |   σ_max = (M_max · v) / I_x',
    ch2Bullets: [
      'Poutre sur 2 appuis avec charge concentrée P au milieu : M_max = P·L / 4.',
      'Charge uniformément répartie q sur L : M_max = q·L² / 8.',
      'La contrainte de flexion est nulle sur la fibre neutre et maximale aux bords.',
    ],
    ch2Lesson: [
      "En flexion simple, chaque section droite subit un effort tranchant V(x) et un moment fléchissant M(x). Le moment fléchissant atteint son extremum là où l'effort tranchant s'annule (ou change de signe).",
      "Les formules classiques de l'Exetat sont M_max = P·L/4 (charge centrée P) et M_max = q·L²/8 (charge répartie q).",
    ],
    ch2Summary: [
      'Charge répartie q sur L : M_max = q·L² / 8 au centre.',
      'Charge ponctuelle P au centre : M_max = P·L / 4.',
      'Formule de Navier : σ = M·y / I.',
    ],
    ch2ExerciseQ:
      'Calculez le moment fléchissant maximal d’une poutre de 4 m sur 2 appuis supportant q = 10 kN/m.',
    ch2ExerciseHint: 'Utilisez M_max = q · L² / 8.',
    ch2ExerciseSol: 'M_max = (10 × 4²) / 8 = 160 / 8 = 20 kN·m.',
    q1Prompt: 'Une barre de section S = 400 mm² subit un effort axial N = 48 000 N. Quelle est sa contrainte σ ?',
    q1Choices: ['80 MPa', '100 MPa', '120 MPa', '160 MPa'],
    q1Correct: 2,
    q1Exp: 'σ = N / S = 48 000 N / 400 mm² = 120 N/mm² = 120 MPa.',
    q2Prompt: 'Quel est le moment fléchissant maximal d’une poutre de portée L portant une charge répartie q ?',
    q2Choices: ['q·L / 2', 'q·L² / 4', 'q·L² / 8', 'q·L² / 12'],
    q2Correct: 2,
    q2Exp: 'Pour une poutre isostatique uniformément chargée, M_max = q·L² / 8 à mi-travée.',
  },
  {
    id: 'const-procedes',
    title: 'Procédés généraux',
    option: 'Construction',
    shortDescription:
      'Implantation, terrassements, fondations superficielles et profondes, maçonnerie, coffrages et toitures.',
    ch1Title: 'Implantation, Terrassements et Fondations',
    ch1Formula: 'P = Q_total / S_semelle ≤ σ_sol   (portance du sol)',
    ch1Bullets: [
      'Implantation par chaises d’angle et règle 3-4-5 (théorème de Pythagore).',
      'Fouilles en rigole (semelles filantes) et en puits (semelles isolées).',
      'Fondations profondes sur pieux lorsque le bon sol est à grande profondeur.',
    ],
    ch1Lesson: [
      "Avant tout terrassement, le géomètre ou chef de chantier réalise le décapage de la terre végétale et l'implantation des axes du bâtiment à l'aide de chaises d'implantation hors emprise des fouilles.",
      "Les fondations transmettent les charges du bâtiment au terrain d'assise. On distingue les fondations superficielles (semelles filantes sous murs, semelles isolées sous poteaux, radier général) des fondations profondes (pieux, micropieux).",
    ],
    ch1Summary: [
      'Triangle 3-4-5 vérifie l’angle droit à 90° sur chantier.',
      'Béton de propreté (5 à 10 cm) obligatoire au fond de fouille avant le ferraillage.',
      'Radier utilisé quand les semelles couvrent plus de 50% de l’emprise.',
    ],
    ch1ExerciseQ:
      'Un poteau transmet 400 kN à une semelle carrée sur un sol admissible à 0,25 MPa (250 kN/m²). Quelle surface minimale faut-il ?',
    ch1ExerciseHint: 'S_min = Charge / Portance du sol.',
    ch1ExerciseSol: 'S_min = 400 / 250 = 1,60 m² (soit une semelle carrée de côté √1,60 ≈ 1,30 m).',
    ch2Title: 'Maçonnerie, Coffrages et Couvertures',
    ch2Formula: 'Joints décalés (en quinconce) pour assurer le chaînage mécanique',
    ch2Bullets: [
      'Blocs de ciment, briques cuites et mortier de hourdage (300-400 kg/m³).',
      'Chaînages horizontaux et verticaux pour la stabilité des murs.',
      'Charpente bois ou métallique et couverture en tôles ondulées/bacs acier.',
    ],
    ch2Lesson: [
      "Le montage des murs en blocs creux de ciment ou briques cuites impose de croiser les joints verticaux d'une assise à l'autre et de vérifier l'aplomb au fil à plomb et l'horizontalité au niveau à bulle.",
      "Les coffrages doivent être étanches, rigides et étayés pour résister à la poussée hydrostatique du béton frais jusqu'au décoffrage.",
    ],
    ch2Summary: [
      'Mortier courant de pose : 1 volume de ciment pour 3 à 4 volumes de sable.',
      'Étaiement vertical maintient les coffrages de dalles et poutres.',
      'Pente de toiture en tôles adaptée aux pluies tropicales (≥ 15%).',
    ],
    ch2ExerciseQ: 'À quoi sert le béton de propreté coulé au fond d’une fouille avant de poser les armatures ?',
    ch2ExerciseHint: 'Pensez au contact entre l’acier et la terre humide.',
    ch2ExerciseSol:
      'Il isole les armatures du sol naturel, évite la perte de laitance du béton armé et offre une surface plane de travail.',
    q1Prompt: 'Quel principe géométrique utilise-t-on sur chantier avec des longueurs 3 m, 4 m et 5 m pour tracer un angle droit ?',
    q1Choices: [
      'Le théorème de Thalès',
      'La réciproque du théorème de Pythagore',
      'La loi de Hooke',
      'Le principe d’Archimède',
    ],
    q1Correct: 1,
    q1Exp: 'Comme 3² + 4² = 9 + 16 = 25 = 5², le triangle 3-4-5 forme exactement un angle droit de 90°.',
    q2Prompt: 'Quel type de fondation choisit-on lorsque le terrain porteur résistant se trouve à 12 m de profondeur ?',
    q2Choices: [
      'Semelle isolée superficielle',
      'Semelle filante',
      'Fondation profonde sur pieux',
      'Chape de propreté',
    ],
    q2Correct: 2,
    q2Exp: 'Au-delà de 3 à 5 m de profondeur, on recourt aux fondations profondes (pieux ou puits).',
  },

  // AUTRES OPTIONS TECHNIQUES INDUSTRIELLES
  {
    id: 'elec-electrotech',
    title: 'Électrotechnique & Circuits',
    option: 'Électricité',
    shortDescription:
      'Lois des mailles, courant alternatif triphasé, puissances et relèvement du facteur de puissance.',
    ch1Title: 'Circuits Linéaires et Régime Triphasé',
    ch1Formula: 'U = √3 · V   |   P = √3 · U · I · cos φ',
    ch1Bullets: [
      'En triphasé 230/400 V : tension simple V = 230 V, tension composée U = 400 V.',
      'Couplage étoile (Y) vs couplage triangle (Δ).',
    ],
    ch1Lesson: [
      "Le réseau triphasé équilibré alimente les ateliers et usines en trois tensions déphasées de 120° (2π/3). La relation fondamentale lie la tension composée U entre phases à la tension simple V entre phase et neutre : U = √3 · V.",
      "Le choix du couplage étoile ou triangle sur un récepteur dépend de la tension du réseau et des tensions nominales inscrites sur la plaque signalétique.",
    ],
    ch1Summary: [
      'U = √3 · V (400 V ≈ 1,732 × 230 V).',
      'Puissance active P = √3 · U · I · cos φ (en W).',
      'Puissance réactive Q = √3 · U · I · sin φ (en var).',
    ],
    ch1ExerciseQ: 'Calculez la puissance active d’un moteur triphasé absorbant I = 10 A sous U = 400 V avec cos φ = 0,8.',
    ch1ExerciseHint: 'Utilisez P = √3 × U × I × cos φ (√3 ≈ 1,732).',
    ch1ExerciseSol: 'P = 1,732 × 400 × 10 × 0,8 ≈ 5 542 W (5,54 kW).',
    ch2Title: 'Machines Électriques et Compensation d’Énergie Réactive',
    ch2Formula: 'Qc = P · (tan φ₁ - tan φ₂)   |   n_s = 60 · f / p',
    ch2Bullets: [
      'Moteur asynchrone triphasé : vitesse de synchronisme n_s = 60f/p.',
      'Condensateurs en parallèle améliorent le cos φ et réduisent les pertes en ligne.',
    ],
    ch2Lesson: [
      "Le moteur asynchrone triphasé est la machine la plus utilisée dans l'industrie. Son glissement g = (n_s - n)/n_s caractérise l'écart entre la vitesse du champ tournant n_s et celle du rotor n.",
      "Pour éviter les pénalités SNEL liées à un cos φ trop faible (< 0,85), on installe une batterie de condensateurs qui fournit la puissance réactive localement.",
    ],
    ch2Summary: [
      'Glissement g = (n_s - n) / n_s.',
      'Transformateur modifie U selon le rapport m = N₂ / N₁.',
      'Relèvement du cos φ diminue l’intensité en ligne.',
    ],
    ch2ExerciseQ: 'Un moteur à 4 pôles (p = 2 paires de pôles) fonctionne à 50 Hz. Quelle est sa vitesse de synchronisme ?',
    ch2ExerciseHint: 'n_s = (60 × f) / p.',
    ch2ExerciseSol: 'n_s = (60 × 50) / 2 = 1 500 tr/min.',
    q1Prompt: 'Dans un réseau triphasé 230 V / 400 V, quelle relation lie U et V ?',
    q1Choices: ['U = 2 · V', 'U = √3 · V', 'U = V / √3', 'U = 3 · V'],
    q1Correct: 1,
    q1Exp: 'En triphasé équilibré, la tension composée U vaut √3 fois la tension simple V.',
    q2Prompt: 'Quelle est la vitesse de synchronisme d’un moteur à 2 paires de pôles (p = 2) sous 50 Hz ?',
    q2Choices: ['750 tr/min', '1 000 tr/min', '1 500 tr/min', '3 000 tr/min'],
    q2Correct: 2,
    q2Exp: 'n_s = 60 × 50 / 2 = 1 500 tours par minute.',
  },
  {
    id: 'eln-analogique',
    title: 'Électronique Analogique & Numérique',
    option: 'Électronique',
    shortDescription:
      'Semi-conducteurs, diodes, transistors bipolaires, amplificateurs opérationnels et logique combinatoire.',
    ch1Title: 'Diodes, Redressement et Transistor Bipolaire',
    ch1Formula: 'I_C = β · I_B   |   U_moy = U_max / π (mono) ou 2·U_max / π (double)',
    ch1Bullets: [
      'Diode au silicium : tension de seuil V_d ≈ 0,7 V.',
      'Pont de Graetz (4 diodes) réalise le redressement double alternance.',
      'Transistor NPN en régime linéaire (amplification) ou saturé (commutation).',
    ],
    ch1Lesson: [
      "La jonction PN forme la base de la diode qui ne conduit le courant que dans le sens direct (de l'anode vers la cathode) lorsque la tension dépasse environ 0,7 V pour le silicium.",
      "Le transistor bipolaire fonctionne en amplification linéaire lorsque I_C = β · I_B, ou en interrupteur commandé (bloqué / saturé) pour piloter des relais et circuits logiques.",
    ],
    ch1Summary: [
      'Diode silicium : seuil 0,7 V.',
      'Pont de diodes + condensateur = alimentation continue filtrée.',
      'Gain en courant du transistor : β = I_C / I_B.',
    ],
    ch1ExerciseQ: 'Un transistor a un gain β = 120 et un courant de base I_B = 0,2 mA. Calculez I_C.',
    ch1ExerciseHint: 'Multipliez β par I_B.',
    ch1ExerciseSol: 'I_C = 120 × 0,2 mA = 24 mA.',
    ch2Title: 'Logique Numérique, Algèbre de Boole et Portes',
    ch2Formula: 'De Morgan : (A + B)̅ = A̅ · B̅   |   (A · B)̅ = A̅ + B̅',
    ch2Bullets: [
      'Conversion binaire, décimale et hexadécimale.',
      'Portes ET, OU, NON, NAND, NOR, XOR et tableaux de Karnaugh.',
    ],
    ch2Lesson: [
      "Les systèmes numériques représentent l'information en base 2 (bits 0 et 1). L'algèbre de Boole permet de simplifier les équations logiques afin de réduire le nombre de portes nécessaires.",
      "Les théorèmes de De Morgan permettent de transformer toute fonction logique pour l'implanter uniquement avec des portes NAND ou NOR universelles.",
    ],
    ch2Summary: [
      '1010₂ = 10₁₀ = A₁₆.',
      'NAND et NOR sont des portes universelles.',
      'Tableau de Karnaugh regroupe les 1 adjacents par puissances de 2.',
    ],
    ch2ExerciseQ: 'Convertissez le nombre binaire 11010₂ en base décimale.',
    ch2ExerciseHint: '16 + 8 + 0 + 2 + 0.',
    ch2ExerciseSol: '1×2⁴ + 1×2³ + 0×2² + 1×2¹ + 0×2⁰ = 16 + 8 + 2 = 26.',
    q1Prompt: 'Combien de diodes comporte un pont redresseur de Graetz double alternance ?',
    q1Choices: ['1 diode', '2 diodes', '4 diodes', '6 diodes'],
    q1Correct: 2,
    q1Exp: 'Le pont de Graetz monophasé utilise 4 diodes montées en losange.',
    q2Prompt: 'Quelle est la valeur décimale du nombre binaire 10110₂ ?',
    q2Choices: ['18', '20', '22', '26'],
    q2Correct: 2,
    q2Exp: '1×16 + 0×8 + 1×4 + 1×2 + 0×1 = 16 + 4 + 2 = 22.',
  },
  {
    id: 'meca-generale',
    title: 'Mécanique Générale & Usinage',
    option: 'Mécanique',
    shortDescription:
      'Transmission de puissance, engrenages, frottement, usinage par enlèvement de copeaux et métrologie.',
    ch1Title: 'Engrenages, Courroies et Rapport de Transmission',
    ch1Formula: 'r = N_sortie / N_entrée = Z_1 / Z_2 = D_1 / D_2',
    ch1Bullets: [
      'Engrenage extérieur inverse le sens de rotation ; rapport k = Z₁ / Z₂.',
      'Couple transmis : C = P / ω avec ω = 2π·N / 60.',
    ],
    ch1Lesson: [
      "Les organes de transmission transmettent le mouvement et le couple d'un arbre moteur à un arbre récepteur. Pour un engrenage à denture droite, le diamètre primitif vaut d = m · Z (module × nombre de dents).",
      "Lorsque deux roues engrènent, elles possèdent obligatoirement le même module m. Le rapport de réduction permet d'augmenter le couple en réduisant la vitesse.",
    ],
    ch1Summary: [
      'Module m identique pour deux roues qui engrènent : d = m · Z.',
      'Entraxe extérieur : a = m · (Z₁ + Z₂) / 2.',
      'Puissance mécanique : P = C · ω.',
    ],
    ch1ExerciseQ:
      'Un pignon de Z₁ = 20 dents tournant à 1 200 tr/min entraîne une roue de Z₂ = 60 dents. Calculez N₂.',
    ch1ExerciseHint: 'N₂ = N₁ × (Z₁ / Z₂).',
    ch1ExerciseSol: 'N₂ = 1 200 × (20 / 60) = 400 tr/min.',
    ch2Title: 'Tournage, Fraisage et Vitesses de Coupe',
    ch2Formula: 'N = (1 000 · V_c) / (π · D)   (tr/min)',
    ch2Bullets: [
      'Vitesse de coupe V_c exprimée en m/min ; diamètre D en mm.',
      'Contrôle dimensionnel au pied à coulisse (1/50 mm) et micromètre (0,01 mm).',
    ],
    ch2Lesson: [
      "En usinage conventionnel (tour parallèle et fraiseuse), le réglage de la fréquence de rotation N dépend de la vitesse de coupe V_c du matériau usiné et du diamètre D de la pièce (tournage) ou de la fraise (fraisage).",
      "Les tolérances ISO (ex. : Ø40 H7/g6) définissent les ajustements avec jeu, incertain ou avec serrage.",
    ],
    ch2Summary: [
      'N = 1000 · Vc / (π · D).',
      'Ajustement H7/g6 = ajustement glissant avec jeu.',
      'Micromètre mesure au centième de millimètre (0,01 mm).',
    ],
    ch2ExerciseQ: 'Calculez la vitesse de rotation pour tourner un arbre Ø50 mm avec V_c = 62,8 m/min (π ≈ 3,14).',
    ch2ExerciseHint: 'N = (1 000 × 62,8) / (3,14 × 50).',
    ch2ExerciseSol: 'N = 62 800 / 157 = 400 tr/min.',
    q1Prompt: 'Deux roues dentées cylindriques à denture droite qui engrènent doivent obligatoirement avoir :',
    q1Choices: [
      'Le même nombre de dents',
      'Le même diamètre primitif',
      'Le même module m',
      'La même vitesse angulaire',
    ],
    q1Correct: 2,
    q1Exp: 'Le pas et le module m doivent être rigoureusement identiques pour que les dents s’engrènent.',
    q2Prompt: 'Quel instrument permet une mesure précise au centième de millimètre (0,01 mm) ?',
    q2Choices: ['Le réglet gradué', 'Le micromètre (palmer)', 'Le rapporteur d’angle', 'Le trusquin'],
    q2Correct: 1,
    q2Exp: 'Le micromètre extérieur possède un vernier au 1/100 mm (0,01 mm).',
  },
  {
    id: 'petro-hydrocarbures',
    title: 'Chimie des Hydrocarbures & Raffinage',
    option: 'Pétrochimie',
    shortDescription:
      'Hydrocarbures saturés et insaturés, distillation fractionnée, craquage et génie des procédés pétroliers.',
    ch1Title: 'Alcanes, Alcènes, Aromatiques et Indice d’Octane',
    ch1Formula: 'Alcanes : C_n H_(2n+2)   |   Alcènes : C_n H_(2n)',
    ch1Bullets: [
      'Le pétrole brut est un mélange complexe d’hydrocarbures paraffiniques, naphténiques et aromatiques.',
      'Indice d’octane mesure la résistance de l’essence à l’auto-allumage (cliquetis).',
    ],
    ch1Lesson: [
      "La pétrochimie valorise le pétrole brut et le gaz naturel en carburants et en matières premières industrielles (éthylène, propylène, benzène). Les alcanes sont des hydrocarbures saturés peu réactifs mais d'excellents combustibles.",
      "Le reformage catalytique transforme les hydrocarbures linéaires en composés ramifiés et aromatiques pour augmenter l'indice d'octane de l'essence.",
    ],
    ch1Summary: [
      'Formule générale des alcanes : C_n H_(2n+2).',
      'Distillation atmosphérique sépare les coupes par point d’ébullition.',
      'Coupes du haut vers le bas : gaz, naphta/essence, kérosène, gasoil, résidu.',
    ],
    ch1ExerciseQ: 'Écrivez l’équation équilibrée de combustion complète du propane C₃H₈ dans le dioxygène.',
    ch1ExerciseHint: 'Équilibrez d’abord C, puis H, puis O.',
    ch1ExerciseSol: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O.',
    ch2Title: 'Distillation Fractionnée, Craquage et Bilans Matière',
    ch2Formula: 'Débit massique entrant = Débit massique sortant (régime permanent)',
    ch2Bullets: [
      'Craquage catalytique (FCC) casse les molécules lourdes en essence légère.',
      'Sécurité ATEX : contrôle des zones explosives, détecteurs de gaz et soupapes.',
    ],
    ch2Lesson: [
      "Dans une colonne de distillation fractionnée, les vapeurs montent à travers des plateaux tandis que le liquide redescend. Les fractions les plus légères (GPL, essence) sortent en tête, tandis que les coupes lourdes (fioul, bitume) sortent en fond de colonne.",
      "Le craquage thermique ou catalytique augmente le rendement en carburants légers très demandés sur le marché congolais.",
    ],
    ch2Summary: [
      'Tête de colonne = fractions à bas point d’ébullition (gaz, essence).',
      'Fond de colonne = résidus lourds distillés ensuite sous vide.',
      'Polymérisation transforme l’éthylène en polyéthylène (plastiques).',
    ],
    ch2ExerciseQ: 'Classez du point d’ébullition le plus bas au plus élevé : gasoil, essence, bitume, gaz GPL.',
    ch2ExerciseHint: 'Plus la chaîne carbonée est courte, plus la température d’ébullition est basse.',
    ch2ExerciseSol: 'Gaz GPL < Essence < Gasoil < Bitume.',
    q1Prompt: 'Quelle est la formule brute générale d’un alcane acyclique à n atomes de carbone ?',
    q1Choices: ['C_n H_(2n)', 'C_n H_(2n+2)', 'C_n H_(2n-2)', 'C_n H_n'],
    q1Correct: 1,
    q1Exp: 'Les alcanes saturés non cycliques suivent la formule C_n H_(2n+2).',
    q2Prompt: 'Quel procédé de raffinage casse les grosses molécules d’hydrocarbures lourds en molécules plus légères ?',
    q2Choices: ['La décantation', 'Le craquage', 'La saponification', 'La cristallisation'],
    q2Correct: 1,
    q2Exp: 'Le craquage (thermique ou catalytique) brise les longues chaînes carbonées pour produire de l’essence et des oléfines.',
  },

  // AUTRES OPTIONS TECHNIQUES DE GESTION ET SERVICES
  {
    id: 'sec-correspondance',
    title: 'Correspondance & Bureautique',
    option: 'Secrétariat',
    shortDescription:
      'Rédaction administrative et commerciale, classement documentaire, traitement de texte et tableur.',
    ch1Title: 'Lettre Commerciale, Note de Service et Procès-Verbal',
    ch1Formula: 'En-tête → Objet/Réf. → Corps structuré → Formule de politesse',
    ch1Bullets: [
      'Respect des mentions obligatoires de la lettre d’affaires normalisée.',
      'Différence entre compte rendu (narratif) et procès-verbal (officiel et signé).',
    ],
    ch1Lesson: [
      "Le secrétariat professionnel exige clarté, concision et maîtrise des codes de présentation. Une lettre commerciale comporte l'en-tête de l'expéditeur, la date, le destinataire, l'objet, la formule d'appel, trois paragraphes logiques et la signature.",
      "Le classement des dossiers suit des méthodes rigoureuses : alphabétique, numérique, chronologique, idéologique ou alphanumérique.",
    ],
    ch1Summary: [
      'Classement alphabétique : le mot directeur est le nom patronymique.',
      'Note de service : communication interne descendante.',
      'PV d’assemblée : valeur probante, signé par le président et le secrétaire.',
    ],
    ch1ExerciseQ: 'Classez par ordre alphabétique strict : Kanku-Lukusa, Kabongo Jean, Kanku Paul.',
    ch1ExerciseHint: 'Comparez lettre par lettre le nom de famille puis le prénom.',
    ch1ExerciseSol: '1. Kabongo Jean ; 2. Kanku Paul ; 3. Kanku-Lukusa.',
    ch2Title: 'Tableur, Courrier Électronique et Accueil',
    ch2Formula: '=SOMME(B2:B10)   |   =SI(C2>=50;"Réussi";"Ajourné")',
    ch2Bullets: [
      'Fonctions essentielles sur tableur (SOMME, MOYENNE, SI).',
      'Gestion de l’agenda du dirigeant et accueil physique/téléphonique.',
    ],
    ch2Lesson: [
      "L'assistant(e) de direction maîtrise les outils bureautiques pour rédiger des rapports, réaliser des tableaux de suivi budgétaire avec formules automatiques et gérer le courrier entrant et sortant via un registre d'enregistrement.",
    ],
    ch2Summary: [
      'Toujours enregistrer le courrier entrant avec date et numéro d’ordre.',
      'Formule Excel commence obligatoirement par le signe =.',
      'Confidentialité absolue des dossiers du personnel et contrats.',
    ],
    ch2ExerciseQ: 'Quelle formule tableur calcule la moyenne des cellules D2 à D15 ?',
    ch2ExerciseHint: 'Nom de la fonction en français.',
    ch2ExerciseSol: '=MOYENNE(D2:D15)',
    q1Prompt: 'Quel document officiel retrace fidèlement les décisions d’une réunion et porte valeur de preuve ?',
    q1Choices: [
      'Un bordereau d’envoi',
      'Un procès-verbal',
      'Une note verbale',
      'Un avis de passage',
    ],
    q1Correct: 1,
    q1Exp: 'Le procès-verbal est le document authentique et signé constatant les faits et résolutions d’une séance.',
    q2Prompt: 'Dans un tableur en français, par quel caractère commence toujours une formule de calcul ?',
    q2Choices: ['$', '#', '=', '@'],
    q2Correct: 2,
    q2Exp: 'Toute formule sur tableur commence par le signe égal (=).',
  },
  {
    id: 'info-algo',
    title: 'Algorithmique & Bases de Données',
    option: 'Informatique de gestion',
    shortDescription:
      'Logique algorithmique, programmation structurée, modélisation MERISE et requêtes SQL.',
    ch1Title: 'Structures Algorithmiques et Tableaux',
    ch1Formula: 'Si condition Alors ... Sinon ... FinSi   |   Pour i de 1 à N Faire',
    ch1Bullets: [
      'Types de données : Entier, Réel, Chaîne, Booléen.',
      'Boucles TantQue (condition avant) et Répéter...Jusqu’à (au moins 1 passage).',
    ],
    ch1Lesson: [
      "Un algorithme est une suite finie et non ambiguë d'instructions permettant de résoudre un problème de gestion (calcul de paie, facturation, moyenne scolaire).",
      "On distingue la structure alternative (Si...Alors...Sinon) des structures itératives : la boucle Pour quand le nombre d'itérations est connu, et TantQue quand il dépend d'une condition.",
    ],
    ch1Summary: [
      'Affectation notée ← ; comparaison notée = ou ==.',
      'Boucle TantQue peut s’exécuter 0 fois ; Répéter s’exécute au moins 1 fois.',
      'Un tableau regroupe N éléments de même type indexés.',
    ],
    ch1ExerciseQ: 'Que vaut S après : S ← 0 ; Pour i de 1 à 4 Faire S ← S + i FinPour ?',
    ch1ExerciseHint: 'Additionnez 1 + 2 + 3 + 4.',
    ch1ExerciseSol: 'S = 0 + 1 + 2 + 3 + 4 = 10.',
    ch2Title: 'Modèle Conceptuel MERISE et Langage SQL',
    ch2Formula: 'SELECT nom, option FROM Eleves WHERE province = "Kinshasa";',
    ch2Bullets: [
      'MCD : Entités, Associations et Cardinalités (0,N ; 1,1 ; 1,N).',
      'Clé primaire identifie de façon unique chaque ligne ; clé étrangère relie deux tables.',
    ],
    ch2Lesson: [
      "La méthode MERISE sépare le Modèle Conceptuel des Données (MCD) du Modèle Logique Relationnel (MLR). Une association de type (1,1)-(0,N) transfère la clé primaire du côté (0,N) comme clé étrangère dans la table côté (1,1).",
      "Le langage SQL permet d'interroger (SELECT), insérer (INSERT), modifier (UPDATE) et supprimer (DELETE) les enregistrements d'une base de données.",
    ],
    ch2Summary: [
      'Clé primaire : valeur unique et non nulle.',
      'SELECT ... FROM ... WHERE ... ORDER BY ...',
      'SQL JOIN relie plusieurs tables via leurs clés.',
    ],
    ch2ExerciseQ:
      'Écrivez la requête SQL pour afficher les noms des clients de la table « Clients » habitant « Lubumbashi ».',
    ch2ExerciseHint: 'Utilisez SELECT, FROM et WHERE.',
    ch2ExerciseSol: "SELECT nom FROM Clients WHERE ville = 'Lubumbashi';",
    q1Prompt: 'Quelle instruction SQL permet d’extraire des données d’une table relationnelle ?',
    q1Choices: ['EXTRACT', 'SELECT', 'PRINT', 'FETCH'],
    q1Correct: 1,
    q1Exp: 'L’instruction SELECT est la commande standard SQL d’interrogation et de lecture de données.',
    q2Prompt: 'Quelle boucle garantit toujours au moins une exécution de son bloc d’instructions ?',
    q2Choices: ['Pour ... Faire', 'TantQue ... Faire', 'Répéter ... Jusqu’à', 'Si ... Alors'],
    q2Correct: 2,
    q2Exp: 'La boucle Répéter...Jusqu’à teste la condition d’arrêt après la première exécution du bloc.',
  },
  {
    id: 'agri-general',
    title: 'Agronomie & Pédologie',
    option: 'Agricole',
    shortDescription:
      'Fertilité des sols, phytotechnie des cultures tropicales congolaises et gestion agricole.',
    ch1Title: 'Sol, Fertilité et Fertilisation (NPK)',
    ch1Formula: 'N (Azote : feuillage) · P (Phosphore : racines) · K (Potassium : fruits)',
    ch1Bullets: [
      'Texture du sol : sables, limons et argiles ; rôle essentiel de l’humus.',
      'Amendement calcaire corrige l’acidité d’un sol (pH < 5,5).',
    ],
    ch1Lesson: [
      "Le sol est le support nutritif des plantes. Le complexe argilo-humique retient les éléments minéraux (cations Ca²⁺, Mg²⁺, K⁺) et évite leur lessivage par les pluies tropicales.",
      "Les trois macro-éléments majeurs sont l'Azote (N) pour la croissance végétative, le Phosphore (P) pour l'enracinement et la floraison, et le Potassium (K) pour la qualité des tubercules et fruits.",
    ],
    ch1Summary: [
      'N = feuilles ; P = racines/fleurs ; K = tubercules/résistance.',
      'Compost et fumier améliorent le taux de matière organique.',
      'Rotation culturale avec légumineuses (arachide, soja, haricot) fixe l’azote.',
    ],
    ch1ExerciseQ: 'Pourquoi associe-t-on ou alterne-t-on le maïs avec le haricot ou le soja ?',
    ch1ExerciseHint: 'Pensez aux bactéries Rhizobium des racines des légumineuses.',
    ch1ExerciseSol:
      'Les légumineuses fixent l’azote atmosphérique grâce aux nodosités à Rhizobium, enrichissant le sol pour le maïs.',
    ch2Title: 'Cultures Vivrières et Pérennes en RDC',
    ch2Formula: 'Bouturage sain du manioc contre la mosaïque africaine',
    ch2Bullets: [
      'Manioc, maïs, riz, banane plantain, palmier à huile, café et cacao.',
      'Lutte intégrée contre les ravageurs et érosion des sols.',
    ],
    ch2Lesson: [
      "En République Démocratique du Congo, le manioc constitue la première culture vivrière. La sélection de boutures saines et résistantes prévient la mosaïque du manioc.",
      "Les cultures pérennes (palmier à huile, hévéa, caféier robusta et arabica, cacaoyer) demandent un ombrage initial en pépinière et une taille d'entretien.",
    ],
    ch2Summary: [
      'Écartement optimal évite la concurrence pour la lumière et l’eau.',
      'Courbes de niveau et paillage freinent le ruissellement.',
      'Pépinière assure des plants vigoureux avant repiquage.',
    ],
    ch2ExerciseQ: 'Quel élément minéral favorise particulièrement le développement des tubercules de manioc et des fruits ?',
    ch2ExerciseHint: 'Le symbole K.',
    ch2ExerciseSol: 'Le potassium (K), qui améliore la synthèse des glucides et la résistance à la sécheresse.',
    q1Prompt: 'Quel élément fertilisant majeur stimule principalement la croissance des tiges et du feuillage ?',
    q1Choices: ['Le phosphore (P)', 'L’azote (N)', 'Le potassium (K)', 'Le calcium (Ca)'],
    q1Correct: 1,
    q1Exp: 'L’azote (N) est indispensable à la synthèse de la chlorophylle et au développement végétatif.',
    q2Prompt: 'Quelle famille de plantes enrichit naturellement le sol en azote grâce aux bactéries Rhizobium ?',
    q2Choices: ['Les graminées', 'Les légumineuses', 'Les solanacées', 'Les cucurbitacées'],
    q2Correct: 1,
    q2Exp: 'Les légumineuses (soja, arachide, haricot) vivent en symbiose avec Rhizobium pour fixer l’azote de l’air.',
  },
  {
    id: 'vet-zootechnie',
    title: 'Zootechnie & Santé Animale',
    option: 'Vétérinaire',
    shortDescription:
      'Élevage, alimentation rationnée, prophylaxie des maladies tropicales et hygiène vétérinaire.',
    ch1Title: 'Nutrition Animale et Conduite d’Élevage',
    ch1Formula: 'Indice de consommation (IC) = Aliment consommé (kg) / Gain de poids (kg)',
    ch1Bullets: [
      'Système digestif des ruminants (rumen, réseau, feuillet, caillette) vs monogastriques.',
      'Équilibre énergie-protéines-minéraux dans la ration de volailles et porcins.',
    ],
    ch1Lesson: [
      "La zootechnie optimise la production animale (viande, lait, œufs) en combinant sélection génétique, logement ventilé et alimentation équilibrée.",
      "Chez les ruminants (bovins, caprins, ovins), les micro-organismes du rumen digèrent la cellulose des fourrages, tandis que les monogastriques (porcs, poules) exigent des aliments concentrés digestibles.",
    ],
    ch1Summary: [
      '4 compartiments de l’estomac des ruminants : panse (rumen), bonnet, feuillet, caillette.',
      'Eau potable à volonté indispensable pour l’efficacité alimentaire.',
      'IC bas = élevage rentable.',
    ],
    ch1ExerciseQ: 'Un lot de poulets consomme 180 kg d’aliment pour produire 90 kg de gain de poids vif. Calculez l’IC.',
    ch1ExerciseHint: 'IC = Aliment consommé / Gain de poids.',
    ch1ExerciseSol: 'IC = 180 / 90 = 2,0.',
    ch2Title: 'Prophylaxie, Vaccination et Maladies Animales',
    ch2Formula: 'Biosécurité + Vaccination + Vermifugation = Prévention efficace',
    ch2Bullets: [
      'Maladies majeures : peste porcine africaine, maladie de Newcastle, trypanosomiase.',
      'Quarantaine obligatoire de 15 à 21 jours pour tout nouvel animal.',
    ],
    ch2Lesson: [
      "Mieux vaut prévenir que guérir : la prophylaxie sanitaire repose sur le vide sanitaire, la désinfection des bâtiments (pédiluves) et la quarantaine.",
      "La prophylaxie médicale suit un calendrier strict de vaccination (notamment contre la maladie de Newcastle en aviculture) et de déparasitage interne et externe.",
    ],
    ch2Summary: [
      'Maladie de Newcastle : affection virale redoutable des volailles.',
      'Mouche tsé-tsé (glossine) transmet la trypanosomiase bovine.',
      'Inspection ante-mortem et post-mortem en abattoir protège le consommateur.',
    ],
    ch2ExerciseQ: 'Citez deux mesures essentielles de biosécurité à l’entrée d’un poulailler.',
    ch2ExerciseHint: 'Pensez aux chaussures des visiteurs et aux nouveaux sujets.',
    ch2ExerciseSol:
      '1) Installation d’un pédiluve désinfectant à l’entrée ; 2) Interdiction aux visiteurs extérieurs et quarantaine des nouveaux animaux.',
    q1Prompt: 'Quel est le premier et plus volumineux réservoir gastrique des ruminants ?',
    q1Choices: ['La caillette', 'Le feuillet', 'Le rumen (la panse)', 'Le duodénum'],
    q1Correct: 2,
    q1Exp: 'Le rumen (panse) assure la fermentation microbienne des fourrages chez les ruminants.',
    q2Prompt: 'Quel vecteur biologique transmet la trypanosomiase animale en Afrique centrale ?',
    q2Choices: ['Le moustique Anophèle', 'La mouche tsé-tsé (glossine)', 'La puce', 'L’acarien'],
    q2Correct: 1,
    q2Exp: 'Les glossines (mouches tsé-tsé) transmettent le parasite Trypanosoma aux bovins et à l’homme.',
  },
  {
    id: 'soc-travail',
    title: 'Sociologie & Travail Social',
    option: 'Sociale',
    shortDescription:
      'Méthodes d’enquête sociale, accompagnement communautaire, droit social congolais et déontologie.',
    ch1Title: 'Enquête Sociale et Accompagnement Familial',
    ch1Formula: 'Écoute active → Diagnostic social → Plan d’accompagnement → Suivi',
    ch1Bullets: [
      'Outils : entretien semi-directif, visite à domicile (VAD), étude de cas.',
      'Secret professionnel et respect de la dignité de la personne vulnérable.',
    ],
    ch1Lesson: [
      "L'assistant social analyse les situations de vulnérabilité (orphelins, personnes âgées, familles en précarité, réinsertion) grâce à une démarche structurée : recueil des faits, diagnostic psychosocial et orientation vers les ressources adaptées.",
      "Le secret professionnel lie l'intervenant social et crée la confiance indispensable avec l'usager.",
    ],
    ch1Summary: [
      'Visite à domicile (VAD) observe le milieu de vie réel.',
      'Approche participative associe les bénéficiaires aux solutions.',
      'Déontologie : neutralité bienveillante, non-jugement, confidentialité.',
    ],
    ch1ExerciseQ: 'Quelles sont les quatre étapes principales d’une intervention sociale individuelle ?',
    ch1ExerciseHint: 'De l’accueil initial jusqu’au bilan.',
    ch1ExerciseSol: '1) Accueil et écoute ; 2) Diagnostic social ; 3) Plan d’action ; 4) Suivi et évaluation.',
    ch2Title: 'Droit Social et Développement Communautaire en RDC',
    ch2Formula: 'Code du Travail RDC + Protection de l’Enfant (Loi n° 09/001)',
    ch2Bullets: [
      'Principes du Code du travail congolais et rôle de la CNSS.',
      'Protection de l’enfant contre le travail dangereux et violences.',
    ],
    ch2Lesson: [
      "En République Démocratique du Congo, la Loi n° 09/001 portant protection de l'enfant garantit les droits fondamentaux à l'identité, à l'éducation et à la protection contre toute exploitation.",
      "Le travail social communautaire mobilise les comités locaux de développement pour résoudre collectivement les problèmes d'eau, d'assainissement et d'alphabétisation.",
    ],
    ch2Summary: [
      'Loi 09/001 protège les droits de l’enfant en RDC.',
      'CNSS gère les pensions, risques professionnels et allocations.',
      'Animation communautaire privilégie l’autonomie locale.',
    ],
    ch2ExerciseQ: 'Quel organisme public gère la sécurité sociale des travailleurs du secteur privé en RDC ?',
    ch2ExerciseHint: 'Anciennement INSS.',
    ch2ExerciseSol: 'La Caisse Nationale de Sécurité Sociale (CNSS).',
    q1Prompt: 'Quel principe déontologique interdit à l’assistant social de divulguer les confidences d’un usager ?',
    q1Choices: [
      'La rentabilité',
      'Le secret professionnel',
      'La hiérarchie administrative',
      'La publicité foncière',
    ],
    q1Correct: 1,
    q1Exp: 'Le secret professionnel protège la vie privée des personnes accompagnées et fonde la relation d’aide.',
    q2Prompt: 'En RDC, quelle loi majeure encadre spécifiquement la protection des droits de l’enfant ?',
    q2Choices: [
      'La Loi n° 09/001 du 10 janvier 2009',
      'Le Code minier de 2018',
      'L’Acte uniforme OHADA',
      'Le Code de la route',
    ],
    q2Correct: 0,
    q2Exp: 'La Loi n° 09/001 du 10 janvier 2009 porte protection de l’enfant en RD Congo.',
  },
  {
    id: 'tour-patrimoine',
    title: 'Tourisme & Hôtellerie RDC',
    option: 'Tourisme',
    shortDescription:
      'Patrimoine touristique congolais, écotourisme, gestion hôtelière et billetterie d’agence.',
    ch1Title: 'Patrimoine Naturel et Culturel de la RDC',
    ch1Formula: '5 sites UNESCO : Virunga, Garamba, Kahuzi-Biega, Salonga, Réserve d’Okapis',
    ch1Bullets: [
      'Gorilles de montagne (Virunga) et gorilles de plaine (Kahuzi-Biega).',
      'Chutes de Zongo, Jardin botanique de Kisantu, fleuve Congo et grottes.',
    ],
    ch1Lesson: [
      "La République Démocratique du Congo dispose d'un patrimoine écologique exceptionnel abritant des espèces endémiques uniques au monde : l'okapi en Ituri, le bonobo dans le bassin de la Salonga et le gorille des montagnes au Nord-Kivu.",
      "L'écotourisme responsable concilie découverte des sites naturels, respect des cultures locales et retombées économiques durables pour les communautés riveraines.",
    ],
    ch1Summary: [
      'Virunga (Nord-Kivu) = plus ancien parc national d’Afrique (1925).',
      'Kahuzi-Biega (Sud-Kivu) = gorilles de plaine de Grauer.',
      'Tourisme durable protège la biodiversité et les traditions locales.',
    ],
    ch1ExerciseQ: 'Citez trois parcs nationaux de RDC inscrits au patrimoine mondial de l’UNESCO et leur province.',
    ch1ExerciseHint: 'Pensez à l’Est et à la cuvette centrale.',
    ch1ExerciseSol:
      'Virunga (Nord-Kivu), Kahuzi-Biega (Sud-Kivu), Garamba (Haut-Uele) — ainsi que Salonga et la Réserve d’Okapis.',
    ch2Title: 'Gestion Hôtelière et Agences de Voyages',
    ch2Formula: 'Taux d’occupation = (Chambres louées / Chambres disponibles) × 100',
    ch2Bullets: [
      'Accueil, check-in/check-out, gouvernance des étages et facturation.',
      'Forfaits touristiques, billetterie aérienne (codes IATA : FIH, FBM, GOM) et guidage.',
    ],
    ch2Lesson: [
      "Dans l'hôtellerie, la réception coordonne les réservations, l'accueil multilingue et le suivi des chambres en lien avec le service des étages. Le taux d'occupation et le revenu par chambre disponible mesurent la performance commerciale.",
      "Une agence de voyages conçoit des itinéraires (circuits) incluant transport, hébergement, restauration et assurances.",
    ],
    ch2Summary: [
      'Codes IATA : FIH (Kinshasa N’djili), FBM (Lubumbashi), GOM (Goma).',
      'Taux d’occupation = Chambres occupées / Capacité totale × 100.',
      'Qualité de service repose sur ponctualité, hygiène et courtoisie.',
    ],
    ch2ExerciseQ: 'Un hôtel de 40 chambres en loue 30 une nuit donnée. Quel est son taux d’occupation ?',
    ch2ExerciseHint: '(30 / 40) × 100.',
    ch2ExerciseSol: '(30 / 40) × 100 = 75%.',
    q1Prompt: 'Quel parc national congolais, créé en 1925, est le plus ancien parc d’Afrique ?',
    q1Choices: [
      'Le parc de la Salonga',
      'Le parc national des Virunga',
      'Le parc de l’Upemba',
      'Le parc marin des Mangroves',
    ],
    q1Correct: 1,
    q1Exp: 'Créé en 1925 (anciennement parc Albert), le parc national des Virunga est le doyen des parcs africains.',
    q2Prompt: 'Quel est le code aéroportuaire IATA de l’aéroport international de Kinshasa-N’djili ?',
    q2Choices: ['KSH', 'FIH', 'KIN', 'NDJ'],
    q2Correct: 1,
    q2Exp: 'L’aéroport international de N’djili à Kinshasa porte le code IATA FIH.',
  },
  {
    id: 'peche-navigation',
    title: 'Navigation & Techniques de Pêche',
    option: 'Pêche et navigation',
    shortDescription:
      'Navigation fluviale et maritime, balisage sur le fleuve Congo, météorologie et halieutique durable.',
    ch1Title: 'Navigation, Compas et Balisage Fluvial',
    ch1Formula: '1 mille marin = 1 852 m   |   1 nœud = 1 mille/h = 1,852 km/h',
    ch1Bullets: [
      'Lecture des cartes hydrographiques et utilisation du compas magnétique.',
      'Balisage latéral des chenaux navigables sur le fleuve Congo et le bief maritime.',
    ],
    ch1Lesson: [
      "La navigation sûre sur les 4 700 km du fleuve Congo, ses affluents et les grands lacs (Tanganyika, Kivu, Albert, Édouard, Maï-Ndombe) exige la maîtrise de la lecture de carte, du balisage et des règles de priorité pour prévenir les échouements.",
      "La vitesse des navires s'exprime en nœuds (1 nœud = 1,852 km/h). Les gilets de sauvetage et les feux de navigation nocturnes sont obligatoires à bord.",
    ],
    ch1Summary: [
      '1 nœud = 1,852 km/h ; 1 mille marin = 1 852 m.',
      'Feu vert à tribord (droite), feu rouge à bâbord (gauche).',
      'Tirant d’eau doit rester inférieur à la profondeur du chenal (pied de pilote).',
    ],
    ch1ExerciseQ: 'Un bateau navigue à 10 nœuds pendant 3 heures. Quelle distance parcourt-il en kilomètres ?',
    ch1ExerciseHint: 'Distance = 10 × 1,852 × 3.',
    ch1ExerciseSol: '10 × 1,852 = 18,52 km/h. En 3 h : 18,52 × 3 = 55,56 km.',
    ch2Title: 'Halieutique, Pisciculture et Conservation du Poisson',
    ch2Formula: 'Maillage réglementaire préserve les juvéniles et le stock halieutique',
    ch2Bullets: [
      'Engins sélectifs vs filets à mailles prohibées.',
      'Pisciculture en étang (tilapia, clarias) et méthodes de conservation (fumage, salage, chaîne du froid).',
    ],
    ch2Lesson: [
      "La gestion durable des ressources halieutiques interdit les filets à très petites mailles (moustiquaires) et les produits toxiques afin de laisser les jeunes poissons atteindre la maturité de reproduction.",
      "Après la capture, l'altération du poisson est très rapide sous climat tropical : le glaçage immédiat, le salage-séchage ou le fumage amélioré préservent la qualité sanitaire.",
    ],
    ch2Summary: [
      'Tilapia nilotica : espèce phare de la pisciculture en RDC.',
      'Maillage adapté garantit le renouvellement des stocks.',
      'Chaîne du froid ou fumage hygiénique réduit les pertes post-capture.',
    ],
    ch2ExerciseQ: 'Pourquoi interdit-on la pêche aux filets à mailles trop fines pendant la période de frai ?',
    ch2ExerciseHint: 'Pensez à la reproduction des poissons.',
    ch2ExerciseSol:
      'Pour ne pas capturer les reproducteurs et les alevins avant qu’ils ne renouvellent la population de poissons.',
    q1Prompt: 'En navigation, à quelle côté du navire correspond le feu de position vert ?',
    q1Choices: ['À bâbord (gauche)', 'À tribord (droite)', 'À la poupe (arrière)', 'À la proue (avant)'],
    q1Correct: 1,
    q1Exp: 'Convention internationale : feu vert à tribord (droite), feu rouge à bâbord (gauche).',
    q2Prompt: 'Quelle vitesse en km/h correspond approximativement à 1 nœud ?',
    q2Choices: ['1,00 km/h', '1,61 km/h', '1,85 km/h', '2,50 km/h'],
    q2Correct: 2,
    q2Exp: '1 nœud équivaut à 1 mille marin par heure, soit 1,852 km/h.',
  },
];

const BUILT = TOPIC_SEEDS.map(buildTopic);

export const EXTRA_SEED_COURSES: CourseSubject[] = BUILT.map((b) => b.course);
export const EXTRA_SEED_QUESTIONS: Question[] = BUILT.flatMap((b) => b.questions);
