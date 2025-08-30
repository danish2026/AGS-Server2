import { Module } from "@nestjs/common";
import { OrganizationsService } from "./organizations.service";
import { OrganizationsController } from "./organizations.controller";
import { Organization } from "./organization.entity";

@Module({
  controllers: [OrganizationsController],
  providers: [
    OrganizationsService,
    { provide: "OrganizationRepository", useValue: Organization },
  ],
})
export class OrganizationsModule {}
