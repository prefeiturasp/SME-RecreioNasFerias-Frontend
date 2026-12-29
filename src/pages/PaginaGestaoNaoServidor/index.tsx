import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useNavigate } from 'react-router-dom'
import IconeSetaVoltar from '@/assets/icone-seta-voltar.png'
import { AlertaErroApi } from '@/components/AlertaErroApi'
import { Cabecalho } from '@/components/Cabecalho'
import { IndicadorCarregamento } from '@/components/IndicadorCarregamento'
import { MapaVisual } from '@/components/MapaVisual'
import { MenuLateral } from '@/components/MenuLateral'
import { FiltrosPendencias } from '@/components/naoServidor/GestaoNaoServidor/FiltrosPendencias'
import { ModalSolicitacaoCadastroNaoServidor } from '@/components/naoServidor/GestaoNaoServidor/ModalSolicitacaoCadastroNaoServidor'
import { SolicitacaoCadastroNaoServidorCard } from '@/components/naoServidor/GestaoNaoServidor/SolicitacaoCadastroNaoServidorCard'
import { Paginacao } from '@/components/Paginacao'
import { Button } from '@/components/ui/button'
import { OPCOES_ITENS_POR_PAGINA } from '@/constants/paginacao'
import { useGetSolicitacoesCadastroNaoServidor } from '@/hooks/useGetSolicitacoesCadastroNaoServidor'
import {
  FILTROS_PENDENCIAS_INICIAIS,
  type FiltrosPendencias as Filtros,
  type SolicitacaoCadastroNaoServidorPendente,
} from '@/services/gestaoNaoServidor/types'

const NIVEIS_MAPA_VISUAL = [
  { rotulo: 'Início', caminho: '/inicio' },
  { rotulo: 'Cadastros' },
  { rotulo: 'Gestão de Acessos da Rede Parceira' },
] as const

export default function PaginaGestaoNaoServidor() {
  const navigate = useNavigate()
  const [filtros, setFiltros] = useState(FILTROS_PENDENCIAS_INICIAIS)
  const [paginaAtual, setPaginaAtual] = useState(1)
  const [itensPorPagina, setItensPorPagina] = useState<number>(
    OPCOES_ITENS_POR_PAGINA[0],
  )
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] =
    useState<SolicitacaoCadastroNaoServidorPendente | null>(null)
  const pendencias = useGetSolicitacoesCadastroNaoServidor({
    ...filtros,
    page: paginaAtual,
    page_size: itensPorPagina,
  })
  const totalPendencias = useGetSolicitacoesCadastroNaoServidor({
    page: 1,
    page_size: 1,
  })
  const totalPaginas = Math.ceil((pendencias.data?.count ?? 0) / itensPorPagina)

  function aplicarFiltros(novosFiltros: Filtros) {
    setFiltros(novosFiltros)
    setPaginaAtual(1)
  }

  function mudarItensPorPagina(novoTamanho: number) {
    setItensPorPagina(novoTamanho)
    setPaginaAtual(1)
  }

  return (
    <main className="flex h-full w-full overflow-hidden">
      <MenuLateral />
      <section className="flex h-screen min-w-0 flex-1 flex-col bg-main-background">
        <Cabecalho />
        <div className="min-h-0 flex-1 overflow-auto p-8 max-md:p-4">
          <MapaVisual niveis={[...NIVEIS_MAPA_VISUAL]} />
          <section className="mt-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-xl leading-tight font-bold">
                Gestão de Acessos da Rede Parceira
              </h3>
              <Button
                type="button"
                variant="ghost"
                className="font-bold text-brand-dark"
                onClick={() => navigate('/inicio')}
              >
                <img src={IconeSetaVoltar} alt="" aria-hidden="true" /> Voltar
              </Button>
            </div>
            <p>
              Confira os acessos ativos, inativos e pendentes de aprovação de
              pessoas que não são servidoras. Selecione a opção desejada nas
              abas.
            </p>
            <Tabs defaultValue="pendencias" className="gap-0">
              <TabsList
                aria-label="Gestão de acessos"
                className="flex h-auto w-full flex-wrap gap-1 rounded-none bg-transparent p-0 lg:w-2/3 group-data-horizontal/tabs:h-auto"
              >
                <TabsTrigger
                  value="pendencias"
                  className="flex flex-1 items-center justify-between gap-3 h-auto rounded-t-sm rounded-b-none border border-input border-b-0 bg-background px-4 py-3 text-base font-bold whitespace-normal data-active:text-brand-dark"
                >
                  <span>Pendências de aprovação</span>
                  <span
                    className="rounded-full bg-destructive px-2 py-0.5 text-xs text-white"
                    aria-label={`${totalPendencias.data?.count ?? 0} pendências`}
                  >
                    {totalPendencias.data?.count ?? '–'}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="concedidos"
                  disabled
                  className="flex-1 justify-start h-auto rounded-t-sm rounded-b-none border border-input border-b-0 bg-muted px-4 py-3 text-left text-base font-bold whitespace-normal text-muted-foreground disabled:opacity-60"
                >
                  Acessos concedidos
                </TabsTrigger>
              </TabsList>
              <TabsContent
                value="pendencias"
                className="flex flex-col gap-6 rounded-sm bg-background p-4 shadow-sm lg:p-8"
              >
                <FiltrosPendencias onFiltrar={aplicarFiltros} />
                <AlertaErroApi
                  erro={pendencias.error ?? totalPendencias.error}
                />
                {pendencias.isPending && (
                  <IndicadorCarregamento mensagem="Carregando pendências..." />
                )}
                {pendencias.data && (
                  <>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                      {pendencias.data.results.map((solicitacao) => (
                        <SolicitacaoCadastroNaoServidorCard
                          key={solicitacao.uuid}
                          solicitacao={solicitacao}
                          onConsultar={() =>
                            setSolicitacaoSelecionada(solicitacao)
                          }
                        />
                      ))}
                    </div>
                    {pendencias.data.results.length === 0 ? (
                      <p className="rounded-sm bg-background p-4 text-center text-muted-foreground">
                        Nenhuma solicitação pendente encontrada.
                      </p>
                    ) : (
                      <Paginacao
                        paginaAtual={paginaAtual}
                        totalPaginas={totalPaginas}
                        itensPorPagina={itensPorPagina}
                        onMudarPagina={setPaginaAtual}
                        onMudarItensPorPagina={mudarItensPorPagina}
                        rotuloAcessivel="Paginação das pendências"
                      />
                    )}
                  </>
                )}
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </section>
      {solicitacaoSelecionada && (
        <ModalSolicitacaoCadastroNaoServidor
          solicitacao={solicitacaoSelecionada}
          onFechar={() => setSolicitacaoSelecionada(null)}
        />
      )}
    </main>
  )
}
