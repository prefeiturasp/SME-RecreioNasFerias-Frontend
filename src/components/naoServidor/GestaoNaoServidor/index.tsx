import { useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { AlertaErroApi } from '@/components/AlertaErroApi'
import { IndicadorCarregamento } from '@/components/IndicadorCarregamento'
import { Paginacao } from '@/components/Paginacao'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useGetSolicitacoesCadastroNaoServidor } from '@/hooks/useGetSolicitacoesCadastroNaoServidor'
import type { SolicitacaoCadastroNaoServidorPendente } from '@/services/gestaoNaoServidor/types'
import { useGestaoNaoServidorStore } from '@/stores/useGestaoNaoServidorStore'
import { FiltrosPendencias } from './FiltrosPendencias'
import { ModalSolicitacaoCadastroNaoServidor } from './ModalSolicitacaoCadastroNaoServidor'
import { SolicitacaoCadastroNaoServidorCard } from './SolicitacaoCadastroNaoServidorCard'

export function GestaoNaoServidor() {
  const { paginaAtual, itensPorPagina, setPaginaAtual, setItensPorPagina } =
    useGestaoNaoServidorStore(
      useShallow((estado) => ({
        paginaAtual: estado.paginaAtual,
        itensPorPagina: estado.itensPorPagina,
        setPaginaAtual: estado.setPaginaAtual,
        setItensPorPagina: estado.setItensPorPagina,
      })),
    )
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] =
    useState<SolicitacaoCadastroNaoServidorPendente | null>(null)
  const { pendencias, totalPendencias } =
    useGetSolicitacoesCadastroNaoServidor()
  const totalPaginas = Math.ceil((pendencias.data?.count ?? 0) / itensPorPagina)

  return (
    <>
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
          <FiltrosPendencias />
          <AlertaErroApi erro={pendencias.error ?? totalPendencias.error} />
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
                    onConsultar={() => setSolicitacaoSelecionada(solicitacao)}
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
                  onMudarItensPorPagina={setItensPorPagina}
                  rotuloAcessivel="Paginação das pendências"
                />
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
      {solicitacaoSelecionada && (
        <ModalSolicitacaoCadastroNaoServidor
          solicitacao={solicitacaoSelecionada}
          onFechar={() => setSolicitacaoSelecionada(null)}
        />
      )}
    </>
  )
}
