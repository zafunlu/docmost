export const MCP_SERVER_NAME = 'docmost';
export const MCP_SERVER_VERSION = '0.1.0';

/**
 * Route the MCP endpoint is served from. This is registered OUTSIDE the global
 * `/api` prefix (see main.ts `setGlobalPrefix` exclude list), so the public URL
 * is `<APP_URL>/mcp`.
 */
export const MCP_ROUTE = 'mcp';

export const DEFAULT_SEARCH_LIMIT = 25;
export const MAX_SEARCH_LIMIT = 100;
