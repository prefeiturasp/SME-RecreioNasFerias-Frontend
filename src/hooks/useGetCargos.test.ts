import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { listarCargos } from '@/services/servidor/listarCargos'
import { useGetCargos } from './useGetCargos'
import type { Cargo } from '@/services/servidor/types'

vi.mock('@/services/servidor/listarCargos', () => ({
  listarCargos: vi.fn(),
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
    return createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

describe('useGetCargos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve retornar os cargos com sucesso quando listarCargos resolver', async () => {
    const cargosMock: Cargo[] = [
      { codigoCargo: '1234', nomeCargo: 'Analista' },
      { codigoCargo: '1235', nomeCargo: 'Técnico' },
    ]

    vi.mocked(listarCargos).mockResolvedValueOnce(cargosMock)

    const { result } = renderHook(() => useGetCargos(), {
      wrapper: createWrapper(),
    })

    expect(result.current.isPending).toBe(true)

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(cargosMock)
    expect(listarCargos).toHaveBeenCalledTimes(1)
  })

  it('deve preencher error quando listarCargos rejeitar', async () => {
    const erroMock = new Error('Falha ao buscar cargos')
    vi.mocked(listarCargos).mockRejectedValueOnce(erroMock)

    const { result } = renderHook(() => useGetCargos(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toBe(erroMock)
    expect(result.current.data).toBeUndefined()
  })
})
