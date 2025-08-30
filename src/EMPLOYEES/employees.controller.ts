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
import { Permissions } from "../shared/decorator/permission.decorator";
import { PaginatedDataResponseDto } from "../shared/dto/data-response-dto";
import { EmployeePaginationDto } from "./dto/employee_pagination.dto";
import { CreateEmployeeDto } from "./dto/employees_create.dto";
import { UpdateEmployeeDto } from "./dto/employees_update.dto";
import { EmployeesService } from "./employees.service";

@Controller("employees")
@ApiTags("Employees")
@ApiBearerAuth()
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  @Permissions("employeedirectory:view")
  @ApiOperation({ summary: "Get paginated list of employees" })
  @ApiResponse({
    status: 200,
    description: "Employees retrieved successfully",
    type: PaginatedDataResponseDto,
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() paginationDto: EmployeePaginationDto) {
    return this.employeesService.findAll(paginationDto);
  }

  @Get("next-code")
  @Permissions("employeedirectory:view")
  @ApiOperation({ summary: "Get next employee code" })
  @ApiResponse({ status: 200, description: "Return next employee code" })
  async getNextEmployeeCode() {
    return this.employeesService.getNextEmployeeCode();
  }

  @Get(":id")
  @Permissions("employeedirectory:view")
  @ApiOperation({ summary: "Get employee by ID" })
  @ApiResponse({ status: 200, description: "Return employee by ID" })
  @ApiResponse({ status: 404, description: "Employee not found" })
  async findOne(@Param("id") id: string) {
    return this.employeesService.findOne(id);
  }

  @Post()
  @Permissions("employeedirectory:create")
  @ApiOperation({ summary: "Create new employee" })
  @ApiResponse({ status: 201, description: "Employee created successfully" })
  @ApiResponse({ status: 400, description: "Bad request" })
  async create(@Body() createEmployeeDto: CreateEmployeeDto) {
    try {
      return await this.employeesService.create(createEmployeeDto);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  @Put(":id")
  @Permissions("employeedirectory:edit")
  @ApiOperation({ summary: "Update employee" })
  @ApiResponse({ status: 200, description: "Employee updated successfully" })
  @ApiResponse({ status: 404, description: "Employee not found" })
  async update(
    @Param("id") id: string,
    @Body() updateEmployeeDto: UpdateEmployeeDto
  ) {
    return this.employeesService.update(id, updateEmployeeDto);
  }
  //

  @Delete(":id")
  @Permissions("employeedirectory:delete")
  @ApiOperation({ summary: "Delete employee" })
  @ApiResponse({ status: 200, description: "Employee deleted successfully" })
  @ApiResponse({ status: 404, description: "Employee not found" })
  async remove(@Param("id") id: string) {
    return this.employeesService.remove(id);
  }

  @Get("user/:userId")
  @Permissions("employeedirectory:view")
  @ApiOperation({ summary: "Get employee by user ID" })
  @ApiResponse({ status: 200, description: "Return employee by user ID" })
  @ApiResponse({ status: 404, description: "Employee not found" })
  async getByUserId(@Param("userId") userId: string) {
    return this.employeesService.getEmployeeByUserId(userId);
  }
}
