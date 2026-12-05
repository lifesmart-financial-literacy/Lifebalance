import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LifeBalance from './LifeBalance';

const mockTrack = jest.fn();
const mockNavigate = jest.fn();
const mockRecordFirstPartyEvents = jest.fn();
const mockMaybeRecordClassLaunch = jest.fn();
const mockResolveToolEntry = jest.fn(() => 'direct');

jest.mock('../lib/lifesmart-analytics', () => ({
  track: (...args) => mockTrack(...args),
}));

jest.mock('../firstPartyAnalytics', () => ({
  recordFirstPartyEvents: (...args) => mockRecordFirstPartyEvents(...args),
  maybeRecordClassLaunch: (...args) => mockMaybeRecordClassLaunch(...args),
  resolveToolEntry: (...args) => mockResolveToolEntry(...args),
}));

jest.mock(
  'react-router-dom',
  () => ({
    useNavigate: () => mockNavigate,
  }),
  { virtual: true },
);

// Slider-heavy pages are awkward in jsdom; stub the mid-flow pages so we can
// drive the catalogue events from the parent handlers without scoring UI.
jest.mock('./pages/Page2', () => ({ onSubmit }) => (
  <button type="button" onClick={() => onSubmit([5, 5, 5, 5, 5, 5, 5])}>
    Finish now scores
  </button>
));
jest.mock('./pages/Page3', () => ({ onSubmit }) => (
  <button type="button" onClick={() => onSubmit([6, 6, 6, 6, 6, 6, 6])}>
    Finish money scores
  </button>
));
jest.mock('./pages/Page4', () => ({ onFinish }) => (
  <button type="button" onClick={() => onFinish([7, 7, 7, 7, 7, 7, 7])}>
    Finish time scores
  </button>
));
jest.mock('./pages/Page5', () => () => <div>Snapshot</div>);
jest.mock('./components/LifeBalanceHeader', () => () => <div>Header</div>);

beforeEach(() => {
  sessionStorage.clear();
  mockTrack.mockClear();
  mockNavigate.mockClear();
  mockRecordFirstPartyEvents.mockClear();
  mockMaybeRecordClassLaunch.mockClear();
  mockResolveToolEntry.mockReset();
  mockResolveToolEntry.mockReturnValue('direct');
  window.history.replaceState({}, '', '/');
});

test('fires tool_started with entry direct when starting the journey', async () => {
  render(<LifeBalance />);

  await userEvent.click(screen.getByRole('button', { name: /let's begin/i }));
  await userEvent.click(screen.getByRole('button', { name: /start my journey/i }));

  expect(mockTrack).toHaveBeenCalledWith('tool_started', {
    tool: 'life-balance',
    entry: 'direct',
  });
  expect(mockRecordFirstPartyEvents).toHaveBeenCalledWith([
    { name: 'tool_started', entry: 'direct' },
  ]);
  expect(mockMaybeRecordClassLaunch).toHaveBeenCalled();
});

test('fires tool_started with entry home when ?from=home', async () => {
  mockResolveToolEntry.mockReturnValue('home');
  window.history.replaceState({}, '', '/?from=home');
  render(<LifeBalance />);

  await userEvent.click(screen.getByRole('button', { name: /let's begin/i }));
  await userEvent.click(screen.getByRole('button', { name: /start my journey/i }));

  expect(mockTrack).toHaveBeenCalledWith('tool_started', {
    tool: 'life-balance',
    entry: 'home',
  });
});

test('fires step, completed and snapshot feature events through the flow', async () => {
  render(<LifeBalance />);

  await userEvent.click(screen.getByRole('button', { name: /let's begin/i }));
  await userEvent.click(screen.getByRole('button', { name: /start my journey/i }));
  await userEvent.click(screen.getByRole('button', { name: /finish now scores/i }));
  await userEvent.click(screen.getByRole('button', { name: /finish money scores/i }));
  await userEvent.click(screen.getByRole('button', { name: /finish time scores/i }));

  await waitFor(() => {
    expect(screen.getByText('Snapshot')).toBeInTheDocument();
  });

  expect(mockTrack).toHaveBeenCalledWith('tool_step_completed', {
    tool: 'life-balance',
    step: 1,
    step_count: 3,
  });
  expect(mockTrack).toHaveBeenCalledWith('tool_step_completed', {
    tool: 'life-balance',
    step: 2,
    step_count: 3,
  });
  expect(mockTrack).toHaveBeenCalledWith('tool_step_completed', {
    tool: 'life-balance',
    step: 3,
    step_count: 3,
  });

  const completed = mockTrack.mock.calls.find(([name]) => name === 'tool_completed');
  expect(completed).toBeTruthy();
  expect(completed[1]).toMatchObject({
    tool: 'life-balance',
    steps: 3,
  });
  expect(typeof completed[1].duration_s).toBe('number');

  expect(mockTrack).toHaveBeenCalledWith('feature_used', {
    feature: 'snapshot',
    action: 'view',
  });
});
