<template>
  <ToastContainer />
  <router-view />
  <AnalyticsConsentBanner />
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import ToastContainer from '@/components/ui/ToastContainer.vue'
import AnalyticsConsentBanner from '@/components/ui/AnalyticsConsentBanner.vue'

export default defineComponent({
  name: 'App',
  components: { ToastContainer, AnalyticsConsentBanner }
})
</script>
