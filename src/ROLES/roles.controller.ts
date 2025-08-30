import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Permissions } from "../shared/decorator/permission.decorator";
import {
  CreateRoleDto,
  CreateRoleWithPermissionsDto,
  QueryRoleDto,
  UpdateRoleDto,
  UpdateRoleWithPermissionsDto,
} from "./dto/roles.dto";
import { RoleService } from "./roles.service";

@ApiTags("Roles")
@Controller("roles")
@ApiBearerAuth()
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @Permissions("rolebasedaccess:create")
  @ApiOperation({ summary: "Create a new role" })
  async create(@Body() createDto: CreateRoleDto) {
    return this.roleService.create(createDto);
  }

  @Get()
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get all roles with pagination" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryRoleDto) {
    return this.roleService.findAll(query);
  }

  @Get(":id")
  @Permissions("rolebasedaccess:view")
  @ApiOperation({ summary: "Get role by ID" })
  async findOne(@Param("id") id: string) {
    return this.roleService.findOne(id);
  }

  @Put(":id")
  @Permissions("rolebasedaccess:edit")
  @ApiOperation({ summary: "Update role" })
  async update(@Param("id") id: string, @Body() updateDto: UpdateRoleDto) {
    return this.roleService.update(id, updateDto);
  }

  @Delete(":id")
  @Permissions("rolebasedaccess:delete")
  @ApiOperation({ summary: "Delete role" })
  async remove(@Param("id") id: string) {
    return this.roleService.remove(id);
  }

  @Post("with-permissions")
  @Permissions("rolebasedaccess:create")
  @ApiOperation({ summary: "Create role with permissions" })
  async createWithPermissions(@Body() createDto: CreateRoleWithPermissionsDto) {
    return this.roleService.createWithPermissions(createDto);
  }

  @Patch("with-permissions/:id")
  @Permissions("rolebasedaccess:edit")
  @ApiOperation({ summary: "Update role with permissions" })
  async updateWithPermissions(
    @Param("id") id: string,
    @Body() updateDto: UpdateRoleWithPermissionsDto
  ) {
    return this.roleService.updateWithPermissions(id, updateDto);
  }
}
