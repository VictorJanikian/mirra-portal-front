<template>
  <AuthCard>
    <span class="auth-badge">Affiliate program</span>
    <h2 class="auth-title">Become an affiliate</h2>
    <p class="auth-subtitle">Get your referral code and share Mirra AI</p>

    <form @submit.prevent="handleRegister" class="auth-form">
      <BaseInput v-model="name" label="Name" placeholder="Your name" :error="errors.name" />
      <BaseInput v-model="email" label="Email" type="email" placeholder="you@email.com" :error="errors.email" />
      <BaseInput v-model="password" label="Password" type="password" placeholder="Minimum 6 characters" :error="errors.password" />

      <div v-if="serverError" class="auth-error">{{ serverError }}</div>

      <BaseButton type="submit" :loading="loading" block>Join the program</BaseButton>
    </form>

    <SocialLoginButtons account="affiliate" />

    <p class="auth-link">
      Already an affiliate? <router-link :to="{ name: 'AffiliateLogin' }">Sign In</router-link>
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
import { isValidEmail, isValidPassword } from '@/utils/validators'
import { extractErrorMessage } from '@/utils/errors'

export default defineComponent({
  name: 'AffiliateRegisterView',
  components: { AuthCard, SocialLoginButtons, BaseInput, BaseButton },
  data() {
    return {
      name: '',
      email: '',
      password: '',
      loading: false,
      serverError: '',
      errors: { name: '', email: '', password: '' }
    }
  },
  methods: {
    validate(): boolean {
      this.errors = { name: '', email: '', password: '' }
      if (!this.name) this.errors.name = 'Please enter your name'
      if (!this.email) this.errors.email = 'Please enter your email'
      else if (!isValidEmail(this.email)) this.errors.email = 'Invalid email'
      if (!this.password) this.errors.password = 'Please enter a password'
      else if (!isValidPassword(this.password)) this.errors.password = 'Password must be at least 6 characters'
      return !this.errors.name && !this.errors.email && !this.errors.password
    },
    async handleRegister(): Promise<void> {
      if (!this.validate()) return
      this.loading = true
      this.serverError = ''
      try {
        await useAffiliateAuth().register(this.name, this.email, this.password)
      } catch (e: unknown) {
        this.serverError = extractErrorMessage(e, 'Failed to create your affiliate account. Please try again.')
      } finally {
        this.loading = false
      }
    }
  }
})
</script>

<style scoped src="./affiliate-auth.css"></style>
