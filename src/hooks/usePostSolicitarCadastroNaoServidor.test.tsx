import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { solicitarCadastroNaoServidor } from '@/services/solicitacaoCadastroNaoServidor/solicitarCadastroNaoServidor'
import type { SolicitacaoCadastroNaoServidor } from '@/services/solicitacaoCadastroNaoServidor/types'
import { usePostSolicitarCadastroNaoServidor } from './usePostSolicitarCadastroNaoServidor'

vi.mock(
  '@/services/solicitacaoCadastroNaoServidor/solicitarCadastroNaoServidor',
  () => ({ solicitarCadastroNaoServidor: vi.fn() }),
)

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

const payload: SolicitacaoCadastroNaoServidor = {
  nome_completo: 'Bruna Santana Gomes',
  cpf: '52998224725',
  email: 'bruna@example.com',
  dre_codigo: '108100',
  unidade_codigo: '123456',
  perfil_requerido: 'GESTOR_POLO',
}

describe('usePostSolicitarCadastroNaoServidor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('envia o payload e expõe o retorno da solicitação', async () => {
    const resposta = { detail: 'Solicitação enviada para análise.' }
    vi.mocked(solicitarCadastroNaoServidor).mockResolvedValueOnce(resposta)

    const { result } = renderHook(() => usePostSolicitarCadastroNaoServidor(), {
      wrapper: criarWrapper(),
    })

    result.current.mutate(payload)

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(solicitarCadastroNaoServidor).toHaveBeenCalledWith(payload)
    expect(result.current.data).toEqual(resposta)
  })
})
