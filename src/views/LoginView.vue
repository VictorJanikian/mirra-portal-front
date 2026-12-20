<template>
  <AuthCard>
    <h2 class="auth-title">Welcome back</h2>
    <p class="auth-subtitle">Sign in to your account to continue</p>

    <form @submit.prevent="handleLogin" class="auth-form">
      <BaseInput
        v-model="email"
        label="Email"
        type="email"
        placeholder="you@email.com"
        :error="errors.email"
      />

      <BaseInput
        v-model="password"
        label="Password"
        type="password"
        placeholder="Your password"
        :error="errors.password"
      />

      <div class="auth-forgot">
        <router-link :to="{ path: '/forgot-password', query: $route.query }">
          Forgot my password
        </router-link>
      </div>

      <div v-if="serverError" class="auth-error">{{ serverError }}</div>

      <BaseButton type="submit" :loading="loading" block>
        Sign In
      </BaseButton>
    </form>

    <SocialLoginButtons account="customer" />

    <p class="auth-link">
      Don't have an account? <router-link :to="{ path: '/register', query: $route.query }">Sign Up</router-link>
    </p>

    <p class="auth-affiliate-link">
      Are you an affiliate? <router-link :to="{ name: 'AffiliateLogin' }">Access the affiliate program</router-link>
    </p>
  </AuthCard>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import AuthCard from '@/components/auth/AuthCard.vue'
import SocialLoginButtons from '@/components/auth/SocialLoginButtons.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useAuth } from '@/composables/useAuth'
import { isValidEmail } from '@/utils/validators'

interface LoginErrors {
  email: string
  password: string
}

export default defineComponent({
  name: 'LoginView',
  components: { AuthCard, SocialLoginButtons, BaseInput, BaseButton },
  data() {
    return {
      email: '',
      password: '',
      loading: false,
      serverError: (history.state?.socialLoginError as string) || '',
      errors: { email: '', password: '' } as LoginErrors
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
        const { login } = useAuth()
        await login(this.email, this.password)
      } catch (e: unknown) {
        const err = e as { response?: { data?: { Message?: string; message?: string } | string } }
        const data = err.response?.data
        if (typeof data === 'string') {
          this.serverError = data
        } else {
          this.serverError = data?.Message || data?.message || 'Login failed. Please check your credentials.'
        }
      } finally {
        this.loading = false
      }
    }
  }
})
</script>

<style scoped>
.auth-title {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  color: var(--color-gray-900);
  margin-bottom: var(--spacing-xs);
}

.auth-subtitle {
  color: var(--color-gray-500);
  font-size: var(--font-size-base);
  margin-bottom: var(--spacing-xl);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.auth-error {
  padding: 10px 14px;
  background: var(--color-danger-light);
  color: #991b1b;
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-sm);
  border: 1px solid #fecaca;
}

.auth-forgot {
  text-align: right;
  font-size: var(--font-size-sm);
  margin-top: calc(var(--spacing-md) * -1 + 12px);
}

.auth-forgot a {
  color: var(--color-primary);
  font-weight: 500;
  text-decoration: none;
  transition: color var(--transition-fast);
}

.auth-forgot a:hover {
  color: var(--color-primary-hover);
}

.auth-link {
  text-align: center;
  margin-top: var(--spacing-lg);
  font-size: var(--font-size-sm);
  color: var(--color-gray-500);
}

.auth-link a {
  color: var(--color-primary);
  font-weight: 500;
  text-decoration: none;
  transition: color var(--transition-fast);
}

.auth-link a:hover {
  color: var(--color-primary-hover);
}
.auth-affiliate-link {
  text-align: center;
  margin-top: var(--spacing-xl);
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--color-gray-200);
  font-size: var(--font-size-xs);
  color: var(--color-gray-500);
}

.auth-affiliate-link a {
  color: var(--color-primary);
  font-weight: 500;
  text-decoration: none;
}

.auth-affiliate-link a:hover {
  color: var(--color-primary-hover);
}
</style>
