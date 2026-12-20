<template>
  <div v-if="enabledProviders.length" class="social-login">
    <div class="social-login__divider"><span>or continue with</span></div>
    <div class="social-login__buttons">
      <button
        v-for="provider in enabledProviders"
        :key="provider"
        type="button"
        class="social-login__button"
        :aria-label="`Continue with ${provider}`"
        @click="start(provider)"
      >
        <svg v-if="provider === 'Google'" viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
        </svg>
        <svg v-else viewBox="0 0 23 23" width="18" height="18" aria-hidden="true">
          <path fill="#f35325" d="M1 1h10v10H1z"/>
          <path fill="#81bc06" d="M12 1h10v10H12z"/>
          <path fill="#05a6f0" d="M1 12h10v10H1z"/>
          <path fill="#ffba08" d="M12 12h10v10H12z"/>
        </svg>
        {{ provider }}
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import { isSocialLoginEnabled, startSocialLogin } from '@/utils/socialLogin'
import type { SocialLoginAccount, SocialLoginProvider } from '@/types'

const PROVIDERS: SocialLoginProvider[] = ['Google', 'Microsoft']

export default defineComponent({
  name: 'SocialLoginButtons',
  props: {
    account: { type: String as PropType<SocialLoginAccount>, required: true }
  },
  computed: {
    enabledProviders(): SocialLoginProvider[] {
      return PROVIDERS.filter(isSocialLoginEnabled)
    }
  },
  methods: {
    start(provider: SocialLoginProvider): void {
      startSocialLogin(provider, this.account, this.$route.query.redirect as string | undefined)
    }
  }
})
</script>

<style scoped>
.social-login {
  margin-top: var(--spacing-lg);
}

.social-login__divider {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  color: var(--color-gray-400);
  font-size: var(--font-size-xs);
  margin-bottom: var(--spacing-md);
}

.social-login__divider::before,
.social-login__divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--color-gray-200);
}

.social-login__buttons {
  display: flex;
  gap: var(--spacing-sm);
}

.social-login__button {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  padding: 10px 14px;
  border: 1px solid var(--border-input);
  border-radius: var(--border-radius);
  background: var(--color-white);
  color: var(--color-gray-700);
  font-size: var(--font-size-sm);
  font-weight: 500;
  cursor: pointer;
  transition: background var(--transition-fast), border-color var(--transition-fast);
}

.social-login__button:hover {
  background: var(--color-gray-50);
  border-color: var(--color-gray-400);
}
</style>
