import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { CreateMailDto } from './dto/create-mail.dto';
import { SitesService } from '../sites/sites.service';

// Case-insensitive; keeps the first spelling of each address
const uniqueEmails = (emails: string[]) => {
  const seen = new Set<string>();
  return emails.filter((email) => {
    const key = email.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// Where the form was sent from: 'ro/brasov', 'ro' or 'global'
const siteLabel = ({ country, franchise }: CreateMailDto) =>
  country
    ? [country, franchise].filter(Boolean).join('/').toLowerCase()
    : 'global';

@Injectable()
export class MailService {
  private transporter;

  constructor(private readonly sitesService: SitesService) {
    this.transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASSWORD,
      },
    });
  }

  async createMail(body: CreateMailDto) {
    // The site's own recipients (contactEmail + additionalEmails; a franchise
    // without any falls back to its country) plus HQ, which gets every lead
    const siteRecipients = await this.sitesService.getContactRecipients(
      body.country,
      body.franchise,
    );
    const hqRecipients = [
      process.env.GMAIL_TO_USER1,
      process.env.GMAIL_TO_USER2,
      process.env.GMAIL_TO_USER3,
    ].filter((email): email is string => !!email);
    const recipients = uniqueEmails([...siteRecipients, ...hqRecipients]);
    const site = siteLabel(body);

    const htmlContent = `
      <div style="
        direction: rtl;
        font-family: Arial, sans-serif;
        color: #333;
        background-color: #f9f9f9;
        padding: 20px;
        border-radius: 10px;
        border: 1px solid #ddd;
      ">
        <h2 style="color: #4CAF50; text-align: center;">
          יצירת קשר חדש - מהנדסי הדור הבא
        </h2>

        <p>הודעה חדשה מהאתר נקלטה בהצלחה:</p>

        <table style="width: 100%; margin: 20px 0; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">
              אתר:
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;" dir="ltr">
              ${site}
            </td>
          </tr>

          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">
              שם פרטי:
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;">
              ${body.firstName || ''}
            </td>
          </tr>

          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">
              שם משפחה:
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;">
              ${body.lastName || ''}
            </td>
          </tr>

          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">
              טלפון:
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;">
              ${body.phone || ''}
            </td>
          </tr>

          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">
              מייל:
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;">
              ${body.email || ''}
            </td>
          </tr>

          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">
              כתובת מגורים:
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;">
              ${body.address || ''}
            </td>
          </tr>

          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">
              הודעה:
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;">
              ${body.message || ''}
            </td>
          </tr>
        </table>

        <p style="text-align: center; color: #999;">
          © כל הזכויות שמורות למהנדסי הדור הבא
        </p>
      </div>
    `;

    try {
      for (const to of recipients) {
        await this.transporter.sendMail({
          from: process.env.GMAIL_USER,
          to,
          subject: `יצירת קשר - מהנדסי הדור הבא (${site})`,
          html: htmlContent,
        });
      }

      return {
        success: true,
        message: 'Email sent successfully',
      };
    } catch (error) {
      console.error('Failed to send email:', error);

      throw new InternalServerErrorException('Failed to send email');
    }
  }
}

// import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import * as nodemailer from 'nodemailer';
// import { Mail } from './entities/mail.entity';
// import { CreateMailDto } from './dto/create-mail.dto';

// @Injectable()
// export class MailService {
//   private transporter;

//   constructor(
//     @InjectRepository(Mail)
//     private mailRepository: Repository<Mail>,
//   ) {
//     this.transporter = nodemailer.createTransport({
//       service: 'Gmail',
//       auth: {
//         user: process.env.VITE_GMAIL_USER,
//         pass: process.env.VITE_GMAIL_PASSWORD,
//       },
//     });
//   }

//   async createMail(body: CreateMailDto) {
//     const mail = this.mailRepository.create(body);
//     // const savedMail = await this.mailRepository.save(mail); // i dont need to return the saved mail yet, just send the email

//     const recipients = [
//       process.env.VITE_GMAIL_TO_USER1,
//       process.env.VITE_GMAIL_TO_USER2,
//       process.env.VITE_GMAIL_TO_USER3,
//     ];

//     const htmlContent = `
//       <div style="direction: rtl; font-family: Arial, sans-serif; color: #333; background-color: #f9f9f9; padding: 20px; border-radius: 10px; border: 1px solid #ddd;">
//           <h2 style="color: #4CAF50; text-align: center;">יצירת קשר חדש - מהנדסי הדור הבא</h2>
//           <p>הודעה חדשה מהאתר נקלטה בהצלחה:</p>
//           <table style="width: 100%; margin: 20px 0; border-collapse: collapse;">
//               <tr><td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">שם פרטי:</td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${mail.firstName || ''}</td></tr>
//               <tr><td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">שם משפחה:</td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${mail.lastName || ''}</td></tr>
//               <tr><td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">טלפון:</td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${mail.phone}</td></tr>
//               <tr><td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">מייל:</td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${mail.email}</td></tr>
//               <tr><td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">כתובת מגורים:</td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${mail.address || ''}</td></tr>
//               <tr><td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold;">הודעה:</td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${mail.message || ''}</td></tr>
//           </table>
//           <p style="text-align: center; color: #999;">© כל הזכויות שמורות למהנדסי הדור הבא</p>
//       </div>`;

//     for (const to of recipients) {
//       await this.transporter.sendMail({
//         from: process.env.VITE_GMAIL_USER,
//         to,
//         subject: 'יצירת קשר - מהנדסי הדור הבא',
//         html: htmlContent,
//       });
//     }
//     // return savedMail; // i dont need to return the saved mail yet, just send the email
//   }

//   async getAllForms() {
//     return this.mailRepository.find();
//   }

//   async getFormById(id: string) {
//     const form = await this.mailRepository.findOne({ where: { id } });
//     if (!form)
//       throw new HttpException(
//         'Form with the given ID was not found',
//         HttpStatus.NOT_FOUND,
//       );
//     return form;
//   }
// }
