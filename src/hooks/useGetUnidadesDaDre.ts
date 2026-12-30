import { useQuery } from '@tanstack/react-query'
import { listarUnidadesDaDre } from '@/services/dre/listarUnidadesDaDre'
import type { UnidadesDaDre } from '@/services/dre/types'

export function useGetUnidadesDaDre(codigoDre: string) {
  return useQuery<UnidadesDaDre[]>({
    queryKey: ['unidades-da-dre', codigoDre],
    queryFn: () => listarUnidadesDaDre(codigoDre),
    enabled: Boolean(codigoDre),
  })
}
