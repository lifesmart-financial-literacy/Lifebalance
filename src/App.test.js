import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WelcomePage from './lifebalance/pages/WelcomePage';

test('renders the Life Balance welcome screen', () => {
  render(<WelcomePage onNext={() => {}} />);

  expect(
    screen.getByRole('heading', { name: /welcome to life balance/i }),
  ).toBeInTheDocument();
  expect(screen.getByText(/why it matters/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /let's begin/i })).toBeInTheDocument();
});

test('advances from the welcome screen to the journey prompt', async () => {
  const onNext = jest.fn();
  render(<WelcomePage onNext={onNext} />);

  await userEvent.click(screen.getByRole('button', { name: /let's begin/i }));

  expect(screen.getByRole('heading', { name: /are you ready/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /start my journey/i })).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: /start my journey/i }));
  expect(onNext).toHaveBeenCalledTimes(1);
});
