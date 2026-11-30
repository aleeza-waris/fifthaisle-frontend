import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import ErrorPage from './error';
import Loading from './loading';

describe('global route states', () => {
  it('shows the branded loading indicator and skeleton content', () => {
    render(<Loading />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading page content');
    expect(screen.getByLabelText('Loading page content')).toBeInTheDocument();
  });

  it('keeps error details private and invokes the reset recovery action', async () => {
    const user = userEvent.setup();
    const reset = vi.fn();

    render(
      <ErrorPage
        error={new Error('private internal detail')}
        reset={reset}
      />
    );

    expect(screen.queryByText('private internal detail')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reset).toHaveBeenCalledOnce();
  });
});
