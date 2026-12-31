<template>
  <div class="platform-picker">
    <button
      v-for="platform in platforms"
      :key="platform.id"
      type="button"
      class="platform-picker__option"
      @click="$emit('select', platform.id)"
    >
      <PlatformIcon :platform-id="platform.id" class="platform-picker__icon" />
      {{ platform.label }}
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import PlatformIcon from '@/components/configuration/PlatformIcon.vue'
import { PLATFORM_WORDPRESS, PLATFORM_INSTAGRAM, PLATFORM_LABELS } from '@/types'

export default defineComponent({
  name: 'PlatformPicker',
  components: { PlatformIcon },
  emits: ['select'],
  data() {
    return {
      platforms: [PLATFORM_WORDPRESS, PLATFORM_INSTAGRAM].map(id => ({ id, label: PLATFORM_LABELS[id] }))
    }
  }
})
</script>

<style scoped>
.platform-picker {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
}

.platform-picker__option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-lg) var(--spacing-sm);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-lg);
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-gray-800);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.platform-picker__option:hover,
.platform-picker__option:focus-visible {
  border-color: var(--color-primary);
  background: var(--color-primary-lighter);
}

.platform-picker__icon :deep(svg) {
  width: 36px;
  height: 36px;
}
</style>
