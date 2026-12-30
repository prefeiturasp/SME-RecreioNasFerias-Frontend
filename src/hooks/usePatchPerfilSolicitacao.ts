import { useMutation, useQueryClient } from '@tanstack/react-query'
import { atualizarPerfilSolicitacao } from '@/services/gestaoNaoServidor/atualizarPerfilSolicitacao'

export function usePatchPerfilSolicitacao(uuid: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (perfil: string) => atualizarPerfilSolicitacao(uuid, perfil),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ['solicitacoes-nao-servidor'],
      }),
  })
}
