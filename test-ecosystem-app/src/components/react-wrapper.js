import { AfriCodeComponent, registerComponent } from '../../../core/component.js';
import { createRoot } from 'react-dom/client';
import React, { useState } from 'react';

// A simple React Component
function Counter() {
  const [count, setCount] = useState(0);
  return React.createElement(
    'div',
    { style: { padding: '20px', border: '1px solid #ccc' } },
    React.createElement('h3', null, 'React Counter inside AfriCode'),
    React.createElement('p', null, `Count: ${count}`),
    React.createElement('button', { onClick: () => setCount((c) => c + 1) }, 'Increment')
  );
}

class ReactWrapper extends AfriCodeComponent {
  connectedCallback() {
    // Mount React
    const mountPoint = document.createElement('div');
    this.shadowRoot.appendChild(mountPoint);
    const root = createRoot(mountPoint);
    root.render(React.createElement(Counter));
  }
}

registerComponent('af-react-wrapper', ReactWrapper);
export default ReactWrapper;
