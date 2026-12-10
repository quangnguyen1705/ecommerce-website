import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { I18nModule } from '../i18n.module';
import { LANGUAGE_STORAGE_KEY, LanguageService } from '../language.service';
import { LanguageSwitcherComponent } from './language-switcher.component';

describe('LanguageSwitcherComponent', () => {
  let fixture: ComponentFixture<LanguageSwitcherComponent>;
  let element: HTMLElement;
  let language: LanguageService;

  beforeEach(async () => {
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    await TestBed.configureTestingModule({ imports: [I18nModule, HttpClientTestingModule] }).compileComponents();
    language = TestBed.inject(LanguageService);
    fixture = TestBed.createComponent(LanguageSwitcherComponent);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => { language.use('en'); localStorage.removeItem(LANGUAGE_STORAGE_KEY); });

  it('shows the current language and currency', () => {
    expect(element.querySelector('.fn-lang-code')!.textContent).toContain('EN');
    expect(element.querySelector('.fn-lang-currency')!.textContent).toContain('USD');
    expect(element.querySelector('summary')!.getAttribute('aria-label')).toBe('Language: English. Prices in USD');
  });

  it('lists every language in its own name, marking the current one', () => {
    const buttons = Array.from(element.querySelectorAll<HTMLButtonElement>('.fn-lang-panel button'));
    expect(buttons.map(b => b.querySelector('.fn-lang-name')!.textContent!.trim()))
      .toEqual(['English', 'Tiếng Việt', '简体中文', '日本語', '한국어']);
    expect(buttons[0].getAttribute('aria-current')).toBe('true');
    expect(buttons[1].getAttribute('lang')).toBe('vi-VN');
  });

  it('switches language, closes the menu and relabels itself', () => {
    const menu = element.querySelector('details')!;
    menu.setAttribute('open', '');
    element.querySelectorAll<HTMLButtonElement>('.fn-lang-panel button')[1].click();
    fixture.detectChanges();
    expect(language.current.code).toBe('vi');
    expect(menu.hasAttribute('open')).toBeFalse();
    expect(element.querySelector('.fn-lang-code')!.textContent).toContain('VI');
    expect(element.querySelector('.fn-lang-title')!.textContent).toContain('Ngôn ngữ');
  });

  it('closes on Escape', () => {
    const menu = element.querySelector('details')!;
    menu.setAttribute('open', '');
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(menu.hasAttribute('open')).toBeFalse();
  });
});
