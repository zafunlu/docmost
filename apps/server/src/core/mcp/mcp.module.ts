import { Module } from '@nestjs/common';
import { McpController } from './mcp.controller';
import { McpService } from './services/mcp.service';
import { McpAuthGuard } from './guards/mcp-auth.guard';
import { ApiKeyModule } from '../api-key/api-key.module';
import { TokenModule } from '../auth/token.module';
import { PageModule } from '../page/page.module';
import { SearchModule } from '../search/search.module';
import { SpaceModule } from '../space/space.module';
import { PageAccessModule } from '../page/page-access/page-access.module';

/**
 * Open-source MCP server. Exposes a subset of Docmost's content operations as
 * MCP tools at `<APP_URL>/mcp`, authenticated with workspace API keys.
 *
 * Repositories (PageRepo, SpaceRepo, SpaceMemberRepo) come from the global
 * DatabaseModule and need no explicit import here.
 */
@Module({
  imports: [
    ApiKeyModule,
    TokenModule,
    PageModule,
    SearchModule,
    SpaceModule,
    PageAccessModule,
  ],
  controllers: [McpController],
  providers: [McpService, McpAuthGuard],
})
export class McpModule {}
