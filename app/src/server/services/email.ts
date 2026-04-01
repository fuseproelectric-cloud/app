import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendReportEmail({
  to,
  clientName,
  address,
  reportUrl,
  inspectorName,
}: {
  to: string;
  clientName: string;
  address: string;
  reportUrl: string;
  inspectorName: string;
}) {
  return resend.emails.send({
    from: "Field Service <reports@easyhs.us>",
    to,
    subject: `Your Electrical Inspection Report — ${address}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e3a5f;">Electrical Inspection Report</h2>
        <p>Dear ${clientName},</p>
        <p>Your electrical inspection at <strong>${address}</strong> has been completed by ${inspectorName}.</p>
        <p>Please click the button below to view your inspection report:</p>
        <a href="${reportUrl}" style="display: inline-block; background: #1e3a5f; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;">
          View Inspection Report
        </a>
        <p style="color: #666; font-size: 14px;">This link is unique to your inspection and will allow you to download the PDF report.</p>
        <hr style="border: 1px solid #eee; margin: 24px 0;" />
        <p style="color: #999; font-size: 12px;">
          EasyHS Field Service | Chicago, IL<br/>
          <a href="https://easyhs.us">easyhs.us</a>
        </p>
      </div>
    `,
  });
}
