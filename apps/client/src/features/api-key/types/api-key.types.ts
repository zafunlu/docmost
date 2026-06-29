export interface IApiKey {
  id: string;
  name: string;
  creatorId: string;
  workspaceId: string;
  expiresAt: string | null;
  lastUsedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** Returned only at creation time — carries the plaintext token (shown once). */
export interface ICreatedApiKey extends IApiKey {
  token: string;
}

export interface ICreateApiKey {
  name: string;
  expiresInDays?: number;
}
