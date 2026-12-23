import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/http'
import { obterParticipanteCpf } from './obterParticipanteCpf'
import type { EstudanteCpf } from './types'

vi.mock('../api/http', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn() },
}))

const apiGetMock = vi.mocked(api.get)

const estudantesCpfExemplo: EstudanteCpf[] = [
  {
    codigo_eol: '6034178',
    nome_participante: 'ANNA JULIA ARAUJO SA',
    data_nascimento: '2013-10-16',
    inscricao_uuid: null,
    status: null,
    situacao: 'Disponível para inscrição',
    selecionavel: true,
  },
  {
    codigo_eol: '7000001',
    nome_participante: 'OUTRO ALUNO',
    data_nascimento: '2013-10-16',
    inscricao_uuid: '11111111-1111-1111-1111-111111111111',
    status: 'RASCUNHO',
    situacao: 'Inscrição Rascunho',
    selecionavel: false,
  },
]

describe('obterParticipanteCpf', () => {
  beforeEach(() => {
    apiGetMock.mockReset()
  })

  it('busca os estudantes pelo CPF do responsável e devolve a lista da API', async () => {
    apiGetMock.mockResolvedValue({ data: estudantesCpfExemplo })

    await expect(obterParticipanteCpf('12345678901')).resolves.toEqual(
      estudantesCpfExemplo,
    )

    expect(apiGetMock).toHaveBeenCalledTimes(1)
    expect(apiGetMock).toHaveBeenCalledWith(
      '/api/v1/inscricoes/participante-cpf/',
      {
        params: { cpf: '12345678901' },
      },
    )
  })

  it('lança erro quando a API retorna falha na consulta', async () => {
    apiGetMock.mockRejectedValue({
      response: {
        status: 400,
        data: {
          detalhe:
            'CPF não encontrado. Verifique o número digitado e tente novamente.',
        },
      },
    })

    await expect(obterParticipanteCpf('00000000000')).rejects.toMatchObject({
      response: {
        data: {
          detalhe:
            'CPF não encontrado. Verifique o número digitado e tente novamente.',
        },
      },
    })
  })

  it('não inventa mensagem quando o corpo de erro está vazio', async () => {
    apiGetMock.mockRejectedValue({ response: { status: 500, data: {} } })

    await expect(obterParticipanteCpf('12345678901')).rejects.toMatchObject({
      response: { data: {} },
    })
  })
})
