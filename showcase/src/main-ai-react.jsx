import './theme-init.js';
import { createRoot } from 'react-dom/client';
import '../../tokens/dist/wineryui.css';
import './showcase.css';
import './ai.css';
import AiGeneratedReact from './ai-generated-react.jsx';
createRoot(document.getElementById('root')).render(<AiGeneratedReact />);
