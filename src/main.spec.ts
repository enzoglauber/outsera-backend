import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { bootstrap, isEntrypoint, startIfEntrypoint } from './main.js';

const originalPort = process.env.PORT;

afterEach(() => {
  if (originalPort === undefined) {
    delete process.env.PORT;
  } else {
    process.env.PORT = originalPort;
  }
});

describe('main', () => {
  it('detects the process entrypoint', () => {
    expect(isEntrypoint('', 'file:///app/main.js')).toBe(false);
    expect(isEntrypoint('other.js', 'file:///app/main.js')).toBe(false);
    const moduleUrl = 'file:///tmp/outsera-main.js';
    expect(isEntrypoint(fileURLToPath(moduleUrl), moduleUrl)).toBe(true);
    expect(
      isEntrypoint(fileURLToPath(moduleUrl).replace(/\.js$/, ''), moduleUrl),
    ).toBe(true);
  });

  it('does not listen when this module is imported', async () => {
    await expect(
      startIfEntrypoint('', import.meta.url),
    ).resolves.toBeUndefined();
  });

  it('listens when started as the entrypoint', async () => {
    process.env.PORT = '0';
    const moduleUrl = 'file:///tmp/outsera-entry.js';
    const app = await startIfEntrypoint(fileURLToPath(moduleUrl), moduleUrl);
    expect(app).toBeDefined();
    await app?.close();
  });

  it('boots the application directly', async () => {
    process.env.PORT = '0';
    const app = await bootstrap();
    await app.close();
  });
});
