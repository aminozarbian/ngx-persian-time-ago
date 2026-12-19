import {
  isJalaliLeapYear,
  jalaliMonthLength,
  jalaliToGregorian,
  parseJalaliDateTime,
  parseTimeAgoInput,
  toLatinDigits,
  toPersianDigits,
} from './jalali';
import { formatPersianTimeAgo } from './persian-time-ago';

describe('jalali utilities', () => {
  it('converts digits between Persian/Arabic and Latin', () => {
    expect(toLatinDigits('۱۴۰۵/۰۶/۳۱ ۱۱:۴۰')).toBe('1405/06/31 11:40');
    expect(toLatinDigits('١٤٠٥/٠٦/٣١')).toBe('1405/06/31');
    expect(toPersianDigits('5 دقیقه پیش')).toBe('۵ دقیقه پیش');
  });

  it('detects Jalali leap years and month lengths', () => {
    expect(isJalaliLeapYear(1403)).toBe(true);
    expect(isJalaliLeapYear(1404)).toBe(false);
    expect(isJalaliLeapYear(1405)).toBe(false);
    expect(jalaliMonthLength(1403, 12)).toBe(30);
    expect(jalaliMonthLength(1405, 12)).toBe(29);
    expect(jalaliMonthLength(1405, 6)).toBe(31);
    expect(jalaliMonthLength(1405, 7)).toBe(30);
  });

  it('converts Jalali dates to Gregorian accurately', () => {
    expect(jalaliToGregorian(1403, 12, 30)).toEqual({
      gy: 2025,
      gm: 3,
      gd: 20,
    });
    expect(jalaliToGregorian(1405, 1, 1)).toEqual({
      gy: 2026,
      gm: 3,
      gd: 21,
    });
    expect(jalaliToGregorian(1405, 6, 31)).toEqual({
      gy: 2026,
      gm: 9,
      gd: 22,
    });
    expect(jalaliToGregorian(1405, 9, 28)).toEqual({
      gy: 2026,
      gm: 12,
      gd: 19,
    });
  });

  it('parses valid Jalali date-time strings and rejects invalid ones', () => {
    const parsed = parseJalaliDateTime('۱۴۰۵/۰۶/۳۱ ۱۱:۴۰:۱۵');
    expect(parsed).toBeInstanceOf(Date);
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(8); // September (0-indexed)
    expect(parsed?.getDate()).toBe(22);
    expect(parsed?.getHours()).toBe(11);
    expect(parsed?.getMinutes()).toBe(40);
    expect(parsed?.getSeconds()).toBe(15);

    expect(parseJalaliDateTime('1405/12/30 10:00')).toBeNull(); // 1405 is not leap
    expect(parseJalaliDateTime('1403/12/30 10:00')).not.toBeNull(); // 1403 is leap
    expect(parseJalaliDateTime('1405/07/31 10:00')).toBeNull(); // Mehr has 30 days
    expect(parseJalaliDateTime('1405/06/31 25:00')).toBeNull();
    expect(parseJalaliDateTime('not a date')).toBeNull();
  });

  it('parses Date, timestamp, Jalali, and Gregorian strings in parseTimeAgoInput', () => {
    const d = new Date('2026-12-19T10:00:00Z');
    expect(parseTimeAgoInput(d)).toBe(d);
    expect(parseTimeAgoInput(d.getTime())?.getTime()).toBe(d.getTime());
    expect(parseTimeAgoInput('2026-12-19T10:00:00Z')?.getTime()).toBe(
      d.getTime(),
    );
    expect(parseTimeAgoInput('2026-12-19 10:00')?.getFullYear()).toBe(2026);
    expect(parseTimeAgoInput('1405/09/28 10:00')?.getFullYear()).toBe(2026);
    expect(parseTimeAgoInput('')).toBeNull();
    expect(parseTimeAgoInput(null)).toBeNull();
    expect(parseTimeAgoInput(Number.NaN)).toBeNull();
  });
});

describe('formatPersianTimeAgo', () => {
  const now = new Date(2026, 11, 19, 12, 0, 0);

  const secondsAgo = (s: number) => new Date(now.getTime() - s * 1000);
  const minutesAgo = (m: number) => secondsAgo(m * 60);
  const hoursAgo = (h: number) => minutesAgo(h * 60);
  const daysAgo = (d: number) => hoursAgo(d * 24);

  it('formats Persian intervals with Latin digits by default', () => {
    expect(formatPersianTimeAgo(secondsAgo(10), { now })).toBe('چند ثانیه پیش');
    expect(formatPersianTimeAgo(secondsAgo(60), { now })).toBe('دقیقه ای پیش');
    expect(formatPersianTimeAgo(minutesAgo(5), { now })).toBe('5 دقیقه پیش');
    expect(formatPersianTimeAgo(minutesAgo(60), { now })).toBe('ساعتی پیش');
    expect(formatPersianTimeAgo(hoursAgo(4), { now })).toBe('4 ساعت پیش');
    expect(formatPersianTimeAgo(hoursAgo(28), { now })).toBe('یک روز پیش');
    expect(formatPersianTimeAgo(daysAgo(10), { now })).toBe('10 روز پیش');
    expect(formatPersianTimeAgo(daysAgo(30), { now })).toBe('یک ماه پیش');
    expect(formatPersianTimeAgo(daysAgo(90), { now })).toBe('3 ماه پیش');
    expect(formatPersianTimeAgo(daysAgo(400), { now })).toBe('یک سال پیش');
    expect(formatPersianTimeAgo(daysAgo(800), { now })).toBe('2 سال پیش');
  });

  it('supports Persian digits when persianDigits is true', () => {
    expect(
      formatPersianTimeAgo(minutesAgo(5), { now, persianDigits: true }),
    ).toBe('۵ دقیقه پیش');
    expect(
      formatPersianTimeAgo(daysAgo(12), { now, persianDigits: true }),
    ).toBe('۱۲ روز پیش');
    expect(
      formatPersianTimeAgo(daysAgo(90), { now, persianDigits: true }),
    ).toBe('۳ ماه پیش');
  });

  it('supports English output', () => {
    expect(
      formatPersianTimeAgo(secondsAgo(10), { now, language: 'en' }),
    ).toBe('a few seconds ago');
    expect(formatPersianTimeAgo(minutesAgo(5), { now, language: 'EN' })).toBe(
      '5 minutes ago',
    );
    expect(formatPersianTimeAgo(daysAgo(90), { now, language: 'en' })).toBe(
      '3 months ago',
    );
    expect(formatPersianTimeAgo(daysAgo(800), { now, language: 'en' })).toBe(
      '2 years ago',
    );
  });

  it('handles future dates and legacy signature', () => {
    expect(formatPersianTimeAgo(secondsAgo(-20), { now })).toBe('چند ثانیه پیش');
    expect(formatPersianTimeAgo(secondsAgo(-120), { now })).toBeNull();
    expect(formatPersianTimeAgo(minutesAgo(5), now, 'FA')).toBe('5 دقیقه پیش');
    expect(formatPersianTimeAgo(minutesAgo(5), now, 'EN')).toBe(
      '5 minutes ago',
    );
  });
});
