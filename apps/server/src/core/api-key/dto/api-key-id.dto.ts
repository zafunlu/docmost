import { IsUUID } from 'class-validator';

export class ApiKeyIdDto {
  @IsUUID()
  apiKeyId: string;
}
