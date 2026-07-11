import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Roles } from '../../../../shared/index.js';
import { CreateUserDto } from '../dto/create-user.dto.js';

@Controller('users')
export class UserController {
  @Roles('Admin')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateUserDto) {
    const user = await this.createUserUseCase.execute({
      name: dto.name,
      email: dto.email,
      password: dto.password,
    });
    return UserMapper.toResponse(user);
  }
}
