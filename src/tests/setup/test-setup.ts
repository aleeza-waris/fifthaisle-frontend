import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = 'test-google-client-id.apps.googleusercontent.com';

window.getComputedStyle = ((element: Element) =>
  ({
    getPropertyValue: (property: string) =>
      element instanceof HTMLElement
        ? element.style.getPropertyValue(property)
        : '',
  }) as CSSStyleDeclaration);

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn().mockReturnValue(false),
  })),
});
