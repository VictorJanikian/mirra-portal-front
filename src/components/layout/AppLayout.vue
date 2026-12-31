<template>
  <div class="app-layout">
    <div
      v-if="sidebarOpen"
      class="app-layout__overlay"
      @click="sidebarOpen = false"
    />

    <AppSidebar
      :mobile-open="sidebarOpen"
      @new-configuration="handleNewConfiguration"
    />

    <div class="app-layout__main">
      <AppHeader @toggle-sidebar="sidebarOpen = !sidebarOpen" />
      <main class="app-layout__content">
        <router-view />
      </main>
    </div>

    <!-- Modal: New Connection -->
    <BaseModal
      :show="showConfigModal"
      :title="configModalTitle"
      @close="showConfigModal = false"
    >
      <PlatformPicker
        v-if="newConfigPlatformId === null"
        @select="newConfigPlatformId = $event"
      />
      <ConfigurationForm
        v-else
        :platform-id="newConfigPlatformId"
        :cancel-label="pickedPlatformInModal ? 'Back' : 'Cancel'"
        @saved="onConfigSaved"
        @cancel="leaveConfigForm"
      />
    </BaseModal>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import ConfigurationForm from '@/components/configuration/ConfigurationForm.vue'
import PlatformPicker from '@/components/configuration/PlatformPicker.vue'
import { useConfigurations } from '@/composables/useConfigurations'
import { useSubscription } from '@/composables/useSubscription'
import { useToast } from '@/composables/useToast'
import { PLATFORM_LABELS } from '@/types'

export default defineComponent({
  name: 'AppLayout',
  components: { AppSidebar, AppHeader, BaseModal, ConfigurationForm, PlatformPicker },
  provide() {
    return {
      openNewConfigurationModal: this.handleNewConfiguration
    }
  },
  data() {
    return {
      sidebarOpen: false,
      showConfigModal: false,
      newConfigPlatformId: null as number | null,
      pickedPlatformInModal: false
    }
  },
  computed: {
    configModalTitle(): string {
      return this.newConfigPlatformId === null
        ? 'Choose a platform'
        : `Connect ${PLATFORM_LABELS[this.newConfigPlatformId]}`
    }
  },
  methods: {
    handleNewConfiguration(platformId: number | null = null): void {
      this.newConfigPlatformId = platformId
      this.pickedPlatformInModal = platformId === null
      this.sidebarOpen = false
      this.showConfigModal = true
    },
    leaveConfigForm(): void {
      if (this.pickedPlatformInModal) {
        this.newConfigPlatformId = null
        return
      }
      this.showConfigModal = false
    },
    async onConfigSaved(): Promise<void> {
      this.showConfigModal = false
      const { fetchAll } = useConfigurations()
      const { fetchRemainingConfigurations } = useSubscription()
      await Promise.all([fetchAll(), fetchRemainingConfigurations()])
      const { success } = useToast()
      success('Connection created successfully!')
    }
  }
})
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
}

.app-layout__overlay {
  display: none;
}

.app-layout__main {
  flex: 1;
  min-width: 0;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-layout__content {
  flex: 1;
  padding: var(--spacing-xl);
  background: var(--color-gray-50);
}

@media (max-width: 992px) {
  .app-layout__main {
    margin-left: 0;
  }

  .app-layout__overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.3);
    z-index: 940;
  }
}

@media (max-width: 600px) {
  .app-layout__content {
    padding: var(--spacing-md);
  }
}
</style>
