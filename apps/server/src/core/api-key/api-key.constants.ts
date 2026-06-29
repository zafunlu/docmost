/** Default API key lifetime when the caller does not specify one. */
export const DEFAULT_API_KEY_EXPIRY_DAYS = 365;

/** Bounds for caller-supplied key lifetimes. */
export const MIN_API_KEY_EXPIRY_DAYS = 1;
export const MAX_API_KEY_EXPIRY_DAYS = 365 * 5;

/** Maximum number of active API keys a single user may hold per workspace. */
export const MAX_API_KEYS_PER_USER = 20;
