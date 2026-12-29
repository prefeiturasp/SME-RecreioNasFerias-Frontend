import { useEffect, useRef, useState } from 'react'

import { iconeCadastro } from '@/assets'
import logoSmeBranco from '@/assets/logo-sme-branco.png'
import { CloseIcon, IconeModuloInscricoes, MenuIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useEstadoMenuLateral } from '@/contexts/useEstadoMenuLateral'
import { usePermissoesUsuario } from '@/hooks/usePermissoesUsuario'
import { cn } from '@/lib/utils'
import { PERMISSOES } from '@/services/autenticacao'
import { PERFIS_GESTAO_SOLICITACOES } from '@/services/gestaoNaoServidor/types'
import { useLocation } from 'react-router-dom'
import { GrupoMenu } from './GrupoMenu'
import { IconeCartaoMenu } from './IconeCartaoMenu'
import { rotaCorresponde } from './rotaCorresponde'

const tituloMenu = (
  <h3 className="flex-1 font-heading text-sm leading-snug font-normal text-primary-foreground">
    Sistema de Gestão <br /> do Recreio nas Férias
  </h3>
)

type ItemMenu = {
  rotulo: string
  caminho: string
  caminhosAtivos?: readonly string[]
} & ({ permissao: string } | { perfis: readonly string[] })

const ITENS_CADASTROS: readonly ItemMenu[] = [
  {
    rotulo: 'Cadastro de Edições',
    caminho: '/edicoes-programa',
    caminhosAtivos: [
      '/cadastrar-nova-edicao-programa',
      '/editar-edicao-programa',
    ],
    permissao: PERMISSOES.visualizarEdicoes,
  },
  {
    rotulo: 'Definições de Polo',
    caminho: '/definicoes-polo',
    permissao: PERMISSOES.visualizarDefinicoesPolos,
  },
  {
    rotulo: 'Cadastro de Polos Parceiros',
    caminho: '/polos-parceiros',
    caminhosAtivos: ['/cadastrar-polo-parceiro', '/editar-polo-parceiro'],
    permissao: PERMISSOES.visualizarPolos,
  },
  {
    rotulo: 'Cadastro de Servidores',
    caminho: '/servidores',
    caminhosAtivos: ['/cadastrar-servidor', '/editar-servidor'],
    permissao: PERMISSOES.visualizarUsuarios,
  },
  {
    rotulo: 'Gestão de Acessos da Rede Parceira',
    caminho: '/gestao-nao-servidor',
    perfis: PERFIS_GESTAO_SOLICITACOES,
  },
]

const ITENS_INSCRICOES: readonly ItemMenu[] = [
  {
    rotulo: 'Inscrições de Participantes',
    caminho: '/inscricoes-participantes',
    caminhosAtivos: ['/cadastrar-participante', '/editar-participante'],
    permissao: PERMISSOES.visualizarInscricoesParticipantes,
  },
]

const MENU_TRANSITION_MS = 200

export function MenuLateral() {
  const location = useLocation()
  const { possuiPermissao, possuiAlgumPerfil } = usePermissoesUsuario()
  const itemPermitido = (item: ItemMenu) =>
    'perfis' in item
      ? possuiAlgumPerfil(item.perfis)
      : possuiPermissao(item.permissao)
  const subitensCadastros = ITENS_CADASTROS.filter(itemPermitido)
  const subitensInscricoes = ITENS_INSCRICOES.filter(itemPermitido)
  const {
    menuAberto,
    abrirMenu: abrirMenuGlobal,
    fecharMenu: fecharMenuGlobal,
  } = useEstadoMenuLateral()
  const [conteudoMenuVisivel, setConteudoMenuVisivel] = useState(menuAberto)
  const [cadastrosExpandido, setCadastrosExpandido] = useState(true)
  const [inscricoesExpandido, setInscricoesExpandido] = useState(true)
  const referenciaAside = useRef<HTMLElement>(null)
  const referenciaMenuAberto = useRef(menuAberto)

  useEffect(() => {
    referenciaMenuAberto.current = menuAberto
  }, [menuAberto])

  useEffect(() => {
    const itemCorrespondeARota = (item: ItemMenu) =>
      [item.caminho, ...(item.caminhosAtivos ?? [])].some((caminho) =>
        rotaCorresponde(location.pathname, caminho),
      )

    if (ITENS_CADASTROS.some(itemCorrespondeARota)) {
      setCadastrosExpandido(true)
    }
    if (ITENS_INSCRICOES.some(itemCorrespondeARota)) {
      setInscricoesExpandido(true)
    }
  }, [location.pathname])

  const abrirMenu = () => {
    setConteudoMenuVisivel(false)
    abrirMenuGlobal()
  }

  const fecharMenu = () => {
    setConteudoMenuVisivel(false)
    fecharMenuGlobal()
  }

  useEffect(() => {
    if (!menuAberto) return

    const aside = referenciaAside.current
    let exibiuConteudo = false

    const exibirConteudo = () => {
      if (exibiuConteudo || !referenciaMenuAberto.current) return
      exibiuConteudo = true
      setConteudoMenuVisivel(true)
    }

    const handleTransitionEnd = (event: TransitionEvent) => {
      if (event.target !== aside || event.propertyName !== 'width') return
      exibirConteudo()
    }

    aside?.addEventListener('transitionend', handleTransitionEnd)
    const fallbackTimer = globalThis.setTimeout(
      exibirConteudo,
      MENU_TRANSITION_MS + 50,
    )

    return () => {
      aside?.removeEventListener('transitionend', handleTransitionEnd)
      globalThis.clearTimeout(fallbackTimer)
    }
  }, [menuAberto])

  return (
    <aside
      ref={referenciaAside}
      className={cn(
        'flex h-screen shrink-0 flex-col bg-brand-dark transition-[width,min-width] duration-200 ease-in-out',
        menuAberto ? 'w-[18%] min-w-48' : 'w-14 min-w-14',
      )}
    >
      {conteudoMenuVisivel && (
        <nav className="flex min-h-0 flex-1 flex-col overflow-hidden text-primary-foreground">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="flex h-29.5 w-full items-center justify-between gap-2 rounded-b-sm bg-primary px-2 py-4">
              {tituloMenu}
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="size-6 shrink-0 text-primary-foreground hover:bg-background/10 hover:text-primary-foreground"
                aria-label="Fechar menu"
                onClick={fecharMenu}
              >
                <CloseIcon />
              </Button>
            </div>

            <ul className="m-0 flex list-none flex-col gap-2 px-1 pt-2.5">
              {subitensCadastros.length > 0 && (
                <li>
                  <GrupoMenu
                    rotulo="Cadastros"
                    idSubmenu="submenu-cadastros"
                    expandido={cadastrosExpandido}
                    onExpandidoChange={setCadastrosExpandido}
                    icone={<IconeCartaoMenu icone={iconeCadastro} />}
                    subitens={subitensCadastros}
                    pathname={location.pathname}
                  />
                </li>
              )}
              {subitensInscricoes.length > 0 && (
                <li>
                  <GrupoMenu
                    rotulo="Inscrições"
                    idSubmenu="submenu-inscricoes"
                    expandido={inscricoesExpandido}
                    onExpandidoChange={setInscricoesExpandido}
                    icone={
                      <span className="flex size-6 shrink-0 items-center justify-center text-brand-dark [&_svg]:size-6">
                        <IconeModuloInscricoes />
                      </span>
                    }
                    subitens={subitensInscricoes}
                    pathname={location.pathname}
                  />
                </li>
              )}
            </ul>
          </div>

          <div className="flex shrink-0 items-center justify-center px-2 pt-4 pb-5">
            <img
              src={logoSmeBranco}
              alt="Prefeitura de São Paulo"
              width={157}
              height={55}
              className="object-contain"
            />
          </div>
        </nav>
      )}

      {!menuAberto && (
        <Button
          type="button"
          variant="ghost"
          className="size-14 shrink-0 text-primary-foreground hover:bg-background/10 hover:text-primary-foreground"
          aria-label="Abrir menu"
          aria-expanded={false}
          onClick={abrirMenu}
        >
          <MenuIcon />
        </Button>
      )}
    </aside>
  )
}
