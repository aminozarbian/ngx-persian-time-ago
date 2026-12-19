const JALALI_DATE_TIME_REGEX =
  /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/;

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/**
 * Converts Persian (`۰-۹`) and Arabic-Indic (`٠-٩`) digits in a string to Latin (`0-9`) digits.
 */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
}

/**
 * Converts Latin (`0-9`) digits in a string or number to Persian (`۰-۹`) digits.
 */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

const JALALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192,
  2262, 2324, 2394, 2456, 3178,
];

function jalCal(jy: number): { leap: number; gy: number; march: number } {
  const bl = JALALI_BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = JALALI_BREAKS[0];
  let jump = 0;

  if (jy < jp || jy >= JALALI_BREAKS[bl - 1]) {
    throw new RangeError(`Invalid Jalali year: ${jy}`);
  }

  for (let i = 1; i < bl; i += 1) {
    const jm = JALALI_BREAKS[i];
    jump = jm - jp;
    if (jy < jm) {
      break;
    }
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) {
    leap = 4;
  }

  return { leap, gy, march };
}

function gregorianToJdn(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function jalaliToJdn(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return (
    gregorianToJdn(r.gy, 3, r.march) +
    (jm - 1) * 31 -
    div(jm, 7) * (jm - 7) +
    jd -
    1
  );
}

/**
 * Returns true if the given Jalali (Shamsi) year is a leap year.
 */
export function isJalaliLeapYear(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

/**
 * Returns the number of days in a given Jalali (Shamsi) month (1-12).
 */
export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm >= 1 && jm <= 6) {
    return 31;
  }
  if (jm >= 7 && jm <= 11) {
    return 30;
  }
  if (jm === 12) {
    return isJalaliLeapYear(jy) ? 30 : 29;
  }
  return 0;
}

/**
 * Converts a Jalali (Shamsi) date to a Gregorian date `{ gy, gm, gd }`.
 */
export function jalaliToGregorian(
  jy: number,
  jm: number,
  jd: number,
): { gy: number; gm: number; gd: number } {
  const jdn = jalaliToJdn(jy, jm, jd);
  const l = jdn + 68569;
  const n = div(4 * l, 146097);
  const l1 = l - div(146097 * n + 3, 4);
  const i = div(4000 * (l1 + 1), 1461001);
  const l2 = l1 - div(1461 * i, 4) + 31;
  const j = div(80 * l2, 2447);
  const gd = l2 - div(2447 * j, 80);
  const l3 = div(j, 11);
  const gm = j + 2 - 12 * l3;
  const gy = 100 * (n - 49) + i + l3;

  return { gy, gm, gd };
}

/**
 * Parses a Shamsi (Jalali) date-time string such as `"1405/06/31 11:40"` or `"۱۴۰۵/۰۶/۳۱ ۱۱:۴۰:۰۰"`
 * into a local `Date`. Returns `null` if the string does not match or the calendar date is invalid.
 */
export function parseJalaliDateTime(value: string): Date | null {
  const normalized = toLatinDigits(value).trim().replace(/\s+/g, ' ');
  const match = JALALI_DATE_TIME_REGEX.exec(normalized);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] ? Number(match[6]) : 0;

  if (
    year < 1 ||
    year >= 3178 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > jalaliMonthLength(year, month) ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    return null;
  }

  const { gy, gm, gd } = jalaliToGregorian(year, month, day);
  return new Date(gy, gm - 1, gd, hour, minute, second, 0);
}

/**
 * Parses a `Date`, epoch timestamp (ms), Jalali date-time string, or ISO/Gregorian date string
 * into a valid `Date`, or returns `null` when invalid.
 */
export function parseTimeAgoInput(
  value: Date | number | string | null | undefined,
): Date | null {
  if (value == null) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return null;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    const normalized = toLatinDigits(trimmed);
    const yearMatch = /^(\d{4})[/-]/.exec(normalized);
    if (yearMatch && Number(yearMatch[1]) < 1700) {
      const jalaliDate = parseJalaliDateTime(normalized);
      if (jalaliDate) {
        return jalaliDate;
      }
    }

    const gregorianDate = new Date(normalized);
    return Number.isNaN(gregorianDate.getTime()) ? null : gregorianDate;
  }

  return null;
}
