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
   * Each way one word can be left unfinished, longest first: the word without its last letter, without
   * its last two, and so on to its first letter, each as it looks inside the word (in Arabic a letter
   * that joins the next keeps its joining form). The flow line asks whether ink fits a start of a word
   * as well as the word itself (TO-42A fix round 1).
   */
  starts: (word: string) => string[];
  /** Letters with dots: how many and on which side, for explanations; any other letter has none */
  letterDots: Record<string, [number, 'above' | 'below']>;
}
