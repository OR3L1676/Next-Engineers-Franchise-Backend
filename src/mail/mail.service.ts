import { Injectable } from '@nestjs/common';
import { CreateMailDto } from './dto/create-mail.dto';
import { UpdateMailDto } from './dto/update-mail.dto';
import * as nodemailer from 'nodemailer';
@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'Gmail',
      // host: process.env.MAIL_HOST,
      // port: Number(process.env.MAIL_PORT),
      // secure: false, // true for 465, false for 587
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASSWORD,
      },
    });
  }
  async postMail(postMailDto: CreateMailDto) {
    const customers = [
      'orelush555@gmail.com',
      'Nextengineers@gmail.com',
      'nextengi.office@gmail.com',
    ];

    customers.map(async (customer) => {
      await this.transporter.sendMail({
        from: 'next.engineers.post@gmail.com', // Sender address
        to: customer, // List of recipients
        subject: 'יצירת קשר - מהנדסי הדור הבא', // Subject line
        html: `
              <div style="direction: rtl; font-family: Arial, sans-serif; color: #333; background-color: #f9f9f9; padding: 20px; border-radius: 10px; border: 1px solid #ddd;">
                  <h2 style="color: #4CAF50; text-align: center;">יצירת קשר חדש - מהנדסי הדור הבא</h2>
                  <p>הודעה חדשה מהאתר נקלטה בהצלחה:</p>
                  <table style="width: 100%; margin: 20px 0; border-collapse: collapse;">
                      <tr>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">שם פרטי:</td>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${postMailDto.firstName}</td>
                      </tr>
                      <tr>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">שם משפחה:</td>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${postMailDto.lastName}</td>
                      </tr>
                      <tr>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">טלפון:</td>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${postMailDto.phone}</td>
                      </tr>
                      <tr>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">מייל:</td>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${postMailDto.email}</td>
                      </tr>
                      <tr>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">כתובת מגורים:</td>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${postMailDto.address}</td>
                      </tr>
                      <tr>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">הודעה:</td>
                          <td style="padding: 10px; border-bottom: 1px solid #ddd;">${postMailDto.message}</td>
                      </tr>
                  </table>
                  <p style="text-align: center; color: #999;">© כל הזכויות שמורות למהנדסי הדור הבא</p>
              </div>
              `,
      });
    });
  }

  // findAll() {
  //   return `This action returns all mail`;
  // }

  // findOne(id: number) {
  //   return `This action returns a #${id} mail`;
  // }

  // update(id: number, updateMailDto: UpdateMailDto) {
  //   return `This action updates a #${id} mail`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} mail`;
  // }
}
