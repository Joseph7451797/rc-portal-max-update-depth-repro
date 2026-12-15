# `@rc-component/portal`: "Maximum update depth exceeded" after a Tooltip has been opened

Minimal reproduction for [react-component/portal#27](https://github.com/react-component/portal/issues/27). [react-component/portal#46](https://github.com/react-component/portal/pull/46) fixes it.

## Versions

| Package                 | Version                                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| `antd`                  | 6.7.4                                                                                                           |
| `react`, `react-dom`    | 19.3.1                                                                                                          |
| `@rc-component/portal`  | 2.2.1 (latest; already includes [react-component/portal#29](https://github.com/react-component/portal/pull/29)) |
| `@rc-component/trigger` | 3.10.1                                                                                                          |

## Reproduce

```bash
npm install
npm test
```

Result: the control test passes, and the other one fails with [React error 185](https://react.dev/errors/185) ("Maximum update depth exceeded") at the 53rd commit, on every run.

```text
   × a tooltip that was opened once survives 60 synchronous commits
AssertionError: failed at commit 53: expected 'Maximum update depth exceeded. This c…' to be null
      Tests  1 failed | 1 passed (2)
```

### In a browser

```bash
npm run dev
```

1. Open the page Vite prints.
2. Click **Open the tooltip once**, then **Close it**. Hovering **hover me** and moving away works too.
3. Click **Commit 60 synchronous re-renders**.

Result: `FAILED at commit 53: Maximum update depth exceeded…`. In a fresh tab, skip step 2 and click step 3 directly: `OK: 60 commits, no error`. A production build (`npx vite build && npx vite preview`) fails at commit 53 too, with `Minified React error #185`.

## What happens

- `src/Demo.jsx` renders an antd `Tooltip` inside a parent that re-renders on each "keystroke". `commitSynchronously(60)` re-renders the parent 60 times with `flushSync`, one right after another.
- After the first open, `@rc-component/trigger` keeps the `Popup` mounted (`rendedRef.current ||= forceRender || mergedOpen || inMotion`), so the `Portal` inside it stays mounted after the Tooltip closes.
- `Portal` calls `setInnerContainer` in a `useEffect` without a dependency list. Every re-render of the parent re-renders `Portal`, and that effect leaves another update behind.
- Each synchronous commit then ends with an update still pending, so React keeps incrementing its nested update counter. After 50 commits in a row, the next `setState` throws [React error 185](https://react.dev/errors/185).

The 60 commits in a row stand in for fast typing in a large form or editor on a slow machine, which is where we saw this in production. A minimal page that only re-renders on real keystrokes does not reproduce it: React's scheduler gets to run between two keystrokes, so the pending update is flushed and the counter resets. This repo forces the commits back to back so the failure is deterministic.

## With the fix

Replacing the effect in `node_modules/@rc-component/portal/{es,lib}/Portal.js` with the change from [react-component/portal#46](https://github.com/react-component/portal/pull/46) makes both tests pass:

```js
const customizeContainer = getPortalContainer(getContainer) ?? null;
if (customizeContainer !== innerContainer) {
  setInnerContainer(customizeContainer);
}
```
