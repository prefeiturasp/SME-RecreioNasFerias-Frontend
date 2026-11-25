import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/http'
import { listarServidores } from './listarServidores'
import type {
  FiltrosServidores,
  ServidorApi,
  ServidoresPaginados,
} from './types'

vi.mock('../api/http', () => ({
  api: {
    get: vi.fn(),
  },
}))

describe('listarServidores', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve chamar /api/v1/servidores/ sem parâmetros e retornar a resposta', async () => {
    const respostaMock: ServidorApi[] = []
    vi.mocked(api.get).mockResolvedValueOnce({ data: respostaMock })

    const resultado = await listarServidores()

    expect(api.get).toHaveBeenCalledTimes(1)
    expect(api.get).toHaveBeenCalledWith('/api/v1/servidores/', {
      params: undefined,
    })
    expect(resultado).toEqual(respostaMock)
  })

  it('deve repassar filtros e parâmetros de paginação para api.get', async () => {
    const params = {
      page: 2,
      page_size: 20,
      nome_completo: 'Ana',
    } satisfies Partial<FiltrosServidores> & {
      page?: number
      page_size?: number
    }

    const respostaPaginada = {
      count: 0,
      next: null,
      previous: null,
      results: [],
    } as unknown as ServidoresPaginados

    vi.mocked(api.get).mockResolvedValueOnce({ data: respostaPaginada })

    const resultado = await listarServidores(params)

    expect(api.get).toHaveBeenCalledTimes(1)
    expect(api.get).toHaveBeenCalledWith('/api/v1/servidores/', {
      params,
    })
    expect(resultado).toEqual(respostaPaginada)
  })

  it('deve propagar o erro quando api.get rejeitar', async () => {
    const erroApi = new Error('Erro de rede')
    vi.mocked(api.get).mockRejectedValueOnce(erroApi)

    await expect(listarServidores()).rejects.toThrow('Erro de rede')
    expect(api.get).toHaveBeenCalledTimes(1)
  })
})
