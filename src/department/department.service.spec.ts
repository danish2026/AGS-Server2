import { Test, TestingModule } from "@nestjs/testing";
import { DepartmentService } from "./department.service";
import { Inject, Injectable } from "@nestjs/common";
import {} from "./department.entity";
import { beforeEach, describe, it } from "node:test";

describe("DepartmentService", () => {
  let service: DepartmentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DepartmentService],
    }).compile();

    service = module.get<DepartmentService>(DepartmentService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
