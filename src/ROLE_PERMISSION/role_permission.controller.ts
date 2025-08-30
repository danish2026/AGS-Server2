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
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { Permissions } from "../shared/decorator/permission.decorator";
import { Public } from "../shared/decorator/public.decorator";
import {
  BulkCreateRolePermissionDto,
  CreateRolePermissionDto,
  QueryRolePermissionDto,
  UpdateRolePermissionDto,
} from "./dto/role_permission.dto";
import { RolePermissionService } from "./role_permission.service";

@ApiTags("Role Permissions")
@Controller("role-permissions")
@ApiBearerAuth()
@Public()
export class RolePermissionController {
  constructor(private readonly rolePermissionService: RolePermissionService) {}

  @Post()
  @Permissions("rolebasedaccess:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a new role permission assignment" })
  @ApiBody({ type: CreateRolePermissionDto })
  async create(@Body() createDto: CreateRolePermissionDto) {
    return await this.rolePermissionService.create(createDto);
  }

  @Post("bulk")
  @Permissions("rolebasedaccess:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Assign multiple permissions to a role" })
  @ApiBody({ type: BulkCreateRolePermissionDto })
  async bulkCreate(@Body() bulkCreateDto: any) {
    return await this.rolePermissionService.bulkCreate(bulkCreateDto);
  }

  @Get()
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get all role permissions" })
  async findAll(@Query() query: QueryRolePermissionDto): Promise<any> {
    return await this.rolePermissionService.findAll(query);
  }

  @Get(":id")
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get role permission by ID" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  async findOne(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string
  ): Promise<any> {
    return await this.rolePermissionService.findOne(id);
  }

  @Get("role/:roleId")
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get all permissions assigned to a role" })
  @ApiParam({ name: "roleId", type: "string", format: "uuid" })
  async findByRoleId(
    @Param("roleId", new ParseUUIDPipe({ version: "4" })) roleId: string
  ): Promise<any> {
    return await this.rolePermissionService.findByRoleId(roleId);
  }

  @Patch(":id")
  @Permissions("rolebasedaccess:edit")
  @ApiOperation({ summary: "Update a role permission" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiBody({ type: UpdateRolePermissionDto })
  async update(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string,
    @Body() updateDto: UpdateRolePermissionDto
  ): Promise<any> {
    return await this.rolePermissionService.update(id, updateDto);
  }

  @Delete(":id")
  @Permissions("rolebasedaccess:delete")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a role permission" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  async remove(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string
  ): Promise<any> {
    return await this.rolePermissionService.remove(id);
  }

  @Delete("role/:roleId/permissions")
  @Permissions("rolebasedaccess:delete")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Remove permissions from a role" })
  @ApiParam({ name: "roleId", type: "string", format: "uuid" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        permissionIds: {
          type: "array",
          items: {
            type: "string",
            format: "uuid",
          },
        },
      },
    },
  })
  async removeFromRole(
    @Param("roleId", new ParseUUIDPipe({ version: "4" })) roleId: string,
    @Body() body: { permissionIds: string[] }
  ): Promise<any> {
    return await this.rolePermissionService.removeByRoleAndPermissions(
      roleId,
      body.permissionIds
    );
  }
}
