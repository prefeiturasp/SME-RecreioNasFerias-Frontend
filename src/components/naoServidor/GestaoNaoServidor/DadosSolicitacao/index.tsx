import type { ReactNode } from 'react'
import { Separator } from '@/components/ui/separator'
import type { SolicitacaoCadastroNaoServidorPendente } from '@/services/gestaoNaoServidor/types'

export function DadosSolicitacao({
  solicitacao,
  children,
}: Readonly<{
  solicitacao: SolicitacaoCadastroNaoServidorPendente
  children: ReactNode
}>) {
  return (
    <div className="flex flex-col gap-3 wrap-break-word text-left">
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">
          {solicitacao.criado_em_label}
        </p>
        <h4 className="text-lg leading-tight font-bold">
          {solicitacao.nome_completo}
        </h4>
      </div>
      {children}
      <dl className="flex flex-col gap-3 text-base">
        <div>
          <dt className="text-sm text-muted-foreground">DRE</dt>
          <dd>{solicitacao.dre_nome}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Unidade de lotação</dt>
          <dd>{solicitacao.nome_unidade_com_sigla_tipo_escola}</dd>
        </div>
      </dl>
      <Separator className="border-t border-dashed bg-transparent" />
      <dl className="flex flex-col gap-3 text-base">
        <div>
          <dt className="text-sm text-muted-foreground">CPF</dt>
          <dd>{solicitacao.cpf_anonimizado ?? '-'}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">E-mail</dt>
          <dd>{solicitacao.email}</dd>
        </div>
      </dl>
    </div>
  )
}
