<template>
  <transition name="consent">
    <div v-if="visible" class="consent-banner" role="region" aria-label="Analytics cookies">
      <p class="consent-banner__text">
        We use analytics cookies to understand how Mirra is used and improve it.
      </p>
      <div class="consent-banner__actions">
        <BaseButton variant="secondary" small @click="choose('denied')">Decline</BaseButton>
        <BaseButton small @click="choose('granted')">Accept</BaseButton>
      </div>
    </div>
  </transition>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import BaseButton from './BaseButton.vue'
import { getStoredConsent, isAnalyticsEnabled, saveConsent, type AnalyticsConsent } from '@/services/analytics'

export default defineComponent({
  name: 'AnalyticsConsentBanner',
  components: { BaseButton },
  data() {
    return {
      visible: isAnalyticsEnabled && getStoredConsent() === null
    }
  },
  methods: {
    choose(consent: AnalyticsConsent): void {
      saveConsent(consent)
      this.visible = false
    }
  }
})
</script>

<style scoped>
.consent-banner {
  position: fixed;
  left: var(--spacing-md);
  bottom: var(--spacing-md);
  z-index: 900;
  max-width: 360px;
  padding: var(--spacing-md);
  background: var(--color-white);
  border: 1px solid var(--color-gray-200);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-lg);
}

.consent-banner__text {
  font-size: var(--font-size-sm);
  color: var(--color-gray-600);
  line-height: 1.5;
  margin-bottom: var(--spacing-md);
}

.consent-banner__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-sm);
}

.consent-enter-active,
.consent-leave-active {
  transition: opacity var(--transition-normal), transform var(--transition-normal);
}

.consent-enter-from,
.consent-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 480px) {
  .consent-banner {
    right: var(--spacing-md);
    max-width: none;
  }
}
</style>
