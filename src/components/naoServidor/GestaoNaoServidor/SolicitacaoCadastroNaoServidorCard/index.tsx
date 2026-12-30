import { Check, X } from 'lucide-react'
import { iconeLapisEditar } from '@/assets/'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import type { SolicitacaoCadastroNaoServidorPendente } from '@/services/gestaoNaoServidor/types'
import { DadosSolicitacao } from '../DadosSolicitacao'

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
              className="h-auto gap-2 whitespace-normal p-0 text-left text-base font-bold text-brand-dark"
              aria-label={`Consultar perfil de ${solicitacao.nome_completo}`}
              onClick={onConsultar}
            >
              {solicitacao.perfil_requerido_label}
              <img
                src={iconeLapisEditar}
                alt=""
                aria-hidden="true"
                className="size-5 shrink-0 object-contain"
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
