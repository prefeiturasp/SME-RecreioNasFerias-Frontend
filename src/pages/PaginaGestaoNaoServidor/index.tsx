import { useNavigate } from 'react-router-dom'
import IconeSetaVoltar from '@/assets/icone-seta-voltar.png'
import { Cabecalho } from '@/components/Cabecalho'
import { MapaVisual } from '@/components/MapaVisual'
import { MenuLateral } from '@/components/MenuLateral'
import { Button } from '@/components/ui/button'
import { GestaoNaoServidor } from '@/components/naoServidor/GestaoNaoServidor'

const NIVEIS_MAPA_VISUAL = [
  { rotulo: 'Início', caminho: '/inicio' },
  { rotulo: 'Cadastros' },
  { rotulo: 'Gestão de Acessos da Rede Parceira' },
] as const

export default function PaginaGestaoNaoServidor() {
  const navigate = useNavigate()

  return (
    <main className="flex h-full w-full overflow-hidden">
      <MenuLateral />
      <section className="flex h-screen min-w-0 flex-1 flex-col bg-main-background">
        <Cabecalho />
        <div className="min-h-0 flex-1 overflow-auto p-8 max-md:p-4">
          <MapaVisual niveis={[...NIVEIS_MAPA_VISUAL]} />
          <section className="mt-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-xl leading-tight font-bold">
                Gestão de Acessos da Rede Parceira
              </h3>
              <Button
                type="button"
                variant="ghost"
                className="font-bold text-brand-dark"
                onClick={() => navigate('/inicio')}
              >
                <img src={IconeSetaVoltar} alt="" aria-hidden="true" /> Voltar
              </Button>
            </div>
            <p>
              Confira os acessos ativos, inativos e pendentes de aprovação de
              pessoas que não são servidoras. Selecione a opção desejada nas
              abas.
            </p>
            <GestaoNaoServidor />
          </section>
        </div>
      </section>
    </main>
  )
}
