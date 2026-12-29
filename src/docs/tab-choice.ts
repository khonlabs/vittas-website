import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'docs-tabs'
const NOTHING: string[] = []

/** Every title that the reader has picked, with the last one first. */
let picked = import.meta.env.SSR ? NOTHING : restore()
const listeners = new Set<() => void>()

function restore(): string[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
  } catch {
    return NOTHING
  }
}

function store() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(picked))
  } catch {
    // The browser may not let the site store anything. Then the choice lasts for this visit
  }
}

export function pickTab(title: string) {
  picked = [title, ...picked.filter((one) => one !== title)]
  store()
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Whoever picks their language or package manager once sees it in every group of tabs, also on their next visit. */
export const usePickedTabs = () =>
  useSyncExternalStore(
    subscribe,
    () => picked,
    () => NOTHING,
  )
