import {
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { AssetMovementHistory } from "./asset-movement-history.entity";
import { CreateAssetMovementHistoryDto } from "./dto/create-asset-movement-history.dto";
import { UpdateAssetMovementHistoryDto } from "./dto/update-asset-movement-history.dto";

@Injectable()
export class AssetMovementHistoryService {
  constructor(
    @Inject("ASSET_MOVEMENT_HISTORY_REPOSITORY")
    private readonly repository: typeof AssetMovementHistory
  ) {}

  async create(createDto: CreateAssetMovementHistoryDto) {
    try {
      const record = await this.repository.create({ ...createDto });
      return record;
    } catch (error) {
      throw new InternalServerErrorException(
        "Error creating asset movement history"
      );
    }
  }

  async findAll() {
    try {
      return await this.repository.findAll();
    } catch (error) {
      console.log("-------------error", error);
      throw new InternalServerErrorException(
        "Error fetching asset movement history"
      );
    }
  }

  async findOne(id: string) {
    try {
      const record = await this.repository.findByPk(id);
      if (!record) {
        throw new NotFoundException(
          `Asset movement history with ID ${id} not found`
        );
      }
      return record;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(
        "Error fetching asset movement history"
      );
    }
  }

  async update(id: string, updateDto: UpdateAssetMovementHistoryDto) {
    try {
      const record = await this.repository.findByPk(id);
      if (!record) {
        throw new NotFoundException(
          `Asset movement history with ID ${id} not found`
        );
      }
      await record.update(updateDto);
      return record;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(
        "Error updating asset movement history"
      );
    }
  }

  async remove(id: string) {
    try {
      const record = await this.repository.findByPk(id);
      if (!record) {
        throw new NotFoundException(
          `Asset movement history with ID ${id} not found`
        );
      }
      await record.destroy();
      return { message: "Deleted successfully" };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(
        "Error deleting asset movement history"
      );
    }
  }
}
