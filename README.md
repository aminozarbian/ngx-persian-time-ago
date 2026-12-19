# ngx-persian-time-ago

Zero-dependency Angular pipe and TypeScript utilities for formatting Persian (Farsi) and English relative time-ago strings from Jalali (Shamsi) or Gregorian dates.

**[Live Demo](https://aminozarbian.github.io/ngx-persian-time-ago/)** | **[GitHub](https://github.com/aminozarbian/ngx-persian-time-ago)**

## Features

- **Zero dependencies** — built-in Jalali (Shamsi) calendar parser and converter (no `moment` or `jalali-moment` required).
- **Flexible input** — accepts Jalali date-time strings (`"1405/06/31 11:40"` or `"۱۴۰۵/۰۶/۳۱ ۱۱:۴۰:۰۰"`), ISO/Gregorian strings, `Date` objects, or epoch timestamps.
- **Bilingual** — supports Persian (`'fa'`, default) and English (`'en'`).
- **Configurable digits** — Latin digits by default (`5 دقیقه پیش`), or Persian digits (`۵ دقیقه پیش`) via `persianDigits: true`.
- **Global or per-pipe config** — configure defaults once with `providePersianTimeAgo(...)` or override per template expression.

## Installation

```bash
npm install ngx-persian-time-ago
```

## Usage

### Standalone Component

```ts
import { Component } from '@angular/core';
import { PersianTimeAgoPipe } from 'ngx-persian-time-ago';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [PersianTimeAgoPipe],
  template: `
    <p>{{ '1405/06/31 11:40' | persianTimeAgo }}</p>
    <p>{{ createdAt | persianTimeAgo:{ persianDigits: true } }}</p>
    <p>{{ createdAt | persianTimeAgo:{ language: 'en' } }}</p>
  `,
})
export class ExampleComponent {
  createdAt = new Date();
}
```

### Global Configuration

```ts
import { ApplicationConfig } from '@angular/core';
import { providePersianTimeAgo } from 'ngx-persian-time-ago';

export const appConfig: ApplicationConfig = {
  providers: [
    providePersianTimeAgo({
      language: 'fa',
      persianDigits: true,
    }),
  ],
};
```

### Direct Function Usage

```ts
import { formatPersianTimeAgo, parseJalaliDateTime } from 'ngx-persian-time-ago';

const date = parseJalaliDateTime('1405/06/31 11:40');
if (date) {
  console.log(formatPersianTimeAgo(date)); // e.g. "5 دقیقه پیش"
  console.log(formatPersianTimeAgo(date, { persianDigits: true })); // "۵ دقیقه پیش"
}
```

## Local Development

```bash
npm install
npm test            # Run library unit tests
npm run start:demo  # Run interactive demo app on http://localhost:4200
npm run build       # Build npm package to dist/time-ago-pipe
```

## License

MIT
