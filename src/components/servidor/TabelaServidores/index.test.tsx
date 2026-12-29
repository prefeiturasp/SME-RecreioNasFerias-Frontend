import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { TabelaServidores } from './index'
import useGetServidores from '@/hooks/useGetServidores'
import { useServidoresStore } from '@/stores/useServidoresStore'
import { useToast } from '@/hooks/useToast'
import type { ServidorApi } from '@/services/servidor/types'
import { FILTROS_LISTAGEM_SERVIDORES_INICIAIS } from '@/services/servidor/types'

vi.mock('@/hooks/useGetServidores', () => ({
  default: vi.fn(),
}))

vi.mock('@/hooks/useToast', () => ({
  useToast: vi.fn(),
}))

vi.mock('@/stores/useServidoresStore', () => ({
  useServidoresStore: vi.fn(),
}))

vi.mock('@/assets/', () => ({
  iconeLapisEditar: 'icone-lapis-editar.svg',
}))

const mockShowToast = vi.fn()
const mockSetPaginaAtual = vi.fn()
const mockSetItensPorPagina = vi.fn()

const servidorBase: ServidorApi = {
  uuid: 'srv-1',
  nome_completo: 'Ana Paula Souza',
  rf: '123456',
  unidade_lotacao: 'Secretaria de Administração',
  cargo: {
    uuid: 'cargo-1',
    codigo_cargo: 'Analista',
    descricao_cargo: 'Analista',
  },
  email: 'ana.souza@exemplo.gov.br',
  cpf: '123.456.789-00',
  cpf_anonimizado: '123.XXX.XXX-00',
  perfis: [
    { codigo: 'GESTOR', nome: 'Gestor' },
    { codigo: 'AUDITOR', nome: 'Auditor' },
  ],
  is_active: true,
}

function configurarStore(
  overrides: Partial<{
    paginaAtual: number
    itensPorPagina: number
    setPaginaAtual: typeof mockSetPaginaAtual
    setItensPorPagina: typeof mockSetItensPorPagina
  }> = {},
) {
  const estado: ReturnType<typeof useServidoresStore.getState> = {
    filtros: { ...FILTROS_LISTAGEM_SERVIDORES_INICIAIS },
    filtrosAplicados: { ...FILTROS_LISTAGEM_SERVIDORES_INICIAIS },
    definirFiltros: vi.fn(),
    alterarFiltro: vi.fn(),
    aplicarFiltros: vi.fn(),
    limparFiltros: vi.fn(),
    paginaAtual: 1,
    itensPorPagina: 10,
    setPaginaAtual: mockSetPaginaAtual,
    setItensPorPagina: mockSetItensPorPagina,
    ...overrides,
  }

  vi.mocked(useServidoresStore).mockImplementation((selector) =>
    selector(estado),
  )
}

function renderizarComponente() {
  return render(
    <MemoryRouter>
      <TabelaServidores />
    </MemoryRouter>,
  )
}

describe('TabelaServidores', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    configurarStore()
    vi.mocked(useToast).mockReturnValue({
      showToast: mockShowToast,
    } as unknown as ReturnType<typeof useToast>)
  })

  it('exibe o indicador de carregamento quando a consulta está pendente', () => {
    vi.mocked(useGetServidores).mockReturnValue({
      data: undefined,
      error: null,
      isPending: true,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    expect(screen.getByText('Carregando inscrições...')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('dispara toast de erro e não renderiza a tabela quando ocorre falha na API', async () => {
    vi.mocked(useGetServidores).mockReturnValue({
      data: undefined,
      error: new Error('Falha na rede'),
      isPending: false,
      isError: true,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    await waitFor(() => {
      expect(mockShowToast).toHaveBeenCalledWith({
        id: 'erro-api',
        title: 'Erro ao carregar servidores',
        description: '',
        variant: 'destructive',
      })
    })
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('renderiza os dados dos servidores e ação de editar quando a resposta vem paginada', () => {
    vi.mocked(useGetServidores).mockReturnValue({
      data: {
        count: 1,
        results: [servidorBase],
      },
      error: null,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    expect(screen.getByText('Ana Paula Souza')).toBeInTheDocument()
    expect(screen.getByText('123456')).toBeInTheDocument()
    expect(screen.getByText('Secretaria de Administração')).toBeInTheDocument()
    expect(screen.getByText('Analista')).toBeInTheDocument()
    expect(screen.getByText('ana.souza@exemplo.gov.br')).toBeInTheDocument()
    expect(screen.getByText('123.XXX.XXX-00')).toBeInTheDocument()
    expect(screen.getByText('Gestor, Auditor')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Editar servidor' }),
    ).toHaveAttribute('href', `/editar-servidor/${servidorBase.uuid}`)
  })

  it('suporta resposta em formato de array direto', () => {
    vi.mocked(useGetServidores).mockReturnValue({
      data: [servidorBase],
      error: null,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    expect(screen.getByText('Ana Paula Souza')).toBeInTheDocument()
    expect(screen.getByText('Gestor, Auditor')).toBeInTheDocument()
  })

  it('ordena pelos campos ordenáveis e não permite ordenar RF ou CPF', async () => {
    const user = userEvent.setup()
    const outroServidor: ServidorApi = {
      ...servidorBase,
      uuid: 'srv-2',
      nome_completo: 'Zeca Santos',
      rf: '654321',
      unidade_lotacao: 'Escola Municipal',
      cargo: {
        uuid: 'cargo-2',
        codigo_cargo: 'Professor',
        descricao_cargo: 'Professor',
      },
      email: 'zeca.santos@exemplo.gov.br',
      cpf: '987.654.321-00',
      perfis: [{ codigo: 'COORDENADOR', nome: 'Coordenador' }],
    }

    vi.mocked(useGetServidores).mockReturnValue({
      data: { count: 2, results: [outroServidor, servidorBase] },
      error: null,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    const primeiraLinha = () => screen.getAllByRole('row')[1]

    expect(primeiraLinha()).toHaveTextContent('Ana Paula Souza')

    await user.click(
      screen.getByRole('button', { name: 'Ordenar por Unidade de Lotação' }),
    )
    expect(primeiraLinha()).toHaveTextContent('Zeca Santos')

    await user.click(screen.getByRole('button', { name: 'Ordenar por Cargo' }))
    expect(primeiraLinha()).toHaveTextContent('Ana Paula Souza')

    await user.click(screen.getByRole('button', { name: 'Ordenar por E-mail' }))
    expect(primeiraLinha()).toHaveTextContent('Ana Paula Souza')

    await user.click(
      screen.getByRole('button', { name: 'Ordenar por Perfil de Acesso' }),
    )
    expect(primeiraLinha()).toHaveTextContent('Zeca Santos')

    expect(
      screen.queryByRole('button', { name: /ordenar por registro funcional/i }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /ordenar por cpf/i }),
    ).not.toBeInTheDocument()
  })

  it('reinicia a página ao alterar a quantidade de itens por página', async () => {
    const user = userEvent.setup()

    vi.mocked(useGetServidores).mockReturnValue({
      data: { count: 21, results: [servidorBase] },
      error: null,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    await user.click(
      screen.getByRole('combobox', { name: /itens por página/i }),
    )
    await user.click(await screen.findByRole('option', { name: '20' }))

    expect(mockSetItensPorPagina).toHaveBeenCalledWith(20)
    expect(mockSetPaginaAtual).toHaveBeenCalledWith(1)
  })

  it('exibe mensagem vazia sem paginação quando não há servidores', () => {
    vi.mocked(useGetServidores).mockReturnValue({
      data: { count: 0, results: [] },
      error: null,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    expect(screen.getByText('Sem dados')).toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'Paginação dos servidores' }),
    ).not.toBeInTheDocument()
  })

  it('exibe "-" para campos opcionais ausentes e permite copiar o e-mail recebido', () => {
    const servidorIncompleto: ServidorApi = {
      uuid: 'srv-2',
      nome_completo: null as unknown as string,
      rf: null as unknown as string,
      unidade_lotacao: null as unknown as string,
      cargo: {
        uuid: 'cargo-1',
        codigo_cargo: '',
        descricao_cargo: '',
      },
      email: 'email-invalido',
      cpf: null as unknown as string,
      cpf_anonimizado: null as unknown as string,
      perfis: [],
      is_active: true,
    }

    vi.mocked(useGetServidores).mockReturnValue({
      data: { count: 1, results: [servidorIncompleto] },
      error: null,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    expect(screen.getByText('email-invalido')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Copiar e-mail email-invalido' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('-').length).toBeGreaterThanOrEqual(5)
  })

  it('exibe "-" e não mostra botão de copiar quando o e-mail está vazio', () => {
    vi.mocked(useGetServidores).mockReturnValue({
      data: {
        count: 1,
        results: [{ ...servidorBase, email: '' }],
      },
      error: null,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    expect(screen.getAllByText('-', { exact: true })).toHaveLength(1)
    expect(
      screen.queryByRole('button', { name: /copiar e-mail/i }),
    ).not.toBeInTheDocument()
  })

  it('copia o e-mail para a área de transferência e exibe toast de sucesso', async () => {
    const user = userEvent.setup()
    const writeTextMock = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', {
      clipboard: { writeText: writeTextMock },
    })

    vi.mocked(useGetServidores).mockReturnValue({
      data: { count: 1, results: [servidorBase] },
      error: null,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    await user.click(
      screen.getByRole('button', {
        name: 'Copiar e-mail ana.souza@exemplo.gov.br',
      }),
    )

    expect(writeTextMock).toHaveBeenCalledWith('ana.souza@exemplo.gov.br')
    expect(mockShowToast).toHaveBeenCalledWith({
      id: 'email-servidor-copiado',
      title: '',
      description: 'E-mail copiado',
    })
  })

  it('exibe toast destrutivo quando a cópia para a área de transferência falha', async () => {
    const user = userEvent.setup()
    const writeTextMock = vi.fn().mockRejectedValue(new Error('Sem permissão'))
    vi.stubGlobal('navigator', {
      clipboard: { writeText: writeTextMock },
    })

    vi.mocked(useGetServidores).mockReturnValue({
      data: { count: 1, results: [servidorBase] },
      error: null,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useGetServidores>)

    renderizarComponente()

    await user.click(
      screen.getByRole('button', {
        name: 'Copiar e-mail ana.souza@exemplo.gov.br',
      }),
    )

    expect(mockShowToast).toHaveBeenCalledWith({
      id: 'erro-copiar-email-servidor',
      title: 'Não foi possível copiar o e-mail',
      description: 'Tente novamente.',
      variant: 'destructive',
    })
  })
})
