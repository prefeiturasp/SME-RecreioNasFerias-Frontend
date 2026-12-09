import type { ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type ModalProps = {
  aberto: boolean
  titulo: string
  children: ReactNode
  acoes?: ReactNode
  exibirBotaoFechar?: boolean
  className?: string
  tituloClassName?: string
  fecharAoClicarFora?: boolean
  onOpenChange: (aberto: boolean) => void
}

export function Modal({
  aberto,
  titulo,
  children,
  acoes,
  exibirBotaoFechar = false,
  className,
  tituloClassName,
  fecharAoClicarFora = true,
  onOpenChange,
}: Readonly<ModalProps>) {
  return (
    <Dialog open={aberto} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={exibirBotaoFechar}
        className={className}
        onInteractOutside={
          fecharAoClicarFora ? undefined : (evento) => evento.preventDefault()
        }
      >
        <DialogHeader>
          <DialogTitle className={tituloClassName}>{titulo}</DialogTitle>
          {typeof children === 'string' ? (
            <DialogDescription>{children}</DialogDescription>
          ) : (
            children
          )}
        </DialogHeader>
        {acoes ? <DialogFooter>{acoes}</DialogFooter> : null}
      </DialogContent>
    </Dialog>
  )
}
