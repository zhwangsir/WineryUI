import './theme-init.js';
import { createApp } from 'vue';
import '../../tokens/dist/wineryui.css';
import './showcase.css';
import './ai.css';
import AiGeneratedVue from './AiGeneratedVue.vue';
createApp(AiGeneratedVue).mount('#root');
