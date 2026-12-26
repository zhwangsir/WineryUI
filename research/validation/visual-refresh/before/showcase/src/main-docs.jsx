import './theme-init.js';
import { createRoot } from 'react-dom/client';
import '../../tokens/dist/wineryui.css';
import './showcase.css';
import './sidebar.css';
import './docs.css';
import Docs from './Docs.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';

createRoot(document.getElementById('root')).render(<ErrorBoundary><Docs /></ErrorBoundary>);
