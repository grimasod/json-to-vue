import { h, resolveComponent, type Component } from 'vue'
import type {
  ComponentMap,
  GenerateJsonToVue,
  JsonContent,
  JsonToVueChildren,
  JsonToVueSlots,
  UseJsonToVueReturn
} from './types.js'

export function useJsonToVue<
  TComponents extends ComponentMap = ComponentMap
>(): UseJsonToVueReturn<TComponents> {
  const localComponents: ComponentMap = {}

  const registerComponents = (newComponents: Partial<TComponents>): void => {
    for (const comp in newComponents) {
      const component = newComponents[comp]
      if (component) {
        localComponents[comp] = component
      }
    }
  }

  const generateImpl = (
    content: JsonContent,
    isSlots = false
  ): JsonToVueChildren | JsonToVueSlots => {
    if (!Array.isArray(content)) {
      return null
    }
    if (isSlots) {
      const slots = content.reduce<Record<string, unknown[]>>(
        (previousValue, currentValue) => {
          if (currentValue == null) {
            return previousValue
          }
          if (
            typeof currentValue === 'string' ||
            !currentValue.slot ||
            currentValue.slot === 'default'
          ) {
            return {
              ...previousValue,
              default: [...(previousValue.default ?? []), currentValue]
            }
          }
          return {
            ...previousValue,
            [currentValue.slot]: [currentValue]
          }
        },
        { default: [] }
      )
      const renderedSlots: JsonToVueSlots = {
        default: () => generateImpl(slots.default as JsonContent) as JsonToVueChildren
      }
      for (const name in slots) {
        if (name !== 'default') {
          const slotContent = slots[name] as JsonContent
          renderedSlots[name] = () => generateImpl(slotContent) as JsonToVueChildren
        }
      }
      return renderedSlots
    }
    return content.map((item) => {
      if (item == null) {
        return null
      }
      if (typeof item === 'string') {
        return item
      }
      const resolvedComponent = item.component
        ? localComponents[item.component] || resolveComponent(item.component)
        : null
      const target: string | Component = resolvedComponent || item.element || 'div'
      const hasComponentChildren = Boolean(
        resolvedComponent && typeof resolvedComponent !== 'string'
      )
      const children = item.children
        ? generateImpl(item.children, hasComponentChildren)
        : undefined
      return h(
        target as Component,
        item.attributes || null,
        (children ?? undefined) as JsonToVueSlots | Array<string | ReturnType<typeof h> | null> | undefined
      )
    })
  }

  return {
    registerComponents,
    generate: generateImpl as GenerateJsonToVue<TComponents>
  }
}
