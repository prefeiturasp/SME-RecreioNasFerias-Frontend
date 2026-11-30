import { api } from '../api/http'
import type { Cargo } from './types'

export async function listarCargos(): Promise<Cargo[]> {
  const { data } = await api.get<Cargo[]>('/api/v1/servidores/cargos/')

  return data
}
