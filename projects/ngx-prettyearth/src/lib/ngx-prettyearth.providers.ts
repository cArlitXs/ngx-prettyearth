import { provideHttpClient } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

/**
 * Convenience provider that registers Angular's `HttpClient` for `ngx-prettyearth`.
 * If your application already provides `provideHttpClient()`, you do not need to call this.
 */
export function provideNgxPrettyearth(): EnvironmentProviders {
  return makeEnvironmentProviders([provideHttpClient()]);
}
