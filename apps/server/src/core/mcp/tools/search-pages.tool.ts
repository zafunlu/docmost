import { z } from 'zod';
import {
  McpToolRegistrar,
  jsonResult,
  errorResult,
  toErrorMessage,
} from './tool.types';
import { DEFAULT_SEARCH_LIMIT, MAX_SEARCH_LIMIT } from '../mcp.constants';

export const registerSearchPagesTool: McpToolRegistrar = (server, ctx) => {
  server.registerTool(
    'search_pages',
    {
      title: 'Search pages',
      description:
        'Full-text search across pages the authenticated user can access. ' +
        'Optionally restrict to a single space (UUID).',
      inputSchema: {
        query: z.string().min(1).describe('Search query'),
        spaceId: z
          .string()
          .optional()
          .describe('Optional space UUID to restrict the search to'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(MAX_SEARCH_LIMIT)
          .optional()
          .describe(`Max results (default ${DEFAULT_SEARCH_LIMIT})`),
      },
    },
    async ({ query, spaceId, limit }) => {
      const { user, workspace, services } = ctx;
      try {
        // SearchService only enforces membership when no spaceId is given, so
        // when the caller scopes to a space we must verify access ourselves.
        if (spaceId) {
          const userSpaceIds = await services.spaceMemberRepo.getUserSpaceIds(
            user.id,
          );
          if (!userSpaceIds.includes(spaceId)) {
            return errorResult('You do not have access to this space.');
          }
        }

        const result = await services.searchService.searchPage(
          { query, spaceId, limit: limit ?? DEFAULT_SEARCH_LIMIT },
          { userId: user.id, workspaceId: workspace.id },
        );

        return jsonResult(result.items);
      } catch (err) {
        return errorResult(`search_pages failed: ${toErrorMessage(err)}`);
      }
    },
  );
};
