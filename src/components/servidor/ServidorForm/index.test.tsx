import type {
  ServidorCadastrado,
  ServidorConsultado,
  TipoPerfilApi,
} from '@/services/servidor/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ServidorForm } from './index'

const {
  consultarServidorPorRfMock,
  cadastrarServidorMock,
  listarTiposPerfilMock,
  toastMock,
  dismissToastMock,
} = vi.hoisted(() => ({
  consultarServidorPorRfMock: vi.fn(),
  cadastrarServidorMock: vi.fn(),
  listarTiposPerfilMock: vi.fn(),
  toastMock: vi.fn(),
  dismissToastMock: vi.fn(),
}))

vi.mock(
  '@/services/servidor/consultarServidorPorRf',
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import('@/services/servidor/consultarServidorPorRf')
      >()

    return {
      ...actual,
      consultarServidorPorRf: consultarServidorPorRfMock,
    }
  },
)

vi.mock('@/services/servidor/cadastrarServidor', async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import('@/services/servidor/cadastrarServidor')
    >()

  return {
    ...actual,
    cadastrarServidor: cadastrarServidorMock,
  }
})

vi.mock('@/services/servidor/listarTiposPerfil', async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import('@/services/servidor/listarTiposPerfil')
    >()

  return {
    ...actual,
    listarTiposPerfil: listarTiposPerfilMock,
  }
})

vi.mock('@/hooks/useToast', () => ({
  useToast: () => ({
    showToast: toastMock,
    dismissToast: dismissToastMock,
  }),
}))

const servidorConsultado: ServidorConsultado = {
  rf: '1234567',
  nome_completo: 'Rosane da Silva Soares',
  unidade_lotacao: 'POLO CIDADE DE GENEBRA',
  cargo: {
    codigo_cargo: 2640,
    descricao_cargo: 'Coordenadora Pedagógica',
  },
  email: 'rosane.soares@edu.sme.prefeitura.sp.gov.br',
  cpf: '12345678901',
}

const servidorCadastrado: ServidorCadastrado = {
  uuid: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  rf: '1234567',
  nome_completo: 'Rosane da Silva Soares',
  email: 'rosane.soares@edu.sme.prefeitura.sp.gov.br',
  cpf: '12345678901',
  unidade_lotacao: 'POLO CIDADE DE GENEBRA',
  cargo: {
    uuid: '11111111-1111-1111-1111-111111111111',
    codigo_cargo: 2640,
    descricao_cargo: 'Coordenadora Pedagógica',
  },
  perfis: [{ codigo: 'GESTOR_DICEU', nome: 'Gestor DICEU' }],
}

const perfis: TipoPerfilApi[] = [
  {
    id: 1,
    codigo: 'ADMINISTRADOR_COCEU',
    nome: 'Administrador COCEU',
    descricao: '',
    permissoes: [],
  },
  {
    id: 2,
    codigo: 'GESTOR_DICEU',
    nome: 'Gestor DICEU',
    descricao: '',
    permissoes: [],
  },
]

function criarUsuario() {
  return userEvent.setup({ delay: null })
}

function campoRf() {
  return screen.getByRole('textbox', { name: /registro funcional/i })
}

function renderServidorForm() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/cadastrar-servidor']}>
        <Routes>
          <Route path="/cadastrar-servidor" element={<ServidorForm />} />
          <Route path="/servidores" element={<p>Listagem de servidores</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

async function consultarServidor(
  usuario: ReturnType<typeof userEvent.setup>,
  rf = '1234567',
) {
  await usuario.type(campoRf(), rf)
  await usuario.click(
    screen.getByRole('button', { name: /consultar registro funcional/i }),
  )
  await waitFor(() => {
    expect(screen.getByLabelText(/nome do\(a\) servidor/i)).toHaveValue(
      servidorConsultado.nome_completo,
    )
  })
}

async function escolherPerfil(usuario: ReturnType<typeof userEvent.setup>) {
  await usuario.click(screen.getByRole('combobox', { name: /tipo de perfil/i }))
  await usuario.click(screen.getByRole('option', { name: 'Gestor DICEU' }))
}

describe('ServidorForm', () => {
  beforeEach(() => {
    consultarServidorPorRfMock.mockReset()
    cadastrarServidorMock.mockReset()
    listarTiposPerfilMock.mockReset()
    toastMock.mockReset()
    dismissToastMock.mockReset()
    consultarServidorPorRfMock.mockResolvedValue(servidorConsultado)
    cadastrarServidorMock.mockResolvedValue(servidorCadastrado)
    listarTiposPerfilMock.mockResolvedValue(perfis)
  })

  it('renderiza a busca, os campos somente leitura e as ações', async () => {
    renderServidorForm()

    expect(campoRf()).toHaveValue('')
    expect(campoRf()).not.toHaveAttribute('readonly')
    expect(screen.getByLabelText(/unidade lotação/i)).toHaveAttribute(
      'readonly',
    )
    expect(screen.getByLabelText(/nome do\(a\) servidor/i)).toHaveAttribute(
      'readonly',
    )
    expect(screen.getByLabelText(/cargo/i)).toHaveAttribute('readonly')
    expect(screen.getByLabelText(/e-mail/i)).toHaveAttribute('readonly')
    expect(screen.getByLabelText(/cpf/i)).toHaveAttribute('readonly')
    expect(
      screen.getByRole('combobox', { name: /tipo de perfil/i }),
    ).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Salvar e Cadastrar Novo' }),
    ).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeEnabled()

    await waitFor(() => {
      expect(listarTiposPerfilMock).toHaveBeenCalledTimes(1)
    })
  })

  it('preenche os campos da consulta e mantém somente leitura', async () => {
    const usuario = criarUsuario()
    renderServidorForm()

    await consultarServidor(usuario)

    expect(consultarServidorPorRfMock).toHaveBeenCalledWith(
      '1234567',
      expect.anything(),
    )
    expect(screen.getByLabelText(/unidade lotação/i)).toHaveValue(
      'POLO CIDADE DE GENEBRA',
    )
    expect(screen.getByLabelText(/cargo/i)).toHaveValue(
      'Coordenadora Pedagógica',
    )
    expect(screen.getByLabelText(/e-mail/i)).toHaveValue(
      'rosane.soares@edu.sme.prefeitura.sp.gov.br',
    )
    expect(screen.getByLabelText(/cpf/i)).toHaveValue('123.***.***-01')
    expect(screen.getByLabelText(/nome do\(a\) servidor/i)).toHaveAttribute(
      'readonly',
    )
    expect(screen.getByLabelText(/e-mail/i)).toHaveAttribute('readonly')
    expect(screen.getByLabelText(/cpf/i)).toHaveAttribute('readonly')
  })

  it('limita o RF a 7 dígitos e descarta letras', async () => {
    const usuario = criarUsuario()
    renderServidorForm()

    await usuario.type(campoRf(), '12345678a')

    expect(campoRf()).toHaveValue('1234567')
  })

  it('não consulta quando o RF está vazio', async () => {
    const usuario = criarUsuario()
    renderServidorForm()

    await usuario.click(
      screen.getByRole('button', { name: /consultar registro funcional/i }),
    )

    expect(consultarServidorPorRfMock).not.toHaveBeenCalled()
    expect(
      await screen.findByText('Este campo é obrigatório.'),
    ).toBeInTheDocument()
  })

  it('informa o detalhe quando o servidor não é encontrado', async () => {
    const usuario = criarUsuario()
    consultarServidorPorRfMock.mockRejectedValue({
      response: {
        status: 404,
        data: {
          detalhe: 'Não foi possível encontrar o servidor com o RF informado.',
        },
      },
    })
    renderServidorForm()

    await usuario.type(campoRf(), '0000000')
    await usuario.click(
      screen.getByRole('button', { name: /consultar registro funcional/i }),
    )

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith({
        id: 'consulta-servidor',
        variant: 'destructive',
        description:
          'Não foi possível encontrar o servidor com o RF informado.',
      })
    })
    expect(screen.getByLabelText(/nome do\(a\) servidor/i)).toHaveValue('')
  })

  it('não inventa mensagem quando a consulta falha sem detalhe', async () => {
    const usuario = criarUsuario()
    consultarServidorPorRfMock.mockRejectedValue({
      response: { status: 502, data: {} },
    })
    renderServidorForm()

    await usuario.type(campoRf(), '1234567')
    await usuario.click(
      screen.getByRole('button', { name: /consultar registro funcional/i }),
    )

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith({
        id: 'consulta-servidor',
        variant: 'destructive',
        description: '',
      })
    })
  })

  it('limpa os dados consultados quando o RF é alterado', async () => {
    const usuario = criarUsuario()
    renderServidorForm()

    await consultarServidor(usuario)
    await usuario.clear(campoRf())
    await usuario.type(campoRf(), '7654321')

    expect(screen.getByLabelText(/nome do\(a\) servidor/i)).toHaveValue('')
    expect(screen.getByLabelText(/unidade lotação/i)).toHaveValue('')
    expect(screen.getByLabelText(/cargo/i)).toHaveValue('')
    expect(screen.getByLabelText(/e-mail/i)).toHaveValue('')
    expect(screen.getByLabelText(/cpf/i)).toHaveValue('')
  })

  it('impede salvar sem consulta e sem perfil', async () => {
    const usuario = criarUsuario()
    renderServidorForm()

    await usuario.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(cadastrarServidorMock).not.toHaveBeenCalled()
    expect(
      await screen.findAllByText('Este campo é obrigatório.'),
    ).not.toHaveLength(0)
    expect(toastMock).toHaveBeenCalledWith({
      id: 'erro-cadastro-servidor',
      variant: 'destructive',
      title: 'Erro ao salvar Servidor',
      description: 'Preencha os campos obrigatórios e tente novamente.',
    })
  })

  it('cadastra o servidor e volta para a listagem', async () => {
    const usuario = criarUsuario()
    renderServidorForm()

    await consultarServidor(usuario)
    await escolherPerfil(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }))

    await waitFor(() => {
      expect(cadastrarServidorMock).toHaveBeenCalledWith(
        { rf: '1234567', tipoPerfil: 'GESTOR_DICEU' },
        expect.anything(),
      )
    })
    expect(toastMock).toHaveBeenCalledWith({
      id: 'servidor-cadastrado',
      variant: 'success',
      description: 'Servidor cadastrado com sucesso!',
    })
    expect(
      await screen.findByText('Listagem de servidores'),
    ).toBeInTheDocument()
  })

  it('salva e limpa o formulário para um novo cadastro', async () => {
    const usuario = criarUsuario()
    renderServidorForm()

    await consultarServidor(usuario)
    await escolherPerfil(usuario)
    await usuario.click(
      screen.getByRole('button', { name: 'Salvar e Cadastrar Novo' }),
    )

    await waitFor(() => {
      expect(cadastrarServidorMock).toHaveBeenCalledTimes(1)
    })
    expect(toastMock).toHaveBeenCalledWith({
      id: 'servidor-cadastrado',
      variant: 'success',
      description: 'Servidor cadastrado com sucesso!',
    })
    expect(screen.queryByText('Listagem de servidores')).not.toBeInTheDocument()
    expect(campoRf()).toHaveValue('')
    expect(screen.getByLabelText(/nome do\(a\) servidor/i)).toHaveValue('')
    expect(
      screen.getByRole('combobox', { name: /tipo de perfil/i }),
    ).toHaveTextContent('Selecione o tipo de perfil')
  })

  it('cancela sem gravar e volta para a listagem', async () => {
    const usuario = criarUsuario()
    renderServidorForm()

    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(cadastrarServidorMock).not.toHaveBeenCalled()
    expect(
      await screen.findByText('Listagem de servidores'),
    ).toBeInTheDocument()
  })

  it('exibe o detalhe quando o cadastro falha', async () => {
    const usuario = criarUsuario()
    cadastrarServidorMock.mockRejectedValue({
      response: {
        status: 400,
        data: { detalhe: 'Erro: já existe servidor cadastrado com este RF.' },
      },
    })
    renderServidorForm()

    await consultarServidor(usuario)
    await escolherPerfil(usuario)
    dismissToastMock.mockClear()
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }))

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith({
        id: 'erro-cadastro-servidor',
        variant: 'destructive',
        title: 'Erro ao salvar Servidor',
        description: 'Erro: já existe servidor cadastrado com este RF.',
      })
    })
    expect(dismissToastMock).not.toHaveBeenCalledWith('erro-cadastro-servidor')
    expect(screen.queryByText('Listagem de servidores')).not.toBeInTheDocument()
  })

  it('não salva quando a consulta não traz cargo', async () => {
    const usuario = criarUsuario()
    consultarServidorPorRfMock.mockResolvedValue({
      ...servidorConsultado,
      cargo: null,
    })
    renderServidorForm()

    await consultarServidor(usuario)
    await escolherPerfil(usuario)
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(screen.getByLabelText(/cargo/i)).toHaveValue('')
    expect(cadastrarServidorMock).not.toHaveBeenCalled()
    expect(toastMock).toHaveBeenCalledWith({
      id: 'erro-cadastro-servidor',
      variant: 'destructive',
      title: 'Erro ao salvar Servidor',
      description: 'Preencha os campos obrigatórios e tente novamente.',
    })
  })
})
