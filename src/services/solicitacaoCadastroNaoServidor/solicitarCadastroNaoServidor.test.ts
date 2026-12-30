import { beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/services/api/http'
import { solicitarCadastroNaoServidor } from './solicitarCadastroNaoServidor'
import type { SolicitacaoCadastroNaoServidor } from './types'

vi.mock('@/services/api/http', () => ({
  api: { post: vi.fn() },
}))

describe('solicitarCadastroNaoServidor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('envia os dados ao endpoint público e retorna a resposta', async () => {
    const payload: SolicitacaoCadastroNaoServidor = {
      nome_completo: 'Bruna Santana Gomes',
      cpf: '52998224725',
      email: 'bruna@example.com',
      dre_codigo: '108100',
      unidade_codigo: '123456',
      perfil_requerido: 'GESTOR_POLO',
    }
    const resposta = { detail: 'Solicitação enviada para análise.' }
    vi.mocked(api.post).mockResolvedValueOnce({ data: resposta } as never)

    await expect(solicitarCadastroNaoServidor(payload)).resolves.toEqual(
      resposta,
    )

    expect(api.post).toHaveBeenCalledWith(
      '/api/v1/solicitacoes-cadastro/nao-servidor/',
      payload,
    )
  })
})
