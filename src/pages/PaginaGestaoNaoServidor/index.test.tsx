import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { format } from 'date-fns'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ProvedorEstadoMenuLateral } from '@/contexts/EstadoMenuLateralContext'
import { api } from '@/services/api/http'
import {
  definirSessaoAutenticacao,
  limparSessaoAutenticacao,
} from '@/services/autenticacao'
import type { ParametrosPendencias } from '@/services/gestaoNaoServidor/types'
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
          <ProvedorEstadoMenuLateral>
            <PaginaGestaoNaoServidor />
          </ProvedorEstadoMenuLateral>
        </TooltipProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('PaginaGestaoNaoServidor', () => {
  beforeEach(() => {
    vi.spyOn(api, 'get').mockImplementation(async (url, config) => {
      if (url === '/api/v1/polos/dres/') {
        return {
          data: [
            { codigo_dre: '108100', nome_dre: 'DRE Butantã', sigla_dre: 'BT' },
          ],
        }
      }
      if (url === '/api/v1/polos/unidades-da-dre/?codigo_dre=108100') {
        return {
          data: [
            {
              codigo_eol: '501685',
              nome_escola: 'Jardim das Flores',
              sigla_tipo_escola: 'EMEF',
            },
          ],
        }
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

    expect(
      screen.getByPlaceholderText('Selecione primeiro uma DRE'),
    ).toBeDisabled()
    await usuario.type(screen.getByLabelText('Nome'), 'Mariana')
    await usuario.click(screen.getByPlaceholderText('Selecione uma DRE'))
    await usuario.click(await screen.findByText('DRE Butantã'))
    await usuario.click(screen.getByPlaceholderText('Selecione a unidade'))
    await usuario.click(
      await screen.findByRole('option', { name: 'EMEF Jardim das Flores' }),
    )
    await usuario.click(
      screen.getByRole('button', { name: 'Data da solicitação' }),
    )
    await usuario.click(screen.getByRole('button', { name: /hoje/i }))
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
    expect(screen.getByText('21')).toBeInTheDocument()
    expect(api.get).toHaveBeenCalledWith(
      '/api/v1/polos/unidades-da-dre/?codigo_dre=108100',
    )

    await usuario.click(screen.getByRole('button', { name: 'Limpar Filtros' }))
    expect(screen.getByLabelText('Nome')).toHaveValue('')
    expect(
      screen.getByPlaceholderText('Selecione primeiro uma DRE'),
    ).toBeInTheDocument()
  })

  it.each(['ADMINISTRADOR_COCEU', 'GESTOR_DICEU'])(
    'permite consultar o perfil solicitado como %s',
    async (perfil) => {
      const usuario = userEvent.setup()
      renderPagina(perfil)

      await usuario.click(
        await screen.findByRole('button', {
          name: `Consultar perfil de ${solicitacao.nome_completo}`,
        }),
      )
      const modal = screen.getByRole('dialog')
      const campoPerfil = within(modal).getByRole('textbox', { name: 'Perfil' })
      expect(campoPerfil).toHaveValue('Rede Parceira')
      expect(campoPerfil).toHaveAttribute('readonly')
      expect(
        within(modal).getByText(solicitacao.cpf_anonimizado),
      ).toBeInTheDocument()
      expect(
        within(modal).queryByRole('button', { name: 'Salvar' }),
      ).not.toBeInTheDocument()
      await usuario.click(within(modal).getByRole('button', { name: 'Fechar' }))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    },
  )
})
