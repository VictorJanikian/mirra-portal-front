<template>
  <AuthCard>
    <template v-if="request">
      <h2 class="auth-title">Connect WordPress</h2>
      <p class="auth-subtitle">
        The site <strong>{{ siteHost }}</strong> wants to sign in to Mirra AI with your account
        <strong>{{ userEmail }}</strong>.
      </p>

      <div class="auth-form">
        <p class="connect-warning">
          It will have access to your Mirra AI account, including your schedules. Only continue if this is your site and you started
          this sign in from its WordPress admin.
        </p>

        <div v-if="serverError" class="auth-error">{{ serverError }}</div>

        <BaseButton :loading="loading" block @click="authorize">Allow and go back to WordPress</BaseButton>
        <BaseButton variant="secondary" :disabled="loading" block @click="cancel">Cancel</BaseButton>
      </div>

      <p class="auth-link">
        Not your account? <a href="#" @click.prevent="switchAccount">Use another one</a>
      </p>
    </template>

    <template v-else>
      <h2 class="auth-title">Invalid link</h2>
      <p class="auth-subtitle">Go back to the Mirra AI page in your WordPress admin and try to sign in again.</p>
    </template>
  </AuthCard>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import AuthCard from '@/components/auth/AuthCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import authService from '@/services/authService'
import { useAuth } from '@/composables/useAuth'
import { buildWordpressReturnUrl, parseWordpressLoginRequest, type WordpressLoginRequest } from '@/utils/wordpressLogin'
import { extractErrorMessage } from '@/utils/errors'

export default defineComponent({
  name: 'WordpressConnectView',
  components: { AuthCard, BaseButton },
  data() {
    return {
      loading: false,
      serverError: ''
    }
  },
  computed: {
    request(): WordpressLoginRequest | null {
      return parseWordpressLoginRequest(this.$route.query)
    },
    siteHost(): string {
      return this.request ? new URL(this.request.returnUrl).host : ''
    },
    userEmail(): string {
      return useAuth().state.user?.Email || ''
    }
  },
  methods: {
    async authorize(): Promise<void> {
      if (!this.request) return
      this.loading = true
      this.serverError = ''
      try {
        const { data } = await authService.createWordpressLoginCode(this.request.codeChallenge)
        this.returnToWordpress({ code: data.Code })
      } catch (e: unknown) {
        this.serverError = extractErrorMessage(e, 'We could not connect your site. Please try again.')
        this.loading = false
      }
    },
    cancel(): void {
      this.returnToWordpress({ error: 'access_denied' })
    },
    returnToWordpress(result: Record<string, string>): void {
      if (this.request) window.location.assign(buildWordpressReturnUrl(this.request, result))
    },
    switchAccount(): void {
      const redirect = this.$route.fullPath
      useAuth().logout()
      this.$router.push({ name: 'Login', query: { redirect } })
    }
  }
})
</script>

<style scoped src="./affiliate/affiliate-auth.css"></style>
<style scoped>
.connect-warning {
  color: var(--color-gray-500);
  font-size: var(--font-size-sm);
  line-height: 1.5;
}
</style>
