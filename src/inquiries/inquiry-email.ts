import type { InquiryType } from './entities/inquiry.entity';

// Notification emails are in English for every recipient (franchisees and HQ).
// All visitor input is HTML-escaped.

const TITLES: Record<InquiryType, string> = {
  contact: 'Contact request',
  registration: 'Registration request',
  franchise: 'Franchise inquiry',
  institution: 'Institution inquiry',
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export type EmailRow = [
  label: string,
  value: string | number | null | undefined,
];

export const renderInquiryEmail = ({
  type,
  site,
  rows,
}: {
  type: InquiryType;
  // 'ro/brasov', 'ro' or 'global'
  site: string;
  rows: EmailRow[];
}) => {
  const title = TITLES[type];
  const filledRows = rows.filter(
    ([, value]) => value !== null && value !== undefined && `${value}` !== '',
  );

  const tableRows = filledRows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid #ddd; font-weight: bold; white-space: nowrap; vertical-align: top;">${escapeHtml(label)}</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #ddd; white-space: pre-line;">${escapeHtml(`${value}`)}</td>
        </tr>`,
    )
    .join('');

  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; background: #f9f9f9; padding: 20px; border-radius: 10px; border: 1px solid #ddd;">
      <h2 style="color: #39b8ff; margin-top: 0;">${title} – Next Engineers</h2>
      <p>A new ${title.toLowerCase()} was sent from the <b>${escapeHtml(site)}</b> site.</p>
      <table style="width: 100%; border-collapse: collapse;">${tableRows}</table>
      <p style="color: #999; font-size: 12px;">Sent automatically by the Next Engineers website. The visitor agreed to be contacted about this request.</p>
    </div>`;

  return { subject: `${title} (${site}) – Next Engineers`, html };
};
