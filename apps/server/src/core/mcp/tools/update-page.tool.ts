import { z } from 'zod';
import {
  McpToolRegistrar,
  jsonResult,
  errorResult,
  toErrorMessage,
} from './tool.types';

export const registerUpdatePageTool: McpToolRegistrar = (server, ctx) => {
  server.registerTool(
    'update_page',
    {
      title: 'Update page',
      description:
        'Update an existing page the authenticated user can edit. Title and ' +
        'icon are replaced when supplied. When `content` is supplied it is ' +
        'applied using `operation` (replace by default; append or prepend to ' +
        'add to the existing content) and may be markdown, html, or ' +
        'prosemirror json.',
      inputSchema: {
        pageId: z.string().describe('Page id or slug id to update'),
        title: z.string().optional().describe('New page title'),
        icon: z.string().optional().describe('New page icon'),
        content: z
          .string()
          .optional()
          .describe('New page content; omit to leave content unchanged'),
        operation: z
          .enum(['append', 'prepend', 'replace'])
          .optional()
          .describe('How `content` is applied (default: replace)'),
        format: z
          .enum(['markdown', 'html', 'json'])
          .optional()
          .describe('Format of `content` (default: json)'),
      },
    },
    async ({ pageId, title, icon, content, operation, format }) => {
      const { user, services } = ctx;
      try {
        const page = await services.pageService.findById(
          pageId,
          /* includeContent */ false,
          /* includeYdoc */ false,
          /* includeSpace */ true,
        );
        if (!page) {
          return errorResult('Page not found.');
        }

        // Throws ForbiddenException when the user lacks edit access.
        await services.pageAccessService.validateCanEdit(page, user);

        // The service only writes content when content, operation and format
        // are all present, so default the latter two when content is supplied.
        const hasContent = content !== undefined;
        const updatedPage = await services.pageService.update(
          page,
          {
            pageId: page.id,
            title,
            icon,
            content,
            operation: hasContent ? (operation ?? 'replace') : undefined,
            format: hasContent ? (format ?? 'json') : undefined,
          },
          user,
        );

        return jsonResult({
          id: updatedPage.id,
          slugId: updatedPage.slugId,
          title: updatedPage.title,
          icon: updatedPage.icon,
          spaceId: updatedPage.spaceId,
          parentPageId: updatedPage.parentPageId,
          updatedAt: updatedPage.updatedAt,
        });
      } catch (err) {
        return errorResult(`update_page failed: ${toErrorMessage(err)}`);
      }
    },
  );
};
