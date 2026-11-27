import { create } from 'zustand';
import { loadSucursal, saveSucursal } from '../services/sucursalStorage';
import type { DniData, JsonObject, Sucursal } from '../types/domain';

interface AppState {
  sucursalId: number | null;
  sucursalNombre: string | null;
  sucursalLista: boolean;
  sucursalStorageError: 'read' | 'write' | null;
  vendedorId: number | null;
  dniData: DniData | null;
  recetaData: JsonObject | null;
  restoreSucursal: () => Promise<void>;
  setSucursal: (sucursal: Sucursal) => void;
  setVendedorId: (id: number) => void;
  setDniData: (data: DniData) => void;
  setRecetaData: (data: JsonObject) => void;
  clearDniData: () => void;
  clearRecetaData: () => void;
  resetStore: () => void;
}

const initial = { vendedorId: null, dniData: null, recetaData: null };
let pendingWrite = Promise.resolve();
let revision = 0;

export const useAppStore = create<AppState>((set, get) => ({
  ...initial,
  sucursalId: null,
  sucursalNombre: null,
  sucursalLista: false,
  sucursalStorageError: null,
  restoreSucursal: async () => {
    if (get().sucursalLista && get().sucursalStorageError !== 'read') return;
    const atStart = revision;
    try {
      const sucursal = await loadSucursal();
      if (revision === atStart) {
        set({
          sucursalId: sucursal?.id ?? null,
          sucursalNombre: sucursal?.nombre ?? null,
          sucursalStorageError: null,
        });
      }
    } catch {
      if (revision === atStart) set({ sucursalStorageError: 'read' });
    } finally {
      set({ sucursalLista: true });
    }
  },
  setSucursal: sucursal => {
    const selection = { id: sucursal.id, nombre: sucursal.nombre };
    const current = ++revision;
    set({ sucursalId: selection.id, sucursalNombre: selection.nombre, sucursalLista: true, sucursalStorageError: null });
    // Serialize writes so a rapid change always leaves the last selection on disk.
    pendingWrite = pendingWrite.then(() => saveSucursal(selection)).catch(() => {
      if (revision === current) set({ sucursalStorageError: 'write' });
    });
  },
  setVendedorId: vendedorId => set({ vendedorId }),
  setDniData: dniData => set({ dniData }),
  setRecetaData: recetaData => set({ recetaData }),
  clearDniData: () => set({ dniData: null }),
  clearRecetaData: () => set({ recetaData: null }),
  resetStore: () => set(initial),
}));
