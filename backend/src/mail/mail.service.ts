import { Injectable, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class MailService {
    private apiKey = process.env.BREVO_KEY || '';
    private senderEmail = 'jwan8424@gmail.com';
    private senderName = 'Eventzzz';

    async sendTicketEmail(toEmail: string, userName: string, eventName: string, ticketId: string) {
        const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${ticketId}`;

        const htmlContent = `
      <h1>Registration Confirmed!</h1>
      <p>Hi ${userName},</p>
      <p>You are officially registered for <strong>${eventName}</strong>.</p>
      <p>Here is your Ticket ID: <strong>${ticketId}</strong></p>
      <br />
      <p><strong>Scan this QR Code at the entrance:</strong></p>
      <img src="${qrCodeUrl}" alt="Ticket QR Code" />
      <br />
      <p>See you there!<br/>The Eventzzz</p>
    `;

        await this.sendEmail(toEmail, `Ticket: ${eventName}`, htmlContent);
    }

    async sendAnnouncement(bccList: string[], subject: string, message: string, eventName: string) {
        if (bccList.length === 0) return;

        const htmlContent = `
      <h2>Update regarding ${eventName}</h2>
      <p>${message}</p>
      <hr />
      <p>Best regards,<br/>Eventzz</p>
    `;

        const data = {
            sender: { name: this.senderName, email: this.senderEmail },
            to: [{ email: this.senderEmail }],
            bcc: bccList.map(email => ({ email })),
            subject: `[Update] ${eventName}: ${subject}`,
            htmlContent: htmlContent,
        };

        try {
            await axios.post('https://api.brevo.com/v3/smtp/email', data, {
                headers: {
                    'api-key': this.apiKey,
                    'Content-Type': 'application/json',
                },
            });
            console.log('Announcement sent successfully');
        } catch (error) {
            console.error('Brevo Error:', error.response?.data || error.message);
            throw new InternalServerErrorException('Failed to send email blast');
        }
    }

    private async sendEmail(to: string, subject: string, html: string) {
        const data = {
            sender: { name: this.senderName, email: this.senderEmail },
            to: [{ email: to }],
            subject: subject,
            htmlContent: html,
        };

        try {
            await axios.post('https://api.brevo.com/v3/smtp/email', data, {
                headers: {
                    'api-key': this.apiKey,
                    'Content-Type': 'application/json',
                },
            });
        } catch (error) {
            console.error('Brevo Error:', error.response?.data || error.message);
        }
    }
}