export type EmailTone = "friendly" | "neutral" | "firm";

interface InviteEmailProps {
    freelancerName: string;
    clientName: string;
    inviteLink: string;
}

export const getInviteEmailHtml = ({ freelancerName, clientName, inviteLink }: InviteEmailProps) => `
  <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1a1a1a;">
    <h2 style="font-weight: 500;">Hello ${clientName},</h2>
    <p style="font-size: 16px; line-height: 1.6;">${freelancerName} has invited you to their professional client portal on <strong>ClientPort</strong>.</p>
    <p style="font-size: 16px; line-height: 1.6;">In your portal, you'll be able to download project files, view updates, and pay invoices securely.</p>
    <div style="margin: 30px 0;">
      <a href="${inviteLink}" style="background-color: #7c3aed; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500; display: inline-block;">Access Your Portal</a>
    </div>
    <p style="font-size: 14px; color: #666;">If you have any questions, simply reply to this email.</p>
    <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
    <p style="font-size: 12px; color: #999;">Powered by ClientPort</p>
  </div>
`;

interface InvoiceEmailProps {
    freelancerName: string;
    clientName: string;
    invoiceNumber: string;
    amount: string;
    dueDate: string;
    paymentLink: string;
    tone: EmailTone;
}

export const getInvoiceEmailHtml = ({
    freelancerName,
    clientName,
    invoiceNumber,
    amount,
    dueDate,
    paymentLink,
    tone
}: InvoiceEmailProps) => {
    const templates = {
        friendly: {
            subject: `Invoice ${invoiceNumber} from ${freelancerName}`,
            message: `I hope you're having a great week! I've just uploaded a new invoice for our recent work. You can view it and settle it whenever you have a moment.`
        },
        neutral: {
            subject: `New Invoice ${invoiceNumber} from ${freelancerName}`,
            message: `Please find the latest invoice for our project attached to your portal. The total amount is ${amount}, due on ${dueDate}.`
        },
        firm: {
            subject: `URGENT: Invoice ${invoiceNumber} is Overdue`,
            message: `Your invoice ${invoiceNumber} for ${amount} was due on ${dueDate} and is now overdue. Please settle this as soon as possible to avoid any service interruptions.`
        }
    };

    const { message } = templates[tone];

    return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1a1a1a;">
      <h2 style="font-weight: 500;">Hello ${clientName},</h2>
      <p style="font-size: 16px; line-height: 1.6;">${message}</p>
      <div style="background-color: #f9fafb; padding: 20px; border-radius: 12px; margin: 25px 0; border: 1px solid #f3f4f6;">
        <div style="margin-bottom: 10px; color: #6b7280; font-size: 14px;">Invoice Details</div>
        <div style="font-size: 18px; font-weight: 500;">${invoiceNumber} — ${amount}</div>
        <div style="color: #ef4444; font-size: 14px; margin-top: 4px;">Due Date: ${dueDate}</div>
      </div>
      <div style="margin: 30px 0;">
        <a href="${paymentLink}" style="background-color: #7c3aed; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500; display: inline-block;">View & Pay Invoice</a>
      </div>
      <p style="font-size: 14px; color: #666;">Best regards,<br />${freelancerName}</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
      <p style="font-size: 12px; color: #999;">Powered by ClientPort</p>
    </div>
  `;
};
