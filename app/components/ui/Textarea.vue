<!-- Multi-line text field. -->
<script setup lang="ts">
const model = defineModel<string>()
const { id, describedBy, invalid } = useField()
</script>

<template>
  <textarea :id="id" v-model="model" class="area" :class="{ invalid }" rows="3" :aria-invalid="invalid || undefined" :aria-describedby="describedBy" />
</template>

<style scoped>
.area { width: 100%; min-height: 80px; padding: 10px 14px; border: 1px solid var(--line-strong); border-radius: var(--r-control); background: var(--surface); resize: vertical; line-height: 1.45; }
.area:hover { border-color: var(--ink-2); }
.area:focus { outline: none; border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
.area.invalid { border-color: var(--alert); }
.area::placeholder { color: var(--ink-3); opacity: 1; }
@media (pointer: coarse) { .area { font-size: 16px; } }
</style>
