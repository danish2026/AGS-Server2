import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Op } from "sequelize";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { Area } from "../AREAS/area.entity";
import { CreateRoomDto, RoomQueryDto, UpdateRoomDto } from "./dto/rooms.dto";
import { Room } from "./room.entity";

@Injectable()
export class RoomService {
  private readonly logger = new Logger(RoomService.name);
  constructor(
    @Inject("RoomProvider")
    private readonly repository: typeof Room
  ) {}

  async create(createDto: CreateRoomDto): Promise<any> {
    try {
      const room = await this.repository.create({ ...createDto });
      return new DataResponseDto(room, true, "room created successfully");
    } catch (error) {
      this.logger.error(`Error creating room: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(params: RoomQueryDto): Promise<DataResponseDto> {
    try {
      const { take, skip, order, search, page, ...filters } = params;
      const whereClause: any = {};
      if (search) {
        whereClause[Op.or] = [
          { room_name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ];
      }
      const sortOrder =
        order && ["ASC", "DESC"].includes(order.toUpperCase())
          ? order.toUpperCase()
          : "DESC";
      const { rows, count } = await this.repository.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Area,
            as: "area",
          },
        ],
        offset: skip,
        limit: take,
        distinct: true,
        order: [["created_date", sortOrder]],
      });
      return new PaginatedDataResponseDto(
        rows,
        true,
        "Rooms retrieved successfully",
        count,
        take,
        take,
        page
      );
    } catch (error) {
      this.logger.error(`Error finding rooms: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string): Promise<DataResponseDto> {
    try {
      const room = await this.repository.findOne({
        where: { room_id: id },
      });
      if (!room) {
        throw new NotFoundException(`room with ID ${id} not found`);
      }
      return new DataResponseDto(room, true, "room fetched successfully");
    } catch (error) {
      this.logger.error(`Error fetching room: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async update(id: string, updateDto: UpdateRoomDto): Promise<DataResponseDto> {
    try {
      const room = await this.repository.findByPk(id);
      if (!room) {
        throw new NotFoundException(`room not found`);
      }
      await room.update(updateDto);
      return new DataResponseDto(room, true, "room updated successfully");
    } catch (error) {
      this.logger.error(`Error updating room: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string): Promise<DataResponseDto> {
    try {
      const room = await this.repository.findByPk(id);
      if (!room) {
        throw new NotFoundException(`room not found`);
      }
      await room.destroy();
      return new DataResponseDto(null, true, "room deleted successfully");
    } catch (error) {
      this.logger.error(`Error deleting room: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new UnauthorizedException(getErrorMessage(error));
    } 
  }
}
