import {
  Controller,
  Delete,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { FastifyReply, FastifyRequest } from 'fastify';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { McpService } from './services/mcp.service';
import { McpAuthGuard } from './guards/mcp-auth.guard';
import { MCP_ROUTE } from './mcp.constants';
import { AuthUser } from '../../common/decorators/auth-user.decorator';
import { AuthWorkspace } from '../../common/decorators/auth-workspace.decorator';
import { User, Workspace } from '@docmost/db/types/entity.types';

const METHOD_NOT_ALLOWED = 405;

@UseGuards(McpAuthGuard)
@Controller(MCP_ROUTE)
export class McpController {
  constructor(private readonly mcpService: McpService) {}

  /**
   * Main JSON-RPC entrypoint. Runs in stateless mode: a fresh MCP server +
   * transport are created per request and torn down when the socket closes.
   */
  @Post()
  async handlePost(
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
    @AuthUser() user: User,
    @AuthWorkspace() workspace: Workspace,
  ): Promise<void> {
    const server = this.mcpService.createServer(user, workspace);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    reply.raw.on('close', () => {
      transport.close();
      server.close();
    });

    // Hand the underlying socket to the SDK; it writes status/headers/body.
    reply.hijack();

    await server.connect(transport);
    await transport.handleRequest(req.raw, reply.raw, req.body);
  }

  // A stateless server has no server-initiated SSE stream and no session to
  // delete, so GET/DELETE are rejected per the MCP spec.
  @Get()
  handleGet(@Res() reply: FastifyReply): void {
    this.rejectUnsupported(reply);
  }

  @Delete()
  handleDelete(@Res() reply: FastifyReply): void {
    this.rejectUnsupported(reply);
  }

  private rejectUnsupported(reply: FastifyReply): void {
    reply.code(METHOD_NOT_ALLOWED).send({
      jsonrpc: '2.0',
      error: { code: -32000, message: 'Method not allowed.' },
      id: null,
    });
  }
}
