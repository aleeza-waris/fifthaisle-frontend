import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BrandBadge } from './brand-badge';

describe('BrandBadge', () => {
  it('renders the FifthAisle brand label', () => {
    render(<BrandBadge />);

    expect(screen.getByText('FifthAisle')).toBeInTheDocument();
    expect(screen.getByText('Modern storefront')).toBeInTheDocument();
  });
});
