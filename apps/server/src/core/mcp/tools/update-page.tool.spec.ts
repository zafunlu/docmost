import { registerUpdatePageTool } from './update-page.tool';
import { McpToolContext } from './tool.types';

type CapturedTool = {
  name: string;
  config: Record<string, unknown>;
  handler: (args: any) => Promise<any>;
};

/** Registers the tool against a fake server and returns its handler. */
function captureTool(ctx: McpToolContext): CapturedTool {
  let captured: CapturedTool;
  const fakeServer: any = {
    registerTool: (name: string, config: any, handler: any) => {
      captured = { name, config, handler };
    },
  };
  registerUpdatePageTool(fakeServer, ctx);
  return captured;
}

describe('update_page tool', () => {
  let ctx: McpToolContext;
  let findById: jest.Mock;
  let update: jest.Mock;
  let validateCanEdit: jest.Mock;

  const existingPage = { id: 'page-1', spaceId: 'space-1' };

  beforeEach(() => {
    findById = jest.fn().mockResolvedValue(existingPage);
    update = jest.fn().mockResolvedValue({
      id: 'page-1',
      slugId: 'slug-1',
      title: 'Updated',
      icon: '📄',
      spaceId: 'space-1',
      parentPageId: null,
      updatedAt: new Date(0),
    });
    validateCanEdit = jest.fn().mockResolvedValue({ hasRestriction: false });

    ctx = {
      user: { id: 'user-1' } as any,
      workspace: { id: 'ws-1' } as any,
      services: {
        pageService: { findById, update } as any,
        pageAccessService: { validateCanEdit } as any,
      } as any,
    };
  });

  it('registers under the expected name', () => {
    const tool = captureTool(ctx);
    expect(tool.name).toBe('update_page');
  });

  it('updates a page the user can edit', async () => {
    const tool = captureTool(ctx);
    const result = await tool.handler({ pageId: 'page-1', title: 'Updated' });

    expect(validateCanEdit).toHaveBeenCalledWith(existingPage, ctx.user);
    expect(update).toHaveBeenCalledWith(
      existingPage,
      expect.objectContaining({ pageId: 'page-1', title: 'Updated' }),
      ctx.user,
    );
    expect(result.isError).toBeUndefined();
  });

  it('returns an error when the page does not exist', async () => {
    findById.mockResolvedValue(null);
    const tool = captureTool(ctx);
    const result = await tool.handler({ pageId: 'missing' });

    expect(result.isError).toBe(true);
    expect(validateCanEdit).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it('refuses when the user cannot edit the page', async () => {
    validateCanEdit.mockRejectedValue(new Error('Forbidden'));
    const tool = captureTool(ctx);
    const result = await tool.handler({ pageId: 'page-1', title: 'Nope' });

    expect(result.isError).toBe(true);
    expect(update).not.toHaveBeenCalled();
  });

  it('defaults operation and format when content is supplied', async () => {
    const tool = captureTool(ctx);
    await tool.handler({ pageId: 'page-1', content: '# Hello' });

    expect(update).toHaveBeenCalledWith(
      existingPage,
      expect.objectContaining({
        content: '# Hello',
        operation: 'replace',
        format: 'json',
      }),
      ctx.user,
    );
  });

  it('leaves content operation/format unset when no content is supplied', async () => {
    const tool = captureTool(ctx);
    await tool.handler({ pageId: 'page-1', title: 'Title only' });

    expect(update).toHaveBeenCalledWith(
      existingPage,
      expect.objectContaining({ operation: undefined, format: undefined }),
      ctx.user,
    );
  });
});
