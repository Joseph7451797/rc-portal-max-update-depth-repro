import { render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import { commitSynchronously, Demo } from '../src/Demo.jsx';

// Outside act(), React hands non-sync work to the real scheduler, which cannot
// run between the synchronous commits below.
const leaveAct = () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;
};

afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});

it('control: a tooltip that was never opened survives 60 synchronous commits', () => {
  render(<Demo tooltipOpen={false} />);
  leaveAct();

  expect(commitSynchronously(60)).toEqual({ failedAt: null, error: null });
});

it('a tooltip that was opened once survives 60 synchronous commits', async () => {
  const { rerender } = render(<Demo tooltipOpen />);
  rerender(<Demo tooltipOpen={false} />);
  await new Promise((resolve) => setTimeout(resolve, 500)); // let the close motion finish
  leaveAct();

  const { failedAt, error } = commitSynchronously(60);
  expect(error?.message ?? null, `failed at commit ${failedAt}`).toBeNull();
});
