import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LoggedIn, Me, Open } from '../access/access.decorators.js';
import type { CurrentUser } from '../access/current-user.js';
import { ok } from '../common/api-response.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';

@ApiTags('auth')
@Controller()
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {}

  @Open()
  @HttpCode(200)
  @Post('login')
  async login(@Body() dto: LoginDto) {
    return ok(await this.authService.login(dto));
  }

  @LoggedIn()
  @Get('me')
  async me(@Me() user: CurrentUser) {
    return ok(await this.usersService.getById(user.id));
  }
}
