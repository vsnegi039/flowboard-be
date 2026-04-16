import sgMail from '@sendgrid/mail';
import { env } from '../config/env';

export class SendGridEmail {
  constructor(apiKey: string) {
    sgMail.setApiKey(apiKey);
  }

  async sendSimpleMail({
    to,
    subject,
    html,
    text,
  }: {
    to: string | string[];
    subject: string;
    html?: string;
    text?: string;
  }) {
    try {
      if (!env.fromEmail) {
        throw new Error('SMTP_FROM_EMAIL is required to send email');
      }

      const msg: sgMail.MailDataRequired = {
        to,
        from: {
          email: env.fromEmail,
          name: process.env.SENDGRID_FROM_NAME || 'AI-JAST',
        },
        subject,
        content: [
          {
            type: 'text/html',
            value: html || text || '',
          },
        ],
      };

      const [response] = await sgMail.send(msg);

      return {
        success: true,
        status: response.statusCode,
      };
    } catch (error: any) {
      console.error('SendGrid Error:', error?.response?.body || error.message);
      return { success: false, error };
    }
  }
}
