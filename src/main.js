import { mount } from 'svelte';
import '@fontsource-variable/lora/wght.css';
import '@fontsource-variable/lora/wght-italic.css';
import '@fontsource-variable/raleway/wght.css';
import './app.css';
import App from './App.svelte';

// Svelte 5: Komponenten werden mit mount() gestartet
const app = mount(App, { target: document.getElementById('app') });

export default app;
