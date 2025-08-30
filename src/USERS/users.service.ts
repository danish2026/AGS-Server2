import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { Permission } from "../PERMISSIONS/permission.entity";
import { Roles } from "../ROLES/roles.entity";
import { RolePermission } from "../ROLE_PERMISSION/role_permission.entity";
import { PaginatedDataResponseDto } from "../shared/dto/data-response-dto";
import { getErrorMessage } from "../shared/helpers/errorMessage";
import { UserPaginationDto } from "./dto/user_pagination.dto";
import { Users } from "./users.entity";
import { Employees } from "../EMPLOYEES/employees.entity";

interface UpdateUserDto {
  full_name?: string;
  email?: string;
  password?: string;
  phone?: string;
  profile_photo?: string;
  refresh_token?: string;
  refresh_token_expires?: Date;
  fcm_token?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @Inject("UsersRepository")
    private readonly usersRepository: typeof Users
  ) {}

  async findOne(id: string) {
    try {
      const user = await this.usersRepository.findOne({
        where: { user_id: id },
        attributes: {
          exclude: ["refresh_token_expires"],
        },
        include: [
          {
            model: Roles,
            attributes: ["id", "name", "description"],
            include: [
              {
                model: RolePermission,
                attributes: ["id"],
                include: [
                  {
                    model: Permission,
                    attributes: ["name", "resource", "action"],
                  },
                ],
              },
            ],
          },
          {
            model: Employees,
            attributes: {
              exclude: [
                "role_id",
                "user_id",
                "first_name",
                "middle_name",
                "last_name",
                "email",
                "phone",
                "isSystemUser",
                "photo_url",
              ],
            },
          },
        ],
      });

      if (!user) {
        throw new NotFoundException("User not found");
      }

      return user.toJSON();
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findByEmail(email: string) {
    try {
      const user = await this.usersRepository.findOne({
        where: { email },
        attributes: {
          exclude: ["refresh_token", "refresh_token_expires"],
        },
        include: [
          {
            model: Roles,
            attributes: ["id", "name", "description"],
            include: [
              {
                model: RolePermission,
                attributes: ["id"],
                include: [
                  {
                    model: Permission,
                    attributes: ["name", "resource", "action"],
                  },
                ],
              },
            ],
          },
          {
            model: Employees,
            attributes: {
              exclude: [
                "role_id",
                "user_id",
                "first_name",
                "middle_name",
                "last_name",
                "email",
                "phone",
                "isSystemUser",
                "photo_url",
              ],
            },
          },
        ],
      });

      if (!user) {
        throw new NotFoundException("User not found");
      }

      return user.toJSON();
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOneWithPermissions(id: string) {
    try {
      const user: any = await this.usersRepository.findOne({
        where: { user_id: id },
        include: [
          {
            model: Roles,
            include: [
              {
                model: RolePermission,
                include: [Permission],
              },
            ],
          },
          {
            model: Employees,
            attributes: ["employee_id", "first_name", "last_name", "email"],
          },
        ],
      });

      if (!user) {
        throw new NotFoundException("User not found");
      }

      const permissions =
        user.role?.rolePermissions?.map((rp) => rp.permission?.name) || [];

      return {
        ...user.toJSON(),
        permissions,
      };
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    try {
      const user = await this.usersRepository.findOne({
        where: { user_id: id },
      });

      if (!user) {
        throw new NotFoundException("User not found");
      }

      await user.update(updateUserDto);

      return user.toJSON();
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(paginationDto: UserPaginationDto) {
    try {
      const { take, skip, order, search, page, ...filters } = paginationDto;

      const where: any = {
        ...filters,
      };

      if (search) {
        where[Op.or] = [
          { full_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { phone: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.usersRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["full_name", order]],
          include: {
            model: Roles,
            attributes: ["name"],
          },
        });

      return new PaginatedDataResponseDto(
        data,
        true,
        "Employees retrieved successfully",
        totalItems,
        data.length,
        take,
        page
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
