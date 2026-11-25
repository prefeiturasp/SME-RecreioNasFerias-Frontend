import { api } from '../api/http'
import type { DadosCadastroServidor, ServidorCadastrado } from './types'

export async function cadastrarServidor(
  dados: DadosCadastroServidor,
): Promise<ServidorCadastrado> {
  const { data } = await api.post<ServidorCadastrado>('/api/v1/servidores/', {
    rf: dados.rf.trim(),
    tipo_perfil: dados.tipoPerfil.trim(),
  })

  return data
}
