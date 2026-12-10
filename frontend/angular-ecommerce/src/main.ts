import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';
import { ACTIVE_THEME } from './app/config/theme-config';

// Apply the configured theme before the app renders.
document.documentElement.dataset['theme'] = ACTIVE_THEME;

if (environment.production) {
  enableProdMode();
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
