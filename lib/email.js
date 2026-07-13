import nodemailer from 'nodemailer';

const gmailUser = process.env.GMAIL_USER;
const gmailPassword = process.env.GMAIL_APP_PASSWORD;
const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@example.com';

const isEmailConfigured = gmailUser && gmailPassword && 
                           gmailUser !== 'your-email@gmail.com' && 
                           gmailPassword !== 'xxxx_xxxx_xxxx_xxxx';

// Create nodemailer transporter if configured
let transporter = null;
if (isEmailConfigured) {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailPassword,
    },
  });
}

/**
 * Sends a notification email to the Admin/Business and a confirmation email to the Client.
 */
export async function sendInquiryEmails({ ClientName, ClientEmail, Message, ProductName, InquiryId }) {
  console.log(`✉️ Processing inquiry notification emails for Inquiry ID: ${InquiryId}`);

  const adminSubject = `🚨 New Airtable Inquiry: ${ProductName} from ${ClientName}`;
  const adminHtml = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #eaeaea; border-radius: 12px; background-color: #ffffff;">
      <h2 style="color: #6366f1; font-weight: 700; margin-top: 0; font-size: 24px; border-bottom: 2px solid #f3f4f6; padding-bottom: 12px;">New Inquiry Received</h2>
      <p style="font-size: 16px; color: #374151; line-height: 1.5;">A new service inquiry has been logged in Airtable for product <strong>${ProductName}</strong>.</p>
      
      <table style="width: 100%; margin: 20px 0; border-collapse: collapse; background-color: #f9fafb; border-radius: 8px; overflow: hidden;">
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #4b5563; width: 140px;">Client Name</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #f3f4f6; color: #1f2937;">${ClientName}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #4b5563;">Client Email</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #f3f4f6; color: #1f2937;"><a href="mailto:${ClientEmail}" style="color: #4f46e5; text-decoration: none;">${ClientEmail}</a></td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: #4b5563;">Product Intersect</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #f3f4f6; color: #1f2937; font-weight: 600;">${ProductName}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; font-weight: bold; color: #4b5563; vertical-align: top;">Message</td>
          <td style="padding: 12px 16px; color: #1f2937; line-height: 1.5; white-space: pre-wrap;">${Message}</td>
        </tr>
      </table>
      
      <div style="margin-top: 24px; text-align: center;">
        <a href="http://localhost:3000/admin" style="display: inline-block; padding: 12px 24px; background-color: #6366f1; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; box-shadow: 0 4px 6px rgba(99, 102, 241, 0.2);">Manage in Admin Dashboard</a>
      </div>
      
      <p style="font-size: 12px; color: #9ca3af; margin-top: 30px; text-align: center; border-top: 1px solid #f3f4f6; padding-top: 16px;">This inquiry was stored in Airtable Base and forwarded via Gmail SMTP integration.</p>
    </div>
  `;

  const clientSubject = `We've received your inquiry: ${ProductName}`;
  const clientHtml = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #eaeaea; border-radius: 12px; background-color: #ffffff;">
      <div style="text-align: center; padding-bottom: 16px;">
        <span style="font-size: 40px;">👋</span>
      </div>
      <h2 style="color: #1f2937; font-weight: 700; text-align: center; margin-top: 0;">Hi ${ClientName}, thanks for reaching out!</h2>
      <p style="font-size: 16px; color: #4b5563; line-height: 1.6; text-align: center;">
        We have received your service request for the <strong>${ProductName}</strong>. Our team is already looking into your request and will get back to you shortly.
      </p>
      
      <div style="background-color: #f9fafb; border-radius: 8px; padding: 16px; margin: 24px 0; border: 1px dashed #e5e7eb;">
        <h4 style="margin-top: 0; color: #374151; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em;">Your Message Summary:</h4>
        <p style="color: #4b5563; font-style: italic; line-height: 1.5; margin-bottom: 0; white-space: pre-wrap;">"${Message}"</p>
      </div>
      
      <p style="font-size: 14px; color: #6b7280; text-align: center; line-height: 1.5;">
        You can reply directly to this email if you have any additional questions or context to add in the meantime.
      </p>
      
      <p style="font-size: 14px; font-weight: 600; color: #374151; margin-top: 24px; text-align: center;">
        Best regards,<br>
        <span style="color: #6366f1;">The Product Team</span>
      </p>
    </div>
  `;

  if (isEmailConfigured && transporter) {
    try {
      // 1. Send email to Admin
      await transporter.sendMail({
        from: `"${ClientName} via Airtable" <${gmailUser}>`,
        to: adminEmail,
        replyTo: ClientEmail,
        subject: adminSubject,
        html: adminHtml,
      });
      console.log(`✅ Admin alert email sent to: ${adminEmail}`);

      // 2. Send email to Client
      await transporter.sendMail({
        from: `"The Product Team" <${gmailUser}>`,
        to: ClientEmail,
        subject: clientSubject,
        html: clientHtml,
      });
      console.log(`✅ Client confirmation email sent to: ${ClientEmail}`);
      
      return { success: true, mode: 'live' };
    } catch (err) {
      console.error('❌ Failed to send emails via Gmail SMTP:', err);
      // Even if SMTP fails, return success to let the user know Airtable write succeeded
      return { success: false, error: err.message, mode: 'failed' };
    }
  } else {
    // Mock Mode Output
    console.log(`
--- [MOCK EMAIL SIMULATOR] ---
FROM: Airtable Automator
TO: (Admin) ${adminEmail}
REPLY-TO: ${ClientEmail}
SUBJECT: ${adminSubject}
BODY: (HTML generated successfully for business owner. Action link: http://localhost:3000/admin)

FROM: The Product Team
TO: (Client) ${ClientEmail}
SUBJECT: ${clientSubject}
BODY: (HTML generated successfully for client greeting.)
------------------------------
⚠️ Gmail credentials are not configured in .env.local. Emails simulated in logs above.
`);
    return { success: true, mode: 'mocked' };
  }
}
