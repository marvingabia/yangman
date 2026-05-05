import { create } from 'zustand'

export const useCanvasStore = create((set, get) => ({
  fabricCanvas: null,
  layers: [],
  selectedLayerId: null,
  selectedSize: 'M',
  selectedColor: '#FFFFFF',
  history: [],
  historyIndex: -1,

  setFabricCanvas: (canvas) => set({ fabricCanvas: canvas }),

  setSelectedSize: (size) => set({ selectedSize: size }),
  setSelectedColor: (color) => set({ selectedColor: color }),

  addLayer: (layer) =>
    set((s) => ({ layers: [...s.layers, layer], selectedLayerId: layer.id })),

  removeLayer: (id) => {
    const { fabricCanvas, layers } = get()
    const layer = layers.find((l) => l.id === id)
    if (layer?.fabricObject && fabricCanvas) {
      fabricCanvas.remove(layer.fabricObject)
      fabricCanvas.renderAll()
    }
    set((s) => ({
      layers: s.layers.filter((l) => l.id !== id),
      selectedLayerId: null,
    }))
  },

  toggleLayerVisibility: (id) =>
    set((s) => ({
      layers: s.layers.map((l) => {
        if (l.id !== id) return l
        l.fabricObject?.set('visible', !l.visible)
        get().fabricCanvas?.renderAll()
        return { ...l, visible: !l.visible }
      }),
    })),

  toggleLayerLock: (id) =>
    set((s) => ({
      layers: s.layers.map((l) => {
        if (l.id !== id) return l
        const locked = !l.locked
        l.fabricObject?.set({ selectable: !locked, evented: !locked })
        get().fabricCanvas?.renderAll()
        return { ...l, locked }
      }),
    })),

  selectLayer: (id) => set({ selectedLayerId: id }),

  reorderLayers: (fromIndex, toIndex) =>
    set((s) => {
      const layers = [...s.layers]
      const [moved] = layers.splice(fromIndex, 1)
      layers.splice(toIndex, 0, moved)
      return { layers }
    }),

  saveSnapshot: () => {
    const { fabricCanvas, history, historyIndex } = get()
    if (!fabricCanvas) return
    const snapshot = fabricCanvas.toJSON()
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(snapshot)
    set({ history: newHistory, historyIndex: newHistory.length - 1 })
  },

  undo: () => {
    const { fabricCanvas, history, historyIndex } = get()
    if (historyIndex <= 0 || !fabricCanvas) return
    const newIndex = historyIndex - 1
    fabricCanvas.loadFromJSON(history[newIndex], () => fabricCanvas.renderAll())
    set({ historyIndex: newIndex })
  },

  redo: () => {
    const { fabricCanvas, history, historyIndex } = get()
    if (historyIndex >= history.length - 1 || !fabricCanvas) return
    const newIndex = historyIndex + 1
    fabricCanvas.loadFromJSON(history[newIndex], () => fabricCanvas.renderAll())
    set({ historyIndex: newIndex })
  },

  clearCanvas: () => {
    const { fabricCanvas } = get()
    fabricCanvas?.clear()
    fabricCanvas?.renderAll()
    set({ layers: [], selectedLayerId: null, history: [], historyIndex: -1 })
  },
}))
