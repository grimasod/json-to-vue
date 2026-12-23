import type { Component, VNode } from 'vue'

export type ComponentMap = Record<string, Component>

export type JsonElementAttributes = Record<string, unknown>

export type ComponentName<TComponents extends ComponentMap = ComponentMap> =
  keyof TComponents extends never
    ? string
    : Extract<keyof TComponents, string> | (string & {})

export interface JsonElementNode<TComponents extends ComponentMap = ComponentMap> {
  element?: keyof HTMLElementTagNameMap | (string & {})
  component?: never
  attributes?: JsonElementAttributes
  children?: JsonContent<TComponents>
  slot?: string
}

export interface JsonComponentNode<TComponents extends ComponentMap = ComponentMap> {
  component: ComponentName<TComponents>
  element?: never
  attributes?: JsonElementAttributes
  children?: JsonContent<TComponents>
  slot?: string
}

export type JsonNode<TComponents extends ComponentMap = ComponentMap> =
  | string
  | JsonElementNode<TComponents>
  | JsonComponentNode<TComponents>

export type JsonContent<TComponents extends ComponentMap = ComponentMap> =
  readonly JsonNode<TComponents>[]

export type JsonToVueChildren = Array<VNode | string | null> | null

export interface JsonToVueSlots {
  default?: () => JsonToVueChildren
  [name: string]: (() => JsonToVueChildren) | undefined
}

export interface GenerateJsonToVue<TComponents extends ComponentMap = ComponentMap> {
  (content: JsonContent<TComponents>, isSlots?: false): JsonToVueChildren
  (content: JsonContent<TComponents>, isSlots: true): JsonToVueSlots
  (content: JsonContent<TComponents>, isSlots: boolean): JsonToVueChildren | JsonToVueSlots
}

export interface UseJsonToVueReturn<TComponents extends ComponentMap = ComponentMap> {
  registerComponents: (newComponents: Partial<TComponents>) => void
  generate: GenerateJsonToVue<TComponents>
}
