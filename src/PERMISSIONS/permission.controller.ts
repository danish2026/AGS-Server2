import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";

import { Permissions } from "../shared/decorator/permission.decorator";
import { CreateModulePermissionDto } from "./dto/create.dto";
import {
  CreatePermissionDto,
  QueryPermissionDto,
  UpdatePermissionDto,
  CreateMultiplePermissionsDto,
} from "./dto/permition.dto";
import { PermissionService } from "./permission.service";

@ApiTags("Permissions")
@Controller("permissions")
@ApiBearerAuth()
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post()
  @Permissions("rolebasedaccess:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a new permission" })
  async create(@Body() createDto: CreatePermissionDto) {
    return await this.permissionService.create(createDto);
  }

  @Post("bulk")
  @Permissions("rolebasedaccess:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create multiple permissions in bulk" })
  async bulkCreate(@Body() bulkCreateDto: CreatePermissionDto[]) {
    return await this.permissionService.bulkCreate(bulkCreateDto);
  }

  @Post("create")
  @Permissions("rolebasedaccess:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: "Create permissions for a module and assign to role",
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "Permissions created and assigned successfully",
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: "Invalid input data",
  })
  async createWithRole(
    @Body() createDto: CreateModulePermissionDto
  ): Promise<any> {
    return await this.permissionService.createWithRole(createDto);
  }

  @Post("bulk")
  @Permissions("rolebasedaccess:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: "Create multiple permissions for a resource with multiple actions",
  })
  async createMultiple(@Body() createDto: CreateMultiplePermissionsDto) {
    return await this.permissionService.createMultiple(createDto);
  }

  @Get()
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get all permissions" })
  async findAll(@Query() query: QueryPermissionDto): Promise<any> {
    return await this.permissionService.findAll(query);
  }

  @Get("grouped")
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get permissions grouped by resource" })
  @ApiResponse({
    status: 200,
    description: "Returns permissions grouped by resource name",
  })
  async getGroupedPermissions() {
    return this.permissionService.getGroupedPermissions();
  }

  @Get(":id")
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get permission by ID" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  async findOne(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string
  ): Promise<any> {
    return await this.permissionService.findOne(id);
  }

  @Get("resource/:resource")
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get permissions by resource" })
  @ApiParam({ name: "resource", type: "string" })
  async findByResource(@Param("resource") resource: string): Promise<any> {
    return await this.permissionService.findByResource(resource);
  }

  @Patch(":id")
  @Permissions("rolebasedaccess:edit")
  @ApiOperation({ summary: "Update a permission" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  async update(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string,
    @Body() updateDto: UpdatePermissionDto
  ): Promise<any> {
    return await this.permissionService.update(id, updateDto);
  }

  @Delete(":id")
  @Permissions("rolebasedaccess:delete")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Delete a permission" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  async remove(@Param("id", new ParseUUIDPipe({ version: "4" })) id: string) {
    return await this.permissionService.remove(id);
  }

  @Get("grouped/by-resource")
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get permissions grouped by resource" })
  async getPermissionsByResourceGrouped(): Promise<any> {
    return await this.permissionService.getPermissionsByResourceGrouped();
  }
}
