import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { format } from 'date-fns'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toaster'
import { ToastProvider } from '@/contexts/ToastContext'
import { ProvedorEstadoMenuLateral } from '@/contexts/EstadoMenuLateralContext'
import { api } from '@/services/api/http'
import {
  definirSessaoAutenticacao,
  limparSessaoAutenticacao,
} from '@/services/autenticacao'
import type { ParametrosPendencias } from '@/services/gestaoNaoServidor/types'
import { useGestaoNaoServidorStore } from '@/stores/useGestaoNaoServidorStore'
import PaginaGestaoNaoServidor from './index'

const URL = '/api/v1/solicitacoes-cadastro/nao-servidor/'
const solicitacao = {
  uuid: '11111111-1111-1111-1111-111111111111',
  nome_completo: 'Mariana Alves de Souza',
  criado_em_label: '23/10/2026',
  cpf: '12345678901',
  cpf_anonimizado: '123.XXX.XXX-01',
  email: 'mariana@example.org',
  dre_nome: 'DIRETORIA REGIONAL DE EDUCACAO BUTANTA',
  nome_unidade_com_sigla_tipo_escola: 'EMEF Jardim das Flores',
  perfil_requerido: 'USUARIO_UE',
  perfil_requerido_label: 'Rede Parceira',
}

function renderPagina(perfil = 'ADMINISTRADOR_COCEU') {
  definirSessaoAutenticacao({
    token: 'token',
    rf: '1234567',
    nome: 'Gestor',
    descricaoCargo: 'Gestor',
    perfis: [perfil],
    permissoes: [],
  })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <TooltipProvider>
          <ToastProvider>
            <ProvedorEstadoMenuLateral>
              <PaginaGestaoNaoServidor />
              <Toaster />
            </ProvedorEstadoMenuLateral>
          </ToastProvider>
        </TooltipProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('PaginaGestaoNaoServidor', () => {
  beforeEach(() => {
    useGestaoNaoServidorStore.setState(
      useGestaoNaoServidorStore.getInitialState(),
      true,
    )
    vi.spyOn(api, 'get').mockImplementation(async (url, config) => {
      if (url === '/api/v1/polos/dres/') {
        return {
          data: [
            { codigo_dre: '108100', nome_dre: 'DRE Butantã', sigla_dre: 'BT' },
          ],
        }
      }
      if (url === '/api/v1/polos/unidades-da-dre/?codigo_dre=108100') {
        const unidade = {
          codigo_eol: '501685',
          nome_escola: 'Jardim das Flores',
          sigla_tipo_escola: 'EMEF',
        }
        return { data: [unidade, { ...unidade }] }
      }
      return {
        data: {
          count: (config?.params as ParametrosPendencias | undefined)?.nome
            ? 1
            : 21,
          next: null,
          previous: null,
          results: [solicitacao],
        },
      }
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    limparSessaoAutenticacao()
  })

  it('exibe as pendências, os dados anonimizados e paginação', async () => {
    const usuario = userEvent.setup()
    renderPagina()

    expect(
      await screen.findByText(solicitacao.nome_completo),
    ).toBeInTheDocument()
    expect(screen.getByText('23/10/2026')).toBeInTheDocument()
    expect(screen.getByText(solicitacao.dre_nome)).toBeInTheDocument()
    expect(
      screen.getByText(solicitacao.nome_unidade_com_sigla_tipo_escola),
    ).toBeInTheDocument()
    expect(screen.getByText(solicitacao.email)).toBeInTheDocument()
    expect(screen.getByText('123.XXX.XXX-01')).toBeInTheDocument()
    expect(screen.queryByText(solicitacao.cpf)).not.toBeInTheDocument()
    expect(await screen.findByText('21')).toBeInTheDocument()
    const consultas = vi
      .mocked(api.get)
      .mock.calls.filter(([url]) => url === URL)
    expect(consultas).toHaveLength(1)
    expect(consultas[0][1]?.params).toEqual({
      page: 1,
      page_size: 10,
      status: 'pendente_analise',
    })
    expect(
      screen.getByRole('tab', { name: 'Acessos concedidos' }),
    ).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Aprovar' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Recusar' })).toBeDisabled()

    await usuario.click(screen.getByRole('button', { name: 'Próxima página' }))
    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith(URL, {
        params: { page: 2, page_size: 10, status: 'pendente_analise' },
      }),
    )
  })

  it('aplica os quatro filtros e mantém o total de pendências', async () => {
    const usuario = userEvent.setup()
    renderPagina()
    await screen.findByText(solicitacao.nome_completo)
    await usuario.click(screen.getByRole('button', { name: 'Próxima página' }))

    expect(
      screen.getByPlaceholderText('Selecione primeiro uma DRE'),
    ).toBeDisabled()
    await usuario.type(screen.getByLabelText('Nome'), 'Mariana')
    await usuario.click(screen.getByPlaceholderText('Selecione uma DRE'))
    await usuario.click(await screen.findByText('DRE Butantã'))
    await usuario.click(screen.getByPlaceholderText('Selecione a unidade'))
    expect(await screen.findAllByRole('option')).toHaveLength(1)
    await usuario.click(
      await screen.findByRole('option', { name: 'EMEF Jardim das Flores' }),
    )
    await usuario.click(
      screen.getByRole('button', { name: 'Data da solicitação' }),
    )
    await usuario.click(screen.getByRole('button', { name: /hoje/i }))
    expect(useGestaoNaoServidorStore.getState().paginaAtual).toBe(2)
    await usuario.click(screen.getByRole('button', { name: 'Filtrar Acessos' }))

    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith(URL, {
        params: {
          nome: 'Mariana',
          dre_codigo: '108100',
          unidade_codigo: '501685',
          data_solicitacao: format(new Date(), 'yyyy-MM-dd'),
          page: 1,
          page_size: 10,
          status: 'pendente_analise',
        },
      }),
    )
    expect(await screen.findByText('21')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Próxima página' }),
    ).toBeDisabled()
    expect(useGestaoNaoServidorStore.getState().paginaAtual).toBe(1)
    expect(api.get).toHaveBeenCalledWith(URL, {
      params: { page: 1, page_size: 1, status: 'pendente_analise' },
    })
    expect(api.get).toHaveBeenCalledWith(
      '/api/v1/polos/unidades-da-dre/?codigo_dre=108100',
    )

    await usuario.click(screen.getByRole('button', { name: 'Limpar Filtros' }))
    expect(screen.getByLabelText('Nome')).toHaveValue('')
    expect(
      screen.getByPlaceholderText('Selecione primeiro uma DRE'),
    ).toBeInTheDocument()
  })

  async function abrirSolicitacao(perfil = 'ADMINISTRADOR_COCEU') {
    const usuario = userEvent.setup()
    renderPagina(perfil)
    await usuario.click(
      await screen.findByRole('button', {
        name: `Consultar perfil de ${solicitacao.nome_completo}`,
      }),
    )
    const modal = within(screen.getByRole('dialog'))
    expect(modal.getByText(solicitacao.cpf_anonimizado)).toBeInTheDocument()
    return { usuario, modal }
  }

  it('permite ao gestor DICEU apenas consultar o perfil', async () => {
    const { usuario, modal } = await abrirSolicitacao('GESTOR_DICEU')
    const campoPerfil = modal.getByRole('textbox', { name: 'Perfil' })
    expect(campoPerfil).toHaveValue('Rede Parceira')
    expect(campoPerfil).toHaveAttribute('readonly')
    expect(
      modal.queryByRole('button', { name: 'Salvar' }),
    ).not.toBeInTheDocument()
    await usuario.click(modal.getByRole('button', { name: 'Fechar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('salva o novo perfil e atualiza a listagem para o administrador COCEU', async () => {
    const patch = vi.spyOn(api, 'patch').mockResolvedValue({ data: {} })
    const { usuario, modal } = await abrirSolicitacao()
    const perfil = modal.getByRole('combobox', { name: 'Perfil' })
    const salvar = modal.getByRole('button', { name: 'Salvar' })
    expect(perfil).toHaveTextContent('Rede Parceira')
    expect(salvar).toBeDisabled()
    expect(modal.getByRole('button', { name: 'Aprovar' })).toBeDisabled()
    await usuario.click(perfil)
    await usuario.click(screen.getByRole('option', { name: 'Gestor de Polo' }))
    vi.mocked(api.get).mockResolvedValue({
      data: {
        count: 1,
        results: [
          {
            ...solicitacao,
            perfil_requerido: 'GESTOR_POLO',
            perfil_requerido_label: 'Gestor de Polo',
          },
        ],
      },
    })
    await usuario.click(salvar)
    expect(patch).toHaveBeenCalledWith(`${URL}${solicitacao.uuid}/`, {
      perfil_requerido: 'GESTOR_POLO',
    })
    expect(
      await screen.findByText('Perfil salvo com sucesso!'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Gestor de Polo')).toBeInTheDocument()
  })

  it('mantém o modal aberto em caso de erro e permite cancelar', async () => {
    vi.spyOn(api, 'patch').mockRejectedValue({
      response: { data: { detail: 'Não foi possível salvar o perfil.' } },
    })
    const { usuario, modal } = await abrirSolicitacao()
    await usuario.click(modal.getByRole('combobox', { name: 'Perfil' }))
    await usuario.click(screen.getByRole('option', { name: 'Gestor de Polo' }))
    await usuario.click(modal.getByRole('button', { name: 'Salvar' }))
    expect(
      await modal.findByText('Não foi possível salvar o perfil.'),
    ).toBeInTheDocument()
    await usuario.click(modal.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
