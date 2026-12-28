import { api } from '@/services/api/http'
import type { UnidadesDaDre } from './types'

export async function listarUnidadesDaDre(
  codigoDre: string,
): Promise<UnidadesDaDre[]> {
  const response = await api.get<UnidadesDaDre[]>(
    `/api/v1/polos/unidades-da-dre/?codigo_dre=${codigoDre}`,
  )
  return response.data
}
