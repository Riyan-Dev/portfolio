"use client"

import { useSyncExternalStore } from "react"
import type { ClusterId } from "./content"

/**
 * Tiny shared store for "which cluster is the point cloud focused on".
 * Written by the Ask box and by hovering cluster/work cards; read by the
 * WebGL scene and the DOM labels. No dependency needed for one value.
 */
type FocusState = { cluster: ClusterId | null; caption: string | null }

let state: FocusState = { cluster: null, caption: null }
const listeners = new Set<() => void>()

export const focusStore = {
  get: () => state,
  set(next: FocusState) {
    if (next.cluster === state.cluster && next.caption === state.caption) return
    state = next
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void): () => void {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },
}

const serverState: FocusState = { cluster: null, caption: null }

export function useFocus(): FocusState {
  return useSyncExternalStore(focusStore.subscribe, focusStore.get, () => serverState)
}
