import { McpToolRegistrar } from './tool.types';
import { registerSearchPagesTool } from './search-pages.tool';
import { registerGetPageTool } from './get-page.tool';
import { registerCreatePageTool } from './create-page.tool';
import { registerUpdatePageTool } from './update-page.tool';
import { registerListSpacesTool } from './list-spaces.tool';

/**
 * The full set of tools exposed over MCP. Add new tools here — each is a thin
 * wrapper over a core service that enforces the caller's permissions.
 */
export const MCP_TOOLS: McpToolRegistrar[] = [
  registerSearchPagesTool,
  registerGetPageTool,
  registerCreatePageTool,
  registerUpdatePageTool,
  registerListSpacesTool,
];

export * from './tool.types';
