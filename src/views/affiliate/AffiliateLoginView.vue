<template>
  <AuthCard>
    <span class="auth-badge">Affiliate program</span>
    <h2 class="auth-title">Affiliate sign in</h2>
    <p class="auth-subtitle">Track the customers who joined Mirra AI with your referral code</p>

    <form @submit.prevent="handleLogin" class="auth-form">
      <BaseInput v-model="email" label="Email" type="email" placeholder="you@email.com" :error="errors.email" />
      <BaseInput v-model="password" label="Password" type="password" placeholder="Your password" :error="errors.password" />

      <div v-if="serverError" class="auth-error">{{ serverError }}</div>

      <BaseButton type="submit" :loading="loading" block>Sign In</BaseButton>
    </form>

    <SocialLoginButtons account="affiliate" />

    <p class="auth-link">
      Not an affiliate yet? <router-link :to="{ name: 'AffiliateRegister' }">Join the program</router-link>
    </p>
    <p class="auth-link">
      <router-link :to="{ name: 'Login' }">Back to customer sign in</router-link>
    </p>
  </AuthCard>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import AuthCard from '@/components/auth/AuthCard.vue'
import SocialLoginButtons from '@/components/auth/SocialLoginButtons.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useAffiliateAuth } from '@/composables/useAffiliateAuth'
import { isValidEmail } from '@/utils/validators'
import { extractErrorMessage } from '@/utils/errors'

export default defineComponent({
  name: 'AffiliateLoginView',
  components: { AuthCard, SocialLoginButtons, BaseInput, BaseButton },
  data() {
    return {
      email: '',
      password: '',
      loading: false,
      serverError: (history.state?.socialLoginError as string) || '',
      errors: { email: '', password: '' }
    }
  },
  methods: {
    validate(): boolean {
      this.errors = { email: '', password: '' }
      if (!this.email) this.errors.email = 'Please enter your email'
      else if (!isValidEmail(this.email)) this.errors.email = 'Invalid email'
      if (!this.password) this.errors.password = 'Please enter your password'
      return !this.errors.email && !this.errors.password
    },
    async handleLogin(): Promise<void> {
      if (!this.validate()) return
      this.loading = true
      this.serverError = ''
      try {
        await useAffiliateAuth().login(this.email, this.password)
      } catch (e: unknown) {
        this.serverError = extractErrorMessage(e, 'We could not sign you in right now. Please try again in a few minutes.')
      } finally {
        this.loading = false
      }
    }
  }
})
</script>

<style scoped src="./affiliate-auth.css"></style>
