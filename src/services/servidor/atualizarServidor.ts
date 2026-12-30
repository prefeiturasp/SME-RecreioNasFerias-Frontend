import { api } from '../api/http'
import type { ServidorCadastrado } from './types'

export async function atualizarServidor(
  uuid: string,
  tipoPerfil: string,
): Promise<ServidorCadastrado> {
  const { data } = await api.put<ServidorCadastrado>(
    `/api/v1/servidores/${uuid}/`,
    { tipo_perfil: tipoPerfil.trim() },
  )

  return data
}
