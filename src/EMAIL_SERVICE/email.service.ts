import { MailerService } from "@nestjs-modules/mailer";
import { Injectable } from "@nestjs/common";

@Injectable()
export class EmailService {
  constructor(private mailerService: MailerService) {}

  async sendEmail(data: {
    to: string;
    subject: string;
    text?: string;
    html?: string;
    attachments?: Array<{
      filename: string;
      content: Buffer;
      cid?: string;
    }>;
  }) {
    try {
      await this.mailerService.sendMail({
        to: data.to,
        subject: data.subject,
        text: data.text,
        html: data.html || data.text,
        attachments: data.attachments,
      });
      return true;
    } catch (err) {
      console.error("Error sending email:", {
        message: err.message,
        stack: err.stack,
        to: data.to,
        subject: data.subject,
      });
      console.log(`Failed to send email: ${err.message}`);
      // throw new Error(`Failed to send email: ${err.message}`);
    }
  }
}
