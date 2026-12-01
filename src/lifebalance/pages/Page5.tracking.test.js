import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Page5 from './Page5';

const mockTrack = jest.fn();
const mockHtml2Canvas = jest.fn();
const mockAddImage = jest.fn();
const mockAddPage = jest.fn();
const mockPdfSave = jest.fn();

jest.mock('../../lib/lifesmart-analytics', () => ({
  track: (...args) => mockTrack(...args),
}));

jest.mock('html2canvas', () => ({
  __esModule: true,
  default: (...args) => mockHtml2Canvas(...args),
}));

jest.mock('jspdf', () => {
  const JsPDF = function JsPDF() {
    return {
      addImage: (...args) => mockAddImage(...args),
      addPage: (...args) => mockAddPage(...args),
      save: (...args) => mockPdfSave(...args),
    };
  };
  return { __esModule: true, default: JsPDF };
});

function fakeCanvas() {
  return {
    width: 100,
    height: 200,
    toDataURL: () => 'data:image/png;base64,abc',
  };
}

let createElementSpy;
let alertSpy;

beforeEach(() => {
  mockTrack.mockClear();
  mockHtml2Canvas.mockReset();
  mockHtml2Canvas.mockResolvedValue(fakeCanvas());
  mockAddImage.mockClear();
  mockAddPage.mockClear();
  mockPdfSave.mockClear();
  alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
  const original = document.createElement.bind(document);
  createElementSpy = jest.spyOn(document, 'createElement').mockImplementation((tag, ...rest) => {
    const el = original(tag, ...rest);
    if (tag === 'a') {
      el.click = jest.fn();
    }
    return el;
  });
});

afterEach(() => {
  createElementSpy.mockRestore();
  alertSpy.mockRestore();
});

test('result_exported fires only after a successful image export', async () => {
  render(<Page5 />);

  await userEvent.click(screen.getByRole('button', { name: /download as image/i }));

  await waitFor(() => {
    expect(mockTrack).toHaveBeenCalledWith('result_exported', {
      tool: 'life-balance',
      format: 'image',
    });
  });
  expect(mockTrack).not.toHaveBeenCalledWith(
    'tool_error',
    expect.objectContaining({ code: 'export-image-failed' }),
  );
});

test('tool_error fires when image export fails', async () => {
  mockHtml2Canvas.mockRejectedValueOnce(new Error('boom'));

  render(<Page5 />);
  await userEvent.click(screen.getByRole('button', { name: /download as image/i }));

  await waitFor(() => {
    expect(mockTrack).toHaveBeenCalledWith('tool_error', {
      tool: 'life-balance',
      code: 'export-image-failed',
    });
  });
  expect(mockTrack).not.toHaveBeenCalledWith(
    'result_exported',
    expect.objectContaining({ format: 'image' }),
  );
});

test('result_exported fires only after a successful pdf export', async () => {
  render(<Page5 />);

  await userEvent.click(screen.getByRole('button', { name: /download as pdf/i }));

  await waitFor(() => {
    expect(mockTrack).toHaveBeenCalledWith('result_exported', {
      tool: 'life-balance',
      format: 'pdf',
    });
  });
  expect(mockPdfSave).toHaveBeenCalled();
});
