import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { I18N_PIPES } from './i18n.pipes';
import { LanguageSwitcherComponent } from './language-switcher/language-switcher.component';

/** Translation and money pipes plus the header language switcher. */
@NgModule({
  imports: [CommonModule],
  declarations: [...I18N_PIPES, LanguageSwitcherComponent],
  exports: [...I18N_PIPES, LanguageSwitcherComponent]
})
export class I18nModule {}
