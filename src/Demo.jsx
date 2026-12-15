import { Tooltip } from 'antd';
import { useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * A parent that re-renders on every "keystroke", with an antd Tooltip inside.
 *
 * Once the Tooltip has been opened, @rc-component/trigger keeps its Popup (and
 * the Portal inside it) mounted. Portal calls setInnerContainer in an effect
 * with no dependency list, so every re-render of the parent leaves an update
 * behind. Consecutive synchronous commits then hit React's nested update limit.
 */
export function Demo({ tooltipOpen }) {
  const [count, setCount] = useState(0);
  Demo.rerender = () => setCount((n) => n + 1);

  return (
    <div>
      <Tooltip title="hint" open={tooltipOpen}>
        <button type="button">hover me</button>
      </Tooltip>
      <p data-testid="count">renders: {count}</p>
    </div>
  );
}

/** Commits `times` synchronous re-renders in a row, like fast typing on a slow machine. */
export function commitSynchronously(times) {
  for (let i = 0; i < times; i += 1) {
    try {
      flushSync(() => Demo.rerender());
    } catch (error) {
      return { failedAt: i + 1, error };
    }
  }
  return { failedAt: null, error: null };
}
