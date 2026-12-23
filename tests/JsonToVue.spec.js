import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { JsonToVue, useJsonToVue } from '../lib/main.js'

const Card = defineComponent({
  name: 'TestCard',
  props: {
    title: {
      type: String,
      default: ''
    }
  },
  setup(props, { slots }) {
    return () =>
      h('article', { class: 'card' }, [
        props.title ? h('header', props.title) : null,
        h('main', slots.default?.()),
        slots.footer ? h('footer', slots.footer()) : null
      ])
  }
})

describe('JsonToVue', () => {
  it('renders plain text nodes without Vue prop-type warnings', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(JsonToVue, {
      props: {
        content: ['Hello JSON to Vue']
      }
    })

    expect(wrapper.text()).toBe('Hello JSON to Vue')
    expect(warnSpy).not.toHaveBeenCalled()
    warnSpy.mockRestore()
  })

  it('defaults element tag to div when omitted', () => {
    const wrapper = mount(JsonToVue, {
      props: {
        content: [
          { children: ['First'] },
          { children: ['Second'] }
        ]
      }
    })

    const divs = wrapper.findAll('div')
    expect(divs).toHaveLength(2)
    expect(divs[0].text()).toBe('First')
    expect(divs[1].text()).toBe('Second')
  })

  it('renders nested HTML elements, mixed text nodes, and attributes', () => {
    const wrapper = mount(JsonToVue, {
      props: {
        content: [
          {
            element: 'section',
            attributes: { id: 'intro', class: 'hero' },
            children: [
              {
                element: 'ul',
                children: [
                  { element: 'li', children: ['One'] },
                  {
                    element: 'li',
                    children: [
                      'Two ',
                      { element: 'span', children: ['nested'] },
                      '!'
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    })

    expect(wrapper.find('section#intro.hero').exists()).toBe(true)
    const items = wrapper.findAll('li')
    expect(items).toHaveLength(2)
    expect(items[0].text()).toBe('One')
    expect(items[1].text()).toBe('Two nested!')
    expect(items[1].find('span').text()).toBe('nested')
  })

  it('renders globally registered components and passes attributes as props', () => {
    const wrapper = mount(JsonToVue, {
      global: {
        components: { TestCard: Card }
      },
      props: {
        content: [
          {
            component: 'TestCard',
            attributes: { title: 'Global Card' },
            children: ['Body content']
          }
        ]
      }
    })

    expect(wrapper.find('article.card header').text()).toBe('Global Card')
    expect(wrapper.find('article.card main').text()).toBe('Body content')
  })

  it('renders default and named slots including multiple default children', () => {
    const wrapper = mount(JsonToVue, {
      global: {
        components: { TestCard: Card }
      },
      props: {
        content: [
          {
            component: 'TestCard',
            children: [
              { element: 'p', children: ['Default 1'] },
              { slot: 'default', element: 'p', children: ['Default 2'] },
              { slot: 'footer', element: 'span', children: ['Footer text'] }
            ]
          }
        ]
      }
    })

    const paragraphs = wrapper.findAll('main p')
    expect(paragraphs).toHaveLength(2)
    expect(paragraphs[0].text()).toBe('Default 1')
    expect(paragraphs[1].text()).toBe('Default 2')
    expect(wrapper.find('footer span').text()).toBe('Footer text')
  })

  it('supports nested components inside slots', () => {
    const wrapper = mount(JsonToVue, {
      global: {
        components: { TestCard: Card }
      },
      props: {
        content: [
          {
            component: 'TestCard',
            attributes: { title: 'Outer' },
            children: [
              {
                component: 'TestCard',
                attributes: { title: 'Inner' },
                children: ['Deep child']
              }
            ]
          }
        ]
      }
    })

    expect(wrapper.findAll('article.card')).toHaveLength(2)
    expect(wrapper.find('main article.card header').text()).toBe('Inner')
    expect(wrapper.find('main article.card main').text()).toBe('Deep child')
  })

  it('handles non-array content and null/undefined items gracefully', () => {
    const { generate } = useJsonToVue()
    expect(generate(null)).toBeNull()
    expect(generate(undefined)).toBeNull()
    expect(generate({ element: 'div' })).toBeNull()

    const wrapper = mount(JsonToVue, {
      props: {
        content: [null, undefined, { element: 'p', children: ['Valid'] }]
      }
    })

    expect(wrapper.find('p').text()).toBe('Valid')
  })
})

describe('useJsonToVue', () => {
  it('renders locally registered components via registerComponents', () => {
    const LocalBox = defineComponent({
      name: 'LocalBox',
      setup(_, { slots }) {
        return () => h('div', { class: 'local-box' }, slots.default?.())
      }
    })

    const { generate, registerComponents } = useJsonToVue()
    registerComponents({ LocalBox })

    const Wrapper = defineComponent({
      setup() {
        return () =>
          generate([
            {
              component: 'LocalBox',
              children: ['From local component']
            }
          ])
      }
    })

    const wrapper = mount(Wrapper)
    expect(wrapper.find('.local-box').text()).toBe('From local component')
  })

  it('ignores null/undefined children inside component slots and supports string children', () => {
    const { generate, registerComponents } = useJsonToVue()
    registerComponents({ TestCard: Card })

    const Wrapper = defineComponent({
      setup() {
        return () =>
          generate([
            {
              component: 'TestCard',
              children: [
                null,
                'Plain string',
                undefined,
                { slot: 'footer', element: 'small', children: ['Bye'] }
              ]
            }
          ])
      }
    })

    const wrapper = mount(Wrapper)
    expect(wrapper.find('main').text()).toBe('Plain string')
    expect(wrapper.find('footer small').text()).toBe('Bye')
  })

  it('scopes registered components per useJsonToVue instance', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const ScopedWidget = defineComponent({
      name: 'ScopedWidget',
      setup: () => () => h('span', { class: 'scoped-widget' }, 'scoped')
    })

    const first = useJsonToVue()
    const second = useJsonToVue()
    first.registerComponents({ ScopedWidget })

    const firstWrapper = mount(defineComponent({
      setup: () => () => first.generate([{ component: 'ScopedWidget' }])
    }))
    const secondWrapper = mount(defineComponent({
      setup: () => () => second.generate([{ component: 'ScopedWidget' }])
    }))

    expect(firstWrapper.find('.scoped-widget').exists()).toBe(true)
    expect(secondWrapper.find('.scoped-widget').exists()).toBe(false)
    warnSpy.mockRestore()
  })

  it('omits empty default slot when only named slots or empty children exist', () => {
    const FallbackCard = defineComponent({
      name: 'FallbackCard',
      setup(_, { slots }) {
        return () =>
          h('section', [
            h('main', slots.default ? slots.default() : 'Default fallback'),
            slots.footer ? h('footer', slots.footer()) : null
          ])
      }
    })

    const { generate, registerComponents } = useJsonToVue()
    registerComponents({ FallbackCard })

    const namedOnly = mount(defineComponent({
      setup: () => () =>
        generate([
          {
            component: 'FallbackCard',
            children: [{ slot: 'footer', element: 'span', children: ['Only footer'] }]
          }
        ])
    }))
    expect(namedOnly.find('main').text()).toBe('Default fallback')
    expect(namedOnly.find('footer span').text()).toBe('Only footer')

    const emptyChildren = mount(defineComponent({
      setup: () => () =>
        generate([{ component: 'FallbackCard', children: [] }])
    }))
    expect(emptyChildren.find('main').text()).toBe('Default fallback')
  })

  it('appends multiple children sharing the same named slot', () => {
    const { generate, registerComponents } = useJsonToVue()
    registerComponents({ TestCard: Card })

    const wrapper = mount(defineComponent({
      setup: () => () =>
        generate([
          {
            component: 'TestCard',
            children: [
              { slot: 'footer', element: 'span', children: ['First'] },
              { slot: 'footer', element: 'span', children: ['Second'] }
            ]
          }
        ])
    }))

    const footerSpans = wrapper.findAll('footer span')
    expect(footerSpans).toHaveLength(2)
    expect(footerSpans[0].text()).toBe('First')
    expect(footerSpans[1].text()).toBe('Second')
  })

  it('renders numbers as text and skips booleans instead of rendering empty divs', () => {
    const { generate, registerComponents } = useJsonToVue()
    registerComponents({ TestCard: Card })

    const wrapper = mount(defineComponent({
      setup: () => () =>
        generate([
          {
            element: 'p',
            children: [0, false, ' / ', 42, true]
          },
          {
            component: 'TestCard',
            children: [false, 7, true]
          },
          {
            element: 'img',
            attributes: { src: 'https://example.com/a.png', alt: 'test' },
            children: []
          }
        ])
    }))

    expect(wrapper.find('p').text()).toBe('0 / 42')
    expect(wrapper.find('main').text()).toBe('7')
    expect(wrapper.findAll('div')).toHaveLength(0)
    expect(wrapper.find('img').exists()).toBe(true)
  })
})
