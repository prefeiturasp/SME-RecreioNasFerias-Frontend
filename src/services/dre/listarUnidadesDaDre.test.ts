import { beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/services/api/http'
import { listarUnidadesDaDre } from './listarUnidadesDaDre'
import type { UnidadesDaDre } from './types'

vi.mock('@/services/api/http', () => ({
  api: { get: vi.fn() },
}))

describe('listarUnidadesDaDre', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('consulta as unidades pelo código da DRE e retorna os dados', async () => {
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
    vi.mocked(api.get).mockResolvedValueOnce({ data: unidades } as never)

    await expect(listarUnidadesDaDre('108100')).resolves.toEqual(unidades)

    expect(api.get).toHaveBeenCalledWith(
      '/api/v1/polos/unidades-da-dre/?codigo_dre=108100',
    )
  })
})
