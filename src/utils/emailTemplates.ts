/**
 * Email Template Generator
 * Provides consistent email templates for different types of emails
 */

interface EmailTemplateResponse {
  subject: string;
  html: string;
}

interface EmailTemplates {
  verificationEmail: (username: string, verificationLink: string, time: string) => EmailTemplateResponse;
  passwordResetEmail: (username: string, resetLink: string, time: string) => EmailTemplateResponse;
  bookingConfirmation: (username: string, bookingDetails: any) => EmailTemplateResponse;
  notification: (title: string, message: string, options?: any) => EmailTemplateResponse;
  welcomeEmail: (name: string) => EmailTemplateResponse;
}

export const emailTemplates: EmailTemplates = {
  /**
   * Email verification template
   * @param username - User's name
   * @param verificationLink - Verification URL
   * @param time - Time until verification link expires
   * @returns Email content with subject and HTML body
   */
  verificationEmail: (username: string, verificationLink: string, time: string): EmailTemplateResponse => ({
    subject: 'Verify Your Email Address',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2c3e50;">Welcome to Car Rental App, ${username}!</h2>
        <p>Thank you for registering. Please verify your email address to complete your registration.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationLink}" 
             style="background-color: #3498db; 
                    color: white; 
                    padding: 12px 24px; 
                    text-decoration: none; 
                    border-radius: 4px;
                    font-weight: bold;
                    display: inline-block;">
            Verify Email
          </a>
        </div>
        <p>Or copy and paste this link in your browser:</p>
        <p style="word-break: break-all;">${verificationLink}</p>
        <p>This link will expire in ${time}.</p>
        <p>If you didn't create an account, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #7f8c8d;">
          © ${new Date().getFullYear()} Car Rental App. All rights reserved.
        </p>
      </div>
    `
  }),

  /**
   * Password reset email template
   * @param username - User's name
   * @param resetLink - Password reset URL
   * @param time - Time until reset link expires
   * @returns Email content with subject and HTML body
   */
  passwordResetEmail: (username: string, resetLink: string, time: string): EmailTemplateResponse => ({
    subject: 'Reset Your Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2c3e50;">Password Reset Request</h2>
        <p>Hello ${username},</p>
        <p>We received a request to reset your password. Click the button below to set a new password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" 
             style="background-color: #3498db; 
                    color: white; 
                    padding: 12px 24px; 
                    text-decoration: none; 
                    border-radius: 4px;
                    font-weight: bold;
                    display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>Or copy and paste this link in your browser:</p>
        <p style="word-break: break-all;">${resetLink}</p>
        <p>This link will expire in ${time}.</p>
        <p>If you didn't request a password reset, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #7f8c8d;">
          © ${new Date().getFullYear()} Car Rental App. All rights reserved.
        </p>
      </div>
    `
  }),

  /**
   * Booking confirmation email template
   * @param username - User's name
   * @param bookingDetails - Booking details
   * @returns Email content with subject and HTML body
   */
  bookingConfirmation: (username: string, bookingDetails: any): EmailTemplateResponse => {
    // Format booking details as needed
    const formattedDetails = JSON.stringify(bookingDetails, null, 2);
    
    return {
      subject: 'Your Booking Confirmation',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2c3e50;">Booking Confirmed!</h2>
          <p>Hello ${username},</p>
          <p>Your booking has been confirmed. Here are your booking details:</p>
          <pre style="background: #f5f5f5; padding: 15px; border-radius: 4px; overflow-x: auto;">
            ${formattedDetails}
          </pre>
          <p>Thank you for choosing our service!</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 12px; color: #7f8c8d;">
            © ${new Date().getFullYear()} Car Rental App. All rights reserved.
          </p>
        </div>
      `
    };
  },

  /**
   * Generic notification email template
   * @param title - Notification title
   * @param message - Notification message
   * @param options - Additional options (optional)
   * @returns Email content with subject and HTML body
   */
  notification: (title: string, message: string, options: any = {}): EmailTemplateResponse => ({
    subject: title,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2c3e50;">${title}</h2>
        <div style="line-height: 1.6;">
          ${message}
        </div>
        ${options.footer ? `<p>${options.footer}</p>` : ''}
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #7f8c8d;">
          © ${new Date().getFullYear()} Car Rental App. All rights reserved.
        </p>
      </div>
    `
  }),

  /**
   * Welcome email template
   * @param name - User's name
   * @returns Email content with subject and HTML body
   */
  welcomeEmail: (name: string): EmailTemplateResponse => ({
    subject: 'Welcome to Car Rental App!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2c3e50;">Welcome to Car Rental App, ${name}!</h2>
        <p>Thank you for joining our community. We're excited to have you on board!</p>
        <p>Get started by exploring our collection of vehicles and make your first booking.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.CLIENT_URL || '#'}" 
             style="background-color: #3498db; 
                    color: white; 
                    padding: 12px 24px; 
                    text-decoration: none; 
                    border-radius: 4px;
                    font-weight: bold;
                    display: inline-block;">
            Explore Vehicles
          </a>
        </div>
        <p>If you have any questions, feel free to reply to this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #7f8c8d;">
          © ${new Date().getFullYear()} Car Rental App. All rights reserved.
        </p>
      </div>
    `
  })
};

export type { EmailTemplateResponse, EmailTemplates };
