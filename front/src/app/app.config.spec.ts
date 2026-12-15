import { describe, expect, it } from '@jest/globals';
import { appConfig } from './app.config';

describe('appConfig (unit)', () => {
  it('should declare the application providers (HTTP, zone, router)', () => {
    expect(appConfig.providers).toBeDefined();
    expect(appConfig.providers.length).toBe(3);
  });
});
