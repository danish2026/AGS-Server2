import { createParamDecorator, ExecutionContext } from "@nestjs/common";

// Custom decorator to get employeeId from the request object
export const EmployeeId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user.employee ?? null;
  }
);
