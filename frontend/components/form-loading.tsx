import type { ReactNode } from 'react';
import './dashboard-skeleton.css';

// Render the real form layout so labels, controls and wrapping reserve their final space.
export function FormLoading({ children }: { children: ReactNode }) {
  return <div role="status" aria-label="Loading form">
    <div className="loading-fields" inert>{children}</div>
  </div>;
}
