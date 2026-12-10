import { Component, ElementRef, HostListener, Input } from '@angular/core';
import { CurrencyService } from '../currency.service';
import { LanguageService } from '../language.service';
import { LanguageOption } from '../languages';

/** Header language picker. Each language also sets the currency prices are shown in. */
@Component({
  selector: 'app-language-switcher',
  templateUrl: './language-switcher.component.html',
  styleUrls: ['./language-switcher.component.css']
})
export class LanguageSwitcherComponent {
  /** 'dark' sits on the navy store header, 'light' on the white checkout header. */
  @Input() tone: 'dark' | 'light' = 'dark';

  constructor(readonly language: LanguageService, readonly currency: CurrencyService, private host: ElementRef<HTMLElement>) {}

  choose(option: LanguageOption, menu: HTMLDetailsElement): void {
    this.language.use(option.code);
    menu.removeAttribute('open');
    menu.querySelector('summary')?.focus();
  }

  /** Close when focus or a click leaves the menu, or on Escape. */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.close();
  }

  @HostListener('keydown.escape')
  close(): void {
    const menu = this.host.nativeElement.querySelector('details');
    if (menu?.hasAttribute('open')) {
      menu.removeAttribute('open');
      menu.querySelector('summary')?.focus();
    }
  }
}
