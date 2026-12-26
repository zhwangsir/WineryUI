import './theme-init.js';
import { createRoot } from 'react-dom/client';
import '../../tokens/dist/wineryui.css';
import './showcase.css';
import './sidebar.css';
import AI from './AI.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';

createRoot(document.getElementById('root')).render(<ErrorBoundary><AI /></ErrorBoundary>);
