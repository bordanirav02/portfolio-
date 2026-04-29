import { create } from 'zustand'
import * as THREE from 'three'

export type District = 0 | 1 | 2 | 3 | 4 | 5

export interface WorldState {
  scrollProgress: number
  currentDistrict: District
  characterPosition: THREE.Vector3
  characterRotation: number
  isLoaded: boolean
  audioMuted: boolean
  showContact: boolean
  isFalling: boolean
  scrollSpeed: number

  setScrollProgress: (v: number) => void
  setCurrentDistrict: (d: District) => void
  setCharacterPosition: (p: THREE.Vector3) => void
  setCharacterRotation: (r: number) => void
  setLoaded: (v: boolean) => void
  toggleMute: () => void
  setShowContact: (v: boolean) => void
  setIsFalling: (v: boolean) => void
  setScrollSpeed: (v: number) => void
}

export const useWorldStore = create<WorldState>((set) => ({
  scrollProgress: 0,
  currentDistrict: 0,
  characterPosition: new THREE.Vector3(0, 0, 0),
  characterRotation: 0,
  isLoaded: false,
  audioMuted: false,
  showContact: false,
  isFalling: false,
  scrollSpeed: 0,

  setScrollProgress: (v) => {
    let district: District = 0
    if (v < 0.15) district = 0
    else if (v < 0.30) district = 1
    else if (v < 0.50) district = 2
    else if (v < 0.70) district = 3
    else if (v < 0.85) district = 4
    else district = 5

    set({ scrollProgress: v, currentDistrict: district })
  },

  setCurrentDistrict: (d) => set({ currentDistrict: d }),
  setCharacterPosition: (p) => set({ characterPosition: p }),
  setCharacterRotation: (r) => set({ characterRotation: r }),
  setLoaded: (v) => set({ isLoaded: v }),
  toggleMute: () => set((s) => ({ audioMuted: !s.audioMuted })),
  setShowContact: (v) => set({ showContact: v }),
  setIsFalling: (v) => set({ isFalling: v }),
  setScrollSpeed: (v) => set({ scrollSpeed: v }),
}))

export const DISTRICT_NAMES: Record<District, string> = {
  0: 'HERO',
  1: 'ABOUT',
  2: 'SKILLS AVENUE',
  3: 'PROJECTS PLAZA',
  4: 'CONTACT ZONE',
  5: 'THE END',
}

export const DISTRICT_SCROLL_TARGETS: Record<District, number> = {
  0: 0,
  1: 0.175,
  2: 0.38,
  3: 0.58,
  4: 0.76,
  5: 0.92,
}
