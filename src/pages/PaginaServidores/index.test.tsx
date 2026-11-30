import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PaginaServidores from './index'

const navigateMock = vi.fn()

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigateMock,
}))

vi.mock('@/assets/icone-seta-voltar.png', () => ({
  default: 'mock-icone-seta-voltar.png',
}))

vi.mock('../../components/MenuLateral', () => ({
  MenuLateral: () => <div data-testid="menu-lateral" />,
}))

vi.mock('../../components/Cabecalho', () => ({
  Cabecalho: () => <div data-testid="cabecalho" />,
}))

vi.mock('../../components/MapaVisual', () => ({
  MapaVisual: (props: {
    niveis: Array<{ rotulo: string; caminho?: string }>
  }) => (
    <div data-testid="mapa-visual">
      {props.niveis.map((nivel) => nivel.rotulo).join(' / ')}
    </div>
  ),
}))

vi.mock('@/components/servidor/FiltrosServidores', () => ({
  FiltrosServidores: () => <div data-testid="filtros-servidores" />,
}))

vi.mock('@/components/servidor/TabelaServidores', () => ({
  TabelaServidores: () => <div data-testid="tabela-servidores" />,
}))

describe('PaginaServidores', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve renderizar a página, seções principais e níveis do mapa visual', () => {
    render(<PaginaServidores />)

    expect(
      screen.getByRole('heading', { name: 'Servidores', level: 3 }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('menu-lateral')).toBeInTheDocument()
    expect(screen.getByTestId('cabecalho')).toBeInTheDocument()
    expect(screen.getByTestId('mapa-visual')).toHaveTextContent(
      'Início / Cadastros / Servidores',
    )
    expect(screen.getByTestId('filtros-servidores')).toBeInTheDocument()
    expect(screen.getByTestId('tabela-servidores')).toBeInTheDocument()
  })

  it('deve navegar para /inicio ao clicar no botão Voltar', () => {
    render(<PaginaServidores />)

    const botaoVoltar = screen.getByRole('button', {
      name: 'Voltar para o início',
    })
    fireEvent.click(botaoVoltar)

    expect(navigateMock).toHaveBeenCalledTimes(1)
    expect(navigateMock).toHaveBeenCalledWith('/inicio')
  })

  it('deve navegar para /cadastrar-servidor ao clicar em Cadastrar Servidor', () => {
    render(<PaginaServidores />)

    const botaoCadastrar = screen.getByRole('button', {
      name: 'Cadastrar Servidor',
    })
    fireEvent.click(botaoCadastrar)

    expect(navigateMock).toHaveBeenCalledTimes(1)
    expect(navigateMock).toHaveBeenCalledWith('/cadastrar-servidor')
  })
})
