import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useGetServidores } from './useGetServidores'
import { listarServidores } from '@/services/servidor/listarServidores'
import { useServidoresStore } from '@/stores/useServidoresStore'

vi.mock('@/services/servidor/listarServidores', () => ({
  listarServidores: vi.fn(),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

describe('useGetServidores', () => {
  const mockListarServidores = vi.mocked(listarServidores)
  const initialStoreState = useServidoresStore.getInitialState()

  beforeEach(() => {
    vi.clearAllMocks()
    useServidoresStore.setState(initialStoreState, true)
  })

  it('deve buscar servidores removendo filtros vazios e enviando paginação da store', async () => {
    useServidoresStore.setState({
      filtrosAplicados: {
        nome_completo: 'Maria',
        rf: '8080643',
        cargo: 'Analista',
        unidade_lotacao: 'Unidade 1',
        email: 'maria.silva@example.com',
        perfil_acesso: '',
        status: 'ativo',
      },
      paginaAtual: 2,
      itensPorPagina: 20,
    })

    const mockResponse = {
      items: [{ id: 1, nome: 'Maria Silva' }],
      total: 1,
    }
    mockListarServidores.mockResolvedValueOnce(mockResponse as never)

    const { result } = renderHook(() => useGetServidores(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    const expectedParams = {
      nome_completo: 'Maria',
      rf: '8080643',
      unidade_lotacao: 'Unidade 1',
      cargo: 'Analista',
      email: 'maria.silva@example.com',
      status: 'ativo',
      page: 2,
      page_size: 20,
    }

    expect(mockListarServidores).toHaveBeenCalledTimes(1)
    expect(mockListarServidores).toHaveBeenCalledWith(expectedParams)
    expect(result.current.data).toEqual(mockResponse)
  })

  it('deve refazer a requisição quando paginaAtual ou filtrosAplicados mudarem na store', async () => {
    mockListarServidores.mockResolvedValue({ items: [], total: 0 } as never)

    const { result } = renderHook(() => useGetServidores(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    const firstCallParams = mockListarServidores.mock.calls[0]?.[0]

    useServidoresStore.setState({
      paginaAtual: (Number(firstCallParams?.page) || 1) + 1,
    })

    await waitFor(() => {
      expect(mockListarServidores).toHaveBeenCalledTimes(2)
    })

    expect(mockListarServidores).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: (Number(firstCallParams?.page) || 1) + 1,
      }),
    )
  })

  it('deve lidar com erro quando listarServidores rejeitar', async () => {
    const mockError = new Error('Erro ao carregar servidores')
    mockListarServidores.mockRejectedValueOnce(mockError)

    const { result } = renderHook(() => useGetServidores(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toEqual(mockError)
    expect(result.current.data).toBeUndefined()
  })
})
