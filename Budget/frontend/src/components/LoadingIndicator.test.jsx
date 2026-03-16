import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LoadingIndicator from './LoadingIndicator';

describe('LoadingIndicator', () => {
  it('should not render when isVisible is false', () => {
    const { container } = render(<LoadingIndicator isVisible={false} />);
    expect(container.firstChild).toBeNull();
  });

  it('should render when isVisible is true', () => {
    render(<LoadingIndicator isVisible={true} />);
    expect(screen.getByText('Generating PDF...')).toBeTruthy();
  });

  it('should display custom message', () => {
    render(<LoadingIndicator isVisible={true} message="Custom loading message" />);
    expect(screen.getByText('Custom loading message')).toBeTruthy();
  });

  it('should display spinner element', () => {
    const { container } = render(<LoadingIndicator isVisible={true} />);
    expect(container.querySelector('.spinner')).toBeTruthy();
  });

  it('should have overlay styling', () => {
    const { container } = render(<LoadingIndicator isVisible={true} />);
    const overlay = container.querySelector('.loading-indicator-overlay');
    expect(overlay).toBeTruthy();
  });
});
