import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { Op } from "sequelize";
import { getErrorMessage } from "../shared/helpers/errorMessage";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../shared/dto/data-response-dto";
import { Users } from "../USERS/users.entity";
import { EmployeePaginationDto } from "./dto/employee_pagination.dto";
import { CreateEmployeeDto } from "./dto/employees_create.dto";
import { UpdateEmployeeDto } from "./dto/employees_update.dto";
import { Employees } from "./employees.entity";

@Injectable()
export class EmployeesService {
  constructor(
    @Inject("EmployeesRepository")
    private readonly employeesRepository: typeof Employees,
    @Inject("UsersRepository")
    private readonly usersRepository: typeof Users,
    @Inject("SEQUELIZE")
    private readonly sequelize: any
  ) {}

  async findAll(paginationDto: EmployeePaginationDto) {
    try {
      const { take, skip, order, search, page, ...filters } = paginationDto;

      const where: any = {
        ...filters,
      };

      if (search) {
        where[Op.or] = [
          { first_name: { [Op.iLike]: `%${search}%` } },
          { last_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { employee_code: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count: totalItems, rows: data } =
        await this.employeesRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_at", order]],
          include: [
            {
              model: Users,
              attributes: ["user_id", "email", "profile_photo"],
            },
          ],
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

  async findOne(id: string) {
    try {
      const employee = await this.employeesRepository.findOne({
        where: { employee_id: id },
        include: [Users],
      });

      if (!employee) {
        throw new NotFoundException("Employee not found");
      }

      return new DataResponseDto(
        employee,
        true,
        "Employee retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getNextEmployeeCode() {
    try {
      const lastEmployee = await this.employeesRepository.findOne({
        order: [["created_at", "DESC"]],
        attributes: ["employee_code"],
      });

      let nextCode = "EMP-001";
      if (lastEmployee && lastEmployee.employee_code) {
        const lastCodeNumber = parseInt(
          lastEmployee.employee_code.replace("EMP-", "")
        );
        if (!isNaN(lastCodeNumber)) {
          nextCode = `EMP-${(lastCodeNumber + 1).toString().padStart(3, "0")}`;
        }
      }

      return new DataResponseDto(
        { employee_code: nextCode },
        true,
        "Next employee code generated successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async create(createEmployeeDto: CreateEmployeeDto) {
    const transaction = await this.sequelize.transaction();
    try {
      let userId: string | null = null;

      // Handle system user creation
      if (createEmployeeDto.isSystemUser) {
        const hashedPassword = await bcrypt.hash(
          createEmployeeDto.password,
          10
        );

        const user = await this.usersRepository.create(
          {
            full_name: `${createEmployeeDto.first_name} ${createEmployeeDto.last_name}`,
            email: createEmployeeDto.email,
            password: hashedPassword,
            phone: createEmployeeDto.phone,
            profile_photo: createEmployeeDto.photo_url,
            role_id: createEmployeeDto.role_id,
          },
          { transaction }
        );

        userId = user.user_id;
      }

      // Create employee record
      const employee = await this.employeesRepository.create(
        {
          ...createEmployeeDto,
          ...(createEmployeeDto.isSystemUser && { user_id: userId }),
        },
        { transaction }
      );

      await transaction.commit();

      return new DataResponseDto(
        employee,
        true,
        "Employee created successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateEmployeeDto: UpdateEmployeeDto) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.findOne(id);
      if (!result.status) {
        throw new NotFoundException(result.message);
      }
      const employee = result.data;

      if (updateEmployeeDto.isSystemUser) {
        if (employee.user_id) {
          const user = await this.usersRepository.findByPk(employee.user_id, {
            transaction,
          });
          if (user) {
            const hashedPassword = await bcrypt.hash(
              updateEmployeeDto.password,
              10
            );
            await user.update(
              {
                full_name: `${updateEmployeeDto.first_name} ${updateEmployeeDto.last_name}`,
                email: updateEmployeeDto.email,
                phone: updateEmployeeDto.phone,
                password: hashedPassword,
                profile_photo: updateEmployeeDto.photo_url,
                role_id: updateEmployeeDto.role_id,
              },
              { transaction }
            );

            if (updateEmployeeDto.password) {
              const hashedPassword = await bcrypt.hash(
                updateEmployeeDto.password,
                10
              );
              await user.update({ password: hashedPassword }, { transaction });
            }
          }
        } else {
          if (!updateEmployeeDto.password) {
            throw new Error("Password is required when creating system user");
          }
          const hashedPassword = await bcrypt.hash(
            updateEmployeeDto.password,
            10
          );
          const user = await this.usersRepository.create(
            {
              full_name: `${updateEmployeeDto.first_name} ${updateEmployeeDto.last_name}`,
              email: updateEmployeeDto.email,
              password: hashedPassword,
              phone: updateEmployeeDto.phone,
              profile_photo: updateEmployeeDto.photo_url,
              role_id: updateEmployeeDto.role_id,
            },
            { transaction }
          );
          await employee.update({ user_id: user.user_id }, { transaction });
        }
      } else if (employee.user_id) {
        const user = await this.usersRepository.findByPk(employee.user_id, {
          transaction,
        });
        await employee.update({ user_id: null }, { transaction });
        if (user) {
          await user.destroy({ transaction });
        }
      }

      await employee.update(updateEmployeeDto, { transaction });
      await transaction.commit();

      const updatedEmployee = await this.findOne(id);
      return new DataResponseDto(
        updatedEmployee.data,
        true,
        "Employee updated successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    const transaction = await this.sequelize.transaction();
    try {
      const result = await this.findOne(id);
      if (!result.status) {
        throw new NotFoundException(result.message);
      }
      const employee = result.data;

      if (employee.user_id) {
        const user = await this.usersRepository.findByPk(employee.user_id, {
          transaction,
        });
        if (user) {
          await user.destroy({ transaction });
        }
      }

      await employee.destroy({ transaction });
      await transaction.commit();

      return new DataResponseDto(
        null,
        true,
        "Employee permanently deleted successfully"
      );
    } catch (error) {
      await transaction.rollback();
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async getEmployeeByUserId(userId: string) {
    try {
      const employee = await this.employeesRepository.findOne({
        where: { user_id: userId },
        include: [Users],
      });

      if (!employee) {
        throw new NotFoundException("Employee not found for this user");
      }

      return new DataResponseDto(
        employee,
        true,
        "Employee retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
