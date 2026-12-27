import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

const THEME_STORAGE_KEY = 'inventra-theme';

class TestStorage implements Storage {
  private readonly values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.values.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

describe('ThemeService', () => {
  let storage: TestStorage;

  beforeEach(() => {
    storage = new TestStorage();
    document.documentElement.classList.remove('dark-theme');
    document.documentElement.removeAttribute('data-theme');
    TestBed.configureTestingModule({
      providers: [{
        provide: DOCUMENT,
        useValue: { defaultView: { localStorage: storage }, documentElement: document.documentElement },
      }],
    });
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark-theme');
    document.documentElement.removeAttribute('data-theme');
    TestBed.resetTestingModule();
  });

  it('applies and persists all five theme modes', () => {
    const theme = TestBed.inject(ThemeService);

    expect(theme.modes.map(({ id }) => id)).toEqual(['light', 'dark', 'green', 'red', 'purple', 'blue']);
    for (const mode of theme.modes) {
      theme.setMode(mode.id);
      expect(theme.currentMode()).toBe(mode.id);
      expect(storage.getItem(THEME_STORAGE_KEY)).toBe(mode.id);
      expect(document.documentElement.dataset['theme']).toBe(mode.id);
      expect(document.documentElement.classList.contains('dark-theme')).toBe(mode.id === 'dark');
    }
  });

  it('restores the saved theme when initialized', () => {
    storage.setItem(THEME_STORAGE_KEY, 'purple');

    const theme = TestBed.inject(ThemeService);

    expect(theme.currentMode()).toBe('purple');
    expect(document.documentElement.dataset['theme']).toBe('purple');
    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
  });
});
