import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

// Sends email through the Gmail account in .env (GMAIL_USER / GMAIL_PASSWORD).
// What to send and to whom is decided by InquiriesService.
@Injectable()
export class MailService {
  private readonly transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASSWORD,
      },
    });
  }

  // HQ inboxes (GMAIL_TO_USER1..3); they receive a copy of every form
  hqRecipients(): string[] {
    return [
      process.env.GMAIL_TO_USER1,
      process.env.GMAIL_TO_USER2,
      process.env.GMAIL_TO_USER3,
    ].filter((email): email is string => !!email);
  }

  // One email per recipient, so recipients don't see each other's addresses
  async sendToEach(recipients: string[], subject: string, html: string) {
    for (const to of recipients) {
      await this.transporter.sendMail({
        from: process.env.GMAIL_USER,
        to,
        subject,
        html,
      });
    }
  }
}
