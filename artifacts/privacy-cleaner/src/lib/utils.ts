import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const PATTERNS = {
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/g,
  phone: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, // Slightly more robust phone regex
  link: /https?:\/\/[^\s]+/g,
};

export type PrivacyOptions = {
  removeEmails: boolean;
  removePhones: boolean;
  removeLinks: boolean;
};

export function cleanText(text: string, options: PrivacyOptions): { cleaned: string; stats: Record<string, number> } {
  let cleanedText = text;
  const stats = { emails: 0, phones: 0, links: 0 };

  if (!text) return { cleaned: "", stats };

  if (options.removeEmails) {
    const matches = text.match(PATTERNS.email) || [];
    stats.emails = matches.length;
    cleanedText = cleanedText.replace(PATTERNS.email, "[REMOVED_EMAIL]");
  }

  if (options.removePhones) {
    const matches = text.match(PATTERNS.phone) || [];
    stats.phones = matches.length;
    cleanedText = cleanedText.replace(PATTERNS.phone, "[REMOVED_PHONE]");
  }

  if (options.removeLinks) {
    const matches = text.match(PATTERNS.link) || [];
    stats.links = matches.length;
    cleanedText = cleanedText.replace(PATTERNS.link, "[REMOVED_LINK]");
  }

  return { cleaned: cleanedText, stats };
}

export function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}
