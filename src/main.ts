import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { useAuth } from './composables/useAuth'
import { initAnalytics } from './services/analytics'
import './assets/styles/variables.css'
import './assets/styles/reset.css'
import './assets/styles/global.css'

const app = createApp(App)
app.use(router)
app.mount('#app')

initAnalytics(useAuth().state.user)
