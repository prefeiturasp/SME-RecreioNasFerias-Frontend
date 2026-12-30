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
  cabecalhoClassName?: string
  acoesClassName?: string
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
  cabecalhoClassName,
  acoesClassName,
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
        <DialogHeader className={cabecalhoClassName}>
          <DialogTitle className={tituloClassName}>{titulo}</DialogTitle>
        </DialogHeader>
        {typeof children === 'string' ? (
          <DialogDescription>{children}</DialogDescription>
        ) : (
          children
        )}
        {acoes ? (
          <DialogFooter className={acoesClassName}>{acoes}</DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
