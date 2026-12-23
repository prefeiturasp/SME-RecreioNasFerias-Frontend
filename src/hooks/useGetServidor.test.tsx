import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { obterServidor } from '@/services/servidor/obterServidor'
import { useGetServidor } from './useGetServidor'

vi.mock('@/services/servidor/obterServidor', () => ({
  obterServidor: vi.fn(),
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

describe('useGetServidor', () => {
  const mockObterServidor = vi.mocked(obterServidor)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('busca o servidor quando recebe um UUID', async () => {
    mockObterServidor.mockResolvedValueOnce({} as never)

    const { result } = renderHook(() => useGetServidor('servidor-1'), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })
    expect(mockObterServidor).toHaveBeenCalledWith('servidor-1')
  })

  it('retorna erro ao buscar manualmente sem UUID e não chama o serviço', async () => {
    const { result } = renderHook(() => useGetServidor(undefined), {
      wrapper: createWrapper(),
    })

    expect(result.current.fetchStatus).toBe('idle')
    await result.current.refetch()

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })
    expect(result.current.error).toMatchObject({
      message: 'UUID do servidor não informado.',
    })
    expect(mockObterServidor).not.toHaveBeenCalled()
  })
})
