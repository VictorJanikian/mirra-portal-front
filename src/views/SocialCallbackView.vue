<template>
  <AuthCard>
    <template v-if="needsCountry">
      <h2 class="auth-title">One last step</h2>
      <p class="auth-subtitle">Tell us your country to finish creating your account</p>

      <form @submit.prevent="handleCountry" class="auth-form">
        <BaseSelect
          v-model="country"
          label="Country"
          :options="countryOptions"
          placeholder="Select your country"
          :error="countryError"
        />
        <BaseButton type="submit" :loading="loading" block>Create account</BaseButton>
      </form>

      <p class="auth-link">
        <router-link :to="{ name: 'Login', query: redirectQuery }">Cancel</router-link>
      </p>
    </template>

    <template v-else>
      <h2 class="auth-title">Signing you in…</h2>
      <p class="auth-subtitle">Please wait a moment.</p>
    </template>
  </AuthCard>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import AuthCard from '@/components/auth/AuthCard.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useAuth } from '@/composables/useAuth'
import { useAffiliateAuth } from '@/composables/useAffiliateAuth'
import { completeSocialLogin, getSocialLoginOrigin, type SocialLoginResult } from '@/utils/socialLogin'
import { extractErrorMessage } from '@/utils/errors'
import { COUNTRIES } from '@/constants/countries'
import type { SelectOption } from '@/types'

export default defineComponent({
  name: 'SocialCallbackView',
  components: { AuthCard, BaseSelect, BaseButton },
  data() {
    return {
      ...getSocialLoginOrigin(),
      socialLoginResult: null as SocialLoginResult | null,
      needsCountry: false,
      country: '',
      countryError: '',
      loading: false
    }
  },
  computed: {
    countryOptions(): SelectOption[] {
      return COUNTRIES
    },
    redirectQuery(): Record<string, string> {
      return this.redirect ? { redirect: this.redirect } : {}
    }
  },
  async mounted() {
    try {
      const result = completeSocialLogin(window.location.hash)
      this.removeTokenFromUrl()

      if (this.account === 'affiliate') {
        await useAffiliateAuth().socialLogin(result.provider, result.idToken, result.nonce)
        return
      }
      this.socialLoginResult = result
      await this.signInCustomer()
    } catch (e: unknown) {
      this.returnToLogin(e)
    }
  },
  methods: {
    removeTokenFromUrl(): void {
      const path = this.account === 'affiliate' ? window.location.pathname : '/auth/callback'
      history.replaceState(history.state, '', path)
    },
    async signInCustomer(): Promise<void> {
      const outcome = await useAuth().socialLogin(this.socialLoginResult as SocialLoginResult, {
        country: this.country || undefined,
        redirect: this.redirect
      })
      this.needsCountry = outcome === 'countryRequired'
    },
    async handleCountry(): Promise<void> {
      this.countryError = this.country ? '' : 'Please select your country'
      if (this.countryError) return
      this.loading = true
      try {
        await this.signInCustomer()
      } catch (e: unknown) {
        this.returnToLogin(e)
      } finally {
        this.loading = false
      }
    },
    returnToLogin(error: unknown): void {
      const isAffiliate = this.account === 'affiliate'
      this.$router.replace({
        name: isAffiliate ? 'AffiliateLogin' : 'Login',
        query: isAffiliate ? {} : this.redirectQuery,
        state: { socialLoginError: this.describeError(error) }
      })
    },
    describeError(error: unknown): string {
      const failedBeforeReachingApi = error instanceof Error && !('isAxiosError' in error)
      return failedBeforeReachingApi
        ? error.message
        : extractErrorMessage(error, 'Social sign in failed. Please try again.')
    }
  }
})
</script>

<style scoped src="./affiliate/affiliate-auth.css"></style>
