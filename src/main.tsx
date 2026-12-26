import { createRoot } from 'react-dom/client';
import '@fontsource-variable/lora';
import './styles.css';
import { App } from './App';
import { load } from './data/store';

history.scrollRestoration = 'manual';
void load();
createRoot(document.getElementById('root')!).render(<App />);
