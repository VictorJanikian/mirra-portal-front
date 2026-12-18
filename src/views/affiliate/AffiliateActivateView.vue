<template>
  <AuthCard>
    <span class="auth-badge">Affiliate program</span>
    <h2 class="auth-title">Activate your account</h2>
    <p class="auth-subtitle">
      We sent a 6-digit code to <strong>{{ email }}</strong>.
    </p>

    <form @submit.prevent="handleActivate" class="auth-form">
      <BaseInput v-model="code" label="Code" placeholder="000000" maxlength="6" :error="codeError" />

      <div v-if="serverError" class="auth-error">{{ serverError }}</div>

      <BaseButton type="submit" :loading="loading" block>Validate</BaseButton>
    </form>

    <p class="auth-link">
      <router-link :to="{ name: 'AffiliateLogin' }">Go back</router-link>
    </p>
  </AuthCard>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import AuthCard from '@/components/auth/AuthCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useAffiliateAuth } from '@/composables/useAffiliateAuth'
import { extractErrorMessage } from '@/utils/errors'

export default defineComponent({
  name: 'AffiliateActivateView',
  components: { AuthCard, BaseInput, BaseButton },
  data() {
    return {
      code: '',
      codeError: '',
      loading: false,
      serverError: ''
    }
  },
  computed: {
    email(): string {
      return (this.$route.query.email as string) || ''
    }
  },
  methods: {
    async handleActivate(): Promise<void> {
      const code = String(this.code).trim()
      this.codeError = /^\d{6}$/.test(code) ? '' : 'Please enter the complete 6-digit code'
      if (this.codeError) return
      this.loading = true
      this.serverError = ''
      try {
        await useAffiliateAuth().activate(this.email, code)
      } catch (e: unknown) {
        this.serverError = extractErrorMessage(e, 'Invalid code. Please try again.')
      } finally {
        this.loading = false
      }
    }
  }
})
</script>

<style scoped src="./affiliate-auth.css"></style>
