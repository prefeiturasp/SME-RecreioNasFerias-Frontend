import { api } from '../api/http'
import type { ServidorConsultado } from './types'

export async function consultarServidorPorRf(
  rf: string,
): Promise<ServidorConsultado> {
  const { data } = await api.get<ServidorConsultado>(
    '/api/v1/servidores/consulta/',
    { params: { rf } },
  )
  return data
}
