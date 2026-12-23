import { defineAsyncComponent, defineComponent, type Component, type PropType } from 'vue'
import { useJsonToVue, type ComponentMap, type JsonContent } from '../../lib/main.js'

const asyncLoaders: Record<string, () => Promise<Component>> = {
  DemoAsyncBox: () => import('./library/DemoAsyncBox.vue')
}

function collectAsyncComponents(
  content: JsonContent,
  registry: ComponentMap = {}
): ComponentMap {
  for (const item of content) {
    if (!item || typeof item !== 'object') {
      continue
    }
    if (item.component && !(item.component in registry)) {
      const loader = asyncLoaders[item.component]
      if (loader) {
        registry[item.component] = defineAsyncComponent(loader)
      }
    }
    if (item.children) {
      collectAsyncComponents(item.children, registry)
    }
  }
  return registry
}

export default defineComponent({
  name: 'DemoAsyncCms',
  props: {
    content: {
      type: Array as PropType<JsonContent>,
      required: true
    }
  },
  setup(props) {
    const { generate, registerComponents } = useJsonToVue()
    registerComponents(collectAsyncComponents(props.content))
    return () => generate(props.content)
  }
})
