import { useEffect } from 'react'
import type { DefinicaoColuna } from '@/components/TabelaListagem/types'
import { useServidoresStore } from '@/stores/useServidoresStore'
import { useShallow } from 'zustand/react/shallow'
import { useToast } from '@/hooks/useToast'
import { TabelaListagem } from '@/components/TabelaListagem'
import { Link } from 'react-router-dom'
import { iconeLapisEditar } from '@/assets/'
import { IndicadorCarregamento } from '@/components/IndicadorCarregamento'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { ServidorApi } from '@/services/servidor/types'
import useGetServidores from '@/hooks/useGetServidores'
import { CopyIcon } from 'lucide-react'

function CopyEmail({ email }: Readonly<{ email: string }>) {
  const { showToast } = useToast()

  async function copiarEmail() {
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      showToast({
        id: 'erro-copiar-email-servidor',
        title: 'Não foi possível copiar o e-mail',
        description: 'Tente novamente.',
        variant: 'destructive',
      })
      return
    }

    showToast({
      id: 'email-servidor-copiado',
      title: '',
      description: 'E-mail copiado',
    })
  }

  return (
    <div className="flex w-full items-center justify-between gap-2">
      <span className="min-w-0 break-all">{email || '-'}</span>
      {email ? (
        <Tooltip>
          <TooltipTrigger
            type="button"
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Copiar e-mail ${email}`}
            onClick={() => void copiarEmail()}
          >
            <CopyIcon aria-hidden="true" className="size-3" />
          </TooltipTrigger>
          <TooltipContent>Copiar e-mail</TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  )
}

const COLUNAS = [
  {
    id: 'nome_completo',
    rotulo: 'Nome do(a) Servidor(a)',
    valorOrdenacao: (servidor) => servidor.nome_completo ?? '',
    renderizar: (servidor) => servidor.nome_completo ?? '-',
  },
  {
    id: 'rf',
    rotulo: 'Registro Funcional',
    ordenavel: false,
    valorOrdenacao: (servidor) => servidor.rf ?? '',
    renderizar: (servidor) => servidor.rf ?? '-',
  },
  {
    id: 'unidade_lotacao',
    rotulo: 'Unidade de Lotação',
    descricaoTooltip: 'Unidade de exercício',
    valorOrdenacao: (servidor) => servidor.unidade_lotacao ?? '',
    renderizar: (servidor) => servidor.unidade_lotacao ?? '-',
  },
  {
    id: 'cargo',
    rotulo: 'Cargo',
    valorOrdenacao: (servidor) => servidor.cargo?.descricao_cargo ?? '',
    renderizar: (servidor) => servidor.cargo?.descricao_cargo ?? '-',
  },
  {
    id: 'email',
    rotulo: 'E-mail',
    valorOrdenacao: (servidor) => servidor.email ?? '',
    renderizar: (servidor) => <CopyEmail email={servidor.email} />,
  },
  {
    id: 'cpf_anonimizado',
    rotulo: 'CPF',
    ordenavel: false,
    valorOrdenacao: (servidor) => servidor.cpf_anonimizado ?? '',
    renderizar: (servidor) => servidor.cpf_anonimizado ?? '-',
  },
  {
    id: 'perfis',
    rotulo: 'Perfil de Acesso',
    valorOrdenacao: (servidor) =>
      servidor.perfis.map((perfil) => perfil.nome).join(', '),
    renderizar: (servidor) =>
      servidor.perfis.map((perfil) => perfil.nome).join(', ') || '-',
  },
  {
    id: 'is_active',
    rotulo: 'Status',
    valorOrdenacao: (servidor) => (servidor.is_active ? 'ativo' : 'inativo'),
    renderizar: (servidor) => (servidor.is_active ? 'Ativo' : 'Inativo'),
  },
] as const satisfies readonly DefinicaoColuna<ServidorApi>[]

export function TabelaServidores() {
  const servidoresQuery = useGetServidores()
  const { showToast } = useToast()

  const { paginaAtual, itensPorPagina, setPaginaAtual, setItensPorPagina } =
    useServidoresStore(
      useShallow((estado) => ({
        paginaAtual: estado.paginaAtual,
        itensPorPagina: estado.itensPorPagina,
        setPaginaAtual: estado.setPaginaAtual,
        setItensPorPagina: estado.setItensPorPagina,
      })),
    )

  const resposta = servidoresQuery.data
  const servidores = Array.isArray(resposta)
    ? resposta
    : (resposta?.results ?? [])

  const totalPaginas = Math.ceil(
    (Array.isArray(resposta) ? resposta.length : (resposta?.count ?? 0)) /
      itensPorPagina,
  )

  function mudarItensPorPagina(novoTamanho: number) {
    setItensPorPagina(novoTamanho)
    setPaginaAtual(1)
  }

  useEffect(() => {
    if (servidoresQuery.error) {
      showToast({
        id: 'erro-api',
        title: 'Erro ao carregar servidores',
        description: '',
        variant: 'destructive',
      })
    }
  }, [servidoresQuery.error, showToast])

  return (
    <div className="mt-10">
      {servidoresQuery.isPending && (
        <IndicadorCarregamento mensagem="Carregando inscrições..." />
      )}

      {!servidoresQuery.isPending && !servidoresQuery.isError && (
        <TabelaListagem
          itens={servidores}
          colunas={COLUNAS}
          obterId={(item) => item.uuid}
          colunaOrdenacaoInicial="nome_completo"
          modoPaginacao="servidor"
          paginaAtual={paginaAtual}
          totalPaginas={totalPaginas}
          itensPorPagina={itensPorPagina}
          onMudarPagina={setPaginaAtual}
          onMudarItensPorPagina={mudarItensPorPagina}
          rotuloAcessivelPaginacao="Paginação dos servidores"
          renderizarAcoes={(servidor) => (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    to={`/editar-servidor/${servidor.uuid}`}
                    aria-label="Editar servidor"
                    className="inline-flex size-7 items-center justify-center rounded-md text-brand-dark hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                }
              >
                <img
                  src={iconeLapisEditar}
                  alt=""
                  aria-hidden="true"
                  className="size-5"
                />
              </TooltipTrigger>
              <TooltipContent>Editar servidor</TooltipContent>
            </Tooltip>
          )}
        />
      )}
    </div>
  )
}
