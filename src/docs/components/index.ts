import type { MDXComponents } from 'mdx/types'
import { Accordion, Card, Cards, Note, Step, Steps, Tip, Warning } from './blocks'
import { Code } from './code'
import { DocsLink } from './docs-link'
import { Field } from './field'
import { HowItDecides } from './how-it-decides'
import { LayerExplorer } from './layer-explorer'
import { SamplingSimulator } from './sampling-simulator'
import { Screenshot } from './screenshot'
import { Table } from './table'
import { Tab, Tabs } from './tabs'

/** What a page can use without importing it. */
export const components: MDXComponents = {
  a: DocsLink,
  pre: Code,
  table: Table,
  Accordion,
  Card,
  Cards,
  Field,
  HowItDecides,
  LayerExplorer,
  Note,
  SamplingSimulator,
  Screenshot,
  Step,
  Steps,
  Tab,
  Tabs,
  Tip,
  Warning,
}
