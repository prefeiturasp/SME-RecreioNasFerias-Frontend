import { useMutation, useQueryClient } from '@tanstack/react-query'
import { atualizarPerfilSolicitacao } from '@/services/gestaoNaoServidor/atualizarPerfilSolicitacao'
import { CHAVE_SOLICITACOES } from './useGetSolicitacoesCadastroNaoServidor'

export function usePatchPerfilSolicitacao(uuid: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (perfil: string) => atualizarPerfilSolicitacao(uuid, perfil),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: CHAVE_SOLICITACOES }),
  })
}
