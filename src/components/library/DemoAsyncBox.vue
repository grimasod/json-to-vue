<template>
  <div class="demo-async-box">
    <strong>{{ heading }}</strong>
    <div
      v-if="$slots.default"
      class="demo-async-body"
    >
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  heading: string
}>()
</script>

<style scoped>
.demo-async-box {
  border: 1px dashed #0969da;
  border-radius: 8px;
  padding: 0.9rem 1rem;
  background: #f0f7ff;
}

.demo-async-body {
  margin-top: 0.4rem;
}
</style>
