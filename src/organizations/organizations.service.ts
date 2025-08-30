import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import { v4 as uuidv4 } from 'uuid';
import { PageMetaDto } from "../shared/dto/page-meta.dto";
import { PageDto } from "../shared/dto/page.dto";
import { getErrorMessage } from "../shared/helpers/errorMessage";
import { CreateOrganizationDto } from "./dto/create-organization.dto";
import { OrganizationPaginationDto } from "./dto/organization_pagination.dto";
import { UpdateOrganizationDto } from "./dto/update-organization.dto";
import { Organization } from "./organization.entity";

@Injectable()
export class OrganizationsService {
  constructor(
    @Inject("OrganizationRepository")
    private readonly organizationRepository: typeof Organization
  ) {}

  async create(createOrganizationDto: CreateOrganizationDto) {
    try {
      if (!createOrganizationDto.code) {
        createOrganizationDto.code = uuidv4();
      }
      // Check if code already exists
      const existing = await this.organizationRepository.findOne({ where: { code: createOrganizationDto.code } });
      if (existing) {
        throw new BadRequestException('Organization code already exists.');
      }
      const organization = await this.organizationRepository.create(
        createOrganizationDto
      );
      return {
        message: "Organization created successfully",
        data: organization,
      };
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
      console.log(error)
    }
  }

  async findAll(query: OrganizationPaginationDto) {
    try {
      const page = Number(query.page) > 0 ? Number(query.page) : 1;
      const take = Number(query.take) > 0 ? Number(query.take) : 10;
      const skip = (page - 1) * take;
      const order = query.order || "ASC";
      const search = query.search;
      const filters = { ...query };
      delete filters.page;
      delete filters.take;
      delete filters.order;
      delete filters.search;
      const where: any = { ...filters };
      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { code: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
        ];
      }
      const { count: itemCount, rows: data } =
        await this.organizationRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["createdAt", order]],
        });
      const meta = new PageMetaDto({ pageOptionsDto: query, itemCount });
      return {
        message: "Organizations retrieved successfully",
        data: new PageDto(data, meta),
      };
    } catch (error) {
      console.log(error)
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id: number) {
    const organization = await this.organizationRepository.findByPk(id);
    if (!organization) {
      throw new NotFoundException(`Organization with id ${id} not found`);
    }
    return {
      message: "Organization retrieved successfully",
      data: organization,
    };
  }

  async update(id: number, updateOrganizationDto: UpdateOrganizationDto) {
    const organization = await this.organizationRepository.findByPk(id);
    if (!organization) {
      throw new NotFoundException(`Organization with id ${id} not found`);
    }
    await organization.update(updateOrganizationDto);
    return {
      message: `Organization with id ${id} updated successfully`,
      data: organization,
    };
  }

  async delete(id: number) {
    const organization = await this.organizationRepository.findByPk(id);
    if (!organization) {
      throw new NotFoundException(`Organization with id ${id} not found`);
    }
    await organization.destroy();
    return { message: `Organization with id ${id} deleted successfully` };
  }
}
