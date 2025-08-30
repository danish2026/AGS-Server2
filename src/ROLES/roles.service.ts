import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { Permission } from "../PERMISSIONS/permission.entity";
import { RolePermission } from "../ROLE_PERMISSION/role_permission.entity";
import { DataResponseDto } from "../shared/dto/data-response-dto";
import { getErrorMessage } from "../shared/helpers/errorMessage";
import {
  CreateRoleDto,
  CreateRoleWithPermissionsDto,
  QueryRoleDto,
  UpdateRoleDto,
  UpdateRoleWithPermissionsDto,
} from "./dto/roles.dto";
import { Roles } from "./roles.entity";

@Injectable()
export class RoleService {
  constructor(
    @Inject("RolesRepository")
    private readonly roleRepository: typeof Roles,
    @Inject("RolesPermissionRepository")
    private readonly rolePermissionRepository: typeof RolePermission
  ) {}

  async create(createDto: CreateRoleDto) {
    try {
      const existingRole = await this.roleRepository.findOne({
        where: { name: createDto.name.toLowerCase() },
      });

      if (existingRole) {
        throw new ConflictException(
          `Role with name ${createDto.name} already exists`
        );
      }

      const role = await this.roleRepository.create({
        ...createDto,
        name: createDto.name.toLowerCase(),
        isActive: createDto.isActive ?? true,
      });

      return new DataResponseDto(role, true, "Role created successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryRoleDto) {
    try {
      const { search, isActive } = query;

      const where: any = {};

      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ];
      }

      if (isActive) {
        where.isActive = isActive;
      }

      const rows = await this.roleRepository.findAll({
        where,
        order: [["name", "ASC"]],
      });

      return new DataResponseDto(rows, true, "Roles retrieved successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const role = await this.roleRepository.findOne({
        where: { id },
        include: [
          {
            model: RolePermission,
            include: [Permission],
          },
        ],
      });

      if (!role) {
        throw new NotFoundException("Role not found");
      }

      return new DataResponseDto(role, true, "Role retrieved successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateRoleDto) {
    try {
      const role = await this.roleRepository.findByPk(id);
      if (!role) {
        throw new NotFoundException("Role not found");
      }

      if (updateDto.name && updateDto.name !== role.name) {
        const existingRole = await this.roleRepository.findOne({
          where: { name: updateDto.name.toLowerCase(), id: { [Op.ne]: id } },
        });

        if (existingRole) {
          throw new ConflictException(
            `Role with name ${updateDto.name} already exists`
          );
        }
      }

      await role.update({
        ...updateDto,
        name: updateDto.name ? updateDto.name.toLowerCase() : role.name,
      });

      return new DataResponseDto(role, true, "Role updated successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const role = await this.roleRepository.findByPk(id);
      if (!role) {
        throw new NotFoundException("Role not found");
      }

      // Check if role is assigned to any users
      const userCount = await role.$count("users");
      if (userCount > 0) {
        throw new ConflictException("Cannot delete role assigned to users");
      }

      // Delete role permissions first
      await this.rolePermissionRepository.destroy({ where: { roleId: id } });

      // Then delete the role
      await role.destroy();

      return new DataResponseDto(null, true, "Role deleted successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async createWithPermissions(createDto: CreateRoleWithPermissionsDto) {
    try {
      return await this.roleRepository.sequelize.transaction(
        async (transaction) => {
          // Create the role
          const role = await this.roleRepository.create(
            {
              name: createDto.name.toLowerCase(),
              description: createDto.description,
              isActive: createDto.isActive ?? true,
            },
            { transaction }
          );

          // Add permissions
          if (createDto.permissionIds?.length) {
            const rolePermissions = createDto.permissionIds.map(
              (permissionId) => ({
                roleId: role.id,
                permissionId,
              })
            );

            await this.rolePermissionRepository.bulkCreate(rolePermissions, {
              transaction,
            });
          }

          return new DataResponseDto(
            role,
            true,
            "Role with permissions created successfully"
          );
        }
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async updateWithPermissions(
    id: string,
    updateDto: UpdateRoleWithPermissionsDto
  ) {
    try {
      return await this.roleRepository.sequelize.transaction(
        async (transaction) => {
          const role = await this.roleRepository.findByPk(id, { transaction });
          if (!role) {
            throw new NotFoundException("Role not found");
          }

          // Update role properties
          if (updateDto.name) {
            role.name = updateDto.name.toLowerCase();
          }
          if (updateDto.description !== undefined) {
            role.description = updateDto.description;
          }
          if (updateDto.isActive !== undefined) {
            role.isActive = updateDto.isActive;
          }
          await role.save({ transaction });

          // Update permissions if provided
          if (updateDto.permissionIds !== undefined) {
            // Remove existing permissions
            await this.rolePermissionRepository.destroy({
              where: { roleId: id },
              transaction,
            });

            // Add new permissions if any
            if (updateDto.permissionIds.length > 0) {
              const rolePermissions = updateDto.permissionIds.map(
                (permissionId) => ({
                  roleId: id,
                  permissionId,
                })
              );

              await this.rolePermissionRepository.bulkCreate(rolePermissions, {
                transaction,
              });
            }
          }

          return new DataResponseDto(
            role,
            true,
            "Role with permissions updated successfully"
          );
        }
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
