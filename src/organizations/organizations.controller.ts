import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
  Query,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { OrganizationsService } from "./organizations.service";
import { CreateOrganizationDto } from "./dto/create-organization.dto";
import { UpdateOrganizationDto } from "./dto/update-organization.dto";
import { OrganizationPaginationDto } from "./dto/organization_pagination.dto";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";

@ApiTags("Organizations")
@Controller("organizations")
@ApiBearerAuth()
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  @ApiOperation({ summary: "Create new organization" })
  @ApiResponse({
    status: 201,
    description: "Organization created successfully",
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createOrganizationDto: CreateOrganizationDto) {
    return this.organizationsService.create(createOrganizationDto);
  }

  @Get()
  @ApiOperation({ summary: "Get paginated list of Organizations" })
  @ApiResponse({
    status: 200,
    description: "Organizations retrieved successfully",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: OrganizationPaginationDto) {
    return this.organizationsService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get organization by ID" })
  @ApiResponse({ status: 200, description: "Return organization by ID" })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async findOne(@Param("id") id: string) {
    return this.organizationsService.findOne(+id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update organization partially" })
  @ApiResponse({
    status: 200,
    description: "Organization updated successfully",
  })
  @ApiResponse({ status: 404, description: "Organization not found" })
  update(
    @Param("id") id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto
  ) {
    return this.organizationsService.update(+id, updateOrganizationDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update organization" })
  @ApiResponse({
    status: 200,
    description: "Organization updated successfully",
  })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async replace(
    @Param("id") id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto
  ) {
    return this.organizationsService.update(+id, updateOrganizationDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete organization" })
  @ApiResponse({
    status: 200,
    description: "Organization deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async remove(@Param("id") id: string) {
    return this.organizationsService.delete(+id);
  }
}
