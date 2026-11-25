import { api } from '../api/http'
import type {
  FiltrosServidores,
  ServidorApi,
  ServidoresPaginados,
} from './types'

export async function listarServidores(
  params?: Partial<FiltrosServidores> & {
    page?: number
    page_size?: number
  },
): Promise<ServidoresPaginados | ServidorApi[]> {
  const { data } = await api.get<ServidoresPaginados | ServidorApi[]>(
    '/api/v1/servidores/',
    {
      params,
    },
  )

  return data
}
