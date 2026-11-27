import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/http'
import { listarServidores } from './listarServidores'
import type {
  FiltrosServidores,
  ServidorApi,
  ServidoresPaginados,
} from './types'

vi.mock('../api/http', () => ({
  api: {
    get: vi.fn(),
  },
}))

describe('listarServidores', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve chamar /api/v1/servidores/ sem parâmetros e retornar a resposta', async () => {
    const respostaMock: ServidorApi[] = []
    vi.mocked(api.get).mockResolvedValueOnce({ data: respostaMock })

    const resultado = await listarServidores()

    expect(api.get).toHaveBeenCalledTimes(1)
    expect(api.get).toHaveBeenCalledWith('/api/v1/servidores/', {
      params: undefined,
    })
    expect(resultado).toEqual(respostaMock)
  })

  it('deve repassar filtros e parâmetros de paginação para api.get', async () => {
    const params = {
      page: 2,
      page_size: 20,
      nome_completo: 'Ana',
    } satisfies Partial<FiltrosServidores> & {
      page?: number
      page_size?: number
    }

    const respostaPaginada = {
      count: 0,
      next: null,
      previous: null,
      results: [],
    } as unknown as ServidoresPaginados

    vi.mocked(api.get).mockResolvedValueOnce({ data: respostaPaginada })

    const resultado = await listarServidores(params)

    expect(api.get).toHaveBeenCalledTimes(1)
    expect(api.get).toHaveBeenCalledWith('/api/v1/servidores/', {
      params,
    })
    expect(resultado).toEqual(respostaPaginada)
  })

  it.each([
    {
      campo: 'nome_completo',
      params: { nome_completo: '   ' },
    },
    { campo: 'rf', params: { rf: '   ' } },
    {
      campo: 'unidade_lotacao',
      params: { unidade_lotacao: '   ' },
    },
    { campo: 'email', params: { email: '   ' } },
  ])(
    'não deve fazer requisição quando $campo fica vazio após o trim',
    async ({ params }) => {
      await expect(listarServidores(params)).resolves.toBeNull()

      expect(api.get).not.toHaveBeenCalled()
    },
  )

  it('deve enviar apenas filtros válidos quando outros ficam vazios após o trim', async () => {
    const params = {
      nome_completo: '  Ana  ',
      rf: '   ',
      unidade_lotacao: ' Unidade 1 ',
      email: '   ',
      page: 2,
      page_size: 20,
    }

    vi.mocked(api.get).mockResolvedValueOnce({ data: [] })

    await listarServidores(params)

    expect(api.get).toHaveBeenCalledWith('/api/v1/servidores/', {
      params: {
        nome_completo: 'Ana',
        unidade_lotacao: 'Unidade 1',
        page: 2,
        page_size: 20,
      },
    })
  })

  it('deve remover espaços das entradas sem alterar os parâmetros originais', async () => {
    const params = {
      nome_completo: ' Ana ',
      rf: ' 123456 ',
      unidade_lotacao: ' Unidade 1 ',
      email: ' ana@example.com ',
      perfil_acesso: 'GESTOR',
    } satisfies Partial<FiltrosServidores>

    vi.mocked(api.get).mockResolvedValueOnce({ data: [] })

    await listarServidores(params)

    expect(api.get).toHaveBeenCalledWith('/api/v1/servidores/', {
      params: {
        nome_completo: 'Ana',
        rf: '123456',
        unidade_lotacao: 'Unidade 1',
        email: 'ana@example.com',
        perfil_acesso: 'GESTOR',
      },
    })
    expect(params).toEqual({
      nome_completo: ' Ana ',
      rf: ' 123456 ',
      unidade_lotacao: ' Unidade 1 ',
      email: ' ana@example.com ',
      perfil_acesso: 'GESTOR',
    })
  })

  it('deve propagar o erro quando api.get rejeitar', async () => {
    const erroApi = new Error('Erro de rede')
    vi.mocked(api.get).mockRejectedValueOnce(erroApi)

    await expect(listarServidores()).rejects.toThrow('Erro de rede')
    expect(api.get).toHaveBeenCalledTimes(1)
  })
})
