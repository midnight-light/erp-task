import { Type } from 'class-transformer';
import { IsBoolean, IsString, ValidateNested } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';

class SuccessResponse {
  @IsBoolean()
  @JSONSchema({ example: true })
  success!: boolean;
}

export class AuthTokensData {
  @IsString()
  @JSONSchema({ description: 'Short-lived JWT access token', example: 'eyJhbGciOiJI...' })
  accessToken!: string;

  @IsString()
  @JSONSchema({ description: 'Long-lived JWT refresh token', example: 'eyJhbGciOiJI...' })
  refreshToken!: string;
}

export class AuthTokensResponse extends SuccessResponse {
  @ValidateNested()
  @Type(() => AuthTokensData)
  data!: AuthTokensData;
}

export class SafeUserData {
  @IsString()
  @JSONSchema({ description: 'User ID (email)', example: 'user@example.com' })
  id!: string;

  @IsString()
  @JSONSchema({ description: 'Account creation date', example: '2021-01-01T00:00:00.000Z' })
  createdAt!: string;

  @IsString()
  @JSONSchema({ description: 'Last update date', example: '2021-01-01T00:00:00.000Z' })
  updatedAt!: string;
}

export class UserProfileResponse extends SuccessResponse {
  @ValidateNested()
  @Type(() => SafeUserData)
  data!: SafeUserData;
}

export class MessageResponse extends SuccessResponse {
  @IsString()
  @JSONSchema({ description: 'Message', example: 'Logged out successfully' })
  message!: string;
}
