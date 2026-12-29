import { sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";

export const SALES_NOTIFICATION_EMAIL = process.env.INQUIRY_NOTIFICATION_EMAIL || "sales.india@biopharmacule.com";

type NotifiableInquiry = {
  id: string;
  name: string;
  email: string;
  customerId: string | null;
  guestAccessToken: string | null;
};

// Account holders sign in and see the thread on their own inquiries page --
// the #inquiry-<id> anchor (matched by ScrollToHash on that page) takes them
// straight to the specific inquiry and opens its Conversation section,
// instead of dropping them at the top of a list that could hold many.
// Guests use the token link instead so they never need to create an account
// just to read a reply -- that page only ever shows the one inquiry anyway.
function customerViewUrl(inquiry: NotifiableInquiry): string {
  return inquiry.customerId
    ? `${siteUrl}/account/inquiries#inquiry-${inquiry.id}`
    : `${siteUrl}/inquiry/${inquiry.guestAccessToken}`;
}

export async function notifyCustomerOfReply(inquiry: NotifiableInquiry, replyBody: string) {
  await sendEmail({
    to: inquiry.email,
    subject: `Re: your inquiry to BioPharmacule`,
    text: `Hi ${inquiry.name},\n\n${replyBody}\n\nView the full conversation and reply: ${customerViewUrl(inquiry)}`,
    replyTo: SALES_NOTIFICATION_EMAIL,
  });
}

export async function notifyAdminOfCustomerActivity(inquiry: NotifiableInquiry, summary: string) {
  await sendEmail({
    to: SALES_NOTIFICATION_EMAIL,
    subject: `${inquiry.name} responded to their inquiry`,
    text: `${summary}\n\nView and reply: ${siteUrl}/admin/inquiries/${inquiry.id}`,
  });
}

type NotifiableAdmin = { name: string | null; email: string };

// A Co-founder/Owner has a quote waiting on them -- sent to every admin who
// can act on it, not just one, so approval doesn't stall on a single
// person's inbox.
export async function notifyApproversOfPendingQuote(
  approvers: NotifiableAdmin[],
  inquiry: { id: string; name: string },
  draftedByName: string,
) {
  await Promise.all(
    approvers.map((approver) =>
      sendEmail({
        to: approver.email,
        subject: `Quote awaiting your approval — ${inquiry.name}`,
        text: `${draftedByName} drafted a quote for ${inquiry.name}'s inquiry and it's waiting on your review.\n\nReview it: ${siteUrl}/admin/inquiries/${inquiry.id}`,
      }),
    ),
  );
}

export async function notifyDrafterOfApproval(
  drafter: NotifiableAdmin,
  inquiry: { id: string; name: string },
  approvedByName: string,
) {
  await sendEmail({
    to: drafter.email,
    subject: `Your quote for ${inquiry.name} was sent`,
    text: `${approvedByName} approved and sent your quote for ${inquiry.name}'s inquiry.\n\nView it: ${siteUrl}/admin/inquiries/${inquiry.id}`,
  });
}

export async function notifyDrafterOfRejection(
  drafter: NotifiableAdmin,
  inquiry: { id: string; name: string },
  rejectedByName: string,
  reason: string,
) {
  await sendEmail({
    to: drafter.email,
    subject: `Your quote for ${inquiry.name} needs changes`,
    text: `${rejectedByName} sent your quote for ${inquiry.name}'s inquiry back for changes:\n\n"${reason}"\n\nRevise and resubmit: ${siteUrl}/admin/inquiries/${inquiry.id}`,
  });
}
