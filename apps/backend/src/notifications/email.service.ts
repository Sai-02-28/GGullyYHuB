import { Injectable, Logger } from '@nestjs/common';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger('EmailService');

  async send(payload: EmailPayload): Promise<void> {
    const provider = (process.env.EMAIL_PROVIDER || 'mock').toLowerCase();
    if (provider === 'smtp') {
      try {
        // lazy-require so app doesn't crash if dependency missing
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
          secure: process.env.SMTP_SECURE === 'true',
          auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
        });
        await transporter.sendMail({ from: process.env.SMTP_FROM || 'noreply@gullyhub.com', to: payload.to, subject: payload.subject, html: payload.html });
        this.logger.log(`Email sent to ${payload.to} via SMTP provider`);
        return;
      } catch (err) {
        this.logger.warn('SMTP send failed or nodemailer not installed — falling back to mock. ' + (err && err.message ? err.message : ''));
      }
    }

    // Mock / console fallback
    this.logger.log(`\n📧 ═══════════════════════════════════════`);
    this.logger.log(`   TO:      ${payload.to}`);
    this.logger.log(`   SUBJECT: ${payload.subject}`);
    this.logger.log(`   (Mock mode — set EMAIL_PROVIDER=smtp and configure SMTP_HOST/SMTP_USER/SMTP_PASS to send real emails)`);
    this.logger.log(`════════════════════════════════════════\n`);
  }

  // ── Template: Manufacturer Approved ──────────────────────────────────────
  manufacturerApproved(opts: { to: string; manufacturerName: string; companyName: string; loginLink: string }): EmailPayload {
    return {
      to: opts.to,
      subject: '🎉 Your GullyHub Profile is Now Live!',
      html: `
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;padding:0;background:#f1f5f9;font-family:'Helvetica Neue',Arial,sans-serif}
  .wrap{max-width:580px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08)}
  .header{background:linear-gradient(135deg,#3b82f6,#6366f1);padding:40px 40px 32px;text-align:center}
  .header h1{margin:0;color:#fff;font-size:24px;font-weight:700}
  .header p{margin:8px 0 0;color:rgba(255,255,255,.85);font-size:15px}
  .body{padding:36px 40px}
  .body p{color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px}
  .list{background:#f8fafc;border-radius:10px;padding:20px 24px;margin:20px 0}
  .list li{color:#374151;font-size:14px;padding:4px 0;list-style:none;display:flex;align-items:center;gap:8px}
  .list li::before{content:'✓';color:#10b981;font-weight:700;flex-shrink:0}
  .cta{display:block;text-align:center;margin:28px 0}
  .cta a{background:linear-gradient(135deg,#3b82f6,#6366f1);color:#fff;padding:14px 32px;border-radius:10px;text-decoration:none;font-size:15px;font-weight:600;display:inline-block}
  .footer{background:#f8fafc;padding:20px 40px;text-align:center;color:#9ca3af;font-size:13px}
</style></head><body>
<div class="wrap">
  <div class="header">
    <h1>⚡ GullyHub</h1>
    <p>Your Manufacturing Profile is Approved!</p>
  </div>
  <div class="body">
    <p>Dear <strong>${opts.manufacturerName}</strong>,</p>
    <p>Great news — your account for <strong>${opts.companyName}</strong> has been <strong>approved</strong> and is now live on GullyHub!</p>
    <p>Buyers across India can now discover your profile and send you enquiries. To maximise your visibility:</p>
    <div class="list">
      <ul>
        <li>Complete your company profile with all details</li>
        <li>Add your products &amp; services with photos</li>
        <li>List all your manufacturing capabilities</li>
        <li>Keep your contact details updated</li>
        <li>Respond to enquiries within 24 hours</li>
      </ul>
    </div>
    <div class="cta"><a href="${opts.loginLink}">Access Your Dashboard →</a></div>
    <p>We're here to help you grow your manufacturing business. If you have any questions, reply to this email.</p>
    <p>Best regards,<br><strong>Team GullyHub</strong></p>
  </div>
  <div class="footer">© 2024 GullyHub — India's Manufacturing Marketplace<br>
    <a href="https://gullyhub.com" style="color:#6366f1">gullyhub.com</a></div>
</div>
</body></html>`,
    };
  }

  // ── Template: New Enquiry to Manufacturer ─────────────────────────────────
  newEnquiryToManufacturer(opts: {
    to: string; manufacturerName: string;
    buyerName: string; buyerCompany: string; buyerEmail: string; buyerPhone: string;
    requirement: string; quantity: string; description: string;
    dashboardLink: string;
  }): EmailPayload {
    return {
      to: opts.to,
      subject: `📋 New Enquiry: ${opts.requirement} from ${opts.buyerCompany}`,
      html: `
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;padding:0;background:#f1f5f9;font-family:'Helvetica Neue',Arial,sans-serif}
  .wrap{max-width:580px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08)}
  .header{background:linear-gradient(135deg,#0f1629,#1e2a4a);padding:36px 40px;text-align:center}
  .header h1{margin:0;color:#fff;font-size:22px;font-weight:700}
  .header p{margin:8px 0 0;color:rgba(255,255,255,.7);font-size:14px}
  .body{padding:32px 40px}
  .body p{color:#374151;font-size:15px;line-height:1.7;margin:0 0 14px}
  .info-box{background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:20px 24px;margin:20px 0}
  .info-row{display:flex;gap:12px;padding:6px 0;border-bottom:1px solid #e0f2fe;font-size:14px;color:#374151}
  .info-row:last-child{border-bottom:none}
  .info-label{font-weight:600;width:120px;flex-shrink:0;color:#0369a1}
  .req-box{background:#f8fafc;border-radius:10px;padding:16px 20px;margin:16px 0;border-left:4px solid #6366f1}
  .req-box p{font-size:14px;color:#374151;line-height:1.6;margin:0}
  .cta{text-align:center;margin:28px 0}
  .cta a{background:linear-gradient(135deg,#3b82f6,#6366f1);color:#fff;padding:13px 28px;border-radius:10px;text-decoration:none;font-size:15px;font-weight:600;display:inline-block}
  .footer{background:#f8fafc;padding:18px 40px;text-align:center;color:#9ca3af;font-size:12px}
</style></head><body>
<div class="wrap">
  <div class="header">
    <h1>⚡ New Buyer Enquiry</h1>
    <p>A buyer is looking for your manufacturing services</p>
  </div>
  <div class="body">
    <p>Dear <strong>${opts.manufacturerName}</strong>,</p>
    <p>You have received a new enquiry from a potential buyer through GullyHub.</p>
    <div class="info-box">
      <div class="info-row"><span class="info-label">Buyer Name</span><span>${opts.buyerName}</span></div>
      <div class="info-row"><span class="info-label">Company</span><span>${opts.buyerCompany}</span></div>
      <div class="info-row"><span class="info-label">Requirement</span><span>${opts.requirement}</span></div>
      <div class="info-row"><span class="info-label">Quantity</span><span>${opts.quantity}</span></div>
      <div class="info-row"><span class="info-label">Contact</span><span>${opts.buyerEmail} | ${opts.buyerPhone}</span></div>
    </div>
    ${opts.description ? `<p><strong>Detailed Requirement:</strong></p><div class="req-box"><p>${opts.description}</p></div>` : ''}
    <p>Please connect with the buyer and proceed further. Reply to this email or contact them directly.</p>
    <div class="cta"><a href="${opts.dashboardLink}">View Full Enquiry →</a></div>
    <p style="font-size:13px;color:#6b7280">Respond within 24 hours for the best chance of winning this business.</p>
    <p>Best regards,<br><strong>Team GullyHub</strong></p>
  </div>
  <div class="footer">© 2024 GullyHub — <a href="https://gullyhub.com" style="color:#6366f1">gullyhub.com</a></div>
</div>
</body></html>`,
    };
  }

  // ── Template: Buyer Acknowledgement ──────────────────────────────────────
  enquiryAcknowledgement(opts: {
    to: string; buyerName: string; requirement: string;
    manufacturerName: string; enquiryNumber: string;
  }): EmailPayload {
    return {
      to: opts.to,
      subject: `✅ Enquiry Confirmed — ${opts.enquiryNumber}`,
      html: `
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;padding:0;background:#f1f5f9;font-family:'Helvetica Neue',Arial,sans-serif}
  .wrap{max-width:580px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08)}
  .header{background:linear-gradient(135deg,#10b981,#059669);padding:36px 40px;text-align:center}
  .header h1{margin:0;color:#fff;font-size:22px;font-weight:700}
  .header p{margin:8px 0 0;color:rgba(255,255,255,.85);font-size:14px}
  .body{padding:32px 40px}
  .body p{color:#374151;font-size:15px;line-height:1.7;margin:0 0 14px}
  .confirm-box{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px 24px;margin:20px 0;text-align:center}
  .confirm-box .num{font-size:28px;font-weight:800;color:#059669}
  .confirm-box p{font-size:13px;color:#374151;margin:4px 0 0}
  .next-steps{background:#f8fafc;border-radius:10px;padding:20px 24px;margin:20px 0}
  .next-steps li{font-size:14px;color:#374151;padding:5px 0;list-style:none;display:flex;gap:10px;align-items:flex-start}
  .next-steps li span.n{background:#6366f1;color:#fff;width:20px;height:20px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;margin-top:1px}
  .footer{background:#f8fafc;padding:18px 40px;text-align:center;color:#9ca3af;font-size:12px}
</style></head><body>
<div class="wrap">
  <div class="header">
    <h1>✅ Enquiry Sent Successfully!</h1>
    <p>Your requirement has been delivered to the manufacturer</p>
  </div>
  <div class="body">
    <p>Dear <strong>${opts.buyerName}</strong>,</p>
    <p>Your enquiry has been successfully submitted and delivered to <strong>${opts.manufacturerName}</strong>.</p>
    <div class="confirm-box">
      <div class="num">${opts.enquiryNumber}</div>
      <p>Enquiry Reference Number</p>
    </div>
    <p><strong>What happens next?</strong></p>
    <div class="next-steps">
      <ul>
        <li><span class="n">1</span>The manufacturer reviews your requirement</li>
        <li><span class="n">2</span>They prepare a detailed quote within 24–48 hours</li>
        <li><span class="n">3</span>You receive the quote and can compare options</li>
        <li><span class="n">4</span>Connect directly and finalise your order</li>
      </ul>
    </div>
    <p>You can also reach the manufacturer directly using the contact details provided on their profile.</p>
    <p>Best regards,<br><strong>Team GullyHub</strong></p>
  </div>
  <div class="footer">© 2024 GullyHub — <a href="https://gullyhub.com" style="color:#6366f1">gullyhub.com</a></div>
</div>
</body></html>`,
    };
  }
}
