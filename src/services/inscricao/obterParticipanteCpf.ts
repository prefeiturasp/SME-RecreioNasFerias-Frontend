import { api } from '../api/http'
import type { EstudanteCpf } from './types'

export async function obterParticipanteCpf(
  cpf: string,
): Promise<EstudanteCpf[]> {
  const { data } = await api.get<EstudanteCpf[]>(
    '/api/v1/inscricoes/participante-cpf/',
    { params: { cpf } },
  )
  return data
}
