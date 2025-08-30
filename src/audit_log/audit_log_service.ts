import { Injectable, Inject } from "@nestjs/common";
import { AuditLog } from "./audit_log_entity";
import { DataResponseDto } from "../shared/dto/data-response-dto";

@Injectable()
export class AuditLogService {
  constructor(
    @Inject("AuditLogRepository")
    private readonly auditLogRepository: typeof AuditLog
  ) {}

  async create(auditdata) {
    try {
      const auditLog = await this.auditLogRepository.create<AuditLog>(
        auditdata
      );
      if (auditLog) {
        return new DataResponseDto(
          auditLog,
          true,
          "Audit Log created successfully."
        );
      } else {
        return new DataResponseDto(
          null,
          false,
          "Error in creating Audit Log."
        );
      }
    } catch (err) {
      console.log(err);
      throw err;
    }
  }
}
