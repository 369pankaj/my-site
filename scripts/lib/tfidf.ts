export const RANKING_VERSION = '1.0.0';

export interface RankCandidate {
  id: string;
  doi: string | null;
  title: string;
  abstractIfPermitted: string | null;
  topics: string[];
  year: number | null;
}

export interface RankedResult {
  id: string;
  relevanceScore: number;
  confidence: 'high' | 'low';
  evidence: string;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'using', 'into', 'via',
  'study', 'studies', 'effect', 'effects', 'properties', 'between', 'under',
  'does', 'not', 'are', 'was', 'were', 'has', 'have', 'had', 'its', 'their',
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

function termFreq(tokens: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const tok of tokens) {
    map.set(tok, (map.get(tok) ?? 0) + 1);
  }
  const len = tokens.length || 1;
  for (const [k, v] of map.entries()) {
    map.set(k, v / len);
  }
  return map;
}

function cosineSim(a: Map<string, number>, b: Map<string, number>, idf: Map<string, number>): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [term, tfA] of a.entries()) {
    const wA = tfA * (idf.get(term) ?? 1);
    normA += wA * wA;
    const tfB = b.get(term);
    if (tfB !== undefined) {
      const wB = tfB * (idf.get(term) ?? 1);
      dot += wA * wB;
    }
  }
  for (const [term, tfB] of b.entries()) {
    const wB = tfB * (idf.get(term) ?? 1);
    normB += wB * wB;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function rankCitingWorks(
  targetTitle: string,
  targetKeywords: string[],
  targetYear: number,
  candidates: RankCandidate[],
  referenceYear = 2026
): RankedResult[] {
  if (candidates.length === 0) return [];

  const targetTokens = tokenize(`${targetTitle} ${targetKeywords.join(' ')}`);
  const docsTokens = [
    targetTokens,
    ...candidates.map((c) => tokenize(`${c.title} ${c.abstractIfPermitted ?? ''} ${c.topics.join(' ')}`)),
  ];

  const df = new Map<string, number>();
  for (const doc of docsTokens) {
    for (const uniq of new Set(doc)) {
      df.set(uniq, (df.get(uniq) ?? 0) + 1);
    }
  }

  const N = docsTokens.length;
  const idf = new Map<string, number>();
  for (const [term, count] of df.entries()) {
    idf.set(term, Math.log((N + 1) / (count + 1)) + 1);
  }

  const targetTf = termFreq(targetTokens);
  const targetKwSet = new Set(targetKeywords.flatMap((k) => tokenize(k)));

  const scored = candidates.map((c, idx) => {
    const docTf = termFreq(docsTokens[idx + 1]);
    const textScore = Math.min(1, Math.max(0, cosineSim(targetTf, docTf, idf)));

    const candTopics = new Set(tokenize(`${c.title} ${c.topics.join(' ')}`));
    let overlapCount = 0;
    for (const kw of targetKwSet) {
      if (candTopics.has(kw)) overlapCount += 1;
    }
    const topicScore = targetKwSet.size > 0 ? Math.min(1, overlapCount / Math.min(4, targetKwSet.size)) : 0;

    const span = Math.max(1, referenceYear - targetYear + 2);
    const recencyScore =
      c.year && c.year >= targetYear
        ? Math.min(1, Math.max(0, 1 - (referenceYear - c.year) / span))
        : 0.25;

    const rawScore = 0.65 * textScore + 0.25 * topicScore + 0.1 * recencyScore;
    const relevanceScore = Number(Math.min(1, Math.max(0, rawScore)).toFixed(4));
    const hasAbstract = Boolean(c.abstractIfPermitted && c.abstractIfPermitted.trim().length > 20);
    const confidence: 'high' | 'low' = hasAbstract || topicScore >= 0.5 ? 'high' : 'low';

    const evidence = `0.65×text(${textScore.toFixed(2)}) + 0.25×topic(${topicScore.toFixed(2)}) + 0.10×recency(${recencyScore.toFixed(2)})` +
      (hasAbstract ? '' : ' [title/topics only; abstract unavailable]');

    return {
      candidate: c,
      relevanceScore,
      confidence,
      evidence,
    };
  });

  scored.sort((a, b) => {
    if (b.relevanceScore !== a.relevanceScore) return b.relevanceScore - a.relevanceScore;
    const yrA = a.candidate.year ?? 0;
    const yrB = b.candidate.year ?? 0;
    if (yrB !== yrA) return yrB - yrA;
    return (a.candidate.doi ?? a.candidate.id).localeCompare(b.candidate.doi ?? b.candidate.id);
  });

  return scored.map((s) => ({
    id: s.candidate.id,
    relevanceScore: s.relevanceScore,
    confidence: s.confidence,
    evidence: s.evidence,
  }));
}
