import { AssignRoleUseCase } from './assign-role.use-case.js';
import { IUserRepository } from '../../domain/repositories/user.repository.interface.js';
import { IRoleAdapter } from '../../adapters/role/role.adapter.interface.js';
import { UserEntity } from '../../domain/entities/user.entity.js';
import { UserNotFoundException } from '../../domain/errors/user-not-found.exception.js';
import { InvalidRoleException } from '../../domain/errors/invalid-role.exception.js';

describe('AssignRoleUseCase', () => {
  let useCase: AssignRoleUseCase;
  let mockRepo: jest.Mocked<IUserRepository>;
  let mockRoleAdapter: jest.Mocked<IRoleAdapter>;
  const tenantId = 'tenant-1';

  beforeEach(() => {
    mockRepo = {
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      existsByEmail: jest.fn(),
      findAll: jest.fn(),
    };
    mockRoleAdapter = { roleExists: jest.fn(), assignRoleToUser: jest.fn() };
    useCase = new AssignRoleUseCase(mockRepo, mockRoleAdapter);
  });

  it('should assign role when user active and role exists', async () => {
    const user = UserEntity.create({
      id: 'user-1',
      tenantId,
      email: 'a@a.com',
      passwordHash: 'h',
    });
    mockRepo.findById.mockResolvedValue(user);
    mockRoleAdapter.roleExists.mockResolvedValue(true);

    await useCase.execute({
      tenantId,
      userId: 'user-1',
      roleId: 'role-1',
      assignedBy: 'admin-1',
    });

    expect(mockRoleAdapter.assignRoleToUser).toHaveBeenCalledWith({
      tenantId,
      userId: 'user-1',
      roleId: 'role-1',
      assignedBy: 'admin-1',
    });
  });

  it('should throw UserNotFoundException when user does not exist', async () => {
    mockRepo.findById.mockResolvedValue(null);

    await expect(
      useCase.execute({ tenantId, userId: 'unknown', roleId: 'role-1' }),
    ).rejects.toThrow(UserNotFoundException);
    expect(mockRoleAdapter.assignRoleToUser).not.toHaveBeenCalled();
  });

  it('should throw InvalidRoleException when role does not exist', async () => {
    const user = UserEntity.create({
      id: 'user-1',
      tenantId,
      email: 'a@a.com',
      passwordHash: 'h',
    });
    mockRepo.findById.mockResolvedValue(user);
    mockRoleAdapter.roleExists.mockResolvedValue(false);

    await expect(
      useCase.execute({ tenantId, userId: 'user-1', roleId: 'unknown-role' }),
    ).rejects.toThrow(InvalidRoleException);
    expect(mockRoleAdapter.assignRoleToUser).not.toHaveBeenCalled();
  });
});
