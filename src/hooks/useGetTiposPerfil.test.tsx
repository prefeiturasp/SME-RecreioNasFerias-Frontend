import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useGetTiposPerfil } from './useGetTiposPerfil'
import { listarTiposPerfil } from '@/services/servidor/listarTiposPerfil'
import type { TipoPerfilApi } from '@/services/servidor/types'

vi.mock('@/services/servidor/listarTiposPerfil', () => ({
  listarTiposPerfil: vi.fn(),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

describe('useGetTiposPerfil', () => {
  const mockListarTiposPerfil = vi.mocked(listarTiposPerfil)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve retornar os tipos de perfil quando a requisição for bem-sucedida', async () => {
    const mockData: TipoPerfilApi[] = [
      {
        id: 1,
        nome: 'Administrador',
        codigo: 'ADM',
        descricao: 'Administrador do sistema',
        permissoes: [
          {
            codigo: 'LER',
            recurso: 'RECURSO_1',
            nome_recurso: 'Recurso 1',
            acao: 'LER',
          },
          {
            codigo: 'ESCREVER',
            recurso: 'RECURSO_1',
            nome_recurso: 'Recurso 1',
            acao: 'ESCREVER',
          },
        ],
      },
      {
        id: 2,
        nome: 'Usuário',
        codigo: 'USR',
        descricao: 'Usuário do sistema',
        permissoes: [
          {
            codigo: 'LER',
            recurso: 'RECURSO_1',
            nome_recurso: 'Recurso 1',
            acao: 'LER',
          },
        ],
      },
    ]
    mockListarTiposPerfil.mockResolvedValueOnce(mockData)

    const { result } = renderHook(() => useGetTiposPerfil(), {
      wrapper: createWrapper(),
    })

    expect(result.current.isPending).toBe(true)

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockData)
    expect(result.current.error).toBeNull()
    expect(mockListarTiposPerfil).toHaveBeenCalledTimes(1)
  })

  it('deve lidar com erro quando a requisição falhar', async () => {
    const mockError = new Error('Falha ao buscar tipos de perfil')
    mockListarTiposPerfil.mockRejectedValueOnce(mockError)

    const { result } = renderHook(() => useGetTiposPerfil(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toEqual(mockError)
    expect(result.current.data).toBeUndefined()
    expect(mockListarTiposPerfil).toHaveBeenCalledTimes(1)
  })
})
