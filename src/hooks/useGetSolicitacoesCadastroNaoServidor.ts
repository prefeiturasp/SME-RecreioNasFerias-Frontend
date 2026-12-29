import { useQuery } from '@tanstack/react-query'
import { listarSolicitacoesCadastroNaoServidor } from '@/services/gestaoNaoServidor/listarSolicitacoesCadastroNaoServidor'
import type { ParametrosPendencias } from '@/services/gestaoNaoServidor/types'

export function useGetSolicitacoesCadastroNaoServidor(
  params: ParametrosPendencias,
) {
  const parametros = Object.fromEntries(
    Object.entries(params).filter(([, valor]) => valor !== ''),
  )

  return useQuery({
    queryKey: ['solicitacoes-nao-servidor', parametros],
    queryFn: () => listarSolicitacoesCadastroNaoServidor(parametros),
  })
}
