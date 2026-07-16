import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnprocessableEntityException,
} from '@nestjs/common';
import { GetUsersUseCase } from '../../use-cases/get-user/get-users.use-case.js';
import { CreateUserUseCase } from '../../use-cases/create-user/create-user.use-case.js';
import { UpdateUserUseCase } from '../../use-cases/update-user/update-user.use-case.js';
import { DeactivateUserUseCase } from '../../use-cases/deactivate-user/deactivate-user.use-case.js';
import { AssignRoleUseCase } from '../../use-cases/assign-role/assign-role.use-case.js';
import { CreateUserDto } from '../dto/create-user.dto.js';
import { UserMapper } from '../mappers/user.mapper.js';
import { AssignRoleDto } from '../dto/assign-role.dto.js';
import { UserNotFoundException } from '../../domain/errors/user-not-found.exception.js';
import { UserAlreadyExistsException } from '../../domain/errors/user-already-exist.exception.js';
import { UserAlreadyDeactivatedException } from '../../domain/errors/user-already-deactivated.exception.js';
import { InvalidTenantException } from '../../domain/errors/invalid-tenant.exception.js';
import { InvalidRoleException } from '../../domain/errors/invalid-role.exception.js';
import { UpdateUserDto } from '../dto/update-user.dto.js';
import { QueryUserDto } from '../dto/query-user.dto.js';
import { ListUsersUseCase } from '../../use-cases/list-user/list-users.use-case.js';
/**
 * UserController — satu-satunya bagian modul ini yang tahu soal HTTP.
 * `tenantId` diambil dari `request.user.tenantId` (hasil AuthGuard/JWT).
 * Sesuaikan `extractTenantId()` dengan mekanisme auth proyek Anda.
 */
@Controller('users')
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly getUserUseCase: GetUsersUseCase,
    private readonly listUsersUseCase: ListUsersUseCase, // BARU — list
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deactivateUserUseCase: DeactivateUserUseCase,
    private readonly assignRoleUseCase: AssignRoleUseCase,
  ) {}

  @Post()
  async create(@Req() req: Request, @Body() dto: CreateUserDto) {
    try {
      const user = await this.createUserUseCase.execute({
        tenantId: this.extractTenantId(req),
        ...dto,
      });
      return UserMapper.toResponse(user);
    } catch (err) {
      throw this.mapError(err);
    }
  }

  @Get()
  async findAll(@Req() req: Request, @Query() query: QueryUserDto) {
    const result = await this.listUsersUseCase.execute({
      tenantId: this.extractTenantId(req),
      ...query,
    });
    return {
      data: result.data.map((u) => UserMapper.toResponse(u)),
      meta: result.meta,
    };
  }

  @Get(':id')
  async findOne(@Req() req: Request, @Param('id') id: string) {
    try {
      const user = await this.getUserUseCase.execute({
        tenantId: this.extractTenantId(req),
        id,
      });
      return UserMapper.toResponse(user);
    } catch (err) {
      throw this.mapError(err);
    }
  }

  @Patch(':id')
  async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
  ) {
    try {
      const user = await this.updateUserUseCase.execute({
        tenantId: this.extractTenantId(req),
        id,
        ...dto,
      });
      return UserMapper.toResponse(user);
    } catch (err) {
      throw this.mapError(err);
    }
  }

  @Post(':id/deactivate')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deactivate(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    try {
      await this.deactivateUserUseCase.execute({
        tenantId: this.extractTenantId(req),
        id,
      });
    } catch (err) {
      throw this.mapError(err);
    }
  }

  @Post(':id/roles')
  @HttpCode(HttpStatus.NO_CONTENT)
  async assignRole(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: AssignRoleDto,
  ): Promise<void> {
    try {
      await this.assignRoleUseCase.execute({
        tenantId: this.extractTenantId(req),
        userId: id,
        roleId: dto.roleId,
      });
    } catch (err) {
      throw this.mapError(err);
    }
  }

  private extractTenantId(req: Request): string {
    const tenantId =
      (req as unknown as { user?: { tenantId?: string } }).user?.tenantId ??
      (req.headers['x-tenant-id'] as string | undefined);

    if (!tenantId) {
      throw new UnprocessableEntityException(
        'Tenant tidak teridentifikasi pada request ini',
      );
    }
    return tenantId;
  }

  private mapError(err: unknown) {
    if (err instanceof UserNotFoundException)
      return new NotFoundException(err.message);
    if (err instanceof UserAlreadyExistsException)
      return new ConflictException(err.message);
    if (err instanceof UserAlreadyDeactivatedException)
      return new ConflictException(err.message);
    if (err instanceof InvalidTenantException)
      return new UnprocessableEntityException(err.message);
    if (err instanceof InvalidRoleException)
      return new UnprocessableEntityException(err.message);
    return err;
  }
}
