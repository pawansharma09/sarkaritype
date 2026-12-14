import {
  AppMode,
  CglThresholdMode,
  ExamPresetId,
  ExamStrictnessConfig,
  PenaltyBreakdownStep,
  TestEvaluationResult,
  WordDiffItem,
} from '../types/typing';

interface TypedToken {
  text: string;
  start: number;
  end: number;
  hasExtraTrailingSpace: boolean;
}

function stripAllPunctuation(word: string): string {
  return word.replace(/[^\p{L}\p{N}]/gu, '');
}

function charBitmask(s: string): number {
  let mask = 0;
  const lower = s.toLowerCase();
  for (let i = 0; i < lower.length; i++) {
    const code = lower.charCodeAt(i);
    if (code >= 97 && code <= 122) {
      mask |= 1 << (code - 97);
    } else if (code >= 48 && code <= 57) {
      mask |= 1 << (26 + (code % 6));
    }
  }
  return mask;
}

function popCount(n: number): number {
  let count = 0;
  let x = n >>> 0;
  while (x) {
    x &= x - 1;
    count++;
  }
  return count;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = new Int32Array(n + 1);
  let curr = new Int32Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const del = prev[j] + 1;
      const ins = curr[j - 1] + 1;
      const sub = prev[j - 1] + cost;
      curr[j] = del < ins ? (del < sub ? del : sub) : ins < sub ? ins : sub;
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[n];
}

function computeSubstitutionCost(
  refWord: string,
  refCoreLower: string,
  refMask: number,
  typedWord: string,
  typedCoreLower: string,
  typedMask: number
): number {
  if (refWord === typedWord) return 0;

  if (refWord.toLowerCase() === typedWord.toLowerCase()) return 0.45;
  if (refCoreLower.length > 0 && refCoreLower === typedCoreLower) {
    // Same alphanumeric core; check if case also differs
    const refCore = stripAllPunctuation(refWord);
    const typedCore = stripAllPunctuation(typedWord);
    return refCore === typedCore ? 0.46 : 0.88;
  }
  if (refCoreLower === '' && typedCoreLower === '') {
    return 0.46; // Pure punctuation difference
  }

  // Fast reject for completely unrelated words
  const maxLen = Math.max(refWord.length, typedWord.length);
  const minLen = Math.min(refWord.length, typedWord.length);
  if (maxLen === 0) return 1.02;
  if (minLen / maxLen < 0.4) return 1.02;

  const unionCount = popCount(refMask | typedMask);
  if (unionCount > 0) {
    const intersectCount = popCount(refMask & typedMask);
    if (intersectCount / unionCount < 0.32) {
      return 1.02;
    }
  }

  const dist = levenshtein(refWord.toLowerCase(), typedWord.toLowerCase());
  const similarity = 1 - dist / maxLen;
  if (similarity >= 0.4) {
    return 0.95 - 0.1 * similarity; // 0.85 .. 0.91 (strictly < SKIP 0.99)
  }
  return 1.02;
}

function extractTypedTokens(typedText: string): {
  tokens: TypedToken[];
  hasLeadingSpaces: boolean;
} {
  const tokens: TypedToken[] = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(typedText)) !== null) {
    tokens.push({
      text: match[0],
      start: match.index,
      end: match.index + match[0].length,
      hasExtraTrailingSpace: false,
    });
  }

  const hasLeadingSpaces = tokens.length > 0 && /^[ \t]+/.test(typedText.slice(0, tokens[0].start));

  for (let i = 0; i < tokens.length - 1; i++) {
    const gap = typedText.slice(tokens[i].end, tokens[i + 1].start);
    // Double or more spaces between words counts as a spacing half-mistake
    if (/ {2,}/.test(gap) || /\t/.test(gap)) {
      tokens[i].hasExtraTrailingSpace = true;
    }
  }

  return { tokens, hasLeadingSpaces };
}

function normalizeWeakKeyLabel(ch: string): string {
  if (ch === ' ') return 'Space';
  if (/^[A-Z]$/.test(ch)) return ch.toLowerCase();
  return ch;
}

function collectCharWeakKeys(expected: string, typed: string, map: Record<string, number>) {
  if (expected === typed) return;

  // Capitalization mismatch check -> log Shift + key
  if (expected.toLowerCase() === typed.toLowerCase()) {
    for (let i = 0; i < expected.length; i++) {
      if (expected[i] !== typed[i]) {
        if (/[A-Z]/.test(expected[i]) || /[A-Z]/.test(typed[i])) {
          map['Shift'] = (map['Shift'] || 0) + 1;
        }
        const label = normalizeWeakKeyLabel(expected[i]);
        map[label] = (map[label] || 0) + 1;
      }
    }
    return;
  }

  // Character-level DP backtrace for expected vs typed
  const m = expected.length;
  const n = typed.length;
  const dp = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = expected[i - 1] === typed[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }

  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && expected[i - 1] === typed[j - 1]) {
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      const expCh = expected[i - 1];
      if (/[A-Z]/.test(expCh) && typed[j - 1] === expCh.toLowerCase()) {
        map['Shift'] = (map['Shift'] || 0) + 1;
      }
      const label = normalizeWeakKeyLabel(expCh);
      map[label] = (map[label] || 0) + 1;
      i--;
      j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      const label = normalizeWeakKeyLabel(expected[i - 1]);
      map[label] = (map[label] || 0) + 1;
      i--;
    } else {
      j--;
    }
  }
}

function classifyAlignedPair(
  expected: string,
  typed: string,
  id: string,
  hasExtraSpaceAfter: boolean
): WordDiffItem {
  if (expected === typed) {
    return {
      id,
      status: 'exact',
      expected,
      typed,
      fullPenalty: 0,
      halfPenalty: 0,
      reason: 'Exact match',
      hasTrailingSpaceError: hasExtraSpaceAfter,
    };
  }

  if (expected.toLowerCase() === typed.toLowerCase()) {
    return {
      id,
      status: 'half-capitalization',
      expected,
      typed,
      fullPenalty: 0,
      halfPenalty: 1,
      reason: `Capitalization error: expected "${expected}", typed "${typed}"`,
      hasTrailingSpaceError: hasExtraSpaceAfter,
    };
  }

  const expCore = stripAllPunctuation(expected);
  const typCore = stripAllPunctuation(typed);

  if (expCore.length > 0 && expCore === typCore) {
    return {
      id,
      status: 'half-punctuation',
      expected,
      typed,
      fullPenalty: 0,
      halfPenalty: 1,
      reason: `Punctuation error: expected "${expected}", typed "${typed}"`,
      hasTrailingSpaceError: hasExtraSpaceAfter,
    };
  }

  if (expCore.length > 0 && expCore.toLowerCase() === typCore.toLowerCase()) {
    return {
      id,
      status: 'half-cap-punct',
      expected,
      typed,
      fullPenalty: 0,
      halfPenalty: 2,
      reason: `Capitalization & punctuation errors: expected "${expected}", typed "${typed}"`,
      hasTrailingSpaceError: hasExtraSpaceAfter,
    };
  }

  if (expCore === '' && typCore === '') {
    return {
      id,
      status: 'half-punctuation',
      expected,
      typed,
      fullPenalty: 0,
      halfPenalty: 1,
      reason: `Symbol/punctuation mismatch: expected "${expected}", typed "${typed}"`,
      hasTrailingSpaceError: hasExtraSpaceAfter,
    };
  }

  return {
    id,
    status: 'substituted',
    expected,
    typed,
    fullPenalty: 1,
    halfPenalty: 0,
    reason: `Misspelled / substituted word: expected "${expected}", typed "${typed}"`,
    hasTrailingSpaceError: hasExtraSpaceAfter,
  };
}

// Backtrack operation codes stored in Int8Array
const OP_PAIR = 1;
const OP_SKIP = 2; // Omission in typed
const OP_INSERT = 3; // Extra in typed
const OP_MERGE = 4; // 2 ref words -> 1 typed word (missing space)
const OP_SPLIT = 5; // 1 ref word -> 2 typed words (extra space)

export interface EvaluationInput {
  mode: AppMode;
  examPreset: ExamPresetId;
  cglThresholdMode: CglThresholdMode;
  passageId: string;
  passageTitle: string;
  referenceText: string;
  typedText: string;
  durationAllocatedSeconds: number;
  elapsedSeconds: number;
  totalKeyDepressions: number;
  liveWeakKeys?: Record<string, number>;
  strictnessUsed?: ExamStrictnessConfig;
}

export function evaluateTypingTest(input: EvaluationInput): TestEvaluationResult {
  const {
    mode,
    examPreset,
    cglThresholdMode,
    passageId,
    passageTitle,
    referenceText,
    typedText,
    durationAllocatedSeconds,
    elapsedSeconds,
    totalKeyDepressions,
    liveWeakKeys,
    strictnessUsed,
  } = input;

  const refWords = referenceText.trim().length > 0 ? referenceText.trim().split(/\s+/) : [];
  const { tokens: typedTokens, hasLeadingSpaces } = extractTypedTokens(typedText);
  const typedWords = typedTokens.map((t) => t.text);

  const n = refWords.length;
  const m = typedWords.length;

  const weakKeys: Record<string, number> = {};
  if (liveWeakKeys) {
    for (const [k, v] of Object.entries(liveWeakKeys)) {
      weakKeys[k] = (weakKeys[k] || 0) + v;
    }
  }

  const diffItems: WordDiffItem[] = [];
  let evaluatedRefWords = 0;

  if (m === 0) {
    for (let i = 0; i < n; i++) {
      diffItems.push({
        id: `unreached-${i}`,
        status: 'unreached',
        expected: refWords[i],
        typed: '',
        fullPenalty: 0,
        halfPenalty: 0,
        reason: 'Not reached',
      });
    }
  } else {
    // Precompute cores and bitmasks for fast DP
    const refCoreLower = new Array<string>(n);
    const refMasks = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      refCoreLower[i] = stripAllPunctuation(refWords[i]).toLowerCase();
      refMasks[i] = charBitmask(refWords[i]);
    }

    const typCoreLower = new Array<string>(m);
    const typMasks = new Int32Array(m);
    for (let j = 0; j < m; j++) {
      typCoreLower[j] = stripAllPunctuation(typedWords[j]).toLowerCase();
      typMasks[j] = charBitmask(typedWords[j]);
    }

    const stride = m + 1;
    const dp = new Float64Array((n + 1) * stride);
    const ops = new Uint8Array((n + 1) * stride);

    const COST_SKIP = 0.99;
    const COST_INSERT = 1.06;
    const COST_MERGE = 0.48;
    const COST_SPLIT = 0.48;

    dp[0] = 0;
    for (let i = 1; i <= n; i++) {
      dp[i * stride] = i * COST_SKIP;
      ops[i * stride] = OP_SKIP;
    }
    for (let j = 1; j <= m; j++) {
      dp[j] = j * COST_INSERT;
      ops[j] = OP_INSERT;
    }

    for (let i = 1; i <= n; i++) {
      const rw = refWords[i - 1];
      const rcl = refCoreLower[i - 1];
      const rmask = refMasks[i - 1];
      const rowOffset = i * stride;
      const prevRowOffset = (i - 1) * stride;

      for (let j = 1; j <= m; j++) {
        const tw = typedWords[j - 1];
        const tcl = typCoreLower[j - 1];
        const tmask = typMasks[j - 1];

        const subCost = computeSubstitutionCost(rw, rcl, rmask, tw, tcl, tmask);
        let bestCost = dp[prevRowOffset + (j - 1)] + subCost;
        let bestOp = OP_PAIR;

        const skipCost = dp[prevRowOffset + j] + COST_SKIP;
        if (skipCost < bestCost) {
          bestCost = skipCost;
          bestOp = OP_SKIP;
        }

        const insertCost = dp[rowOffset + (j - 1)] + COST_INSERT;
        if (insertCost < bestCost) {
          bestCost = insertCost;
          bestOp = OP_INSERT;
        }

        // Merge check: 2 ref words typed without space -> 1 typed word
        if (i >= 2) {
          const mergedRefLower = (refWords[i - 2] + refWords[i - 1]).toLowerCase();
          const mergedCoreLower = refCoreLower[i - 2] + refCoreLower[i - 1];
          if (
            mergedRefLower === tw.toLowerCase() ||
            (mergedCoreLower.length > 0 && mergedCoreLower === tcl)
          ) {
            const mergeCost = dp[(i - 2) * stride + (j - 1)] + COST_MERGE;
            if (mergeCost < bestCost) {
              bestCost = mergeCost;
              bestOp = OP_MERGE;
            }
          }
        }

        // Split check: 1 ref word split by extra space -> 2 typed words
        if (j >= 2) {
          const splitTypedLower = (typedWords[j - 2] + typedWords[j - 1]).toLowerCase();
          const splitCoreLower = typCoreLower[j - 2] + typCoreLower[j - 1];
          if (
            rw.toLowerCase() === splitTypedLower ||
            (rcl.length > 0 && rcl === splitCoreLower)
          ) {
            const splitCost = dp[prevRowOffset + (j - 2)] + COST_SPLIT;
            if (splitCost < bestCost) {
              bestCost = splitCost;
              bestOp = OP_SPLIT;
            }
          }
        }

        dp[rowOffset + j] = bestCost;
        ops[rowOffset + j] = bestOp;
      }
    }

    // Semi-global ending: find best prefix length k in 0..n matching all typed tokens
    let bestEndRefIdx = n;
    let minFinalCost = dp[n * stride + m];
    for (let i = 0; i < n; i++) {
      const c = dp[i * stride + m];
      if (c < minFinalCost) {
        minFinalCost = c;
        bestEndRefIdx = i;
      }
    }

    evaluatedRefWords = bestEndRefIdx;

    // Backtrack from (bestEndRefIdx, m) to (0, 0)
    const reversed: WordDiffItem[] = [];
    let i = bestEndRefIdx;
    let j = m;
    let stepSeq = 0;

    while (i > 0 || j > 0) {
      const op = ops[i * stride + j];
      stepSeq++;
      if (op === OP_PAIR && i > 0 && j > 0) {
        const refW = refWords[i - 1];
        const typTok = typedTokens[j - 1];
        const item = classifyAlignedPair(refW, typTok.text, `d-${stepSeq}`, typTok.hasExtraTrailingSpace);
        if (item.status !== 'exact') {
          collectCharWeakKeys(refW, typTok.text, weakKeys);
        }
        reversed.push(item);
        i--;
        j--;
      } else if (op === OP_MERGE && i >= 2 && j >= 1) {
        const expectedMerged = `${refWords[i - 2]} ${refWords[i - 1]}`;
        const typTok = typedTokens[j - 1];
        const sameExactExceptSpace = refWords[i - 2] + refWords[i - 1] === typTok.text;
        reversed.push({
          id: `d-${stepSeq}`,
          status: 'half-spacing-merge',
          expected: expectedMerged,
          typed: typTok.text,
          fullPenalty: 0,
          halfPenalty: sameExactExceptSpace ? 1 : 2,
          reason: sameExactExceptSpace
            ? `Spacing error (missing space): expected "${expectedMerged}", typed "${typTok.text}"`
            : `Missing space + case/punct error: expected "${expectedMerged}", typed "${typTok.text}"`,
          hasTrailingSpaceError: typTok.hasExtraTrailingSpace,
        });
        weakKeys['Space'] = (weakKeys['Space'] || 0) + 1;
        i -= 2;
        j -= 1;
      } else if (op === OP_SPLIT && i >= 1 && j >= 2) {
        const refW = refWords[i - 1];
        const typedSplit = `${typedTokens[j - 2].text} ${typedTokens[j - 1].text}`;
        const sameExactExceptSpace =
          refW === typedTokens[j - 2].text + typedTokens[j - 1].text;
        reversed.push({
          id: `d-${stepSeq}`,
          status: 'half-spacing-split',
          expected: refW,
          typed: typedSplit,
          fullPenalty: 0,
          halfPenalty: sameExactExceptSpace ? 1 : 2,
          reason: sameExactExceptSpace
            ? `Spacing error (extra space in word): expected "${refW}", typed "${typedSplit}"`
            : `Extra space + case/punct error: expected "${refW}", typed "${typedSplit}"`,
          hasTrailingSpaceError:
            typedTokens[j - 2].hasExtraTrailingSpace || typedTokens[j - 1].hasExtraTrailingSpace,
        });
        weakKeys['Space'] = (weakKeys['Space'] || 0) + 1;
        i -= 1;
        j -= 2;
      } else if (op === OP_SKIP && i > 0) {
        const refW = refWords[i - 1];
        reversed.push({
          id: `d-${stepSeq}`,
          status: 'omitted',
          expected: refW,
          typed: '',
          fullPenalty: 1,
          halfPenalty: 0,
          reason: `Omitted word: "${refW}" was skipped`,
        });
        // First char of skipped word slightly flagged or skip weak key? Better only log typos/caps/punct/spaces.
        i--;
      } else if (j > 0) {
        const typTok = typedTokens[j - 1];
        reversed.push({
          id: `d-${stepSeq}`,
          status: 'extra',
          expected: '',
          typed: typTok.text,
          fullPenalty: 1,
          halfPenalty: 0,
          reason: `Extra word added: "${typTok.text}" not in passage`,
          hasTrailingSpaceError: typTok.hasExtraTrailingSpace,
        });
        j--;
      } else if (i > 0) {
        const refW = refWords[i - 1];
        reversed.push({
          id: `d-${stepSeq}`,
          status: 'omitted',
          expected: refW,
          typed: '',
          fullPenalty: 1,
          halfPenalty: 0,
          reason: `Omitted word: "${refW}" was skipped`,
        });
        i--;
      }
    }

    reversed.reverse();
    diffItems.push(...reversed);

    for (let k = bestEndRefIdx; k < n; k++) {
      diffItems.push({
        id: `unreached-${k}`,
        status: 'unreached',
        expected: refWords[k],
        typed: '',
        fullPenalty: 0,
        halfPenalty: 0,
        reason: 'Remaining unreached passage',
      });
    }
  }

  // Aggregate mistake metrics
  let exactWordsCount = 0;
  let omittedCount = 0;
  let substitutedCount = 0;
  let extraWordCount = 0;
  let capitalizationErrorCount = 0;
  let punctuationErrorCount = 0;
  let spacingErrorCount = hasLeadingSpaces ? 1 : 0;
  let totalHalfPenalties = hasLeadingSpaces ? 1 : 0;

  if (hasLeadingSpaces) {
    weakKeys['Space'] = (weakKeys['Space'] || 0) + 1;
  }

  for (const item of diffItems) {
    if (item.hasTrailingSpaceError) {
      spacingErrorCount += 1;
      totalHalfPenalties += 1;
      weakKeys['Space'] = (weakKeys['Space'] || 0) + 1;
    }

    switch (item.status) {
      case 'exact':
        exactWordsCount += 1;
        break;
      case 'omitted':
        omittedCount += 1;
        break;
      case 'substituted':
        substitutedCount += 1;
        break;
      case 'extra':
        extraWordCount += 1;
        break;
      case 'half-capitalization':
        capitalizationErrorCount += 1;
        totalHalfPenalties += item.halfPenalty;
        break;
      case 'half-punctuation':
        punctuationErrorCount += 1;
        totalHalfPenalties += item.halfPenalty;
        break;
      case 'half-cap-punct':
        capitalizationErrorCount += 1;
        punctuationErrorCount += 1;
        totalHalfPenalties += item.halfPenalty;
        break;
      case 'half-spacing-merge':
      case 'half-spacing-split':
        spacingErrorCount += 1;
        totalHalfPenalties += item.halfPenalty;
        break;
      default:
        break;
    }
  }

  const fullMistakes = omittedCount + substitutedCount + extraWordCount;
  const halfMistakes = totalHalfPenalties;
  const totalWeightedMistakes = fullMistakes + halfMistakes * 0.5;

  const safeElapsedSeconds = Math.max(1, elapsedSeconds);
  const elapsedMinutes = safeElapsedSeconds / 60;
  const effectiveKeyDepressions = Math.max(totalKeyDepressions, typedText.length);
  const kdph = Math.round((effectiveKeyDepressions / elapsedMinutes) * 60);

  const grossWpm = (effectiveKeyDepressions / 5) / elapsedMinutes;
  const wordGrossWpm = m / elapsedMinutes;

  // Base error % against evaluated reference words (or typed words if evaluatedRefWords === 0)
  const errorDenominator = Math.max(1, evaluatedRefWords, m);
  const errorPercent = m === 0 ? 100 : Math.min(100, (totalWeightedMistakes / errorDenominator) * 100);
  const accuracyPercent = Math.max(0, Math.min(100, 100 - errorPercent));

  let netWpm = Math.max(0, grossWpm - totalWeightedMistakes / elapsedMinutes);
  let rrbExemptMistakes: number | undefined;
  let rrbChargeableMistakes: number | undefined;
  let rrbWordsDeducted: number | undefined;

  let qualified = false;
  let verdictTitle = 'NOT QUALIFIED';
  let verdictSubtitle = '';
  let speedCheckPassed = false;
  let accuracyCheckPassed = false;
  let speedRequirementLabel = '';
  let accuracyRequirementLabel = '';
  const penaltySteps: PenaltyBreakdownStep[] = [];

  if (mode === 'practice') {
    speedCheckPassed = netWpm >= 30;
    accuracyCheckPassed = errorPercent <= 5;
    qualified = speedCheckPassed && accuracyCheckPassed;
    verdictTitle = qualified ? 'TARGET ACHIEVED' : netWpm >= 25 ? 'SOLID PROGRESS' : 'KEEP PRACTICING';
    verdictSubtitle =
      m === 0
        ? 'No text was entered during this session.'
        : `Practice session completed at ${netWpm.toFixed(1)} Net WPM with ${accuracyPercent.toFixed(1)}% accuracy.`;
    speedRequirementLabel = '30.0 WPM Benchmark';
    accuracyRequirementLabel = '>= 95.0% Accuracy';

    penaltySteps.push(
      { label: 'Key Depressions / 5 (Gross Words)', value: `${(effectiveKeyDepressions / 5).toFixed(1)} words` },
      { label: 'Full Mistakes (Omitted / Wrong / Extra)', value: `${fullMistakes} x 1.0 = ${fullMistakes.toFixed(1)}` },
      { label: 'Half Mistakes (Caps / Punct / Spacing)', value: `${halfMistakes} x 0.5 = ${(halfMistakes * 0.5).toFixed(1)}` },
      { label: 'Total Weighted Mistakes', value: totalWeightedMistakes.toFixed(1), highlight: true },
      { label: 'Net Speed Formula', value: `(${(effectiveKeyDepressions / 5).toFixed(1)} - ${totalWeightedMistakes.toFixed(1)}) / ${elapsedMinutes.toFixed(2)} min = ${netWpm.toFixed(1)} WPM`, highlight: true }
    );
  } else if (examPreset === 'ssc-cgl') {
    const thresholdPct = cglThresholdMode === 'strict' ? 5 : 20;
    const minKD = 2000;
    speedCheckPassed = effectiveKeyDepressions >= minKD;
    accuracyCheckPassed = m > 0 && errorPercent <= thresholdPct;
    qualified = speedCheckPassed && accuracyCheckPassed;

    verdictTitle = qualified ? 'QUALIFIED' : 'NOT QUALIFIED';
    verdictSubtitle = qualified
      ? `Cleared SSC CGL DEST (${cglThresholdMode === 'strict' ? 'CPT Strict <= 5%' : 'Standard <= 20%'}) with ${effectiveKeyDepressions.toLocaleString()} key depressions and ${errorPercent.toFixed(2)}% error.`
      : !speedCheckPassed && !accuracyCheckPassed
      ? `Did not meet the ${minKD.toLocaleString()} key depressions target and exceeded the ${thresholdPct}% error limit.`
      : !speedCheckPassed
      ? `Reached ${effectiveKeyDepressions.toLocaleString()} of ${minKD.toLocaleString()} required key depressions.`
      : `Error rate (${errorPercent.toFixed(2)}%) exceeded the ${thresholdPct}% limit.`;

    speedRequirementLabel = `>= 2,000 Key Depressions (Current: ${effectiveKeyDepressions.toLocaleString()})`;
    accuracyRequirementLabel = `<= ${thresholdPct}% Error (Current: ${errorPercent.toFixed(2)}%)`;

    penaltySteps.push(
      { label: 'Total Key Depressions', value: `${effectiveKeyDepressions.toLocaleString()} / 2,000 required` },
      { label: 'Evaluated Words', value: `${evaluatedRefWords} reference words` },
      { label: 'Full Mistakes', value: `${fullMistakes} (${omittedCount} omitted, ${substitutedCount} wrong, ${extraWordCount} extra)` },
      { label: 'Half Mistakes', value: `${halfMistakes} x 0.5 = ${(halfMistakes * 0.5).toFixed(1)} penalty` },
      { label: 'Total Error %', value: `${totalWeightedMistakes.toFixed(1)} / ${errorDenominator} x 100 = ${errorPercent.toFixed(2)}% (Limit <= ${thresholdPct}%)`, highlight: true }
    );
  } else if (examPreset === 'ssc-chsl') {
    const thresholdPct = 7;
    const minKD = 1750;
    speedCheckPassed = netWpm >= 35 && effectiveKeyDepressions >= minKD;
    accuracyCheckPassed = m > 0 && errorPercent <= thresholdPct;
    qualified = speedCheckPassed && accuracyCheckPassed;

    verdictTitle = qualified ? 'QUALIFIED' : 'NOT QUALIFIED';
    verdictSubtitle = qualified
      ? `Cleared SSC CHSL LDC/JSA standard at ${netWpm.toFixed(1)} Net WPM and ${errorPercent.toFixed(2)}% error.`
      : !speedCheckPassed && !accuracyCheckPassed
      ? `Net speed (${netWpm.toFixed(1)} WPM) / volume (${effectiveKeyDepressions} KD) and error (${errorPercent.toFixed(2)}%) missed UR qualifying marks.`
      : !speedCheckPassed
      ? `Requires >= 35.0 Net WPM and >= 1,750 key depressions (achieved ${netWpm.toFixed(1)} WPM, ${effectiveKeyDepressions} KD).`
      : `Error rate (${errorPercent.toFixed(2)}%) exceeded the 7.00% UR category threshold.`;

    speedRequirementLabel = `>= 35.0 Net WPM & >= 1,750 KD`;
    accuracyRequirementLabel = `<= 7.00% Error (Current: ${errorPercent.toFixed(2)}%)`;

    penaltySteps.push(
      { label: 'Gross Words (Keystrokes / 5)', value: `${(effectiveKeyDepressions / 5).toFixed(1)} words` },
      { label: 'Full + Half Penalty', value: `${fullMistakes} + ${(halfMistakes * 0.5).toFixed(1)} = ${totalWeightedMistakes.toFixed(1)} mistakes` },
      { label: 'Error Percentage', value: `${totalWeightedMistakes.toFixed(1)} / ${errorDenominator} x 100 = ${errorPercent.toFixed(2)}% (Limit <= 7%)` },
      { label: 'Net WPM', value: `(${(effectiveKeyDepressions / 5).toFixed(1)} - ${totalWeightedMistakes.toFixed(1)}) / ${elapsedMinutes.toFixed(2)} min = ${netWpm.toFixed(1)} WPM`, highlight: true }
    );
  } else if (examPreset === 'rrb-ntpc') {
    // Official RRB NTPC rule:
    // 300+ words (30 WPM). 5% mistakes ignored; beyond 5%, deduct 10 words per full mistake from total words before calculating Net WPM.
    const totalWordsTyped = m;
    rrbExemptMistakes = totalWordsTyped * 0.05;
    rrbChargeableMistakes = Math.max(0, totalWeightedMistakes - rrbExemptMistakes);
    rrbWordsDeducted = rrbChargeableMistakes * 10;
    const netWords = Math.max(0, totalWordsTyped - rrbWordsDeducted);
    netWpm = netWords / elapsedMinutes;

    speedCheckPassed = totalWordsTyped >= 300;
    accuracyCheckPassed = netWpm >= 30;
    qualified = speedCheckPassed && accuracyCheckPassed;

    verdictTitle = qualified ? 'QUALIFIED' : 'NOT QUALIFIED';
    verdictSubtitle = qualified
      ? `Cleared RRB NTPC Typing Skill Test with ${totalWordsTyped} words typed and ${netWpm.toFixed(1)} Net WPM after penalty.`
      : !speedCheckPassed
      ? `Typed ${totalWordsTyped} words; minimum 300 words required in RRB NTPC.`
      : `Post-penalty Net Speed (${netWpm.toFixed(1)} WPM) fell below the 30.0 WPM requirement.`;

    speedRequirementLabel = `>= 300 Words Typed (Current: ${totalWordsTyped})`;
    accuracyRequirementLabel = `Post-Penalty Net Speed >= 30.0 WPM (Current: ${netWpm.toFixed(1)})`;

    penaltySteps.push(
      { label: 'Total Words Typed', value: `${totalWordsTyped} words (Gross: ${wordGrossWpm.toFixed(1)} WPM)` },
      { label: 'Total Mistakes (Full + 0.5 x Half)', value: `${fullMistakes} + ${(halfMistakes * 0.5).toFixed(1)} = ${totalWeightedMistakes.toFixed(1)}` },
      { label: '5% Mistakes Ignored (Exemption)', value: `5% of ${totalWordsTyped} = ${rrbExemptMistakes.toFixed(2)} mistakes exempt` },
      { label: 'Excess Chargeable Mistakes', value: `max(0, ${totalWeightedMistakes.toFixed(1)} - ${rrbExemptMistakes.toFixed(2)}) = ${rrbChargeableMistakes.toFixed(2)}` },
      { label: '10-Word Deduction Penalty', value: `${rrbChargeableMistakes.toFixed(2)} x 10 = ${rrbWordsDeducted.toFixed(1)} words deducted` },
      { label: 'Net Words & Final Net WPM', value: `(${totalWordsTyped} - ${rrbWordsDeducted.toFixed(1)}) / ${elapsedMinutes.toFixed(2)} min = ${netWpm.toFixed(1)} WPM`, highlight: true }
    );
  } else {
    // Custom exam preset
    speedCheckPassed = netWpm >= 30;
    accuracyCheckPassed = m > 0 && errorPercent <= 5;
    qualified = speedCheckPassed && accuracyCheckPassed;

    verdictTitle = qualified ? 'QUALIFIED' : 'NOT QUALIFIED';
    verdictSubtitle = qualified
      ? `Met custom benchmark (${netWpm.toFixed(1)} Net WPM, ${errorPercent.toFixed(2)}% error).`
      : `Benchmark requires >= 30.0 Net WPM and <= 5.00% error (achieved ${netWpm.toFixed(1)} WPM, ${errorPercent.toFixed(2)}% error).`;

    speedRequirementLabel = '>= 30.0 Net WPM Benchmark';
    accuracyRequirementLabel = '<= 5.00% Error Benchmark';

    penaltySteps.push(
      { label: 'Gross Words (Keystrokes / 5)', value: `${(effectiveKeyDepressions / 5).toFixed(1)} words` },
      { label: 'Total Weighted Mistakes', value: `${fullMistakes} Full + ${(halfMistakes * 0.5).toFixed(1)} Half = ${totalWeightedMistakes.toFixed(1)}` },
      { label: 'Error %', value: `${errorPercent.toFixed(2)}%` },
      { label: 'Net WPM', value: `${netWpm.toFixed(1)} WPM`, highlight: true }
    );
  }

  return {
    id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    mode,
    examPreset,
    cglThresholdMode,
    passageId,
    passageTitle,
    durationAllocatedSeconds,
    elapsedSeconds: safeElapsedSeconds,
    totalKeyDepressions: effectiveKeyDepressions,
    kdph,
    grossWpm,
    wordGrossWpm,
    netWpm,
    accuracyPercent,
    errorPercent,
    referenceWordsTotal: n,
    evaluatedReferenceWords: evaluatedRefWords,
    typedWordsTotal: m,
    exactWordsCount,
    fullMistakes,
    omittedCount,
    substitutedCount,
    extraWordCount,
    halfMistakes,
    capitalizationErrorCount,
    punctuationErrorCount,
    spacingErrorCount,
    totalWeightedMistakes,
    rrbExemptMistakes,
    rrbChargeableMistakes,
    rrbWordsDeducted,
    qualified,
    verdictTitle,
    verdictSubtitle,
    speedCheckPassed,
    accuracyCheckPassed,
    speedRequirementLabel,
    accuracyRequirementLabel,
    penaltySteps,
    diffItems,
    weakKeys,
    strictnessUsed,
  };
}
