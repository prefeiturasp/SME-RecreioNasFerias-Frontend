import { Modal } from '@/components/Modal'
import { DadosSolicitacao } from '@/components/naoServidor/GestaoNaoServidor/SolicitacaoCadastroNaoServidorCard'
import { TooltipPerfilAcesso } from '@/components/naoServidor/SolicitacaoCadastroNaoServidor/SolicitacaoCadastroNaoServidorForm/TooltipPerfilAcesso'
import { Button } from '@/components/ui/button'
import { DialogDescription } from '@/components/ui/dialog'
import { FormFieldLeitura } from '@/components/ui/form-field-leitura'
import type { SolicitacaoCadastroNaoServidorPendente } from '@/services/gestaoNaoServidor/types'

export function ModalSolicitacaoCadastroNaoServidor({
  solicitacao,
  onFechar,
}: Readonly<{
  solicitacao: SolicitacaoCadastroNaoServidorPendente
  onFechar: () => void
}>) {
  return (
    <Modal
      aberto
      titulo="Consultar solicitação de acesso"
      exibirBotaoFechar
      className="rounded-sm sm:max-w-[600px]"
      tituloClassName="border-b border-border pb-4"
      onOpenChange={(aberto) => {
        if (!aberto) onFechar()
      }}
      acoes={
        <Button type="button" variant="outline" onClick={onFechar}>
          Fechar
        </Button>
      }
    >
      <DialogDescription className="sr-only">
        Dados da solicitação de acesso à Rede Parceira.
      </DialogDescription>
      <DadosSolicitacao solicitacao={solicitacao}>
        <div className="flex items-start gap-1">
          <FormFieldLeitura
            id="perfil-solicitado"
            label="Perfil"
            value={solicitacao.perfil_requerido_label}
          />
          <TooltipPerfilAcesso />
        </div>
      </DadosSolicitacao>
    </Modal>
  )
}
