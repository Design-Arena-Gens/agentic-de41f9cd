import { create } from 'zustand';

type ExporterFn = (width: number, height: number) => Promise<Blob>;

type StoreState = {
  labelTextureUrl: string | null;
  setLabelTexture: (url: string | null) => void;

  exporter: ExporterFn | null;
  setExporter: (fn: ExporterFn | null) => void;

  resetScene: () => void;
};

export const useStore = create<StoreState>((set) => ({
  labelTextureUrl: null,
  setLabelTexture: (url) => set({ labelTextureUrl: url }),

  exporter: null,
  setExporter: (fn) => set({ exporter: fn }),

  resetScene: () =>
    set({
      labelTextureUrl: null,
    }),
}));

