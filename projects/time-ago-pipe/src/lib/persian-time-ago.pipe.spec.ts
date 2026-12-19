import { TestBed } from '@angular/core/testing';
import {
  PersianTimeAgoPipe,
  providePersianTimeAgo,
} from './persian-time-ago.pipe';

describe('PersianTimeAgoPipe', () => {
  it('creates an instance', () => {
    TestBed.configureTestingModule({});
    const pipe = TestBed.runInInjectionContext(() => new PersianTimeAgoPipe());
    expect(pipe).toBeTruthy();
  });

  it('returns empty string for null, undefined, or blank strings', () => {
    TestBed.configureTestingModule({});
    const pipe = TestBed.runInInjectionContext(() => new PersianTimeAgoPipe());
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform('   ')).toBe('');
  });

  it('returns original string when unparseable', () => {
    TestBed.configureTestingModule({});
    const pipe = TestBed.runInInjectionContext(() => new PersianTimeAgoPipe());
    expect(pipe.transform('invalid-date')).toBe('invalid-date');
  });

  it('formats a Jalali date string with per-call options', () => {
    TestBed.configureTestingModule({});
    const pipe = TestBed.runInInjectionContext(() => new PersianTimeAgoPipe());
    const now = new Date(2026, 8, 22, 11, 45, 0); // 1405/06/31 11:45:00
    expect(pipe.transform('1405/06/31 11:40', { now })).toBe('5 دقیقه پیش');
    expect(
      pipe.transform('۱۴۰۵/۰۶/۳۱ ۱۱:۴۰', { now, persianDigits: true }),
    ).toBe('۵ دقیقه پیش');
    expect(pipe.transform('1405/06/31 11:40', { now, language: 'en' })).toBe(
      '5 minutes ago',
    );
  });

  it('respects providePersianTimeAgo global configuration', () => {
    TestBed.configureTestingModule({
      providers: [providePersianTimeAgo({ persianDigits: true })],
    });
    const pipe = TestBed.runInInjectionContext(() => new PersianTimeAgoPipe());
    const now = new Date(2026, 8, 22, 11, 45, 0);
    expect(pipe.transform('1405/06/31 11:40', { now })).toBe('۵ دقیقه پیش');
    expect(
      pipe.transform('1405/06/31 11:40', { now, persianDigits: false }),
    ).toBe('5 دقیقه پیش');
  });
});
