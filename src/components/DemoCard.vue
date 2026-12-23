<template>
  <article class="demo-card">
    <header
      v-if="title"
      class="demo-card-header"
    >
      {{ title }}
    </header>
    <div class="demo-card-body">
      <slot>Default slot fallback</slot>
    </div>
    <footer
      v-if="$slots.footer"
      class="demo-card-footer"
    >
      <slot name="footer" />
    </footer>
  </article>
</template>

<script setup lang="ts">
defineProps<{
  title?: string
}>()
</script>

<style scoped>
.demo-card {
  border: 1px solid #d0d7de;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
}

.demo-card-header {
  font-weight: 600;
  padding: 0.65rem 1rem;
  background: #f6f8fa;
  border-bottom: 1px solid #d0d7de;
}

.demo-card-body {
  padding: 0.9rem 1rem;
}

.demo-card-footer {
  padding: 0.55rem 1rem;
  background: #f6f8fa;
  border-top: 1px solid #d0d7de;
  font-size: 0.875rem;
  color: #57606a;
}
</style>
