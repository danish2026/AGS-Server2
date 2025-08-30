import {
  Controller,
  Get,
  Param,
  Query,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Permissions } from "../shared/decorator/permission.decorator";
import { PaginatedDataResponseDto } from "../shared/dto/data-response-dto";
import { UserPaginationDto } from "./dto/user_pagination.dto";
import { UsersService } from "./users.service";

@Controller("users")
@ApiTags("Users")
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions("users:view")
  @ApiOperation({ summary: "Get paginated list of users" })
  @ApiResponse({
    status: 200,
    description: "Employees retrieved successfully",
    type: PaginatedDataResponseDto,
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: UserPaginationDto) {
    return this.usersService.findAll(paginationDto);
  }

  @Get(":id")
  @Permissions("users:view")
  @ApiOperation({ summary: "Get a single user by ID" })
  @ApiParam({ name: "id", description: "User ID" })
  @ApiResponse({
    status: 200,
    description: "User retrieved successfully",
  })
  @ApiResponse({
    status: 404,
    description: "User not found",
  })
  async findOne(@Param("id") id: string) {
    return this.usersService.findOne(id);
  }
}
