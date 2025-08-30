import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { getErrorMessage } from "../shared/helpers/errorMessage";
import { Permission } from "../PERMISSIONS/permission.entity";
import { Roles } from "../ROLES/roles.entity";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../shared/dto/data-response-dto";
import {
  BulkCreateRolePermissionDto,
  CreateRolePermissionDto,
  QueryRolePermissionDto,
  UpdateRolePermissionDto,
} from "./dto/role_permission.dto";
import { RolePermission } from "./role_permission.entity";

@Injectable()
export class RolePermissionService {
  constructor(
    @Inject("RolesPermissionRepository")
    private readonly repository: typeof RolePermission,
    @Inject("RolesRepository")
    private readonly roleRepository: typeof Roles,
    @Inject("PermissionRepository")
    private readonly permissionRepository: typeof Permission
  ) {}

  async findAll(paginationDto: QueryRolePermissionDto) {
    try {
      const {
        take,
        skip,
        order,
        search,
        page,
        roleId,
        permissionId,
        isActive,
      } = paginationDto;

      const where: any = {};

      if (roleId) where.roleId = roleId;
      if (permissionId) where.permissionId = permissionId;
      if (typeof isActive === "boolean") where.isActive = isActive;

      const include = [
        { model: Roles, attributes: ["id", "name"] },
        { model: Permission, attributes: ["id", "name", "resource", "action"] },
      ];

      if (search) {
        include[0]["where"] = { name: { [Op.iLike]: `%${search}%` } };
        include[1]["where"] = {
          [Op.or]: [
            { name: { [Op.iLike]: `%${search}%` } },
            { resource: { [Op.iLike]: `%${search}%` } },
            { action: { [Op.iLike]: `%${search}%` } },
          ],
        };
      }

      const { count: totalItems, rows: data } =
        await this.repository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include,
          distinct: true,
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Role permissions retrieved successfully",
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
      const rolePermission = await this.repository.findOne({
        where: { id },
        include: [
          { model: Roles, attributes: ["id", "name"] },
          {
            model: Permission,
            attributes: ["id", "name", "resource", "action"],
          },
        ],
      });

      if (!rolePermission) {
        throw new NotFoundException("Role permission not found");
      }

      return new DataResponseDto(
        rolePermission,
        true,
        "Role permission retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createDto: CreateRolePermissionDto) {
    try {
      // Check if combination already exists
      const exists = await this.repository.findOne({
        where: {
          roleId: createDto.roleId,
          permissionId: createDto.permissionId,
        },
      });

      if (exists) {
        throw new ConflictException(
          "This permission is already assigned to the role"
        );
      }

      const rolePermission = await this.repository.create({
        ...createDto,
        isActive: createDto.isActive ?? true,
      });

      return new DataResponseDto(
        rolePermission,
        true,
        "Role permission created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async bulkCreate(bulkCreateDto: BulkCreateRolePermissionDto) {
    try {
      const { roleId, permissionIds } = bulkCreateDto;

      // Verify role exists
      const role = await this.roleRepository.findByPk(roleId);
      if (!role) {
        throw new NotFoundException("Role not found");
      }

      // Verify permissions exist
      const permissions = await this.permissionRepository.findAll({
        where: { id: permissionIds },
      });
      if (permissions.length !== permissionIds.length) {
        throw new NotFoundException("One or more permissions not found");
      }

      // Check existing assignments
      const existing = await this.repository.findAll({
        where: {
          roleId,
          permissionId: permissionIds,
        },
      });

      const existingPermissionIds = existing.map((rp) => rp.permissionId);
      const newPermissionIds = permissionIds.filter(
        (id) => !existingPermissionIds.includes(id)
      );

      if (newPermissionIds.length === 0) {
        throw new ConflictException(
          "All permissions are already assigned to this role"
        );
      }

      // Create new assignments
      const rolePermissions = await this.repository.bulkCreate(
        newPermissionIds.map((permissionId) => ({
          roleId,
          permissionId,
          isActive: true,
        }))
      );

      return new DataResponseDto(
        rolePermissions,
        true,
        `${rolePermissions.length} permissions assigned to role successfully`
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateRolePermissionDto) {
    try {
      const rolePermission = await this.repository.findByPk(id);
      if (!rolePermission) {
        throw new NotFoundException("Role permission not found");
      }

      // Check for duplicate if updating roleId or permissionId
      if (updateDto.roleId || updateDto.permissionId) {
        const where: any = {
          id: { [Op.ne]: id },
        };
        if (updateDto.roleId) where.roleId = updateDto.roleId;
        if (updateDto.permissionId) where.permissionId = updateDto.permissionId;

        const exists = await this.repository.findOne({ where });
        if (exists) {
          throw new ConflictException(
            "This permission is already assigned to the role"
          );
        }
      }

      await rolePermission.update(updateDto);

      return new DataResponseDto(
        rolePermission,
        true,
        "Role permission updated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const rolePermission = await this.repository.findByPk(id);
      if (!rolePermission) {
        throw new NotFoundException("Role permission not found");
      }

      await rolePermission.destroy();

      return new DataResponseDto(
        null,
        true,
        "Role permission deleted successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findByRoleId(roleId: string) {
    try {
      const role = await this.roleRepository.findByPk(roleId);
      if (!role) {
        throw new NotFoundException("Role not found");
      }

      const rolePermissions = await this.repository.findAll({
        where: { roleId },
        include: [
          {
            model: Permission,
            attributes: ["id", "name", "resource", "action"],
          },
        ],
        order: [
          [{ model: Permission, as: "permission" }, "resource", "ASC"],
          [{ model: Permission, as: "permission" }, "action", "ASC"],
        ],
      });

      return new DataResponseDto(
        rolePermissions,
        true,
        "Role permissions retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async removeByRoleAndPermissions(roleId: string, permissionIds: string[]) {
    try {
      const role = await this.roleRepository.findByPk(roleId);
      if (!role) {
        throw new NotFoundException("Role not found");
      }

      const permissions = await this.permissionRepository.findAll({
        where: { id: permissionIds },
      });
      if (permissions.length !== permissionIds.length) {
        throw new NotFoundException("One or more permissions not found");
      }

      const deletedCount = await this.repository.destroy({
        where: {
          roleId,
          permissionId: permissionIds,
        },
      });

      return new DataResponseDto(
        null,
        true,
        `${deletedCount} permissions removed from role successfully`
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
