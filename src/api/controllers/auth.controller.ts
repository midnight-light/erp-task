import {
  Authorized,
  Body,
  CurrentUser,
  Get,
  HttpCode,
  JsonController,
  Post,
} from 'routing-controllers';
import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';
import { Service } from 'typedi';

import { AuthService } from '@/api/services/auth.service';
import { RefreshTokenBody, SignInBody, SignUpBody } from '@/api/dtos/auth.dto';

import type { ICurrentUser } from '@/interfaces/auth/token-payload';
import {
  AuthTokensResponse,
  MessageResponse,
  UserProfileResponse,
} from '@/api/dtos/auth-response.dto';

@Service()
@JsonController('/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signup')
  @HttpCode(201)
  @OpenAPI({
    summary: 'Register a new user',
    description: 'Creates a new user account with login and password.',
  })
  @ResponseSchema(AuthTokensResponse)
  async signUp(@Body() body: SignUpBody) {
    const user = await this.authService.signUp({
      email: body.email,
      password: body.password,
    });
    return { success: true, data: user };
  }

  @Post('/signin')
  @HttpCode(200)
  @OpenAPI({
    summary: 'Sign in',
    description:
      'Authenticate. Optional deviceId for multi-device support. If deviceId is not provided, a new one will be generated.',
  })
  @ResponseSchema(AuthTokensResponse)
  async signIn(@Body() body: SignInBody) {
    const tokens = await this.authService.signIn({
      email: body.email,
      password: body.password,
      deviceId: body.deviceId,
    });
    return { success: true, data: tokens };
  }

  @Post('/signin/new_token')
  @HttpCode(200)
  @OpenAPI({
    summary: 'Refresh tokens',
    description: 'Exchange a valid refresh token for a new token pair.',
  })
  @ResponseSchema(AuthTokensResponse)
  async refreshToken(@Body() body: RefreshTokenBody) {
    const tokens = await this.authService.refresh(body.refreshToken);
    return { success: true, data: tokens };
  }

  @Get('/logout')
  @Authorized()
  @HttpCode(200)
  @OpenAPI({
    summary: 'Logout (current device)',
    description: 'Logs out from the current device only. Other devices remain authenticated.',
    security: [{ bearerAuth: [] }],
  })
  @ResponseSchema(MessageResponse)
  async logout(@CurrentUser({ required: true }) currentUser: ICurrentUser) {
    await this.authService.logout(currentUser);
    return { success: true, message: 'Logged out successfully' };
  }

  @Get('/logout/all')
  @Authorized()
  @HttpCode(200)
  @OpenAPI({
    summary: 'Logout (all devices)',
    description: 'Logs out from ALL devices. All refresh tokens are revoked.',
    security: [{ bearerAuth: [] }],
  })
  @ResponseSchema(MessageResponse)
  async logoutAll(@CurrentUser({ required: true }) currentUser: ICurrentUser) {
    await this.authService.logoutAll(currentUser);
    return { success: true, message: 'Logged out from all devices' };
  }

  @Get('/info')
  @Authorized()
  @OpenAPI({
    summary: 'Get current user info',
    security: [{ bearerAuth: [] }],
  })
  @ResponseSchema(UserProfileResponse)
  async getInfo(@CurrentUser({ required: true }) currentUser: ICurrentUser) {
    const profile = await this.authService.getProfile(currentUser.userId);
    return { success: true, data: profile };
  }
}
