import { createApp } from "vue";
import App from "./vue/App.vue";

import "../../tokens/dist/wineryui.css";
import "./showcase.css";
import "./sidebar.css";

try {
  const theme = localStorage.getItem('winery-theme');
  if (theme === 'dark-console') document.documentElement.setAttribute('data-winery-theme', theme);
} catch { /* Theme persistence is optional. */ }
createApp(App).mount("#vue-root");
