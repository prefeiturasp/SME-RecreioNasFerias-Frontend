import { api } from '../api/http'
import type { ServidorCadastrado } from './types'

export async function obterServidor(uuid: string): Promise<ServidorCadastrado> {
  const { data } = await api.get<ServidorCadastrado>(
    `/api/v1/servidores/${uuid}/`,
  )

  return data
}
