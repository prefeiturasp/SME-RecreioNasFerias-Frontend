import { beforeEach, describe, expect, it } from 'vitest'
import {
  type FiltrosServidores,
  FILTROS_LISTAGEM_SERVIDORES_INICIAIS,
} from '../services/servidor/types'
import { useServidoresStore } from './useServidoresStore'

describe('useServidoresStore', () => {
  const estadoInicial = useServidoresStore.getState()

  beforeEach(() => {
    // Restaura o estado e as ações originais antes de cada teste
    useServidoresStore.setState(estadoInicial, true)
  })

  it('deve inicializar com os valores padrão esperados', () => {
    const state = useServidoresStore.getState()

    expect(state.paginaAtual).toBe(1)
    expect(state.itensPorPagina).toBe(10)
    expect(state.filtros).toEqual(FILTROS_LISTAGEM_SERVIDORES_INICIAIS)
    expect(state.filtrosAplicados).toEqual(FILTROS_LISTAGEM_SERVIDORES_INICIAIS)
  })

  describe('paginação', () => {
    it('deve atualizar paginaAtual com setPaginaAtual', () => {
      useServidoresStore.getState().setPaginaAtual(3)

      expect(useServidoresStore.getState().paginaAtual).toBe(3)
    })

    it('deve atualizar itensPorPagina com setItensPorPagina', () => {
      useServidoresStore.getState().setItensPorPagina(25)

      expect(useServidoresStore.getState().itensPorPagina).toBe(25)
    })
  })

  describe('manipulação de filtros', () => {
    it('deve substituir filtros com definirFiltros sem mutar o objeto original', () => {
      const novosFiltros: FiltrosServidores = {
        ...FILTROS_LISTAGEM_SERVIDORES_INICIAIS,
        nome_completo: 'Maria',
        email: 'maria@example.com',
      }

      useServidoresStore.getState().definirFiltros(novosFiltros)

      const state = useServidoresStore.getState()
      expect(state.filtros).toEqual(novosFiltros)
      expect(state.filtros).not.toBe(novosFiltros)
      // Não deve alterar filtrosAplicados automaticamente
      expect(state.filtrosAplicados).toEqual(
        FILTROS_LISTAGEM_SERVIDORES_INICIAIS,
      )
    })

    it('deve alterar um campo específico com alterarFiltro preservando os demais', () => {
      const [primeiroCampo] = Object.keys(
        FILTROS_LISTAGEM_SERVIDORES_INICIAIS,
      ) as Array<keyof FiltrosServidores>

      const valorAlterado =
        'valor-teste' as FiltrosServidores[typeof primeiroCampo]

      useServidoresStore.getState().alterarFiltro(primeiroCampo, valorAlterado)

      const state = useServidoresStore.getState()
      expect(state.filtros[primeiroCampo]).toBe(valorAlterado)
      expect(state.filtrosAplicados[primeiroCampo]).toBe(
        FILTROS_LISTAGEM_SERVIDORES_INICIAIS[primeiroCampo],
      )
    })

    it('deve copiar filtros para filtrosAplicados ao chamar aplicarFiltros', () => {
      const [primeiroCampo] = Object.keys(
        FILTROS_LISTAGEM_SERVIDORES_INICIAIS,
      ) as Array<keyof FiltrosServidores>
      const novoValor =
        'filtro-aplicado' as FiltrosServidores[typeof primeiroCampo]

      useServidoresStore.getState().alterarFiltro(primeiroCampo, novoValor)
      useServidoresStore.getState().aplicarFiltros()

      const state = useServidoresStore.getState()
      expect(state.filtrosAplicados).toEqual(state.filtros)
      expect(state.filtrosAplicados).not.toBe(state.filtros)
    })

    it('deve resetar filtros, filtrosAplicados e paginaAtual ao chamar limparFiltros', () => {
      const [primeiroCampo] = Object.keys(
        FILTROS_LISTAGEM_SERVIDORES_INICIAIS,
      ) as Array<keyof FiltrosServidores>
      const novoValor = 'outro-valor' as FiltrosServidores[typeof primeiroCampo]

      useServidoresStore.getState().setPaginaAtual(5)
      useServidoresStore.getState().alterarFiltro(primeiroCampo, novoValor)
      useServidoresStore.getState().aplicarFiltros()

      useServidoresStore.getState().limparFiltros()

      const state = useServidoresStore.getState()
      expect(state.paginaAtual).toBe(1)
      expect(state.filtros).toEqual(FILTROS_LISTAGEM_SERVIDORES_INICIAIS)
      expect(state.filtrosAplicados).toEqual(
        FILTROS_LISTAGEM_SERVIDORES_INICIAIS,
      )
    })
  })
})
