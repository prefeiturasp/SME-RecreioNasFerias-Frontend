import type { ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import { iconeLapisEditar } from '@/assets/'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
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
    <div className="flex flex-col gap-3 break-words text-left">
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

export function SolicitacaoCadastroNaoServidorCard({
  solicitacao,
  onConsultar,
}: Readonly<{
  solicitacao: SolicitacaoCadastroNaoServidorPendente
  onConsultar: () => void
}>) {
  return (
    <Card className="min-w-0 rounded-sm border border-input shadow-none ring-0 [--card-spacing:--spacing(6)]">
      <CardContent className="flex-1">
        <DadosSolicitacao solicitacao={solicitacao}>
          <div>
            <p className="text-sm text-muted-foreground">Perfil solicitado</p>
            <Button
              type="button"
              variant="link"
              className="h-auto whitespace-normal p-0 text-left text-base font-bold text-brand-dark"
              aria-label={`Consultar perfil de ${solicitacao.nome_completo}`}
              onClick={onConsultar}
            >
              {solicitacao.perfil_requerido_label}
              <img
                src={iconeLapisEditar}
                alt=""
                aria-hidden="true"
                className="size-5"
              />
            </Button>
          </div>
        </DadosSolicitacao>
      </CardContent>
      <CardFooter className="grid grid-cols-2 gap-2 border-0 bg-transparent">
        <Button
          type="button"
          variant="outline"
          className="h-10 rounded-sm border-destructive text-destructive"
          disabled
        >
          <X aria-hidden="true" /> Recusar
        </Button>
        <Button
          type="button"
          className="h-10 rounded-sm bg-verde-escuro text-white"
          disabled
        >
          <Check aria-hidden="true" /> Aprovar
        </Button>
      </CardFooter>
    </Card>
  )
}
