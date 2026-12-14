import { Passage } from '../types/typing';

const LETTER_WORDS = [
  'administration', 'accountability', 'agriculture', 'allocation', 'amendment', 'appointment',
  'assessment', 'autonomous', 'balanced', 'banking', 'beneficiary', 'biometric', 'budgetary',
  'capitalization', 'certificate', 'character', 'circular', 'citizen', 'clearance', 'collateral',
  'commission', 'compliance', 'comprehensive', 'concurrence', 'connectivity', 'consolidated',
  'constitution', 'corridor', 'counterpart', 'credibility', 'currency', 'declaration', 'deduction',
  'department', 'deployment', 'designated', 'development', 'digitalization', 'disbursement',
  'discipline', 'district', 'documentation', 'economic', 'efficiency', 'electrification',
  'eligibility', 'employment', 'enforcement', 'entrepreneur', 'environment', 'equivalence',
  'establishment', 'evaluation', 'examination', 'exchequer', 'executive', 'exemption',
  'expenditure', 'expressway', 'federalism', 'financial', 'fiscal', 'formalization', 'framework',
  'functionary', 'governance', 'grievance', 'guarantee', 'guideline', 'harmonization', 'headquarters',
  'horticulture', 'hospitalization', 'implementation', 'inclusion', 'indigenous', 'industrial',
  'infrastructure', 'initiative', 'innovation', 'inspection', 'institutional', 'integration',
  'integrity', 'intermediary', 'investment', 'irrigation', 'judiciary', 'jurisdiction',
  'legislation', 'literacy', 'logistics', 'macroeconomic', 'maintenance', 'management',
  'manufacturing', 'marginal', 'mechanized', 'memorandum', 'methodology', 'metropolitan',
  'microfinance', 'ministry', 'modernization', 'monetary', 'monitoring', 'multimodal',
  'municipal', 'navigation', 'notification', 'objective', 'obligation', 'operational',
  'organization', 'oversight', 'panchayat', 'parliament', 'participation', 'passenger',
  'penalties', 'pensioner', 'percentage', 'performance', 'personnel', 'policy', 'polytechnic',
  'population', 'portability', 'precision', 'preventive', 'procurement', 'productivity',
  'programme', 'provisioning', 'public', 'punctuality', 'qualification', 'quarterly', 'railway',
  'rationalization', 'reconciliation', 'recruitment', 'reduction', 'regional', 'registration',
  'regulation', 'rehabilitation', 'reliability', 'remittance', 'renewable', 'representative',
  'resilience', 'resolution', 'responsibility', 'revenue', 'sanctioned', 'scholarship',
  'secretariat', 'security', 'settlement', 'signalling', 'simplification', 'sovereign',
  'specialization', 'stability', 'standardization', 'statutory', 'stewardship', 'subsidiary',
  'supervision', 'sustainability', 'synchronization', 'taxation', 'telecommunication', 'timetable',
  'transparency', 'transportation', 'treasury', 'uniformity', 'utilization', 'verification',
  'vigilance', 'vocational', 'voucher', 'welfare', 'working', 'zonal',
];

const NUMBER_TRAP_TOKENS = [
  'Rs. 1,450/-', 'Rs. 24,890.50', '18-07-2025', '31/03/2026', '6.75%', '12.50%',
  'Form-19(A)', 'No. 402/B-7', '011-2309-4410', '98.45%', 'FY 2025-26', '(Vol. III)',
  '10:30 hrs', '17:45 hrs', 'Section 28(B)', 'Code #704-C', 'Rs. 5,00,000/-', '04/02/2026',
];

const PUNCTUATION_TRAP_TOKENS = [
  'government,', 'office;', 'notice:', '"URGENT"', "Officer's", 'headquarters,',
  '(revised)', 'audit-report', 'State/Central', '2025-26,', 'done!', 'verified?',
  'accounts;', 'section-wise,', 'time-bound', '(Annex-II)', 'clerk-cum-typist',
];

export function generateWeakKeyDrillPassage(weakKeysMap: Record<string, number>): Passage {
  const sortedKeys = Object.entries(weakKeysMap)
    .filter(([k, count]) => count > 0 && k !== 'Space')
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k]) => k);

  const targetSummary =
    sortedKeys.length > 0 ? sortedKeys.join(', ') : 'accuracy & rhythm';

  const hasShiftWeakness = sortedKeys.includes('Shift');
  const hasDigitOrSymbolWeakness = sortedKeys.some((k) => /[0-9.,;:/()%#"'!-]/.test(k));
  const weakLetters = sortedKeys.filter((k) => /^[a-z]$/.test(k));

  const scoredWords = LETTER_WORDS.map((word) => {
    let score = 0;
    for (const ch of weakLetters) {
      for (const wch of word) {
        if (wch === ch) score += 2;
      }
    }
    return { word, score };
  });

  scoredWords.sort((a, b) => b.score - a.score);
  const priorityPool =
    weakLetters.length > 0
      ? scoredWords.filter((w) => w.score > 0).slice(0, 48).map((w) => w.word)
      : LETTER_WORDS.slice(0, 50);

  const fallbackPool = priorityPool.length >= 12 ? priorityPool : LETTER_WORDS.slice(0, 40);

  const tokens: string[] = [];
  let idx = 0;
  const targetWordCount = 195;

  while (tokens.length < targetWordCount) {
    let token = fallbackPool[(idx * 7 + (idx % 5)) % fallbackPool.length];

    if (hasShiftWeakness && idx % 4 === 0) {
      token = token.charAt(0).toUpperCase() + token.slice(1);
    }

    if (hasDigitOrSymbolWeakness && idx % 6 === 3) {
      token = NUMBER_TRAP_TOKENS[idx % NUMBER_TRAP_TOKENS.length];
    } else if ((hasDigitOrSymbolWeakness || sortedKeys.includes(',')) && idx % 7 === 5) {
      token = PUNCTUATION_TRAP_TOKENS[idx % PUNCTUATION_TRAP_TOKENS.length];
    } else if (idx % 12 === 11) {
      token = `${token}.`;
      if (tokens.length + 1 < targetWordCount) {
        tokens.push(token);
        const nextWord = fallbackPool[(idx + 3) % fallbackPool.length];
        tokens.push(nextWord.charAt(0).toUpperCase() + nextWord.slice(1));
        idx++;
        continue;
      }
    }

    tokens.push(token);
    idx++;
  }

  // Capitalize first word and end cleanly with period
  if (tokens.length > 0) {
    tokens[0] = tokens[0].charAt(0).toUpperCase() + tokens[0].slice(1);
    const last = tokens[tokens.length - 1];
    if (!/[.!?]$/.test(last)) {
      tokens[tokens.length - 1] = `${last}.`;
    }
  }

  return {
    id: `weak-drill-${Date.now()}`,
    title: `Weak-Key Targeted Drill (${targetSummary})`,
    category: 'Hard Exam Traps',
    difficulty: 'Moderate',
    text: tokens.join(' '),
    isWeakKeyDrill: true,
  };
}
