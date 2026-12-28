import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { listarUnidadesDaDre } from '@/services/dre/listarUnidadesDaDre'
import type { UnidadesDaDre } from '@/services/dre/types'
import { useGetUnidadesDaDre } from './useGetUnidadesDaDre'

vi.mock('@/services/dre/listarUnidadesDaDre', () => ({
  listarUnidadesDaDre: vi.fn(),
}))

const unidades: UnidadesDaDre[] = [
  {
    codigo_eol: '123456',
    nome_escola: 'Paulo Freire, prof.',
    sigla_tipo_escola: 'EMEF',
    nome_dre: 'DIRETORIA REGIONAL DE EDUCACAO BUTANTA',
    sigla_dre: 'DRE - BT',
    codigo_dre: '108100',
  },
]

function criarWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

describe('useGetUnidadesDaDre', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('busca as unidades para a DRE informada', async () => {
    vi.mocked(listarUnidadesDaDre).mockResolvedValueOnce(unidades)

    const { result } = renderHook(() => useGetUnidadesDaDre('108100'), {
      wrapper: criarWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(listarUnidadesDaDre).toHaveBeenCalledWith('108100')
    expect(result.current.data).toEqual(unidades)
  })

  it('não busca unidades sem uma DRE selecionada', () => {
    const { result } = renderHook(() => useGetUnidadesDaDre(''), {
      wrapper: criarWrapper(),
    })

    expect(result.current.isPending).toBe(true)
    expect(result.current.fetchStatus).toBe('idle')
    expect(listarUnidadesDaDre).not.toHaveBeenCalled()
  })
})
