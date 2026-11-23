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
  /** Whether dots are distinctive enough to check separately (true for Arabic) */
  checkDots: boolean;
}
