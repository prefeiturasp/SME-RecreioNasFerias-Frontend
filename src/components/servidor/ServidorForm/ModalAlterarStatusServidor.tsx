import { Modal } from '@/components/Modal'
import { Button } from '@/components/ui/button'
import { DialogDescription } from '@/components/ui/dialog'

export type AcaoStatusServidor = 'ativar' | 'inativar'

export function ModalAlterarStatusServidor({
  aberto,
  acao,
  atualizando,
  onOpenChange,
  onConfirm,
}: Readonly<{
  aberto: boolean
  acao: AcaoStatusServidor | null
  atualizando: boolean
  onOpenChange: (aberto: boolean) => void
  onConfirm: () => void
}>) {
  const inativando = acao === 'inativar'
  let rotuloBotao = 'Ativar Servidor'
  if (atualizando) {
    rotuloBotao = 'Atualizando...'
  } else if (inativando) {
    rotuloBotao = 'Inativar Servidor'
  }

  return (
    <Modal
      aberto={aberto}
      titulo={inativando ? 'Inativar servidor' : 'Ativar servidor'}
      tituloClassName="text-xl font-bold leading-tight font-sans"
      className="max-h-6xl overflow-y-auto sm:max-w-xl"
      exibirBotaoFechar
      onOpenChange={onOpenChange}
      fecharAoClicarFora={false}
      acoes={
        <>
          <Button
            type="button"
            variant="outline"
            className="h-9.5 min-w-28 rounded-sm px-4 py-0"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            className={`h-9.5 min-w-28 rounded-sm px-4 py-0 ${
              inativando ? 'bg-destructive text-white hover:bg-destructive/90' : ''
            }`}
            variant={inativando ? 'destructive' : 'default'}
            onClick={onConfirm}
            disabled={atualizando}
          >
            {rotuloBotao}
          </Button>
        </>
      }
    >
      <DialogDescription className="py-6 px-2 space-y-4 text-base text-foreground text-sm">
        {inativando
          ? 'Você tem certeza que deseja inativar este servidor?'
          : 'Você tem certeza que deseja ativar este servidor?'}
      </DialogDescription>
    </Modal>
  )
}
