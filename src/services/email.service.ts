import nodemailer from 'nodemailer';
import { emailTemplates, EmailTemplateResponse } from '@/utils/emailTemplates';

let transporter: nodemailer.Transporter | null = null;

// Function to initialize the email transporter
const initializeTransporter = async (): Promise<void> => {
  try {
    let auth: { user: string; pass: string };

    if (process.env.NODE_ENV === 'development' || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('Using test email account');
      const testAccount = await nodemailer.createTestAccount();
      auth = {
        user: testAccount.user,
        pass: testAccount.pass
      };
    } else {
      auth = {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      };
    }

    const transport = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
      port: parseInt(process.env.EMAIL_PORT || '587', 10),
      secure: process.env.EMAIL_SECURE === 'true',
      auth,
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === 'production'
      }
    });

    // Verify the connection configuration
    await transport.verify();
    console.log('Email server is ready to send messages');
    transporter = transport;
  } catch (error) {
    console.error('Failed to create email transporter:', error);
    throw error;
  }
};

// Initialize the transporter when the module is loaded
initializeTransporter().catch(console.error);

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  from?: string;
  text?: string;
}

export const sendEmail = async ({
  to,
  subject,
  html,
  from = process.env.EMAIL_FROM || 'noreply@car-rental-app.com',
  text
}: SendEmailParams): Promise<any> => {
  if (!transporter) {
    await initializeTransporter();
  }

  if (!transporter) {
    throw new Error('Email transporter not initialized');
  }

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text: text || subject, // Fallback to subject if no text provided
      html
    });

    console.log('Message sent: %s', info.messageId);
    if (process.env.NODE_ENV !== 'production') {
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: process.env.NODE_ENV !== 'production' ? nodemailer.getTestMessageUrl(info) : undefined
    };
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
};

export const sendTemplatedEmail = async <T extends keyof typeof emailTemplates>(
  templateName: T,
  to: string,
  ...params: Parameters<typeof emailTemplates[T]>
): Promise<any> => {
  const template = emailTemplates[templateName];
  if (!template) {
    throw new Error(`Template ${String(templateName)} not found`);
  }
  // Use type assertion to tell TypeScript that params is the correct type
  const { subject, html } = (template as (...args: any[]) => EmailTemplateResponse)(...params);

  return sendEmail({
    to,
    subject,
    html
  });
};

// Helper functions for common email types
export const sendVerificationEmail = async (to: string, token: string, username: string = 'User', time: string = '24 hours') => {
  const verificationLink = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  return sendTemplatedEmail('verificationEmail', to, username, verificationLink, time);
};

export const sendPasswordResetEmail = async (to: string, token: string, username: string = 'User', time: string = '1 hour') => {
  const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  return sendTemplatedEmail('passwordResetEmail', to, username, resetLink, time);
};

export const sendWelcomeEmail = async (to: string, name: string) => {
  return sendTemplatedEmail('welcomeEmail', to, name);
};

export const sendBookingConfirmationEmail = async (to: string, username: string, bookingDetails: any) => {
  return sendTemplatedEmail('bookingConfirmation', to, username, bookingDetails);
};

export const sendNotificationEmail = async (to: string, title: string, message: string, options: any = {}) => {
  return sendTemplatedEmail('notification', to, title, message, options);
};

export default {
  sendEmail,
  sendTemplatedEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendBookingConfirmationEmail,
  sendNotificationEmail
};