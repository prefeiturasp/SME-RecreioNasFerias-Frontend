import { create } from 'zustand'
import {
  type FiltrosServidores,
  FILTROS_LISTAGEM_SERVIDORES_INICIAIS,
} from '../services/servidor/types'

type FiltrosServidoresStore = {
  filtros: FiltrosServidores
  filtrosAplicados: FiltrosServidores
  definirFiltros: (filtros: FiltrosServidores) => void
  alterarFiltro: <Campo extends keyof FiltrosServidores>(
    campo: Campo,
    valor: FiltrosServidores[Campo],
  ) => void
  aplicarFiltros: () => void
  limparFiltros: () => void
  paginaAtual: number
  setPaginaAtual: (pagina: number) => void
  itensPorPagina: number
  setItensPorPagina: (itens: number) => void
}

export const useServidoresStore = create<FiltrosServidoresStore>((set) => ({
  paginaAtual: 1,
  setPaginaAtual: (pagina) => set({ paginaAtual: pagina }),
  itensPorPagina: 10,
  setItensPorPagina: (itens) => set({ itensPorPagina: itens }),
  filtros: { ...FILTROS_LISTAGEM_SERVIDORES_INICIAIS },
  filtrosAplicados: { ...FILTROS_LISTAGEM_SERVIDORES_INICIAIS },

  definirFiltros: (filtros) => set({ filtros: { ...filtros } }),

  alterarFiltro: (campo, valor) =>
    set((estado) => ({
      filtros: {
        ...estado.filtros,
        [campo]: valor,
      },
    })),

  aplicarFiltros: () =>
    set((estado) => ({
      filtrosAplicados: { ...estado.filtros },
    })),

  limparFiltros: () =>
    set({
      filtros: { ...FILTROS_LISTAGEM_SERVIDORES_INICIAIS },
      filtrosAplicados: {
        ...FILTROS_LISTAGEM_SERVIDORES_INICIAIS,
      },
      paginaAtual: 1,
    }),
}))
