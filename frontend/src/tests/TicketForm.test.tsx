import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TicketForm } from '../components/tickets/TicketForm';

describe('TicketForm', () => {
  it('shows validation errors when required fields are empty', async () => {
    const user = userEvent.setup();
    render(
      <TicketForm submitLabel="Create" onSubmit={vi.fn()} />,
    );

    await user.click(screen.getByRole('button', { name: 'Create' }));

    expect(await screen.findByText('Title is required')).toBeInTheDocument();
    expect(screen.getByText('Description is required')).toBeInTheDocument();
  });
});
