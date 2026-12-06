import {createRoot} from 'react-dom/client';
import {installBotpressConnectionNoiseFilter} from './lib/ehiWebchat';
import App from './App.tsx';
import './index.css';

installBotpressConnectionNoiseFilter();

createRoot(document.getElementById('root')!).render(<App />);
