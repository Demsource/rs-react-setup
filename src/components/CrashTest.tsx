import { useState } from 'react';

export function CrashTest() {
  const [shouldThrow, setShouldThrow] = useState(false);

  // Thrown during render, so an Error Boundary can catch it (a throw inside onClick would not be caught).
  if (shouldThrow) throw new Error('Test error from the CrashTest button');

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Throw test error
    </button>
  );
}
