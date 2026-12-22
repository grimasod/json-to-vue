import { describe, it, expectTypeOf } from 'vitest'
import { defineComponent, h } from 'vue'
import {
  useJsonToVue,
  type JsonContent,
  type JsonNode,
  type JsonToVueChildren,
  type JsonToVueSlots
} from '../lib/main.js'

describe('TypeScript types', () => {
  it('supports typed component maps and readonly JSON literals', () => {
    const MyCard = defineComponent({
      name: 'MyCard',
      props: { title: String },
      setup: (_, { slots }) => () => h('div', slots.default?.())
    })

    const { registerComponents, generate } = useJsonToVue<{ MyCard: typeof MyCard }>()
    registerComponents({ MyCard })

    const content = [
      'hello',
      { element: 'h1', children: ['Heading'] },
      { component: 'MyCard', attributes: { title: 'Card' }, children: ['Body'] }
    ] as const satisfies JsonContent<{ MyCard: typeof MyCard }>

    expectTypeOf(generate(content)).toEqualTypeOf<JsonToVueChildren>()
    expectTypeOf(generate(content, true)).toEqualTypeOf<JsonToVueSlots>()
    expectTypeOf<JsonNode>().not.toBeAny()
  })

  it('rejects nodes setting both element and component', () => {
    const _invalid: JsonNode = {
      element: 'div',
      // @ts-expect-error element and component are mutually exclusive
      component: 'MyCard'
    }
    void _invalid
  })
})
