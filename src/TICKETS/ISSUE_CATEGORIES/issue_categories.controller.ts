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
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  CreateIssueCategoryDto,
  QueryIssueCategoryDto,
  UpdateIssueCategoryDto,
} from "./dto/issue_categories.dto";
import { IssueCategoriesService } from "./issue_categories.service";

@ApiTags("Ticket Issue Categories")
@Controller("issue-categories")
@ApiBearerAuth()
export class IssueCategoriesController {
  constructor(
    private readonly issueCategoriesService: IssueCategoriesService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new issue category" })
  async create(@Body() createDto: CreateIssueCategoryDto) {
    return this.issueCategoriesService.create(createDto);
  }

  @Get("all")
  @ApiOperation({ summary: "Get all issue categories" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAllDatas() {
    return this.issueCategoriesService.findAllDatas();
  }

  @Get()
  @ApiOperation({ summary: "Get all issue categories" })
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() query: QueryIssueCategoryDto) {
    return this.issueCategoriesService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get issue category by ID" })
  async findOne(@Param("id") id: string) {
    return this.issueCategoriesService.findOne(id);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update issue category" })
  async update(
    @Param("id") id: string,
    @Body() updateDto: UpdateIssueCategoryDto
  ) {
    return this.issueCategoriesService.update(id, updateDto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete issue category" })
  async remove(@Param("id") id: string) {
    return this.issueCategoriesService.remove(id);
  }
}
