import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  InternalServerErrorException,
  BadRequestException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { Department } from "./department.entity";
import { Users } from "../USERS/users.entity";
import { CreateDepartmentDto } from "./dto/create-department.dto";
import { UpdateDepartmentDto } from "./dto/update-department.dto";
import { DepartmentPaginationDto } from "./dto/department_pagination.dto";
import { PageDto } from "../shared/dto/page.dto";
import { PageMetaDto } from "../shared/dto/page-meta.dto";

@Injectable()
export class DepartmentService {
  constructor(
    @Inject("DepartmentRepository")
    private readonly departmentRepository: typeof Department,
    @Inject("UsersRepository")
    private readonly usersRepository: typeof Users,
    @Inject("SEQUELIZE")
    private readonly sequelize: any
  ) {}

  async findAll(query: DepartmentPaginationDto) {
    try {
      // Parse pagination params with defaults
      const page = Number(query.page) > 0 ? Number(query.page) : 1;
      const take = Number(query.take) > 0 ? Number(query.take) : 10;
      const skip = (page - 1) * take;
      const order = query.order || "created_date";
      const search = query.search;
      // Remove pagination and search params from filters
      const filters = { ...query };
      delete filters.page;
      delete filters.take;
      delete filters.order;
      delete filters.search;

      const where: any = { ...filters };
      if (search) {
        where[Op.or] = [
          { dept_name: { [Op.iLike]: `%${search}%` } },
          { dept_code: { [Op.iLike]: `%${search}%` } },
          { contact_person: { [Op.iLike]: `%${search}%` } },
        ];
      }
      const { count: itemCount, rows: data } =
        await this.departmentRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["created_date", order]],
        });
      const meta = new PageMetaDto({ pageOptionsDto: query, itemCount });
      return new PageDto(data, meta);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  private isValidUUID(id: string): boolean {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }

  async findOne(id: string) {
    try {
      if (!this.isValidUUID(id)) {
        throw new BadRequestException("Invalid UUID format");
      }
      const department = await this.departmentRepository.findByPk(id);
      if (!department) {
        throw new NotFoundException("Department not found");
      }
      return {
        data: department,
        success: true,
        message: "Department retrieved successfully",
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      )
        throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async create(createDepartmentDto: CreateDepartmentDto) {
    console.log("createDepartmentDto ---------", createDepartmentDto);
    const transaction = await this.sequelize.transaction();
    try {
      // Check if parent_dept_id exists if provided
      if (createDepartmentDto.parent_dept_id) {
        const parentDept = await this.departmentRepository.findByPk(
          createDepartmentDto.parent_dept_id
        );
        if (!parentDept) {
          throw new BadRequestException("Parent department does not exist");
        }
      }
      const department = await this.departmentRepository.create(
        createDepartmentDto,
        { transaction }
      );
      console.log("department ---------", department);

      await transaction.commit();
      return {
        data: department,
        success: true,
        message: "Department created successfully",
      };
    } catch (error) {
      await transaction.rollback();
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async update(id: string, updateDepartmentDto: UpdateDepartmentDto) {
    const transaction = await this.sequelize.transaction();
    try {
      if (!this.isValidUUID(id)) {
        throw new BadRequestException("Invalid UUID format");
      }
      // Check if parent_dept_id exists if provided
      if (updateDepartmentDto.parent_dept_id) {
        const parentDept = await this.departmentRepository.findByPk(
          updateDepartmentDto.parent_dept_id
        );
        if (!parentDept) {
          throw new BadRequestException("Parent department does not exist");
        }
      }
      const department = await this.departmentRepository.findByPk(id);
      if (!department) {
        throw new NotFoundException("Department not found");
      }
      await department.update(updateDepartmentDto, { transaction });
      await transaction.commit();
      return {
        data: department,
        success: true,
        message: "Department updated successfully",
      };
    } catch (error) {
      await transaction.rollback();
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      )
        throw error;
      throw new InternalServerErrorException(error.message);
    }
  }

  async remove(id: string) {
    const transaction = await this.sequelize.transaction();
    try {
      if (!this.isValidUUID(id)) {
        throw new BadRequestException("Invalid UUID format");
      }
      const department = await this.departmentRepository.findByPk(id);
      if (!department) {
        throw new NotFoundException("Department not found");
      }
      await department.destroy({ transaction });
      await transaction.commit();
      return {
        success: true,
        message: "Department deleted successfully",
      };
    } catch (error) {
      await transaction.rollback();
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      )
        throw error;
      throw new InternalServerErrorException(error.message);
    }
  }
}
