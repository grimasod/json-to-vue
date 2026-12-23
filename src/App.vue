<template>
  <main class="container">
    <header class="page-header">
      <h1>json-to-vue</h1>
      <p class="subtitle">
        Typed Vue render trees from JSON arrays — runnable v2 examples.
      </p>
      <nav class="links">
        <a
          href="https://github.com/grimasod/json-to-vue"
          target="_blank"
          rel="noreferrer"
        >GitHub</a>
        <a
          href="https://www.npmjs.com/package/json-to-vue"
          target="_blank"
          rel="noreferrer"
        >npm</a>
      </nav>
    </header>

    <div
      class="tabs"
      role="tablist"
    >
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab.id"
        :class="['tab', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <section class="panel">
      <JsonToVue
        v-if="activeTab === 'basic'"
        :content="basicContent"
      />
      <DemoLocalCms
        v-else-if="activeTab === 'local'"
        :content="localContent"
      />
      <DemoAsyncCms
        v-else
        :content="asyncContent"
      />
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { JsonToVue, type JsonContent } from '../lib/main.js'
import DemoLocalCms, { type LocalComponents } from './components/DemoLocalCms.js'
import DemoAsyncCms from './components/DemoAsyncCms.js'

type TabId = 'basic' | 'local' | 'async'

const tabs: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: 'basic', label: 'Basic (<JsonToVue>)' },
  { id: 'local', label: 'Typed Local Composable' },
  { id: 'async', label: 'Async Dynamic Imports' }
]

const activeTab = ref<TabId>('basic')

const basicContent: JsonContent = [
  {
    element: 'h2',
    children: ['Plain HTML elements & attributes']
  },
  {
    element: 'p',
    children: [
      'Mixed text with ',
      { element: 'strong', children: ['nested elements'] },
      ' and links like ',
      {
        element: 'a',
        attributes: {
          href: 'https://vuejs.org/',
          target: '_blank',
          rel: 'noreferrer'
        },
        children: ['Vue.js']
      },
      '.'
    ]
  },
  {
    element: 'ul',
    children: [
      { element: 'li', children: ['Default tag is div when element is omitted'] },
      { element: 'li', children: ['Numbers render as text, booleans are skipped'] }
    ]
  }
]

const localContent: JsonContent<LocalComponents> = [
  {
    component: 'DemoCard',
    attributes: { title: 'Outer Card (named + default slots)' },
    children: [
      {
        element: 'p',
        children: [
          'Rendered via ',
          { component: 'DemoBadge', children: ['useJsonToVue<LocalComponents>()'] }
        ]
      },
      {
        slot: 'footer',
        element: 'span',
        children: ['First footer node — ']
      },
      {
        slot: 'footer',
        element: 'span',
        children: ['second footer node (appended, not overwritten).']
      }
    ]
  },
  {
    component: 'DemoCard',
    attributes: { title: 'Fallback Slot Card (empty children)' },
    children: []
  }
]

const asyncContent: JsonContent = [
  {
    component: 'DemoAsyncBox',
    attributes: { heading: 'Loaded lazily with defineAsyncComponent()' },
    children: [
      'Registered per composable instance inside setup() for SSR safety.'
    ]
  }
]
</script>

<style scoped>
.container {
  max-width: 680px;
  margin: 2.5rem auto;
  padding: 0 1rem;
  font-family: system-ui, -apple-system, sans-serif;
  color: #1f2328;
  line-height: 1.5;
}

.page-header {
  margin-bottom: 1.5rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.75rem;
}

.subtitle {
  margin: 0.25rem 0 0.75rem;
  color: #57606a;
}

.links {
  display: flex;
  gap: 1rem;
}

.links a {
  color: #0969da;
  text-decoration: none;
}

.links a:hover {
  text-decoration: underline;
}

.tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.tab {
  padding: 0.45rem 0.85rem;
  border: 1px solid #d0d7de;
  border-radius: 6px;
  background: #f6f8fa;
  color: #1f2328;
  cursor: pointer;
  font-size: 0.9rem;
}

.tab.active {
  background: #0969da;
  border-color: #0969da;
  color: #ffffff;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
  border: 1px solid #d0d7de;
  border-radius: 8px;
  background: #fafbfc;
}
</style>
