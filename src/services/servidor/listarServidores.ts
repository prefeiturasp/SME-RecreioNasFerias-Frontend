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
): Promise<ServidoresPaginados | ServidorApi[] | null> {
  const parametrosNormalizados = params ? { ...params } : undefined
  const camposDeTexto = [
    'nome_completo',
    'rf',
    'unidade_lotacao',
    'email',
  ] as const
  const camposInformados = camposDeTexto.filter(
    (campo) => parametrosNormalizados?.[campo] !== undefined,
  )

  for (const campo of camposDeTexto) {
    if (!parametrosNormalizados) {
      continue
    }

    const valor = parametrosNormalizados[campo]

    if (valor === undefined) {
      continue
    }

    const valorNormalizado = valor.trim()

    if (valorNormalizado === '') {
      delete parametrosNormalizados[campo]
    } else {
      parametrosNormalizados[campo] = valorNormalizado
    }
  }

  if (
    camposInformados.length > 0 &&
    camposInformados.every(
      (campo) => parametrosNormalizados?.[campo] === undefined,
    )
  ) {
    return null
  }

  const { data } = await api.get<ServidoresPaginados | ServidorApi[]>(
    '/api/v1/servidores/',
    {
      params: parametrosNormalizados,
    },
  )

  return data
}
