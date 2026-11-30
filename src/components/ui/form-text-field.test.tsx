import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider } from 'react-hook-form';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { useZodForm } from '@/hooks/use-zod-form';
import { FormTextField } from './form-text-field';

const formSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

function ExampleValidatedForm() {
  const form = useZodForm(formSchema, { email: '' });

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(() => undefined)}>
        <FormTextField<z.input<typeof formSchema>>
          name="email"
          label="Email"
          autoComplete="email"
          required
        />
        <button type="submit">Continue</button>
      </form>
    </FormProvider>
  );
}

describe('FormTextField', () => {
  it('shows Zod validation feedback after an invalid submit', async () => {
    const user = userEvent.setup();
    render(<ExampleValidatedForm />);

    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
  });
});
