import { toPersianDigits } from './jalali';

export type TimeAgoLanguage = 'fa' | 'en' | 'FA' | 'EN';

export interface PersianTimeAgoOptions {
  /** Output language. Defaults to `'fa'`. */
  language?: TimeAgoLanguage;
  /** Reference "now" instant. Defaults to `new Date()`. */
  now?: Date;
  /** Convert digits in Persian output to Persian numerals (`۰-۹`). Defaults to `false`. */
  persianDigits?: boolean;
}

interface TimeAgoPhrases {
  fewSeconds: string;
  oneMinute: string;
  minutes: (count: number) => string;
  oneHour: string;
  hours: (count: number) => string;
  oneDay: string;
  days: (count: number) => string;
  oneMonth: string;
  months: (count: number) => string;
  oneYear: string;
  years: (count: number) => string;
}

const PHRASES: Record<'fa' | 'en', TimeAgoPhrases> = {
  fa: {
    fewSeconds: 'چند ثانیه پیش',
    oneMinute: 'دقیقه ای پیش',
    minutes: (count) => `${count} دقیقه پیش`,
    oneHour: 'ساعتی پیش',
    hours: (count) => `${count} ساعت پیش`,
    oneDay: 'یک روز پیش',
    days: (count) => `${count} روز پیش`,
    oneMonth: 'یک ماه پیش',
    months: (count) => `${count} ماه پیش`,
    oneYear: 'یک سال پیش',
    years: (count) => `${count} سال پیش`,
  },
  en: {
    fewSeconds: 'a few seconds ago',
    oneMinute: 'a minute ago',
    minutes: (count) => `${count} ${count === 1 ? 'minute' : 'minutes'} ago`,
    oneHour: 'an hour ago',
    hours: (count) => `${count} ${count === 1 ? 'hour' : 'hours'} ago`,
    oneDay: 'a day ago',
    days: (count) => `${count} ${count === 1 ? 'day' : 'days'} ago`,
    oneMonth: 'a month ago',
    months: (count) => `${count} ${count === 1 ? 'month' : 'months'} ago`,
    oneYear: 'a year ago',
    years: (count) => `${count} ${count === 1 ? 'year' : 'years'} ago`,
  },
};

function normalizeLanguage(language?: TimeAgoLanguage): 'fa' | 'en' {
  return language?.toLowerCase() === 'en' ? 'en' : 'fa';
}

/**
 * Formats a relative time-ago label for a past instant in Persian or English.
 * Returns `null` when the instant is invalid or more than 45 seconds in the future.
 */
export function formatPersianTimeAgo(
  date: Date,
  options?: PersianTimeAgoOptions,
): string | null;
export function formatPersianTimeAgo(
  date: Date,
  now: Date,
  language?: TimeAgoLanguage,
): string | null;
export function formatPersianTimeAgo(
  date: Date,
  nowOrOptions?: Date | PersianTimeAgoOptions,
  legacyLanguage?: TimeAgoLanguage,
): string | null {
  const options: PersianTimeAgoOptions =
    nowOrOptions instanceof Date
      ? { now: nowOrOptions, language: legacyLanguage }
      : (nowOrOptions ?? {});

  const lang = normalizeLanguage(options.language);
  const phrases = PHRASES[lang];
  const now = options.now ?? new Date();

  const elapsedSeconds = (now.getTime() - date.getTime()) / 1000;
  if (!Number.isFinite(elapsedSeconds)) {
    return null;
  }

  if (elapsedSeconds < 0) {
    return elapsedSeconds > -45 ? phrases.fewSeconds : null;
  }

  const minutes = elapsedSeconds / 60;
  const hours = minutes / 60;
  const days = hours / 24;

  let result: string;
  if (elapsedSeconds < 45) {
    result = phrases.fewSeconds;
  } else if (elapsedSeconds < 90) {
    result = phrases.oneMinute;
  } else if (minutes < 45) {
    result = phrases.minutes(Math.round(minutes));
  } else if (minutes < 90) {
    result = phrases.oneHour;
  } else if (hours < 22) {
    result = phrases.hours(Math.round(hours));
  } else if (hours < 36) {
    result = phrases.oneDay;
  } else if (days < 25) {
    result = phrases.days(Math.round(days));
  } else if (days < 45) {
    result = phrases.oneMonth;
  } else if (days < 345) {
    result = phrases.months(Math.max(2, Math.round(days / 30)));
  } else if (days < 546) {
    result = phrases.oneYear;
  } else {
    result = phrases.years(Math.max(2, Math.round(days / 365)));
  }

  if (lang === 'fa' && options.persianDigits) {
    return toPersianDigits(result);
  }

  return result;
}
