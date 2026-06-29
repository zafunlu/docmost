import { Injectable } from '@nestjs/common';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MCP_SERVER_NAME, MCP_SERVER_VERSION } from '../mcp.constants';
import { MCP_TOOLS, McpServices } from '../tools';
import { User, Workspace } from '@docmost/db/types/entity.types';
import { PageService } from '../../page/services/page.service';
import { SearchService } from '../../search/search.service';
import { SpaceService } from '../../space/services/space.service';
import { PageAccessService } from '../../page/page-access/page-access.service';
import { PageRepo } from '@docmost/db/repos/page/page.repo';
import { SpaceRepo } from '@docmost/db/repos/space/space.repo';
import { SpaceMemberRepo } from '@docmost/db/repos/space/space-member.repo';

@Injectable()
export class McpService {
  constructor(
    private readonly pageService: PageService,
    private readonly searchService: SearchService,
    private readonly spaceService: SpaceService,
    private readonly pageAccessService: PageAccessService,
    private readonly pageRepo: PageRepo,
    private readonly spaceRepo: SpaceRepo,
    private readonly spaceMemberRepo: SpaceMemberRepo,
  ) {}

  private get services(): McpServices {
    return {
      pageService: this.pageService,
      searchService: this.searchService,
      spaceService: this.spaceService,
      pageAccessService: this.pageAccessService,
      pageRepo: this.pageRepo,
      spaceRepo: this.spaceRepo,
      spaceMemberRepo: this.spaceMemberRepo,
    };
  }

  /**
   * Builds a fresh MCP server bound to a single authenticated principal. One
   * server is created per request (stateless transport) so a tool call can
   * never observe or mutate data outside the caller's user/workspace.
   */
  createServer(user: User, workspace: Workspace): McpServer {
    const server = new McpServer({
      name: MCP_SERVER_NAME,
      version: MCP_SERVER_VERSION,
    });

    const ctx = { user, workspace, services: this.services };
    for (const registerTool of MCP_TOOLS) {
      registerTool(server, ctx);
    }

    return server;
  }
}
