import { useMutation } from '@tanstack/react-query'
import { atualizarServidor } from '@/services/servidor/atualizarServidor'

export function usePutServidor(uuid: string | undefined) {
  return useMutation({
    mutationFn: (tipoPerfil: string) => {
      if (!uuid) {
        throw new Error('UUID do servidor não informado.')
      }

      return atualizarServidor(uuid, tipoPerfil)
    },
  })
}
