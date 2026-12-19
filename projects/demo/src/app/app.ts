import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  PersianTimeAgoOptions,
  PersianTimeAgoPipe,
  TimeAgoLanguage,
} from 'ngx-persian-time-ago';

interface PresetItem {
  label: string;
  getValue: () => Date | string;
}

@Component({
  imports: [FormsModule, PersianTimeAgoPipe],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly inputMode = signal<'preset' | 'custom'>('preset');
  protected readonly customInput = signal('1405/06/31 11:40');
  protected readonly presetDate = signal<Date | string>(
    new Date(Date.now() - 5 * 60 * 1000),
  );

  protected readonly language = signal<TimeAgoLanguage>('fa');
  protected readonly persianDigits = signal(false);

  protected readonly activeValue = computed<Date | string>(() =>
    this.inputMode() === 'custom' ? this.customInput() : this.presetDate(),
  );

  protected readonly pipeOptions = computed<PersianTimeAgoOptions>(() => ({
    language: this.language(),
    persianDigits: this.persianDigits(),
  }));

  protected readonly presets: PresetItem[] = [
    { label: '15s ago', getValue: () => new Date(Date.now() - 15 * 1000) },
    { label: '1m ago', getValue: () => new Date(Date.now() - 60 * 1000) },
    { label: '12m ago', getValue: () => new Date(Date.now() - 12 * 60 * 1000) },
    {
      label: '3h ago',
      getValue: () => new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
    {
      label: '2d ago',
      getValue: () => new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      label: '40d ago',
      getValue: () => new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
    },
    {
      label: '90d ago',
      getValue: () => new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
    },
    {
      label: '400d ago',
      getValue: () => new Date(Date.now() - 400 * 24 * 60 * 60 * 1000),
    },
    { label: 'Jalali: 1405/06/31 11:40', getValue: () => '1405/06/31 11:40' },
    {
      label: 'Persian digits: ۱۴۰۵/۰۱/۰۱ ۰۹:۳۰',
      getValue: () => '۱۴۰۵/۰۱/۰۱ ۰۹:۳۰',
    },
  ];

  protected readonly sampleIntervals = [
    { label: '10 seconds ago', value: new Date(Date.now() - 10 * 1000) },
    { label: '1 minute ago', value: new Date(Date.now() - 60 * 1000) },
    { label: '5 minutes ago', value: new Date(Date.now() - 5 * 60 * 1000) },
    { label: '1 hour ago', value: new Date(Date.now() - 60 * 60 * 1000) },
    { label: '4 hours ago', value: new Date(Date.now() - 4 * 60 * 60 * 1000) },
    {
      label: '1 day ago',
      value: new Date(Date.now() - 26 * 60 * 60 * 1000),
    },
    {
      label: '10 days ago',
      value: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
    {
      label: '1 month ago',
      value: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000),
    },
    {
      label: '3 months ago',
      value: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
    },
    {
      label: '1 year ago',
      value: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000),
    },
    {
      label: '2 years ago',
      value: new Date(Date.now() - 750 * 24 * 60 * 60 * 1000),
    },
  ];

  protected readonly codeSnippet = computed(() => {
    const opts: string[] = [];
    if (this.language() !== 'fa') {
      opts.push(`language: '${this.language()}'`);
    }
    if (this.persianDigits()) {
      opts.push('persianDigits: true');
    }
    const optsStr = opts.length ? `:{ ${opts.join(', ')} }` : '';
    const sample =
      typeof this.activeValue() === 'string'
        ? `'${this.activeValue()}'`
        : 'createdAt';
    return `{{ ${sample} | persianTimeAgo${optsStr} }}`;
  });

  protected applyPreset(preset: PresetItem): void {
    const val = preset.getValue();
    if (typeof val === 'string') {
      this.customInput.set(val);
      this.inputMode.set('custom');
    } else {
      this.presetDate.set(val);
      this.inputMode.set('preset');
    }
  }

  protected onCustomInputChange(value: string): void {
    this.customInput.set(value);
    this.inputMode.set('custom');
  }
}
