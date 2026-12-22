import { defineComponent, type PropType } from 'vue'
import { useJsonToVue } from './useJsonToVue.js'
import type { JsonContent } from './types.js'

const { generate } = useJsonToVue()

export const JsonToVue = defineComponent({
  name: 'JsonToVue',
  props: {
    content: {
      type: Array as PropType<JsonContent>,
      required: true
    }
  },
  setup(props) {
    return () => generate(props.content)
  }
})
