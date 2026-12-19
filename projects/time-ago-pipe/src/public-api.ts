/*
 * Public API Surface of ngx-persian-time-ago
 */

export {
  isJalaliLeapYear,
  jalaliMonthLength,
  jalaliToGregorian,
  parseJalaliDateTime,
  parseTimeAgoInput,
  toLatinDigits,
  toPersianDigits,
} from './lib/jalali';
export {
  formatPersianTimeAgo,
  type PersianTimeAgoOptions,
  type TimeAgoLanguage,
} from './lib/persian-time-ago';
export {
  PERSIAN_TIME_AGO_CONFIG,
  PersianTimeAgoPipe,
  providePersianTimeAgo,
  type PersianTimeAgoConfig,
} from './lib/persian-time-ago.pipe';
