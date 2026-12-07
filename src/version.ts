/**
 * The build stamp (ruling R-09): the package version and a fingerprint of the source files,
 * both set by vite.config.ts at build time. Reproducible, so the committed build can be checked.
 */
export const APP_VERSION: string = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev';
export const APP_SOURCE: string = typeof __APP_SOURCE__ === 'string' ? __APP_SOURCE__ : 'dev';
