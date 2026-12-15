import moment from 'moment';
import {
  FISCAL_YEAR_MONTHS,
  TIME_FORMAT_OPTIONS,
} from '@/shared/interface/settings';
import type { IOrgAddress } from '@/shared/interface/settings';
import type { IOrganizationDetails } from '../api/types';

export const formatDay = (value?: string | null) =>
  value ? moment(value).format('DD MMM YYYY') : null;

export const formatDayTime = (value?: string | null) =>
  value ? moment(value).format('DD MMM YYYY, h:mm A') : null;

export const yesNo = (value?: boolean | null) =>
  value === undefined || value === null ? null : value ? 'Yes' : 'No';

export const monthName = (month?: number) =>
  FISCAL_YEAR_MONTHS.find((m) => m.value === month)?.label ?? null;

/** The API's default is "24h"; the settings form saves a pattern. */
export function timeFormatLabel(format?: string) {
  if (format === '24h') return '24-hour';
  if (format === '12h') return '12-hour';
  return TIME_FORMAT_OPTIONS.find((o) => o.value === format)?.label ?? format;
}

export const paymentTermsLabel = (days?: number) => {
  if (days === undefined) return null;
  if (days === 0) return 'Due on receipt';
  return `${days} ${days === 1 ? 'day' : 'days'}`;
};

export const addressLines = (address: IOrgAddress) =>
  [
    address.addressLine1,
    address.addressLine2,
    [address.city, address.state, address.postalCode]
      .filter(Boolean)
      .join(', '),
    address.country,
  ].filter(Boolean) as string[];

/** "12 days", "Ends today", "3 days ago"; null when the plan has no end. */
export function expiryLabel(
  subscription: NonNullable<IOrganizationDetails['subscription']>
) {
  const days = subscription.daysUntilExpiry;
  if (days === null) return null;
  // The API rounds up, so -0 and 0 are both the last day.
  if (!days) return 'Ends today';
  const count = `${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'}`;
  return days > 0 ? count : `${count} ago`;
}

/** A typed address as a safe link: anything but http(s) gets https://. */
export const websiteHref = (website: string) =>
  /^https?:\/\//i.test(website) ? website : `https://${website}`;
