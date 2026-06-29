import { z } from 'zod';
import {
  McpToolRegistrar,
  jsonResult,
  errorResult,
  toErrorMessage,
} from './tool.types';

export const registerGetPageTool: McpToolRegistrar = (server, ctx) => {
  server.registerTool(
    'get_page',
    {
      title: 'Get page',
      description:
        'Fetch a single page (including its content) by id. Fails if the ' +
        'authenticated user cannot view it.',
      inputSchema: {
        pageId: z.string().describe('Page id or slug id'),
      },
    },
    async ({ pageId }) => {
      const { user, services } = ctx;
      try {
        const page = await services.pageService.findById(
          pageId,
          /* includeContent */ true,
          /* includeYdoc */ false,
          /* includeSpace */ true,
        );
        if (!page) {
          return errorResult('Page not found.');
        }

        // Throws ForbiddenException when the user lacks view access.
        await services.pageAccessService.validateCanView(page, user);

        return jsonResult({
          id: page.id,
          slugId: page.slugId,
          title: page.title,
          icon: page.icon,
          spaceId: page.spaceId,
          parentPageId: page.parentPageId,
          content: page.content,
          updatedAt: page.updatedAt,
        });
      } catch (err) {
        return errorResult(`get_page failed: ${toErrorMessage(err)}`);
      }
    },
  );
};
