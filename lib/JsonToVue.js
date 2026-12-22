import { useJsonToVue } from './useJsonToVue'
const { generate } = useJsonToVue()

export const JsonToVue =  {
  name: 'JsonToVue',
  props: {
    content: {
      type: Array,
      required: true
    }
  },
  setup (props) {
    return () => generate(props.content)
  }
}
