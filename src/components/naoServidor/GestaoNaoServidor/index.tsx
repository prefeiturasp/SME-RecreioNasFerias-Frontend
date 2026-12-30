import { useState } from 'react'
import type { SolicitacaoCadastroNaoServidorPendente } from '@/services/gestaoNaoServidor/types'
import { ModalSolicitacaoCadastroNaoServidor } from './ModalSolicitacaoCadastroNaoServidor'
import { TabsGestaoNaoServidor } from './Tabs'

export function GestaoNaoServidor() {
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] =
    useState<SolicitacaoCadastroNaoServidorPendente | null>(null)

  return (
    <>
      <TabsGestaoNaoServidor onConsultar={setSolicitacaoSelecionada} />
      {solicitacaoSelecionada && (
        <ModalSolicitacaoCadastroNaoServidor
          solicitacao={solicitacaoSelecionada}
          onFechar={() => setSolicitacaoSelecionada(null)}
        />
      )}
    </>
  )
}
