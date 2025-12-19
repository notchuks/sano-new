import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UsersService } from '../users/users.service';

import { Repository } from 'typeorm';
import { RefreshToken } from './entities/refresh-token.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password: _, ...result } = user;
    console.log('User successfully validated: ', result);
    return result;
  }

  async login(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    console.log('login payload: ', payload);
    // Sign access token with RS256 using the configured private key
    const privateKey = this.configService.get<string>('JWT_PRIVATE_KEY');
    // console.log('Private Key: ', privateKey);
    if (!privateKey) {
      throw new UnauthorizedException('Missing JWT private key');
    }
    const accessToken = await this.jwtService.signAsync(payload, {
      algorithm: 'RS256',
      privateKey,
    });
    // console.log('accessToken Generated: ', accessToken);

    // create refresh token (JWT with jti)
    const jti = crypto.randomUUID();
    const refreshExpiresIn = this.configService.get<number>(
      'JWT_REFRESH_EXPIRES_IN',
      7 * 24 * 60 * 60,
    ); // seconds
    // Use RSA private key for refresh tokens (prefer separate refresh key)
    const refreshPrivateKey =
      this.configService.get<string>('JWT_REFRESH_PRIVATE_KEY') ||
      this.configService.get<string>('JWT_PRIVATE_KEY');
    if (!refreshPrivateKey) {
      throw new UnauthorizedException('Missing JWT refresh private key');
    }
    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id, jti },
      {
        privateKey: refreshPrivateKey,
        algorithm: 'RS256',
        expiresIn: refreshExpiresIn,
      },
    );
    // console.log('refreshToken Generated: ', refreshToken);

    const expiresAt = new Date(Date.now() + refreshExpiresIn * 1000);
    const rt = this.refreshTokenRepo.create({
      id: jti,
      userId: user.id,
      user,
      expiresAt,
    });
    await this.refreshTokenRepo.save(rt);

    console.log(accessToken, refreshToken);

    return {
      accessToken,
      tokenType: 'Bearer',
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async verifyToken(token: string): Promise<any> {
    try {
      return this.jwtService.verifyAsync(token, {
        algorithms: ['RS256'] as any,
      });
    } catch (_error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async decodeToken(token: string): Promise<any> {
    try {
      return this.jwtService.decode(token);
    } catch (_error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async register(registerDto: CreateUserDto): Promise<any> {
    const user = await this.usersService.create(registerDto);
    console.log('user successfully registered: ', user);
    // reuse login flow to issue tokens
    const { refreshToken, ...response } = await this.login(user as any);
    return { ...response, refreshToken };
  }

  /**
   * Exchange refresh token for a new access token (rotation)
   */
  async refresh(refreshToken: string) {
    try {
      // Verify refresh token using RSA public key (refresh-specific or main)
      const refreshPublicKey =
        this.configService.get<string>('JWT_REFRESH_PUBLIC_KEY') ||
        this.configService.get<string>('JWT_PUBLIC_KEY');
      if (!refreshPublicKey) {
        throw new UnauthorizedException('Missing refresh public key');
      }
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        publicKey: refreshPublicKey,
        algorithms: ['RS256'],
      });

      const { sub, jti } = payload as { sub: string; jti: string };
      if (!sub || !jti) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const stored = await this.refreshTokenRepo.findOne({
        where: { id: jti },
      });
      if (!stored || stored.userId !== sub || stored.isRevoked) {
        throw new UnauthorizedException('Refresh token revoked or not found');
      }

      // optional: check expiry stored in DB
      if (stored.expiresAt.getTime() < Date.now()) {
        throw new UnauthorizedException('Refresh token expired');
      }

      // rotate: revoke the old token and issue a new one
      stored.isRevoked = true;
      await this.refreshTokenRepo.save(stored);

      const user = await this.usersService.findOne(sub);

      const newJti = crypto.randomUUID();
      const refreshExpiresIn = this.configService.get<number>(
        'JWT_REFRESH_EXPIRES_IN',
        7 * 24 * 60 * 60,
      );
      const refreshPrivateKey =
        this.configService.get<string>('JWT_REFRESH_PRIVATE_KEY') ||
        this.configService.get<string>('JWT_PRIVATE_KEY');
      if (!refreshPrivateKey) {
        throw new UnauthorizedException('Missing refresh private key');
      }
      const newRefreshToken = await this.jwtService.signAsync(
        { sub: user.id, jti: newJti },
        {
          privateKey: refreshPrivateKey,
          algorithm: 'RS256',
          expiresIn: refreshExpiresIn,
        },
      );

      const expiresAt = new Date(Date.now() + refreshExpiresIn * 1000);
      const rt = this.refreshTokenRepo.create({
        id: newJti,
        userId: user.id,
        user,
        expiresAt,
      });
      await this.refreshTokenRepo.save(rt);

      const privateKey = this.configService.get<string>('JWT_PRIVATE_KEY');
      if (!privateKey) {
        throw new UnauthorizedException('Missing JWT private key');
      }
      const accessToken = await this.jwtService.signAsync(
        { sub: user.id, email: user.email, role: user.role },
        { algorithm: 'RS256', privateKey },
      );

      return {
        accessToken,
        refreshToken: newRefreshToken,
        tokenType: 'Bearer',
        user: { id: user.id, email: user.email, role: user.role },
      };
    } catch (_err) {
      console.error('Refresh token error: ', _err);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async revokeRefreshToken(refreshToken: string) {
    try {
      const refreshPublicKey =
        this.configService.get<string>('JWT_REFRESH_PUBLIC_KEY') ||
        this.configService.get<string>('JWT_PUBLIC_KEY');
      if (!refreshPublicKey) {
        // nothing to revoke against
        return;
      }
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        publicKey: refreshPublicKey,
        algorithms: ['RS256'],
      });
      const { jti } = payload as { jti: string };
      const stored = await this.refreshTokenRepo.findOne({
        where: { id: jti },
      });
      if (stored) {
        stored.isRevoked = true;
        await this.refreshTokenRepo.save(stored);
      }
    } catch (_e) {
      // swallow - token may already be invalid
    }
  }
}
