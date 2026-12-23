import { api } from '../api/http'
import type { ServidorCadastrado } from './types'

export async function alterarStatusServidor(
  uuid: string,
): Promise<ServidorCadastrado> {
  const { data } = await api.post<ServidorCadastrado>(
    `/api/v1/servidores/${uuid}/alterar_status/`,
  )

  return data
}
