import { useQuery } from '@tanstack/react-query'
import { obterServidor } from '@/services/servidor/obterServidor'

export function useGetServidor(uuid: string | undefined) {
  return useQuery({
    queryKey: ['servidor', uuid],
    queryFn: () => {
      if (!uuid) {
        throw new Error('UUID do servidor não informado.')
      }

      return obterServidor(uuid)
    },
    enabled: Boolean(uuid),
  })
}
