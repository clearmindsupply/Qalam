/**
 * Everything the writing engine needs to know about a writing system.
 * Adding Korean or Devanagari later means adding another ScriptConfig, not new engine code.
 */
export interface ScriptConfig {
  id: string;
  /** BCP-47 language used for lang attributes and speech */
  lang: string;
  dir: 'rtl' | 'ltr';
  font: string;
  /** Characters used to measure the guide lines of a writing line */
  metrics: {
    ascender: string;
    descender: string;
    /** Height of short letter bodies (the "teeth" line in Arabic) */
    body: string;
  };
  /** Groups of letters that share a body and differ only by dots or marks */
  confusables: string[][];
  /** Dominant direction of horizontal pen movement */
  flow: 'rtl' | 'ltr';
  /** Notebook margin side */
  marginSide: 'left' | 'right';
  /**
   * Air on the flow line, as shares of its word size F (MER-02-flow 2.1): above the ascender guide,
   * and below the verdict line. Learners write larger than the guides; ink outside the pad is lost.
   */
  flowAir: { above: number; below: number };
  /** Whether dots are distinctive enough to check separately (true for Arabic) */
  checkDots: boolean;
  /** Text compared by letters only: optional marks dropped and letter variants folded (finds a word inside a sentence) */
  normalize: (text: string) => string;
  /** The consonant frame of one word, so look-alike words are never offered as options together */
  skeleton: (word: string) => string;
  /**
   * The last piece of one word and the piece before it, each as it is written in the word, when the word
   * has two pieces or more (هذا: ا after هذ; آدم: م after د; أنا: نا after أ), or null for a word of one
   * piece (من). A piece ends at a letter that does not join the next, so a hand writes the last piece as
   * strokes of its own, often a little apart (TO-42A fix round 2, R-118).
   */
  finalPiece: (word: string) => { piece: string; before: string } | null;
  /** Letters with dots: how many and on which side, for explanations; any other letter has none */
  letterDots: Record<string, [number, 'above' | 'below']>;
  /**
   * Letters that read alike when a tail runs flat, told apart by where the body ends (TO-42C fix round 1, F-2):
   * in each pair the first reaches below the baseline (ر, ز) and the second sits on it (د, ذ). On a single
   * letter's pad, the recognizer gate names one letter of a pair for the other only when the ink's body ends
   * on that letter's side of `depthEm`, in ems below the pad's baseline. No pairs: no such check.
   */
  baselinePairs: { pairs: [below: string, on: string][]; depthEm: number };
}
