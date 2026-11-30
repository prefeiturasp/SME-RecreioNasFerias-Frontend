import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { consultarServidorPorRf } from '@/services/servidor/consultarServidorPorRf'
import type { ServidorConsultado } from '@/services/servidor/types'
import { useGetServidorPorRf } from './useGetServidorPorRf'

vi.mock('@/services/servidor/consultarServidorPorRf', () => ({
  consultarServidorPorRf: vi.fn(),
}))

function criarWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
      queries: { retry: false },
    },
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

const servidorConsultado: ServidorConsultado = {
  rf: '8080640',
  nome_completo: 'ANA SILVA',
  unidade_lotacao: 'COCEU',
  cargo: {
    codigo_cargo: 2640,
    descricao_cargo: 'ASSISTENTE TECNICO DE EDUCACAO I',
  },
  email: 'ana@example.org',
  cpf: '12345678901',
}

describe('useGetServidorPorRf', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('consulta o servidor pelo RF informado', async () => {
    vi.mocked(consultarServidorPorRf).mockResolvedValueOnce(servidorConsultado)

    const { result } = renderHook(() => useGetServidorPorRf(), {
      wrapper: criarWrapper(),
    })

    result.current.mutate('8080640')

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(consultarServidorPorRf).toHaveBeenCalledTimes(1)
    expect(consultarServidorPorRf).toHaveBeenCalledWith(
      '8080640',
      expect.anything(),
    )
    expect(result.current.data).toEqual(servidorConsultado)
  })

  it('preenche error quando a consulta rejeita', async () => {
    const erro = new Error('Falha ao consultar servidor')
    vi.mocked(consultarServidorPorRf).mockRejectedValueOnce(erro)

    const { result } = renderHook(() => useGetServidorPorRf(), {
      wrapper: criarWrapper(),
    })

    result.current.mutate('0000000')

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toBe(erro)
    expect(result.current.data).toBeUndefined()
  })
})
