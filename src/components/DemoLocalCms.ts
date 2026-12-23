import { defineComponent, type PropType } from 'vue'
import { useJsonToVue, type JsonContent } from '../../lib/main.js'
import DemoCard from './DemoCard.vue'
import DemoBadge from './DemoBadge.vue'

export type LocalComponents = {
  DemoCard: typeof DemoCard
  DemoBadge: typeof DemoBadge
}

export default defineComponent({
  name: 'DemoLocalCms',
  props: {
    content: {
      type: Array as PropType<JsonContent<LocalComponents>>,
      required: true
    }
  },
  setup(props) {
    const { generate, registerComponents } = useJsonToVue<LocalComponents>()
    registerComponents({ DemoCard, DemoBadge })
    return () => generate(props.content)
  }
})
