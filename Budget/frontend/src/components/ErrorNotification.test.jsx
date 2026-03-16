import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorNotification from './ErrorNotification';

describe('ErrorNotification', () => {
  it('should not render when error is null', () => {
    const { container } = render(<ErrorNotification error={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('should render when error is provided', () => {
    render(<ErrorNotification error="Test error message" />);
    expect(screen.getByText('Test error message')).toBeTruthy();
  });

  it('should display error title', () => {
    render(<ErrorNotification error="Test error" />);
    expect(screen.getByText('Export Failed')).toBeTruthy();
  });

  it('should call onDismiss when dismiss button is clicked', () => {
    const onDismiss = vi.fn();
    render(<ErrorNotification error="Test error" onDismiss={onDismiss} />);
    
    const dismissBtn = screen.getByText('Dismiss');
    fireEvent.click(dismissBtn);
    
    expect(onDismiss).toHaveBeenCalled();
  });

  it('should call onRetry when retry button is clicked', () => {
    const onRetry = vi.fn();
    render(<ErrorNotification error="Test error" onRetry={onRetry} />);
    
    const retryBtn = screen.getByText('Retry');
    fireEvent.click(retryBtn);
    
    expect(onRetry).toHaveBeenCalled();
  });

  it('should display troubleshooting suggestions', () => {
    render(<ErrorNotification error="Test error" />);
    expect(screen.getByText('Troubleshooting:')).toBeTruthy();
    expect(screen.getByText(/Check your internet connection/)).toBeTruthy();
  });

  it('should not show retry button if onRetry is not provided', () => {
    render(<ErrorNotification error="Test error" />);
    const retryBtn = screen.queryByText('Retry');
    expect(retryBtn).toBeNull();
  });

  it('should have error icon', () => {
    const { container } = render(<ErrorNotification error="Test error" />);
    expect(container.querySelector('.error-icon')).toBeTruthy();
  });
});
