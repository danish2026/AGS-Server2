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
import { ApiBody, ApiOperation, ApiParam, ApiTags } from "@nestjs/swagger";
import { Permissions } from "../shared/decorator/permission.decorator";
import { Public } from "../shared/decorator/public.decorator";
import {
  CreateStudentDetailsDto,
  QueryStudentDetailsDto,
  UpdateStudentDetailsDto,
} from "./dto/student_details.dto";
import { StudentDetailsService } from "./student_details.service";

@ApiTags("Student Details")
@Controller("student-details")
@Public()
export class StudentDetailsController {
  constructor(private readonly studentDetailsService: StudentDetailsService) {}

  @Post()
  @Permissions("studentdetails:create")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create a new student details record" })
  @ApiBody({ type: CreateStudentDetailsDto })
  async create(@Body() createDto: CreateStudentDetailsDto) {
    return await this.studentDetailsService.create(createDto);
  }

  @Get()
  @Permissions("studentdetails:view")
  @ApiOperation({ summary: "Get all student details" })
  async findAll(@Query() query: QueryStudentDetailsDto): Promise<any> {
    return await this.studentDetailsService.findAll(query);
  }

  @Get(":id")
  @Permissions("studentdetails:view")
  @ApiOperation({ summary: "Get student details by ID" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  async findOne(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string
  ): Promise<any> {
    return await this.studentDetailsService.findOne(id);
  }

  @Patch(":id")
  @Permissions("studentdetails:edit")
  @ApiOperation({ summary: "Update student details" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  @ApiBody({ type: UpdateStudentDetailsDto })
  async update(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string,
    @Body() updateDto: UpdateStudentDetailsDto
  ): Promise<any> {
    return await this.studentDetailsService.update(id, updateDto);
  }

  @Delete(":id")
  @Permissions("studentdetails:delete")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete student details" })
  @ApiParam({ name: "id", type: "string", format: "uuid" })
  async remove(
    @Param("id", new ParseUUIDPipe({ version: "4" })) id: string
  ): Promise<any> {
    return await this.studentDetailsService.remove(id);
  }
}
