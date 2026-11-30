import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/http'
import { listarCargos } from './listarCargos'
import type { Cargo } from './types'

vi.mock('../api/http', () => ({
  api: {
    get: vi.fn(),
  },
}))

describe('listarCargos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve chamar /api/v1/servidores/cargos/ e retornar a lista de cargos', async () => {
    const cargosMock = [
      { id: 1, nome: 'Analista' },
      { id: 2, nome: 'Técnico' },
    ] as unknown as Cargo[]

    vi.mocked(api.get).mockResolvedValueOnce({ data: cargosMock })

    const resultado = await listarCargos()

    expect(api.get).toHaveBeenCalledTimes(1)
    expect(api.get).toHaveBeenCalledWith('/api/v1/servidores/cargos/')
    expect(resultado).toEqual(cargosMock)
  })

  it('deve retornar um array vazio quando a API não retornar cargos', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: [] as Cargo[] })

    const resultado = await listarCargos()

    expect(api.get).toHaveBeenCalledTimes(1)
    expect(resultado).toEqual([])
  })

  it('deve propagar o erro quando api.get rejeitar', async () => {
    const erroApi = new Error('Falha ao carregar cargos')
    vi.mocked(api.get).mockRejectedValueOnce(erroApi)

    await expect(listarCargos()).rejects.toThrow('Falha ao carregar cargos')
    expect(api.get).toHaveBeenCalledTimes(1)
  })
})
