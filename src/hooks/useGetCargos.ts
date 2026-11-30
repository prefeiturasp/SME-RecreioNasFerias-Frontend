import { useQuery } from '@tanstack/react-query'
import { listarCargos } from '@/services/servidor/listarCargos'

export function useGetCargos() {
  return useQuery({
    queryKey: ['cargos'],
    queryFn: () => listarCargos(),
  })
}
