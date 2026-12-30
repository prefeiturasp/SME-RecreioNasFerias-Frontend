import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { listarSolicitacoesCadastroNaoServidor } from '@/services/gestaoNaoServidor/listarSolicitacoesCadastroNaoServidor'
import { useGestaoNaoServidorStore } from '@/stores/useGestaoNaoServidorStore'
import { useShallow } from 'zustand/react/shallow'

export function useGetSolicitacoesCadastroNaoServidor() {
  const {
    filtrosAplicados,
    paginaAtual,
    itensPorPagina,
    setPaginaAtual,
    setItensPorPagina,
  } = useGestaoNaoServidorStore(
    useShallow((estado) => ({
      filtrosAplicados: estado.filtrosAplicados,
      paginaAtual: estado.paginaAtual,
      itensPorPagina: estado.itensPorPagina,
      setPaginaAtual: estado.setPaginaAtual,
      setItensPorPagina: estado.setItensPorPagina,
    })),
  )

  const filtrosPreenchidos = Object.fromEntries(
    Object.entries(filtrosAplicados).filter(([, valor]) => valor !== ''),
  )
  const parametrosComPaginacao = {
    ...filtrosPreenchidos,
    page: paginaAtual,
    page_size: itensPorPagina,
  }

  const listagem = useQuery({
    queryKey: ['solicitacoes-nao-servidor', parametrosComPaginacao],
    queryFn: () =>
      listarSolicitacoesCadastroNaoServidor(parametrosComPaginacao),
  })

  const temFiltros = Object.keys(filtrosPreenchidos).length > 0
  const totalPendencias = useQuery({
    queryKey: ['solicitacoes-nao-servidor', 'total'],
    queryFn: () =>
      listarSolicitacoesCadastroNaoServidor({ page: 1, page_size: 1 }),
    select: (resposta) => resposta.count,
    enabled: temFiltros,
  })

  const totalDePendencias = temFiltros
    ? totalPendencias.data
    : listagem.data?.count
  const totalFiltrado = listagem.data?.count ?? 0
  const totalPaginas = useMemo(
    () => Math.ceil(totalFiltrado / itensPorPagina),
    [totalFiltrado, itensPorPagina],
  )

  return {
    pendencias: listagem.data?.results,
    totalDePendencias,
    paginacao: {
      paginaAtual,
      itensPorPagina,
      totalPaginas,
      onMudarPagina: setPaginaAtual,
      onMudarItensPorPagina: setItensPorPagina,
    },
    carregando: listagem.isPending,
    erro: listagem.error ?? (temFiltros ? totalPendencias.error : null),
  }
}
