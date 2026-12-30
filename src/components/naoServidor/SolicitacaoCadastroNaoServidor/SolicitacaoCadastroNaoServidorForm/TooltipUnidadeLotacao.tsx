import { IconeIndicadorMapa } from '@/components/icons'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export function TooltipUnidadeLotacao() {
  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        aria-label="Informação sobre unidade de lotação/exercício"
        className="inline-flex size-6 shrink-0 items-center justify-center"
      >
        <IconeIndicadorMapa aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent className="text-center">
        Escola ou Centro de Educação
        <br />
        Unificada que você irá exercer <br />
        suas atividades
      </TooltipContent>
    </Tooltip>
  )
}
