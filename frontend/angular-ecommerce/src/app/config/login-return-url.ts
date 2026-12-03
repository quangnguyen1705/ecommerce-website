/** Allow only known internal routes; reject external redirect destinations. */
export function safeLoginReturnUrl(value: string | null | undefined): string {
  for (const path of ['/checkout', '/order-history', '/products']) {
    if (value === path || value === window.location.origin + path) return path;
  }
  return '/products';
}
