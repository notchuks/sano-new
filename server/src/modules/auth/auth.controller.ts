import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { Public } from '../../common/decorators/public.decorator';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('test-keys')
  async testKeys() {
    const user = { id: 'test', email: 'test@example.com', role: 'user' };
    try {
      await this.authService.login(user);
      return { success: true, message: 'Keys are working correctly' };
    } catch (error: any) {
      console.error('Key test error:', error);
      return {
        success: false,
        error: error?.message || 'Unknown error',
        stack: error?.stack,
      };
    }
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );

    const result = await this.authService.login(user);

    // set refresh token in secure httpOnly cookie
    const cookieMaxAge =
      Number(process.env.JWT_REFRESH_COOKIE_MAX_AGE ?? 7 * 24 * 60 * 60) * 1000;
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/api/auth',
      maxAge: cookieMaxAge,
    };
    res.cookie('refreshToken', result.refreshToken, cookieOptions);
    // do not return refresh token in body when cookie is used
    const { refreshToken: _refreshToken, ...safe } = result as any;
    return safe;
  }

  @Public()
  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token =
      req.cookies?.refreshToken ||
      req.get('x-refresh-token') ||
      (req.body && req.body.refreshToken);

    console.log('Refresh token received: ', token);
    if (!token) {
      throw new BadRequestException('Missing refresh token');
    }
    const result = await this.authService.refresh(token);

    // set rotated refresh token cookie
    const cookieMaxAge =
      Number(process.env.JWT_REFRESH_COOKIE_MAX_AGE ?? 7 * 24 * 60 * 60) * 1000;
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/api/auth',
      maxAge: cookieMaxAge,
    };
    res.cookie('refreshToken', result.refreshToken, cookieOptions);

    const { refreshToken: _refreshToken, ...safe } = result as any;
    return safe;
  }

  @Public()
  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token =
      req.cookies?.refreshToken ||
      req.get('x-refresh-token') ||
      (req.body && req.body.refreshToken);
    if (token) {
      await this.authService.revokeRefreshToken(token);
    }
    // clear cookie
    res.clearCookie('refreshToken', { path: '/api/auth' });
    return { success: true };
  }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async register(
    @Body() registerDto: CreateUserDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<any> {
    const result = await this.authService.register(registerDto);

    const cookieMaxAge =
      Number(process.env.JWT_REFRESH_COOKIE_MAX_AGE ?? 7 * 24 * 60 * 60) * 1000;
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/api/auth',
      maxAge: cookieMaxAge,
    };
    res.cookie('refreshToken', result.refreshToken, cookieOptions);

    const { refreshToken: _refreshToken, ...safe } = result as any;
    return safe;
  }
}
