import { z } from 'zod';
import {
  McpToolRegistrar,
  jsonResult,
  errorResult,
  toErrorMessage,
} from './tool.types';

export const registerCreatePageTool: McpToolRegistrar = (server, ctx) => {
  server.registerTool(
    'create_page',
    {
      title: 'Create page',
      description:
        'Create a new page in a space the authenticated user is a member of. ' +
        'Content may be supplied as markdown, html, or prosemirror json.',
      inputSchema: {
        spaceId: z.string().describe('Target space UUID'),
        title: z.string().optional().describe('Page title'),
        parentPageId: z
          .string()
          .optional()
          .describe('Optional parent page id to nest under'),
        content: z.string().optional().describe('Initial page content'),
        format: z
          .enum(['markdown', 'html', 'json'])
          .optional()
          .describe('Format of `content` (default: json)'),
      },
    },
    async ({ spaceId, title, parentPageId, content, format }) => {
      const { user, workspace, services } = ctx;
      try {
        const userSpaceIds = await services.spaceMemberRepo.getUserSpaceIds(
          user.id,
        );
        if (!userSpaceIds.includes(spaceId)) {
          return errorResult('You do not have access to this space.');
        }

        const page = await services.pageService.create(user.id, workspace.id, {
          spaceId,
          title,
          parentPageId,
          content,
          format,
        });

        return jsonResult({
          id: page.id,
          slugId: page.slugId,
          title: page.title,
          spaceId: page.spaceId,
          parentPageId: page.parentPageId,
        });
      } catch (err) {
        return errorResult(`create_page failed: ${toErrorMessage(err)}`);
      }
    },
  );
};
