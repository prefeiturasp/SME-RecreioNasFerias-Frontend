import { IconeIndicadorMapa } from '@/components/icons'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export function TooltipPerfilAcesso() {
  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        aria-label="Informação sobre os perfis de acesso"
        className="inline-flex size-6 shrink-0 items-center justify-center"
      >
        <IconeIndicadorMapa aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent className="flex flex-col items-start gap-y-0">
        <p className="font-bold mb-0 pb-0">Rede Parceira</p>
        <p>Para inscrições de estudantes.</p>
        <p className="font-bold mt-2 mb-0 pb-0">Gestor de Polo</p>
        <p>Outros acessos.</p>
      </TooltipContent>
    </Tooltip>
  )
}
