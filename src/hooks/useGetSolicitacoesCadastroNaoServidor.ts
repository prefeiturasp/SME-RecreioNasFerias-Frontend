import { useQuery } from '@tanstack/react-query'
import { useShallow } from 'zustand/react/shallow'
import { listarSolicitacoesCadastroNaoServidor } from '@/services/gestaoNaoServidor/listarSolicitacoesCadastroNaoServidor'
import type { ParametrosPendencias } from '@/services/gestaoNaoServidor/types'
import { useGestaoNaoServidorStore } from '@/stores/useGestaoNaoServidorStore'

export const CHAVE_SOLICITACOES = ['solicitacoes-nao-servidor'] as const

function useGetPendencias(parametros: ParametrosPendencias) {
  return useQuery({
    queryKey: [...CHAVE_SOLICITACOES, parametros],
    queryFn: () => listarSolicitacoesCadastroNaoServidor(parametros),
  })
}

export function useGetSolicitacoesCadastroNaoServidor() {
  const { filtrosAplicados, paginaAtual, itensPorPagina } =
    useGestaoNaoServidorStore(
      useShallow((estado) => ({
        filtrosAplicados: estado.filtrosAplicados,
        paginaAtual: estado.paginaAtual,
        itensPorPagina: estado.itensPorPagina,
      })),
    )

  const filtrosPreenchidos = Object.fromEntries(
    Object.entries(filtrosAplicados).filter(([, valor]) => valor !== ''),
  )
  const pendencias = useGetPendencias({
    ...filtrosPreenchidos,
    page: paginaAtual,
    page_size: itensPorPagina,
  })
  const totalPendencias = useGetPendencias({ page: 1, page_size: 1 })

  return { pendencias, totalPendencias }
}
