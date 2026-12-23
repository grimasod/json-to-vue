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
          if (currentValue == null || typeof currentValue === 'boolean') {
            return previousValue
          }
          const slotName =
            typeof currentValue === 'string' ||
            typeof currentValue === 'number' ||
            !currentValue.slot ||
            currentValue.slot === 'default'
              ? 'default'
              : currentValue.slot
          return {
            ...previousValue,
            [slotName]: [...(previousValue[slotName] ?? []), currentValue]
          }
        },
        {}
      )
      const renderedSlots: JsonToVueSlots = {}
      for (const name in slots) {
        const slotContent = slots[name] as JsonContent
        renderedSlots[name] = () => generateImpl(slotContent) as JsonToVueChildren
      }
      return renderedSlots
    }
    return content.map((item) => {
      if (item == null || typeof item === 'boolean') {
        return null
      }
      if (typeof item === 'string') {
        return item
      }
      if (typeof item === 'number') {
        return String(item)
      }
      const resolvedComponent = item.component
        ? localComponents[item.component] || resolveComponent(item.component)
        : null
      const target: string | Component = resolvedComponent || item.element || 'div'
      const hasComponentChildren = Boolean(
        resolvedComponent && typeof resolvedComponent !== 'string'
      )
      const children =
        Array.isArray(item.children) && item.children.length > 0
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
