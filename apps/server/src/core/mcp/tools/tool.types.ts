import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { User, Workspace } from '@docmost/db/types/entity.types';
import { PageService } from '../../page/services/page.service';
import { SearchService } from '../../search/search.service';
import { SpaceService } from '../../space/services/space.service';
import { PageAccessService } from '../../page/page-access/page-access.service';
import { PageRepo } from '@docmost/db/repos/page/page.repo';
import { SpaceRepo } from '@docmost/db/repos/space/space.repo';
import { SpaceMemberRepo } from '@docmost/db/repos/space/space-member.repo';

/**
 * Core services a tool may call. Injected once into McpService and handed to
 * every tool, so tools never reach into DI themselves.
 */
export interface McpServices {
  pageService: PageService;
  searchService: SearchService;
  spaceService: SpaceService;
  pageAccessService: PageAccessService;
  pageRepo: PageRepo;
  spaceRepo: SpaceRepo;
  spaceMemberRepo: SpaceMemberRepo;
}

/**
 * Per-request context. `user`/`workspace` come from the validated API key, so
 * every tool runs with — and is constrained to — that principal's access.
 */
export interface McpToolContext {
  user: User;
  workspace: Workspace;
  services: McpServices;
}

/** A tool registers itself against the per-request MCP server instance. */
export type McpToolRegistrar = (
  server: McpServer,
  ctx: McpToolContext,
) => void;

/** Helper to shape a successful text/JSON tool result. */
export function jsonResult(data: unknown) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
  };
}

/** Helper to shape an error tool result (surfaced to the model, not thrown). */
export function errorResult(message: string) {
  return {
    isError: true,
    content: [{ type: 'text' as const, text: message }],
  };
}

/** Safely extracts a message from an unknown thrown value (strict catch binding). */
export function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
