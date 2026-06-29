import { registerSearchPagesTool } from './search-pages.tool';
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
  registerSearchPagesTool(fakeServer, ctx);
  return captured;
}

describe('search_pages tool', () => {
  let ctx: McpToolContext;
  let searchPage: jest.Mock;
  let getUserSpaceIds: jest.Mock;

  beforeEach(() => {
    searchPage = jest.fn().mockResolvedValue({ items: [{ id: 'page-1' }] });
    getUserSpaceIds = jest.fn().mockResolvedValue(['space-allowed']);

    ctx = {
      user: { id: 'user-1' } as any,
      workspace: { id: 'ws-1' } as any,
      services: {
        searchService: { searchPage } as any,
        spaceMemberRepo: { getUserSpaceIds } as any,
      } as any,
    };
  });

  it('registers under the expected name', () => {
    const tool = captureTool(ctx);
    expect(tool.name).toBe('search_pages');
  });

  it('searches the workspace (member spaces) when no spaceId is given', async () => {
    const tool = captureTool(ctx);
    const result = await tool.handler({ query: 'hello' });

    expect(searchPage).toHaveBeenCalledWith(
      expect.objectContaining({ query: 'hello' }),
      { userId: 'user-1', workspaceId: 'ws-1' },
    );
    expect(result.isError).toBeUndefined();
  });

  it('allows scoping to a space the user belongs to', async () => {
    const tool = captureTool(ctx);
    const result = await tool.handler({ query: 'hi', spaceId: 'space-allowed' });

    expect(searchPage).toHaveBeenCalled();
    expect(result.isError).toBeUndefined();
  });

  it('refuses a space the user is not a member of', async () => {
    const tool = captureTool(ctx);
    const result = await tool.handler({ query: 'hi', spaceId: 'space-forbidden' });

    expect(result.isError).toBe(true);
    expect(searchPage).not.toHaveBeenCalled();
  });
});
