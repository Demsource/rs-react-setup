// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';

// Isolation: every test starts with empty storage and real (unmocked) globals.
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});
