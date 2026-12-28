import { Check } from 'lucide-react'

import { AlertaSucessoApi } from '@/components/AlertaSucessoApi'
import LogoPrefeitura from '@/components/LogoPrefeitura'

export function MensagemSucessoSolicitacao({
  titulo,
}: {
  readonly titulo: string
}) {
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="mb-4 mt-4">
        <AlertaSucessoApi
          titulo={titulo}
          descricao="Em breve, você será notificado pelo e-mail informado com as próximas instruções. Fique atento à sua caixa de entrada e lixo eletrônico."
          icone={
            <span className="flex size-5 items-center justify-center rounded-full bg-emerald-700 text-white">
              <Check className="size-3" strokeWidth={4} />
            </span>
          }
        />
      </div>
      <LogoPrefeitura />
    </div>
  )
}
