import { create } from 'zustand'
import { OPCOES_ITENS_POR_PAGINA } from '@/constants/paginacao'
import {
  FILTROS_PENDENCIAS_INICIAIS,
  type FiltrosPendencias,
} from '@/services/gestaoNaoServidor/types'

type GestaoNaoServidorStore = {
  filtros: FiltrosPendencias
  filtrosAplicados: FiltrosPendencias
  definirFiltros: (filtros: FiltrosPendencias) => void
  aplicarFiltros: () => void
  limparFiltros: () => void
  paginaAtual: number
  setPaginaAtual: (pagina: number) => void
  itensPorPagina: number
  setItensPorPagina: (itens: number) => void
}

export const useGestaoNaoServidorStore = create<GestaoNaoServidorStore>(
  (set) => ({
    filtros: { ...FILTROS_PENDENCIAS_INICIAIS },
    filtrosAplicados: { ...FILTROS_PENDENCIAS_INICIAIS },
    paginaAtual: 1,
    itensPorPagina: OPCOES_ITENS_POR_PAGINA[0],
    definirFiltros: (filtros) => set({ filtros }),
    aplicarFiltros: () =>
      set(({ filtros }) => ({
        filtrosAplicados: { ...filtros, nome: filtros.nome.trim() },
        paginaAtual: 1,
      })),
    limparFiltros: () =>
      set({
        filtros: { ...FILTROS_PENDENCIAS_INICIAIS },
        filtrosAplicados: { ...FILTROS_PENDENCIAS_INICIAIS },
        paginaAtual: 1,
      }),
    setPaginaAtual: (paginaAtual) => set({ paginaAtual }),
    setItensPorPagina: (itensPorPagina) =>
      set({ itensPorPagina, paginaAtual: 1 }),
  }),
)
