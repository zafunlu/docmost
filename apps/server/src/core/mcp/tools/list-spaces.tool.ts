import {
  McpToolRegistrar,
  jsonResult,
  errorResult,
  toErrorMessage,
} from './tool.types';

export const registerListSpacesTool: McpToolRegistrar = (server, ctx) => {
  server.registerTool(
    'list_spaces',
    {
      title: 'List spaces',
      description:
        'List the spaces the authenticated user is a member of in the current ' +
        'workspace.',
      // No inputs.
      inputSchema: {},
    },
    async () => {
      const { user, workspace, services } = ctx;
      try {
        const spaceIds = await services.spaceMemberRepo.getUserSpaceIds(
          user.id,
        );

        const spaces = await Promise.all(
          spaceIds.map((id) =>
            services.spaceRepo.findById(id, workspace.id),
          ),
        );

        return jsonResult(
          spaces
            .filter((space) => Boolean(space))
            .map((space) => ({
              id: space.id,
              name: space.name,
              slug: space.slug,
              description: space.description,
            })),
        );
      } catch (err) {
        return errorResult(`list_spaces failed: ${toErrorMessage(err)}`);
      }
    },
  );
};
