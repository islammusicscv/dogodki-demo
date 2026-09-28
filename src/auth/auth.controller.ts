import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponse } from '../common/swagger/api-error-response.decorator';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';
import type { AuthUser } from './jwt.strategy';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly users: UsersService,
  ) {}

  @Post('register')
  @ApiCreatedResponse({ type: User })
  @ApiErrorResponse(HttpStatus.BAD_REQUEST, 'password must be longer than or equal to 8 characters', '/auth/register')
  @ApiErrorResponse(HttpStatus.CONFLICT, 'Email already registered', '/auth/register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto.email, dto.password);
  }

  // Login creates nothing in the database, so 200 and not 201.
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ schema: { example: { accessToken: 'eyJhbGciOiJIUzI1NiIs…' } } })
  @ApiErrorResponse(HttpStatus.UNAUTHORIZED, 'Invalid email or password', '/auth/login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  // Who am I? The id comes from the token, never from the URL.
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ type: User })
  @ApiErrorResponse(HttpStatus.UNAUTHORIZED, 'Unauthorized', '/auth/me')
  me(@CurrentUser() user: AuthUser) {
    return this.users.findOne(user.id);
  }
}
