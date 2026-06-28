const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

try {
  const envPath = path.resolve(__dirname, '../.env.local');
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.slice(1, -1);
      }
      process.env[key] = value.trim();
    }
  });
} catch (e) {
  console.log('Failed to read .env.local file:', e.message);
}

async function main() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || `"ILAW Feedback System" <${user}>`;

  console.log('Testing SMTP connection with settings:');
  console.log(`Host: ${host}`);
  console.log(`Port: ${port}`);
  console.log(`User: ${user}`);
  console.log(`Pass length: ${pass ? pass.length : 0} chars`);

  if (!host || !port || !user || !pass) {
    console.error('Error: Missing SMTP settings in .env.local');
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    host,
    port: parseInt(port),
    secure: parseInt(port) === 465,
    auth: { user, pass }
  });

  try {
    console.log('Verifying SMTP connection...');
    await transporter.verify();
    console.log('SMTP connection verified successfully!');

    console.log('Sending test email to louiegene.donato@deped.gov.ph...');
    const info = await transporter.sendMail({
      from,
      to: 'louiegene.donato@deped.gov.ph',
      subject: '[ILAW Planner Feedback] SMTP Integration Test',
      text: 'This is a test email confirming that SMTP is working properly on the DepEd Limay SHS Portal!',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; border: 1px solid #1E7E34; border-radius: 8px;">
          <h2 style="color: #1E7E34; border-bottom: 2px solid #1E7E34; padding-bottom: 8px; margin-top: 0;">SMTP Connection Verified!</h2>
          <p>This test email confirms that your SMTP configurations are 100% correct and the feedback widget is ready to send live emails.</p>
          <p><strong>Mail Server:</strong> ${host}:${port}</p>
          <p><strong>Authenticated User:</strong> ${user}</p>
          <p style="margin-top: 20px; font-size: 10px; color: #a0aec0; text-align: center;">ILAW Planner Studio</p>
        </div>
      `
    });

    console.log(`Test email dispatched successfully! Message ID: ${info.messageId}`);
  } catch (err) {
    console.error('SMTP test failed:', err);
    process.exit(1);
  }
}

main();
