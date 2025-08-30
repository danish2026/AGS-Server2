import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { DepartmentService } from "./department.service";
import { CreateDepartmentDto } from "./dto/create-department.dto";
import { UpdateDepartmentDto } from "./dto/update-department.dto";
import { DepartmentPaginationDto } from "./dto/department_pagination.dto";

@Controller("departments")
@ApiTags("Departments")
@ApiBearerAuth()
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Get()
  @ApiOperation({ summary: "Get paginated list of departments" })
  @ApiResponse({
    status: 200,
    description: "Departments retrieved successfully",
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: DepartmentPaginationDto) {
    return this.departmentService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get department by ID" })
  @ApiResponse({ status: 200, description: "Return department by ID" })
  @ApiResponse({ status: 404, description: "Department not found" })
  async findOne(@Param("id") id: string) {
    return this.departmentService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: "Create new department" })
  @ApiResponse({ status: 201, description: "Department created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createDepartmentDto: CreateDepartmentDto) {
    return this.departmentService.create(createDepartmentDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update department" })
  @ApiResponse({ status: 200, description: "Department updated successfully" })
  @ApiResponse({ status: 404, description: "Department not found" })
  async update(
    @Param("id") id: string,
    @Body() updateDepartmentDto: UpdateDepartmentDto
  ) {
    return this.departmentService.update(id, updateDepartmentDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete department" })
  @ApiResponse({ status: 200, description: "Department deleted successfully" })
  @ApiResponse({ status: 404, description: "Department not found" })
  async remove(@Param("id") id: string) {
    return this.departmentService.remove(id);
  }
}
