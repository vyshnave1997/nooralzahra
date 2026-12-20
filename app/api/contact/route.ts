import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { saveLead } from '@/lib/crm';

export async function POST(req: Request) {
  try {
    const { name, email, phone, message, service, date, time, clinic, form } = await req.json();

    // The contact form also sends a clinic, so the enquiry reaches that branch in the CRM.
    const isBooking = form !== 'contact' && !!(service || date || time || clinic);

    // Validate the input
    if (!name || (!email && !phone)) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // 1. Save the enquiry in the CRM (MongoDB), so it is never lost even if email fails.
    let saved = false;
    try {
      const result = await saveLead({
        source: isBooking ? 'booking' : 'contact',
        name, phone, email, clinic, service, date, time, message,
        page: req.headers.get('referer') || '',
      });
      saved = result.saved;
      if (!result.saved) console.warn('[crm] Enquiry not saved:', result.reason);
    } catch (e) {
      console.error('[crm] Saving the enquiry failed:', e);
    }

    // 2. Email the clinic (skipped when SMTP isn't configured).
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return saved
        ? NextResponse.json({ message: 'Saved' }, { status: 200 })
        : NextResponse.json({ message: 'Could not save your request' }, { status: 500 });
    }

    // Configure Nodemailer transporter
    // These environment variables need to be set in your .env.local file
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com', // fallback to gmail
      port: Number(process.env.SMTP_PORT) || 465, // usually 465 for secure, 587 for TLS
      secure: process.env.SMTP_SECURE === 'true' || true, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const subjectTitle = isBooking ? `New Booking Request from ${name}` : `New Contact Form Submission from ${name}`;

    // Email content
    const mailOptions = {
      from: `"${name}" <${process.env.SMTP_USER}>`, // Send from the authenticated user
      replyTo: email, // Set the sender's email as the reply-to address
      to: process.env.CONTACT_EMAIL || 'care@nooralzahra.com', // Who should receive this email
      subject: subjectTitle,
      text: `
        Name: ${name}
        Email: ${email}
        Phone: ${phone || 'N/A'}
        ${clinic ? `Clinic: ${clinic}\n` : ''}${service ? `Service: ${service}\n` : ''}${date ? `Date: ${date}\n` : ''}${time ? `Time: ${time}\n` : ''}
        Message:
        ${message || 'N/A'}
      `,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7f6; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
            .header { background-color: ${isBooking ? '#007bff' : '#0b52a1'}; color: #ffffff; padding: 30px 20px; text-align: center; }
            .header h2 { margin: 0; font-size: 24px; font-weight: 600; letter-spacing: 0.5px; }
            .content { padding: 30px; color: #333333; line-height: 1.6; }
            .detail-row { display: flex; border-bottom: 1px solid #eeeeee; padding: 12px 0; }
            .detail-label { font-weight: 600; color: #555555; width: 120px; flex-shrink: 0; }
            .detail-value { color: #111111; font-weight: 500; }
            .message-box { background-color: #f9fbff; border-left: 4px solid #0b52a1; padding: 15px; margin-top: 20px; border-radius: 4px; }
            .message-text { margin: 0; white-space: pre-wrap; font-style: italic; color: #444444; }
            .footer { background-color: #f1f1f1; padding: 15px; text-align: center; font-size: 12px; color: #888888; }
            .badge { display: inline-block; background-color: ${isBooking ? '#e7f3ff' : '#e6f0fa'}; color: ${isBooking ? '#007bff' : '#0b52a1'}; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 1px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header" style="background-color: ${isBooking ? '#007bff' : '#0b52a1'};">
              <div class="badge" style="background-color: ${isBooking ? '#e7f3ff' : '#e6f0fa'}; color: ${isBooking ? '#007bff' : '#0b52a1'};">${isBooking ? 'Appointment Request' : 'General Inquiry'}</div>
              <h2>${isBooking ? 'New Booking Request' : 'New Contact Submission'}</h2>
            </div>
            <div class="content">
              <p style="margin-top: 0; font-size: 15px;">You have received a new ${isBooking ? 'booking request' : 'message'} from the Noor Alzahra Clinic website. Here are the details:</p>
              
              <div class="detail-row">
                <span class="detail-label">Name:</span>
                <span class="detail-value">${name}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Email:</span>
                <span class="detail-value"><a href="mailto:${email}" style="color: #0b52a1; text-decoration: none;">${email}</a></span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Phone:</span>
                <span class="detail-value">${phone || 'N/A'}</span>
              </div>

              ${clinic ? `
              <div class="detail-row">
                <span class="detail-label">Clinic:</span>
                <span class="detail-value">${clinic}</span>
              </div>` : ''}

              ${service ? `
              <div class="detail-row">
                <span class="detail-label">Service:</span>
                <span class="detail-value" style="color: #0b52a1; font-weight: 600;">${service}</span>
              </div>` : ''}

              ${date ? `
              <div class="detail-row">
                <span class="detail-label">Date:</span>
                <span class="detail-value">${date}</span>
              </div>` : ''}

              ${time ? `
              <div class="detail-row">
                <span class="detail-label">Time:</span>
                <span class="detail-value">${time}</span>
              </div>` : ''}

              ${message ? `
              <div style="margin-top: 25px;">
                <span class="detail-label">Additional Notes/Message:</span>
                <div class="message-box">
                  <p class="message-text">${message.replace(/\n/g, '<br/>')}</p>
                </div>
              </div>` : ''}
              
            </div>
            <div class="footer">
              This email was generated automatically from the Noor Alzahra Dental Clinic website form.
            </div>
          </div>
        </body>
        </html>
      `,
    };

    // Send the email. If it fails but the enquiry is in the CRM, the visitor still gets a success message.
    try {
      await transporter.sendMail(mailOptions);
    } catch (mailError) {
      if (!saved) throw mailError;
      console.error('Email failed, enquiry saved in the CRM:', mailError);
    }

    return NextResponse.json({ message: 'Email sent successfully' }, { status: 200 });
  } catch (error: any) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { message: 'Failed to send email', error: error.message },
      { status: 500 }
    );
  }
}
