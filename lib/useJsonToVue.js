import { h, resolveComponent  } from 'vue'

const localComponents = {}

const registerComponents = (newComponents) => {
  for (const comp in newComponents) {
    localComponents[comp] = newComponents[comp]
  }
}

const generate = (content, isSlots = false) => {
  if (!Array.isArray(content)) {
    return null
  }
  if (isSlots) {
    const slots = content.reduce(
      (previousValue, currentValue) => {
        if (currentValue == null) {
          return previousValue
        }
        if (typeof currentValue === 'string' || !currentValue.slot || currentValue.slot === 'default') {
          return {
            ...previousValue,
            default: [...previousValue.default, currentValue]
          }
        }
        return {
          ...previousValue,
          [currentValue.slot]: () => generate([currentValue])
        }
      },
      { default: [] }
    )
    return {
      ...slots,
      default: () => generate(slots.default)
    }
  }
  return content.map(item => {
    if (item == null) {
      return null
    }
    if (typeof item === 'string') {
      return item
    }
    const globalComponent = item.component ? localComponents[item.component] || resolveComponent(item.component) : null
    return h(
      globalComponent || item.element || 'div',
      item.attributes || null,
      generate(item.children, Boolean(globalComponent && (typeof globalComponent !== 'string')))
    )
  })
}

export function useJsonToVue() {
  return {
    registerComponents,
    generate
  }
}
