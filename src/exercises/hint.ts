/**
 * The Hint line's answer (AF-6): the English of one accepted answer in quotes. A note at its end,
 * such as "(to a man)" or "(the reply to hello)", is not part of what is said, so it goes after the
 * closing quote. A speaker tag such as "(a man speaking)" is left out when the prompt already says
 * who answers ("Answer as a man, yes: ...", "Answer as Mona: ...").
 */
export function hintText(hint: string, prompt: string): string {
  const m = hint.trim().match(NOTE);
  if (!m) return `“${hint.trim()}”`;
  const [, said, note] = m;
  if (SPEAKER.test(note) && SAYS_WHO.test(prompt)) return `“${said}”`;
  return `“${said}” ${note}`;
}

/** Words, then one bracketed note at the very end. */
const NOTE = /^(\S.*?)\s*(\([^()]*\))$/;
/** "(a man speaking)", "(a woman speaking)", "(Layla speaking)" */
const SPEAKER = /^\([^()]+ speaking\)$/;
/** The prompt names the speaker: "as a man", "as a woman", or "as" and a name. */
const SAYS_WHO = /\bas (?:a man|a woman|[A-Z][\p{L}'-]*)\b/u;
