export type DebateSpeaker = 'Bull' | 'Bear';

export interface DebateTurn {
  id: string;
  side: 'bull' | 'bear';
  speaker: DebateSpeaker;
  text: string;
}

const OWNER: Record<'bull' | 'bear', DebateSpeaker> = {
  bull: 'Bull',
  bear: 'Bear',
};

function stripBold(text: string): string {
  return text.replace(/\*\*/g, '');
}

function speakerForLabel(label: string, owner: 'bull' | 'bear'): DebateSpeaker {
  const l = label.toLowerCase();
  if (l.includes('bull')) return 'Bull';
  if (l.includes('bear')) return 'Bear';
  return OWNER[owner];
}

/**
 * Split a debate document (one side's report, which embeds the other side's
 * quoted statements) into labeled speaker turns.
 * Labels may be `**Bull:**`, `Bear:`, `Bull (Me):`, `Bear's line:`,
 * `**My rebuttal:**`, etc.
 */
export function parseDebateTurns(
  text: string,
  owner: 'bull' | 'bear'
): DebateTurn[] {
  if (!text) return [];
  const plain = stripBold(text);
  const labelRe =
    /(Bull|Bear)\s*(?:\(Me\)|'s line)?\s*:|(My rebuttal|My response|My counter|My answer|My take|My reply)\s*:/gi;

  const matches = Array.from(plain.matchAll(labelRe));
  if (matches.length === 0) return [];

  const turns: DebateTurn[] = [];
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const start = (match.index ?? 0) + match[0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? 0) : plain.length;
    const segment = plain.slice(start, end).trim();
    if (!segment) continue;
    turns.push({
      id: `${owner}-${i}`,
      side: owner,
      speaker: speakerForLabel(match[1] ?? match[2], owner),
      text: segment,
    });
  }
  return turns;
}

/**
 * Merge both sides' documents into a single ordered debate thread.
 * Each document's turns are kept in their original order, so the thread
 * reads as a real back-and-forth: bull claims, bear objects, bull rebuts,
 * then the bear report quotes the bull's claims and counters each one.
 */
export function buildDebateThread(
  bullContent: string,
  bearContent: string
): { bullTurns: DebateTurn[]; bearTurns: DebateTurn[]; total: number } {
  const bullTurns = parseDebateTurns(bullContent, 'bull');
  const bearTurns = parseDebateTurns(bearContent, 'bear');
  return {
    bullTurns,
    bearTurns,
    total: bullTurns.length + bearTurns.length,
  };
}
