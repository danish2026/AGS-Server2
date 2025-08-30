import { Module, Provider } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { DatabaseModule } from "../database/database.module";
import { RolesProviders } from "../ROLES/roles.provider";
import { UsersController } from "./users.controller";
import { UsersProviders } from "./users.provider";
import { UsersService } from "./users.service";

const UsersServiceProvider: Provider = {
  provide: 'UsersService',
  useClass: UsersService,
};

@Module({
  imports: [
    DatabaseModule,
    // JwtModule.register({
    //   secret: process.env.JWT_SECRET || "your-default-secret",
    //   signOptions: { expiresIn: process.env.JWT_EXPIRY || "1h" },
    // }),
  ],
  controllers: [UsersController],
  providers: [UsersService, UsersServiceProvider, ...UsersProviders, ...RolesProviders],
  exports: [UsersService, UsersServiceProvider],
})
export class UsersModule {}
