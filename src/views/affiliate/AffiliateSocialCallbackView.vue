<template>
  <AuthCard>
    <h2 class="auth-title">Signing you in…</h2>
    <p class="auth-subtitle">Please wait a moment.</p>
  </AuthCard>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import AuthCard from '@/components/auth/AuthCard.vue'
import { useAffiliateAuth } from '@/composables/useAffiliateAuth'
import { completeSocialLogin } from '@/utils/socialLogin'
import { extractErrorMessage } from '@/utils/errors'

export default defineComponent({
  name: 'AffiliateSocialCallbackView',
  components: { AuthCard },
  async mounted() {
    try {
      const { provider, idToken, nonce } = completeSocialLogin(window.location.hash)
      await useAffiliateAuth().socialLogin(provider, idToken, nonce)
    } catch (e: unknown) {
      const error = extractErrorMessage(e, 'Social sign in failed. Please try again.')
      this.$router.replace({ name: 'AffiliateLogin', state: { socialLoginError: error } })
    }
  }
})
</script>

<style scoped src="./affiliate-auth.css"></style>
