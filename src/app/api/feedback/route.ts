import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, isAnonymous, category, comments } = body;

    if (!comments) {
      return NextResponse.json({ error: 'Comments field is required.' }, { status: 400 });
    }

    const feedbackSender = isAnonymous ? 'Anonymous User' : email || 'Anonymous User';
    
    // Check if SMTP environment variables are configured
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const recipient = process.env.SMTP_TO || user || 'louiegene.donato@deped.gov.ph';

    // Construct email details
    const mailOptions = {
      from: process.env.SMTP_FROM || '"ILAW Feedback System" <noreply@deped.gov.ph>',
      to: recipient,
      replyTo: isAnonymous ? undefined : email || undefined,
      subject: `[ILAW Planner Feedback] New ${category} from ${isAnonymous ? 'Anonymous' : email}`,
      text: `
Category: ${category}
Submitted By: ${feedbackSender}
Date: ${new Date().toLocaleString()}

Comments:
${comments}
      `,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #1E7E34; border-bottom: 2px solid #1E7E34; padding-bottom: 8px; margin-top: 0;">ILAW Lesson Planner Feedback</h2>
          <p><strong>Category:</strong> <span style="background-color: #f7fafc; padding: 2px 6px; border-radius: 4px; border: 1px solid #edf2f7; font-weight: bold; text-transform: uppercase;">${category}</span></p>
          <p><strong>Submitted By:</strong> ${isAnonymous ? '<em style="color:#718096;">Anonymous</em>' : `<a href="mailto:${email}">${email}</a>`}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="white-space: pre-wrap; font-size: 11pt; line-height: 1.6; color: #2d3748;">${comments}</p>
        </div>
      `
    };

    if (host && port && user && pass) {
      const transporter = nodemailer.createTransport({
        host,
        port: parseInt(port),
        secure: parseInt(port) === 465,
        auth: { user, pass }
      });
      await transporter.sendMail(mailOptions);
      console.log(`Feedback email successfully dispatched via SMTP to louiegene.donato@deped.gov.ph`);
      return NextResponse.json({ success: true, message: 'Feedback/Comment sent successfully!' });
    } else {
      // Graceful fallback
      console.log('--- OFFLINE FEEDBACK RECEIVED ---');
      console.log(`From: ${feedbackSender}`);
      console.log(`Category: ${category}`);
      console.log(`Comments: ${comments}`);
      console.log('---------------------------------');
      return NextResponse.json({ 
        success: true, 
        message: 'Feedback logged to server console. To send live emails, configure SMTP credentials in .env.local.' 
      });
    }
  } catch (err: any) {
    console.error('Feedback submission failed:', err);
    return NextResponse.json({ error: `Internal Server Error: ${err.message}` }, { status: 500 });
  }
}
