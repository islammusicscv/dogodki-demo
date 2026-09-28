import { Body, Controller, Get, HttpStatus, Param, ParseIntPipe, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponse } from '../common/swagger/api-error-response.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/jwt.strategy';
import { User } from './user.entity';
import { UsersService } from './users.service';
import { ChangeRoleDto } from './dto/change-role.dto';

// Administration of users: admin only. @Roles on the controller applies to every method.
@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @ApiOkResponse({ type: [User] })
  @ApiErrorResponse(HttpStatus.UNAUTHORIZED, 'Unauthorized', '/users')
  @ApiErrorResponse(HttpStatus.FORBIDDEN, 'Forbidden resource', '/users')
  findAll() {
    return this.users.findAll();
  }

  // The new role takes effect at the user's NEXT login: the old token still carries the old role.
  @Patch(':id/role')
  @ApiOkResponse({ type: User })
  @ApiErrorResponse(HttpStatus.FORBIDDEN, 'You cannot change your own role', '/users/1/role')
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'User 999 not found', '/users/999/role')
  changeRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeRoleDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.users.changeRole(id, dto.role, admin.id);
  }
}
