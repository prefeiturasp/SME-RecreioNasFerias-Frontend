import { useMutation } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { alterarStatusServidor } from '@/services/servidor/alterarStatusServidor'
import { useToast } from '@/hooks/useToast'

export function usePostAlterarStatusServidor(uuid: string | undefined) {
  const { showToast } = useToast()

  return useMutation({
    mutationFn: () => {
      if (!uuid) {
        throw new Error('UUID do servidor não informado.')
      }

      return alterarStatusServidor(uuid)
    },
    onSuccess: () => {
      if (uuid) {
        void queryClient.invalidateQueries({ queryKey: ['servidor', uuid] })
      }
      void queryClient.invalidateQueries({ queryKey: ['servidores'] })
      showToast({
        id: 'sucesso-alteracao-status',
        title: 'Status do servidor alterado',
        variant: 'success',
        description: 'O status do servidor foi alterado com sucesso.',
      })
    },
    onError: (error: Error) => {
      showToast({
        id: 'erro-alteracao-status',
        title: 'Erro ao alterar status do servidor',
        variant: 'destructive',
        description: error.message,
      })
    },
  })
}
