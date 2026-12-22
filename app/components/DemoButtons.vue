<!-- "Try it without typing": enters the demo bank as a customer or an administrator. -->
<script setup lang="ts">
const { enter, entering } = useDemoEntry()

// Buttons stay inert until hydration, so an early tap is never silently lost.
const ready = ref(false)
onMounted(() => { ready.value = true })
</script>

<template>
  <div class="demo-buttons">
    <button class="btn btn-lg" type="button" :disabled="!ready || entering !== null" @click="enter('customer')">
      <span v-if="entering === 'customer'" class="spinner" aria-hidden="true" />
      Enter as a customer
      <AppIcon name="arrow-right" :size="18" />
    </button>
    <button class="btn btn-secondary btn-lg" type="button" :disabled="!ready || entering !== null" @click="enter('admin')">
      <span v-if="entering === 'admin'" class="spinner" aria-hidden="true" />
      <AppIcon v-else name="shield" :size="18" />
      Enter as an administrator
    </button>
  </div>
</template>

<style scoped>
.demo-buttons { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.demo-buttons .btn { white-space: normal; }

@media (max-width: 480px) {
  .demo-buttons .btn { width: 100%; }
}
</style>
