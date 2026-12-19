import { inject, InjectionToken, Pipe, PipeTransform, Provider } from '@angular/core';
import { parseTimeAgoInput } from './jalali';
import { formatPersianTimeAgo, PersianTimeAgoOptions } from './persian-time-ago';

export type PersianTimeAgoConfig = Omit<PersianTimeAgoOptions, 'now'>;

/**
 * Optional global configuration token for `PersianTimeAgoPipe`.
 */
export const PERSIAN_TIME_AGO_CONFIG = new InjectionToken<PersianTimeAgoConfig>(
  'PERSIAN_TIME_AGO_CONFIG',
);

/**
 * Provides default configuration for `PersianTimeAgoPipe` in standalone or module-based apps.
 */
export function providePersianTimeAgo(config: PersianTimeAgoConfig): Provider {
  return {
    provide: PERSIAN_TIME_AGO_CONFIG,
    useValue: config,
  };
}

/**
 * Angular pipe that formats a Jalali (Shamsi) date-time string, ISO date string,
 * timestamp, or `Date` into a Persian (or English) relative time-ago string.
 *
 * @example
 * ```html
 * {{ '1405/06/31 11:40' | persianTimeAgo }}
 * {{ createdAt | persianTimeAgo:{ persianDigits: true } }}
 * {{ createdAt | persianTimeAgo:{ language: 'en' } }}
 * ```
 */
@Pipe({
  name: 'persianTimeAgo',
  pure: false,
  standalone: true,
})
export class PersianTimeAgoPipe implements PipeTransform {
  private readonly defaultConfig = inject(PERSIAN_TIME_AGO_CONFIG, {
    optional: true,
  });

  transform(
    value: Date | number | string | null | undefined,
    options?: PersianTimeAgoOptions,
  ): string {
    if (value == null) {
      return '';
    }

    if (typeof value === 'string' && value.trim() === '') {
      return '';
    }

    const date = parseTimeAgoInput(value);
    if (!date) {
      return typeof value === 'string' ? value : '';
    }

    const mergedOptions: PersianTimeAgoOptions = {
      ...this.defaultConfig,
      ...options,
    };

    return (
      formatPersianTimeAgo(date, mergedOptions) ??
      (typeof value === 'string' ? value : '')
    );
  }
}
