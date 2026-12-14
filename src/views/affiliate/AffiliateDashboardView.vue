<template>
  <div class="affiliate-page">
    <header class="affiliate-header">
      <img :src="logo" alt="Mirra AI" class="affiliate-header__logo" />
      <span class="affiliate-header__title">Affiliate program</span>
      <div class="affiliate-header__user">
        <span>{{ affiliate?.Name }}</span>
        <BaseButton variant="secondary" small @click="logout">Sign out</BaseButton>
      </div>
    </header>

    <main class="affiliate-content">
      <section class="card affiliate-referral">
        <div>
          <p class="affiliate-referral__label">Your referral code</p>
          <p class="affiliate-referral__code">{{ affiliate?.ReferralCode }}</p>
        </div>
        <div class="affiliate-referral__link">
          <p class="affiliate-referral__label">Share this link</p>
          <div class="affiliate-referral__link-row">
            <input class="affiliate-referral__input" :value="referralLink" readonly @focus="selectAll" />
            <BaseButton small @click="copyReferralLink">Copy link</BaseButton>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="affiliate-summary">
          <h2 class="affiliate-summary__title">Your referrals</h2>
          <span class="affiliate-summary__stats">
            {{ referrals.length }} sign-ups · {{ paidReferralsCount }} on a paid plan
          </span>
        </div>

        <div v-if="loading" class="affiliate-state">
          <span class="spinner" style="color: var(--color-primary); width: 28px; height: 28px;"></span>
        </div>
        <div v-else-if="loadError" class="affiliate-state">
          <p>{{ loadError }}</p>
          <BaseButton small @click="loadReferrals">Try again</BaseButton>
        </div>
        <p v-else-if="!referrals.length" class="affiliate-state">
          No one has signed up with your code yet. Share your link to get started!
        </p>
        <table v-else class="affiliate-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Plan</th>
              <th>Signed up</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(referral, index) in referrals" :key="index">
              <td>{{ referral.Name }}</td>
              <td>{{ referral.MaskedEmail }}</td>
              <td>
                <span class="plan-badge" :class="{ 'plan-badge--paid': isPaidPlan(referral) }">
                  {{ referral.SubscriptionPlanName }}
                </span>
                <span v-if="isPaidPlan(referral) && referral.SubscriptionStatusName !== 'Active'" class="plan-status">
                  {{ formatStatus(referral.SubscriptionStatusName) }}
                </span>
              </td>
              <td>{{ formatDate(referral.SignedUpAt) }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import logo from '@/assets/mirra-logo.png'
import BaseButton from '@/components/ui/BaseButton.vue'
import affiliateService from '@/services/affiliateService'
import { useAffiliateAuth } from '@/composables/useAffiliateAuth'
import { useToast } from '@/composables/useToast'
import { buildReferralLink } from '@/utils/referralCode'
import { extractErrorMessage } from '@/utils/errors'
import type { Affiliate, ReferredCustomer } from '@/types'

const FREE_PLAN_ID = 0

export default defineComponent({
  name: 'AffiliateDashboardView',
  components: { BaseButton },
  data() {
    return {
      logo: logo as string,
      referrals: [] as ReferredCustomer[],
      loading: false,
      loadError: ''
    }
  },
  computed: {
    affiliate(): Affiliate | null {
      return useAffiliateAuth().state.affiliate
    },
    referralLink(): string {
      return this.affiliate ? buildReferralLink(this.affiliate.ReferralCode) : ''
    },
    paidReferralsCount(): number {
      return this.referrals.filter(this.isPaidPlan).length
    }
  },
  mounted() {
    this.loadReferrals()
  },
  methods: {
    async loadReferrals(): Promise<void> {
      this.loading = true
      this.loadError = ''
      try {
        const { data } = await affiliateService.getReferrals()
        this.referrals = data
      } catch (e: unknown) {
        this.loadError = extractErrorMessage(e, 'Could not load your referrals.')
      } finally {
        this.loading = false
      }
    },
    isPaidPlan(referral: ReferredCustomer): boolean {
      return referral.SubscriptionPlanId !== FREE_PLAN_ID
    },
    formatStatus(status: string): string {
      return status.replace(/_/g, ' ')
    },
    formatDate(value: string | null): string {
      return value ? new Date(value).toLocaleDateString() : '-'
    },
    selectAll(event: FocusEvent): void {
      (event.target as HTMLInputElement).select()
    },
    async copyReferralLink(): Promise<void> {
      try {
        await navigator.clipboard.writeText(this.referralLink)
        useToast().success('Referral link copied!')
      } catch {
        useToast().error('Could not copy the link. Please copy it manually.')
      }
    },
    logout(): void {
      useAffiliateAuth().logout()
    }
  }
})
</script>

<style scoped>
.affiliate-page {
  min-height: 100vh;
  background: var(--color-gray-50);
}

.affiliate-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  height: 64px;
  padding: 0 var(--spacing-xl);
  background: var(--color-white);
  border-bottom: 1px solid var(--border-color);
}

.affiliate-header__logo {
  height: 40px;
}

.affiliate-header__title {
  font-weight: 600;
  color: var(--color-gray-700);
}

.affiliate-header__user {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  font-size: var(--font-size-sm);
  color: var(--color-gray-600);
}

.affiliate-content {
  max-width: 960px;
  margin: 0 auto;
  padding: var(--spacing-xl) var(--spacing-md);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.affiliate-referral {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xl);
  align-items: flex-end;
}

.affiliate-referral__label {
  font-size: var(--font-size-sm);
  color: var(--color-gray-500);
  margin-bottom: var(--spacing-xs);
}

.affiliate-referral__code {
  font-size: var(--font-size-3xl);
  font-weight: 700;
  letter-spacing: 0.15em;
  color: var(--color-primary-dark);
}

.affiliate-referral__link {
  flex: 1;
  min-width: 260px;
}

.affiliate-referral__link-row {
  display: flex;
  gap: var(--spacing-sm);
}

.affiliate-referral__input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--border-input);
  border-radius: var(--border-radius);
  font-size: var(--font-size-sm);
  color: var(--color-gray-700);
  background: var(--color-gray-50);
}

.affiliate-summary {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}

.affiliate-summary__title {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--color-gray-900);
}

.affiliate-summary__stats {
  font-size: var(--font-size-sm);
  color: var(--color-gray-500);
}

.affiliate-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-2xl) 0;
  color: var(--color-gray-500);
  text-align: center;
}

.affiliate-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--font-size-sm);
}

.affiliate-table th {
  text-align: left;
  font-weight: 600;
  color: var(--color-gray-500);
  padding: var(--spacing-sm);
  border-bottom: 1px solid var(--border-color);
}

.affiliate-table td {
  padding: var(--spacing-sm);
  border-bottom: 1px solid var(--color-gray-100);
  color: var(--color-gray-700);
}

.plan-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--color-gray-100);
  color: var(--color-gray-600);
  font-size: var(--font-size-xs);
  font-weight: 600;
}

.plan-badge--paid {
  background: var(--color-success-light);
  color: #047857;
}

.plan-status {
  margin-left: var(--spacing-xs);
  font-size: var(--font-size-xs);
  color: var(--color-warning);
}

@media (max-width: 640px) {
  .affiliate-header {
    padding: 0 var(--spacing-md);
  }

  .affiliate-header__title {
    display: none;
  }

  .affiliate-table th:nth-child(2),
  .affiliate-table td:nth-child(2) {
    display: none;
  }
}
</style>
