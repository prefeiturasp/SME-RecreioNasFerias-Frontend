import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/http'
import { listarTiposPerfil } from './listarTiposPerfil'
import type { TipoPerfilApi } from './types'

vi.mock('../api/http', () => ({
  api: {
    get: vi.fn(),
  },
}))

describe('listarTiposPerfil', () => {
  const mockGet = vi.mocked(api.get)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve chamar api.get no endpoint correto e retornar os dados', async () => {
    const mockData: TipoPerfilApi[] = [
      { id: 1, nome: 'Administrador' } as TipoPerfilApi,
      { id: 2, nome: 'Usuário' } as TipoPerfilApi,
    ]

    mockGet.mockResolvedValueOnce({ data: mockData })

    const result = await listarTiposPerfil()

    expect(mockGet).toHaveBeenCalledTimes(1)
    expect(mockGet).toHaveBeenCalledWith('/api/v1/perfis/')
    expect(result).toEqual(mockData)
  })

  it('deve propagar o erro quando api.get falhar', async () => {
    const mockError = new Error('Erro de rede')
    mockGet.mockRejectedValueOnce(mockError)

    await expect(listarTiposPerfil()).rejects.toThrow('Erro de rede')
    expect(mockGet).toHaveBeenCalledTimes(1)
    expect(mockGet).toHaveBeenCalledWith('/api/v1/perfis/')
  })
})
