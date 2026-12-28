import { TriangleAlert } from 'lucide-react'

export function MensagemAnalise() {
  return (
    <p className="flex text-sm leading-tight text-center">
      <TriangleAlert
        className="size-4 shrink-0 fill-current stroke-white"
        aria-hidden="true"
      />
      A solicitação não é garantia de que você receberá este perfil de acesso.
      Será analisado caso a caso.
    </p>
  )
}
