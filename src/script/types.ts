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
  /**
   * The word as a hand that stopped one letter early writes it: the last letter and the marks on it taken off
   * (فطور: فطو; أصبح: أصب; أنا: أن), or null for a word of one letter. Ink that passes is also fitted to this,
   * and ink that fits it better than the word is the word without its last letter, so it does not pass (TO-56).
   * joined: the letter before keeps the form it has in the word, as a hand tracing the model and stopping one
   * letter early leaves it (Arabic: a zero-width joiner after a letter that joins the next). Null for every word:
   * no such check.
   */
  withoutLastLetter: (word: string, joined?: boolean) => string | null;
  /** Letters with dots: how many and on which side, for explanations; any other letter has none */
  letterDots: Record<string, [number, 'above' | 'below']>;
  /**
   * Letters a shape check at free position and size cannot tell apart once a tail runs flat or the letter sits
   * a little high or low (ر and د, ز and ذ: the first ends below the baseline, the second on it, and that is all
   * that separates them). On a single letter's pad the recognizer gate never names one letter of a pair for the
   * other, so the shape check's grade stands (TO-42C fix rounds 1 and 2). No pairs: no such rule.
   */
  gateTwins: [string, string][];
  /**
   * The text with the marks a hand writes after the letter they sit on taken off their seats, letter for
   * letter, so a piece of the drawn text that the bare text does not draw is such a mark (Arabic: the hamza
   * of أ, إ, ؤ and ئ, and the madda of آ). Show me draws each mark straight after the body it sits on, so
   * أنا starts with its alif, never with its hamza; dots still come last. The identity: no such marks.
   */
  bareSeats: (text: string) => string;
}
