import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'

import { TooltipProvider } from '@/components/ui/tooltip'
import { SolicitacaoCadastroNaoServidorForm } from './index'

const {
  useGetDresMock,
  useGetUnidadesDaDreMock,
  usePostSolicitarCadastroNaoServidorMock,
  mutateSolicitacaoMock,
} = vi.hoisted(() => ({
  useGetDresMock: vi.fn(),
  useGetUnidadesDaDreMock: vi.fn(),
  usePostSolicitarCadastroNaoServidorMock: vi.fn(),
  mutateSolicitacaoMock: vi.fn(),
}))

vi.mock('@/hooks/useGetDres', () => ({
  useGetDres: useGetDresMock,
}))

vi.mock('@/hooks/useGetUnidadesDaDre', () => ({
  useGetUnidadesDaDre: useGetUnidadesDaDreMock,
}))

vi.mock('@/hooks/usePostSolicitarCadastroNaoServidor', () => ({
  usePostSolicitarCadastroNaoServidor: usePostSolicitarCadastroNaoServidorMock,
}))

const unidadesDaDre = [
  {
    codigo_eol: '123456',
    nome_escola: 'Paulo Freire, prof.',
    sigla_tipo_escola: 'EMEF',
    nome_dre: 'DIRETORIA REGIONAL DE EDUCACAO BUTANTA',
    sigla_dre: 'DRE - BT',
    codigo_dre: '108100',
  },
  {
    codigo_eol: '654321',
    nome_escola: 'Maria da Silva',
    sigla_tipo_escola: 'EMEI',
    nome_dre: 'DIRETORIA REGIONAL DE EDUCACAO BUTANTA',
    sigla_dre: 'DRE - BT',
    codigo_dre: '108100',
  },
]

function renderFormulario() {
  return render(
    <MemoryRouter initialEntries={['/solicitar-cadastro-nao-servidor']}>
      <TooltipProvider>
        <>
          <SolicitacaoCadastroNaoServidorForm />
          <MarcadorLocalizacao />
        </>
      </TooltipProvider>
    </MemoryRouter>,
  )
}

function MarcadorLocalizacao() {
  const localizacao = useLocation()
  return <span data-testid="localizacao">{localizacao.pathname}</span>
}

describe('SolicitacaoCadastroNaoServidorForm', () => {
  beforeEach(() => {
    mutateSolicitacaoMock.mockReset()
    usePostSolicitarCadastroNaoServidorMock.mockReturnValue({
      mutate: mutateSolicitacaoMock,
      isPending: false,
      isError: false,
      error: null,
      isSuccess: false,
      data: undefined,
    })
    useGetDresMock.mockReturnValue({
      data: [
        {
          codigo_dre: '108100',
          nome_dre: 'DIRETORIA REGIONAL DE EDUCACAO BUTANTA',
          sigla_dre: 'DRE - BT',
        },
      ],
      isPending: false,
      isError: false,
    })
    useGetUnidadesDaDreMock.mockImplementation((codigoDre: string) => ({
      data: codigoDre ? unidadesDaDre : undefined,
      isPending: !codigoDre,
      isError: false,
    }))
  })

  it('filtra unidades digitadas após a seleção da DRE', async () => {
    const user = userEvent.setup()
    renderFormulario()

    const seletorUnidade = screen.getByRole('combobox', {
      name: 'Unidade de lotação/exercício',
    })
    expect(seletorUnidade).toBeDisabled()

    await user.click(screen.getByRole('combobox', { name: 'DRE' }))
    await user.click(
      await screen.findByRole('option', {
        name: 'DIRETORIA REGIONAL DE EDUCACAO BUTANTA',
      }),
    )

    expect(useGetUnidadesDaDreMock).toHaveBeenLastCalledWith('108100')
    expect(seletorUnidade).toBeEnabled()

    await user.click(seletorUnidade)
    await user.type(seletorUnidade, 'paulo')

    expect(
      await screen.findByRole('option', { name: 'EMEF Paulo Freire, prof.' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('option', { name: 'EMEI Maria da Silva' }),
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('option', { name: 'EMEF Paulo Freire, prof.' }),
    )

    expect(seletorUnidade).toHaveValue('EMEF Paulo Freire, prof.')
  })

  it('envia os dados no formato esperado pela API', async () => {
    const user = userEvent.setup()
    renderFormulario()

    await user.type(
      screen.getByRole('textbox', { name: 'Nome completo' }),
      'Bruna Santana Gomes',
    )
    await user.type(screen.getByLabelText('CPF'), '52998224725')
    await user.type(screen.getByLabelText('E-mail'), 'bruna@example.com')

    await user.click(screen.getByRole('combobox', { name: 'DRE' }))
    await user.click(
      await screen.findByRole('option', {
        name: 'DIRETORIA REGIONAL DE EDUCACAO BUTANTA',
      }),
    )

    const seletorUnidade = screen.getByRole('combobox', {
      name: 'Unidade de lotação/exercício',
    })
    await user.click(seletorUnidade)
    await user.click(
      await screen.findByRole('option', { name: 'EMEF Paulo Freire, prof.' }),
    )

    await user.click(screen.getByRole('combobox', { name: 'Perfil de acesso' }))
    await user.click(
      await screen.findByRole('option', { name: 'Gestor de Polo' }),
    )
    await user.click(screen.getByRole('button', { name: 'Solicitar cadastro' }))

    expect(mutateSolicitacaoMock).toHaveBeenCalledWith({
      nome_completo: 'Bruna Santana Gomes',
      cpf: '52998224725',
      email: 'bruna@example.com',
      dre_codigo: '108100',
      unidade_codigo: '123456',
      perfil_requerido: 'GESTOR_POLO',
    })
  })

  it('mostra a confirmação retornada pela API', () => {
    usePostSolicitarCadastroNaoServidorMock.mockReturnValue({
      mutate: mutateSolicitacaoMock,
      isPending: false,
      isError: false,
      error: null,
      isSuccess: true,
      data: { detail: 'Solicitação enviada para análise.' },
    })

    renderFormulario()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Solicitação enviada para análise.',
    )
  })

  it('desabilita o envio enquanto aguarda a API', () => {
    usePostSolicitarCadastroNaoServidorMock.mockReturnValue({
      mutate: mutateSolicitacaoMock,
      isPending: true,
      isError: false,
      error: null,
      isSuccess: false,
      data: undefined,
    })

    renderFormulario()

    expect(screen.getByRole('button', { name: 'Enviando...' })).toBeDisabled()
  })

  it('mostra os estados de carregamento e erro da lista de DREs', () => {
    useGetDresMock.mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
    })

    const { unmount } = renderFormulario()

    expect(screen.getByRole('combobox', { name: 'DRE' })).toHaveAttribute(
      'data-placeholder',
    )
    expect(screen.getByText('Carregando DREs...')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'DRE' })).toBeDisabled()

    unmount()
    useGetDresMock.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
    })

    renderFormulario()

    expect(screen.getByText('Erro ao carregar DREs')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'DRE' })).toBeDisabled()
  })

  it.each([
    [
      'carregando',
      { data: undefined, isPending: true, isError: false },
      'Carregando unidades...',
    ],
    [
      'com erro',
      { data: undefined, isPending: false, isError: true },
      'Erro ao carregar unidades',
    ],
    [
      'sem resultados',
      { data: [], isPending: false, isError: false },
      'Nenhuma unidade encontrada',
    ],
  ])(
    'mostra o estado de unidades %s depois da escolha da DRE',
    async (_estado, estadoUnidades, placeholder) => {
      useGetUnidadesDaDreMock.mockReturnValue(estadoUnidades)
      const user = userEvent.setup()
      renderFormulario()

      await user.click(screen.getByRole('combobox', { name: 'DRE' }))
      await user.click(
        await screen.findByRole('option', {
          name: 'DIRETORIA REGIONAL DE EDUCACAO BUTANTA',
        }),
      )

      const seletorUnidade = screen.getByRole('combobox', {
        name: 'Unidade de lotação/exercício',
      })
      expect(seletorUnidade).toHaveAttribute('placeholder', placeholder)
      expect(seletorUnidade).toBeDisabled()
    },
  )

  it('marca os campos inválidos e permite cancelar para a página inicial', async () => {
    const user = userEvent.setup()
    renderFormulario()

    await user.click(screen.getByRole('button', { name: 'Solicitar cadastro' }))

    expect(screen.getByText('Todos os campos são obrigatórios.')).toHaveClass(
      'text-destructive',
    )
    for (const nome of ['Nome completo', 'CPF', 'E-mail']) {
      expect(screen.getByRole('textbox', { name: nome })).toHaveAttribute(
        'aria-invalid',
        'true',
      )
    }
    for (const nome of [
      'DRE',
      'Unidade de lotação/exercício',
      'Perfil de acesso',
    ]) {
      expect(screen.getByRole('combobox', { name: nome })).toHaveAttribute(
        'aria-invalid',
        'true',
      )
    }

    await user.click(screen.getByRole('combobox', { name: 'DRE' }))
    await user.click(
      await screen.findByRole('option', {
        name: 'DIRETORIA REGIONAL DE EDUCACAO BUTANTA',
      }),
    )
    expect(screen.getByRole('combobox', { name: 'DRE' })).toHaveAttribute(
      'aria-invalid',
      'false',
    )

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByTestId('localizacao')).toHaveTextContent('/')
  })

  it('mostra a mensagem de erro retornada pela API', () => {
    usePostSolicitarCadastroNaoServidorMock.mockReturnValue({
      mutate: mutateSolicitacaoMock,
      isPending: false,
      isError: true,
      error: {
        response: {
          data: {
            detalhe:
              'Já existe uma conta com este CPF\nCaso não lembre sua senha, retorne a etapa anterior e clique em “Esqueci minha senha.”',
          },
        },
      },
      isSuccess: false,
      data: undefined,
    })

    renderFormulario()

    const alerta = screen.getByRole('alert')
    expect(alerta).toHaveTextContent('Já existe uma conta com este CPF')
    expect(alerta).toHaveTextContent('Caso não lembre sua senha')
    expect(alerta.querySelector('[data-slot="alert-title"]')).toHaveTextContent(
      'Já existe uma conta com este CPF',
    )
    expect(alerta).toHaveClass(
      'border-2',
      'border-[#ff9e9e]',
      'bg-[#ffe2e2]',
      'rounded-sm',
    )
    expect(alerta.querySelector('svg')).toHaveClass('fill-[#c90000]')
  })
})
