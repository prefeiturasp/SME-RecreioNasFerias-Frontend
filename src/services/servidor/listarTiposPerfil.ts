import { api } from '../api/http'
import type { TipoPerfilApi } from './types'

export async function listarTiposPerfil(): Promise<TipoPerfilApi[]> {
  const { data } = await api.get<TipoPerfilApi[]>('/api/v1/perfis/')

  return data
}
