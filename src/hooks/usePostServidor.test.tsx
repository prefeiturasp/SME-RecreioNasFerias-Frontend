import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cadastrarServidor } from '@/services/servidor/cadastrarServidor'
import type { ServidorCadastrado } from '@/services/servidor/types'
import { usePostServidor } from './usePostServidor'

vi.mock('@/services/servidor/cadastrarServidor', () => ({
  cadastrarServidor: vi.fn(),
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

const servidorCadastrado: ServidorCadastrado = {
  uuid: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  rf: '7070707',
  nome_completo: 'ANA SILVA',
  email: 'ana@example.org',
  cpf: '12345678901',
  is_active: true,
  unidade_lotacao: 'COCEU',
  cargo: null,
  perfis: [{ codigo: 'GESTOR_DICEU', nome: 'Gestor DICEU' }],
}

describe('usePostServidor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('cadastra o servidor com o RF e o perfil', async () => {
    vi.mocked(cadastrarServidor).mockResolvedValueOnce(servidorCadastrado)

    const { result } = renderHook(() => usePostServidor(), {
      wrapper: criarWrapper(),
    })

    result.current.mutate({ rf: '7070707', tipoPerfil: 'GESTOR_DICEU' })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(cadastrarServidor).toHaveBeenCalledTimes(1)
    expect(cadastrarServidor).toHaveBeenCalledWith(
      {
        rf: '7070707',
        tipoPerfil: 'GESTOR_DICEU',
      },
      expect.anything(),
    )
    expect(result.current.data).toEqual(servidorCadastrado)
  })

  it('preenche error quando o cadastro rejeita', async () => {
    const erro = new Error('Falha ao cadastrar servidor')
    vi.mocked(cadastrarServidor).mockRejectedValueOnce(erro)

    const { result } = renderHook(() => usePostServidor(), {
      wrapper: criarWrapper(),
    })

    result.current.mutate({ rf: '7070707', tipoPerfil: 'GESTOR_DICEU' })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error).toBe(erro)
    expect(result.current.data).toBeUndefined()
  })
})