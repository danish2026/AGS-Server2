import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { getErrorMessage } from "../shared/helpers/errorMessage";
import { RolePermission } from "../ROLE_PERMISSION/role_permission.entity";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../shared/dto/data-response-dto";
import { CreateModulePermissionDto } from "./dto/create.dto";
import {
  CreatePermissionDto,
  QueryPermissionDto,
  UpdatePermissionDto,
} from "./dto/permition.dto";
import { Permission } from "./permission.entity";

@Injectable()
export class PermissionService {
  constructor(
    @Inject("PermissionRepository")
    private readonly repository: typeof Permission,
    @Inject("RolesPermissionRepository")
    private readonly rolePermissionRepository: typeof RolePermission
  ) {}

  async findAll(paginationDto: QueryPermissionDto) {
    try {
      const { take, skip, order, search, page, resource, action, isActive } =
        paginationDto;

      const where: any = {};

      if (resource) where.resource = resource;
      if (action) where.action = action;
      if (typeof isActive === "boolean") where.isActive = isActive;

      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { resource: { [Op.iLike]: `%${search}%` } },
          { action: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.repository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [
            ["resource", "ASC"],
            ["action", "ASC"],
          ],
          include: [
            {
              model: RolePermission,
              as: "rolePermissions",
              required: false,
            },
          ],
          distinct: true,
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Permissions retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const permission = await this.repository.findOne({
        where: { id },
        include: [
          {
            model: RolePermission,
            as: "rolePermissions",
          },
        ],
      });

      if (!permission) {
        throw new NotFoundException("Permission not found");
      }

      return new DataResponseDto(
        permission,
        true,
        "Permission retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createDto: CreatePermissionDto) {
    try {
      const name = `${createDto.resource}:${createDto.action}`;

      // Check if permission name exists
      const existingName = await this.repository.findOne({ where: { name } });
      if (existingName) {
        throw new ConflictException(
          `Permission with name ${name} already exists`
        );
      }

      // Check if resource-action combination exists
      const existingResourceAction = await this.repository.findOne({
        where: {
          resource: createDto.resource,
          action: createDto.action,
        },
      });
      if (existingResourceAction) {
        throw new ConflictException(
          `Permission for action '${createDto.action}' on resource '${createDto.resource}' already exists`
        );
      }

      const permission = await this.repository.create({
        ...createDto,
        name,
        isActive: createDto.isActive ?? true,
      });

      return new DataResponseDto(
        permission,
        true,
        "Permission created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async bulkCreate(bulkCreateDto: any) {
    try {
      const results = {
        successful: [],
        failed: [],
        status: true,
        message: "Bulk permission creation completed",
      };

      for (const createDto of bulkCreateDto.permissions) {
        try {
          const name = `${createDto.resource}:${createDto.action}`;

          // Check if exists
          const exists = await this.repository.findOne({
            where: {
              [Op.or]: [
                { name },
                {
                  resource: createDto.resource,
                  action: createDto.action,
                },
              ],
            },
          });

          if (exists) {
            results.failed.push({
              dto: createDto,
              reason: "Permission already exists",
            });
            continue;
          }

          const permission = await this.repository.create({
            ...createDto,
            name,
            isActive: createDto.isActive ?? true,
          });

          results.successful.push(permission);
        } catch (error) {
          results.failed.push({
            dto: createDto,
            reason: getErrorMessage(error),
          });
        }
      }

      if (results.failed.length > 0) {
        results.message = `Created ${results.successful.length} permissions with ${results.failed.length} failures`;
      } else {
        results.message = `Successfully created ${results.successful.length} permissions`;
      }

      return new DataResponseDto(results, results.status, results.message);
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async createWithRole(createDto: CreateModulePermissionDto) {
    try {
      const actions = ["read", "create", "update", "delete"];
      const resource = createDto.name.toLowerCase().replace(/\s+/g, "_");

      const permissions = await this.repository.bulkCreate(
        actions.map((action) => ({
          name: `${resource}:${action}`,
          resource,
          action,
          description: `Permission to ${action} ${resource}`,
          isActive: true,
        }))
      );

      const rolePermissions = await this.rolePermissionRepository.bulkCreate(
        permissions.map((permission) => ({
          roleId: createDto.roleId,
          permissionId: permission.id,
          isActive: true,
        }))
      );

      return new DataResponseDto(
        rolePermissions,
        true,
        "Module permissions created and assigned successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdatePermissionDto) {
    try {
      const permission = await this.repository.findByPk(id);
      if (!permission) {
        throw new NotFoundException("Permission not found");
      }

      const name =
        updateDto.resource && updateDto.action
          ? `${updateDto.resource}:${updateDto.action}`
          : permission.name;

      // Check for conflicts
      if (updateDto.resource || updateDto.action) {
        const resource = updateDto.resource || permission.resource;
        const action = updateDto.action || permission.action;

        const exists = await this.repository.findOne({
          where: {
            [Op.or]: [
              { name },
              {
                resource,
                action,
                id: { [Op.ne]: id },
              },
            ],
          },
        });

        if (exists) {
          throw new ConflictException(
            "Permission with these attributes already exists"
          );
        }
      }

      await permission.update({
        ...updateDto,
        name,
      });

      return new DataResponseDto(
        permission,
        true,
        "Permission updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const permission = await this.repository.findByPk(id);
      if (!permission) {
        throw new NotFoundException("Permission not found");
      }

      await permission.destroy();

      return new DataResponseDto(null, true, "Permission deleted successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findByResource(resource: string) {
    try {
      const permissions = await this.repository.findAll({
        where: {
          resource,
          isActive: true,
        },
        order: [["action", "ASC"]],
      });

      return new DataResponseDto(
        permissions,
        true,
        "Permissions retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getPermissionsByResourceGrouped() {
    try {
      const permissions = await this.repository.findAll({
        where: { isActive: true },
        attributes: ["id", "resource", "action"],
        order: [
          ["resource", "ASC"],
          ["action", "ASC"],
        ],
      });

      const grouped = permissions.reduce((result, permission) => {
        const resource = permission.resource;
        if (!result[resource]) {
          result[resource] = {
            resource,
            permissions: [],
          };
        }
        result[resource].permissions.push({
          id: permission.id,
          action: permission.action,
        });
        return result;
      }, {});

      return new DataResponseDto(
        Object.values(grouped),
        true,
        "Permissions grouped by resource retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getGroupedPermissions() {
    try {
      const permissions = await this.repository.findAll({
        where: { isActive: true },
        raw: true,
      });

      const grouped = permissions.reduce((result, permission) => {
        const resource = permission.resource;
        if (!result[resource]) {
          result[resource] = {
            name: resource,
            actions: [],
          };
        }
        result[resource].actions.push({
          id: permission.id,
          action: permission.action,
        });
        return result;
      }, {});

      return new DataResponseDto(
        Object.values(grouped),
        true,
        "Permissions grouped successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async createMultiple(createDto: {
    resource: string;
    action: string[];
    description?: string;
    isActive?: boolean;
  }) {
    try {
      const results = {
        successful: [],
        failed: [],
        status: true,
        message: "Bulk permission creation completed",
      };

      for (const action of createDto.action) {
        const name = `${createDto.resource}:${action}`;
        try {
          // Check if permission name exists
          const existingName = await this.repository.findOne({
            where: { name },
          });
          if (existingName) {
            results.failed.push({
              action,
              reason: `Permission with name ${name} already exists`,
            });
            continue;
          }

          // Check if resource-action combination exists
          const existingResourceAction = await this.repository.findOne({
            where: {
              resource: createDto.resource,
              action,
            },
          });
          if (existingResourceAction) {
            results.failed.push({
              action,
              reason: `Permission for action '${action}' on resource '${createDto.resource}' already exists`,
            });
            continue;
          }

          const permission = await this.repository.create({
            resource: createDto.resource,
            action,
            description: createDto.description,
            isActive: createDto.isActive ?? true,
            name,
          });
          results.successful.push(permission);
        } catch (error) {
          results.failed.push({ action, reason: getErrorMessage(error) });
        }
      }

      if (results.failed.length > 0) {
        results.message = `Created ${results.successful.length} permissions with ${results.failed.length} failures`;
      } else {
        results.message = `Successfully created ${results.successful.length} permissions`;
      }

      return new DataResponseDto(results, results.status, results.message);
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
