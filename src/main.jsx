import { useState } from 'react';
import { createRoot } from 'react-dom/client';

import { commitSynchronously, Demo } from './Demo.jsx';

function App() {
  const [tooltipOpen, setTooltipOpen] = useState(undefined);
  const [result, setResult] = useState('');

  return (
    <main style={{ padding: 48, fontFamily: 'sans-serif' }}>
      <h1>@rc-component/portal: Maximum update depth exceeded</h1>
      <ol>
        <li>
          Click <b>Open the tooltip once</b>, then <b>Close it</b> (or hover the button and move
          away).
        </li>
        <li>
          Click <b>Commit 60 synchronous re-renders</b>.
        </li>
      </ol>
      <p>
        <button type="button" onClick={() => setTooltipOpen(true)}>
          Open the tooltip once
        </button>{' '}
        <button type="button" onClick={() => setTooltipOpen(false)}>
          Close it
        </button>{' '}
        <button
          type="button"
          onClick={() => {
            const { failedAt, error } = commitSynchronously(60);
            setResult(
              failedAt === null
                ? 'OK: 60 commits, no error'
                : `FAILED at commit ${failedAt}: ${error.message}`,
            );
          }}
        >
          Commit 60 synchronous re-renders
        </button>
      </p>
      <Demo tooltipOpen={tooltipOpen} />
      <pre id="result">{result}</pre>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
