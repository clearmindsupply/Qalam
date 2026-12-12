/**
 * The storage mirror rule (TO-35 findings 05). A WebView's localStorage can be cleared by the
 * system when the device runs low on space, so the native apps will copy saved data to a native
 * store (@capacitor/preferences) as it is written and restore it at launch when localStorage
 * comes back empty. Only the rule is recorded here; the mirror itself comes with phase 2.
 *
 * The rule: every localStorage key that starts with "qalam." is mirrored, except
 * "qalam.claude.key", where earlier versions kept the Claude API key. The app deletes that key
 * from both stores at startup (src/ai/claude.ts), and the API key itself is never in storage
 * (ruling R-54), so the mirror must never carry it either. Keys in sessionStorage
 * (qalam.path.focus, qalam.path.justDone) are not kept across launches and are not mirrored.
 */
export const MIRROR_PREFIX = 'qalam.';

/** Keys under the prefix that are never mirrored. */
export const MIRROR_EXCLUDED: readonly string[] = ['qalam.claude.key'];

/** Whether a localStorage key belongs in the mirror. */
export const isMirroredKey = (key: string) => key.startsWith(MIRROR_PREFIX) && !MIRROR_EXCLUDED.includes(key);
