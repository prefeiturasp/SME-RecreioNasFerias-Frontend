import { useQuery } from '@tanstack/react-query'
import { listarSolicitacoesCadastroNaoServidor } from '@/services/gestaoNaoServidor/listarSolicitacoesCadastroNaoServidor'
import type { ParametrosPendencias } from '@/services/gestaoNaoServidor/types'

export const CHAVE_SOLICITACOES = ['solicitacoes-nao-servidor'] as const

export function useGetSolicitacoesCadastroNaoServidor(
  params: ParametrosPendencias,
) {
  const parametros = Object.fromEntries(
    Object.entries(params).filter(([, valor]) => valor !== ''),
  )

  return useQuery({
    queryKey: [...CHAVE_SOLICITACOES, parametros],
    queryFn: () => listarSolicitacoesCadastroNaoServidor(parametros),
  })
}
