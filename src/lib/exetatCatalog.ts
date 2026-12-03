import type { EducationSection, OptionSection } from '../types/exetat';

export interface OptionMeta {
  code: string;
  value: Exclude<OptionSection, 'Toutes'>;
  label: string;
  section: Exclude<EducationSection, 'Tronc commun'>;
  subGroup?: string;
}

// Codes officiels selon la nomenclature du Ministère de l'Éducation Nationale (EPST / RDC)
export const OPTION_CATALOG: OptionMeta[] = [
  // Enseignement général
  {
    code: '102',
    value: 'Scientifique',
    label: 'Scientifique (Math-Physique 102 / Bio-Chimie 103)',
    section: 'Enseignement général',
  },
  {
    code: '101',
    value: 'Littéraire',
    label: 'Littéraire (Latin-Philosophie)',
    section: 'Enseignement général',
  },

  // Enseignement normal
  {
    code: '201',
    value: 'Pédagogie',
    label: 'Pédagogie générale',
    section: 'Enseignement normal',
  },
  {
    code: '202',
    value: 'Éducation physique',
    label: 'Éducation physique',
    section: 'Enseignement normal',
  },

  // Enseignement technique — Commerciale, Sociale & Services
  {
    code: '301',
    value: 'Commerciale et gestion',
    label: 'Commerciale et gestion',
    section: 'Enseignement technique',
  },
  {
    code: '302',
    value: 'Secrétariat',
    label: 'Secrétariat-Administration',
    section: 'Enseignement technique',
  },
  {
    code: '303',
    value: 'Informatique de gestion',
    label: 'Informatique de gestion',
    section: 'Enseignement technique',
  },
  {
    code: '304',
    value: 'Sociale',
    label: 'Sociale',
    section: 'Enseignement technique',
  },
  {
    code: '704',
    value: 'Tourisme',
    label: 'Tourisme',
    section: 'Enseignement technique',
  },

  // Enseignement technique — Agrovétérinaire & Halieutique
  {
    code: '801',
    value: 'Agricole',
    label: 'Agriculture générale',
    section: 'Enseignement technique',
  },
  {
    code: '802',
    value: 'Pêche et navigation',
    label: 'Pêche et navigation',
    section: 'Enseignement technique',
  },
  {
    code: '803',
    value: 'Vétérinaire',
    label: 'Vétérinaire',
    section: 'Enseignement technique',
  },

  // Enseignement technique — Industrielle
  {
    code: '901',
    value: 'Mécanique',
    label: 'Industrielle — Mécanique générale',
    section: 'Enseignement technique',
    subGroup: 'Technique industrielle',
  },
  {
    code: '903',
    value: 'Électricité',
    label: 'Industrielle — Électricité',
    section: 'Enseignement technique',
    subGroup: 'Technique industrielle',
  },
  {
    code: '904',
    value: 'Construction',
    label: 'Industrielle — Construction',
    section: 'Enseignement technique',
    subGroup: 'Technique industrielle',
  },
  {
    code: '906',
    value: 'Électronique',
    label: 'Industrielle — Électronique industrielle',
    section: 'Enseignement technique',
    subGroup: 'Technique industrielle',
  },
  {
    code: '914',
    value: 'Pétrochimie',
    label: 'Industrielle — Pétrochimie',
    section: 'Enseignement technique',
    subGroup: 'Technique industrielle',
  },
];

export const EXAM_YEARS = ['2025', '2024', '2023', '2022', '2021', '2020'] as const;

export const SECTION_GROUPS: {
  section: Exclude<EducationSection, 'Tronc commun'>;
  options: OptionMeta[];
}[] = [
  {
    section: 'Enseignement général',
    options: OPTION_CATALOG.filter((o) => o.section === 'Enseignement général'),
  },
  {
    section: 'Enseignement normal',
    options: OPTION_CATALOG.filter((o) => o.section === 'Enseignement normal'),
  },
  {
    section: 'Enseignement technique',
    options: OPTION_CATALOG.filter((o) => o.section === 'Enseignement technique'),
  },
];

export const ALL_VALID_OPTIONS: OptionSection[] = [
  'Toutes',
  ...OPTION_CATALOG.map((o) => o.value),
];

export function getOptionCode(option: OptionSection): string {
  if (option === 'Toutes') return '000';
  return OPTION_CATALOG.find((o) => o.value === option)?.code ?? '000';
}

export function getOptionLabelWithCode(option: OptionSection): string {
  if (option === 'Toutes') return '000 · Tronc commun (Toutes options)';
  const meta = OPTION_CATALOG.find((o) => o.value === option);
  return meta ? `${meta.code} · ${meta.label}` : option;
}

export function normalizeOptionSection(input: unknown): OptionSection {
  if (typeof input !== 'string') return 'Scientifique';
  const trimmed = input.trim();
  if (trimmed === 'Math-Physique' || trimmed === 'Bio-Chimie' || trimmed === '102' || trimmed === '103') {
    return 'Scientifique';
  }
  if (trimmed === 'Commerciale' || trimmed === '301') return 'Commerciale et gestion';
  const byCode = OPTION_CATALOG.find((o) => o.code === trimmed);
  if (byCode) return byCode.value;
  if (ALL_VALID_OPTIONS.includes(trimmed as OptionSection)) {
    return trimmed as OptionSection;
  }
  return 'Scientifique';
}
