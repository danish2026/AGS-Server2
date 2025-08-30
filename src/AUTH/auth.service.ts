import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { Users } from "../USERS/users.entity";
import { UsersService } from "../USERS/users.service";
import { LoginDto } from "./dto/login.dto";
import { Roles } from "../ROLES/roles.entity";
import { RolePermission } from "../ROLE_PERMISSION/role_permission.entity";
import { Permission } from "../PERMISSIONS/permission.entity";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async login(loginDto: LoginDto) {
    try {
      const user = await this.usersService.findByEmail(loginDto.email);
      if (!user) {
        throw new UnauthorizedException("Invalid credentials");
      }

      const isPasswordValid = await bcrypt.compare(
        loginDto.password,
        user.password
      );
      if (!isPasswordValid) {
        throw new UnauthorizedException("Incurect Password");
      }

      // Update fcm_token if provided
      if (loginDto.fcm_token) {
        await this.usersService.update(user.user_id, {
          fcm_token: loginDto.fcm_token,
        });
        user.fcm_token = loginDto.fcm_token;
      }

      delete user.password;
      delete user.refresh_token;
      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException("Invalid credentials");
    }
  }

  async refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
      });

      const user = await this.usersService.findOne(payload.sub);
      if (!user || user.refresh_token !== refreshToken) {
        throw new UnauthorizedException("Invalid refresh token");
      }

      delete user.password;
      delete user.refresh_token;
      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException("Invalid refresh token");
    }
  }

  async logout(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
      });

      await this.usersService.update(payload.sub, {
        refresh_token: null,
        fcm_token: null,
      });
    } catch (error) {
      throw new UnauthorizedException("Invalid refresh token");
    }
  }

  private async generateTokens(user: Users) {
    const payload = {
      sub: user.user_id,
      email: user.email,
      role: user.role?.name,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>("JWT_ACCESS_EXPIRES_IN"),
      secret: this.configService.get<string>("JWT_ACCESS_SECRET"),
    });

    const refresh_token = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>("JWT_REFRESH_EXPIRES_IN"),
      secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
    });

    await this.usersService.update(user.user_id, {
      refresh_token,
    });

    const userData = await this.getUserPermissionsByResource(user.user_id);

    return {
      accessToken,
      refresh_token,
      expiresIn: parseInt(
        this.configService.get<string>("JWT_ACCESS_EXPIRES_IN")
      ),
      user: {
        ...user,
        roleName: user?.role?.name,
        role: userData,
      },
    };
  }

  async getUserPermissionsByResource(userId: string) {
    const user = await this.findUserbyPermition(userId);

    if (!user || !user.role || !user?.role?.rolePermissions) {
      if (!user) {
        throw new NotFoundException("You do not have access to the system.");
      }
    }

    // Create a map first to group permissions
    const resourceMap: Record<string, { resource: string; actions: any[] }> =
      {};

    // Group permissions by resource
    user.role.rolePermissions.forEach((rolePermission: any) => {
      const permission = rolePermission?.permission;

      // Skip inactive permissions or deleted ones
      if (!permission.isActive || !rolePermission.isActive) {
        return;
      }

      const { resource } = permission;

      // Initialize resource object if it doesn't exist
      if (!resourceMap[resource]) {
        resourceMap[resource] = {
          resource,
          actions: [],
        };
      }

      // Add permission to the resource's actions
      resourceMap[resource].actions.push(permission);
    });

    // Convert map to array
    const resourcePermissions = Object.values(resourceMap);

    return resourcePermissions;
  }

  async findUserbyPermition(userId: any) {
    try {
      const user = await Users.findOne({
        where: {
          user_id: userId,
        },
        attributes: {
          exclude: ["createdAt", "updatedAt", "roleId"],
        },
        include: [
          {
            model: Roles,
            include: [
              {
                model: RolePermission,
                include: [
                  {
                    model: Permission,
                  },
                ],
              },
            ],
          },
        ],
        nest: true,
      });
      return user;
    } catch (error) {
      console.error("Error finding user:", error);
      return null;
    }
  }
}
