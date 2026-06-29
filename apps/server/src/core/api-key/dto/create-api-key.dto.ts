import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import {
  MAX_API_KEY_EXPIRY_DAYS,
  MIN_API_KEY_EXPIRY_DAYS,
} from '../api-key.constants';

export class CreateApiKeyDto {
  @IsString()
  @MaxLength(255)
  name: string;

  /**
   * Optional lifetime of the key in days. When omitted, the key uses the
   * default expiry (see api-key.constants). Capped to avoid effectively
   * non-expiring credentials.
   */
  @IsOptional()
  @IsInt()
  @Min(MIN_API_KEY_EXPIRY_DAYS)
  @Max(MAX_API_KEY_EXPIRY_DAYS)
  expiresInDays?: number;
}
