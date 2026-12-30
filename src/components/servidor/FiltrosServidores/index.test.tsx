import { fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useGetCargos } from '@/hooks/useGetCargos'
import { useGetTiposPerfil } from '@/hooks/useGetTiposPerfil'
import { useGetServidores } from '@/hooks/useGetServidores'
import type { FiltrosServidores } from '@/services/servidor/types'
import { FiltrosServidores as FiltrosServidoresComponent } from './index'

const filtrosIniciaisMock: FiltrosServidores = {
  nome_completo: '',
  rf: '',
  unidade_lotacao: '',
  cargo: '',
  email: '',
  perfil_acesso: '',
  status: '',
}

const definirFiltrosMock = vi.fn()
const aplicarFiltrosMock = vi.fn()
const limparFiltrosMock = vi.fn()

let estadoStoreMock = {
  filtros: { ...filtrosIniciaisMock },
  definirFiltros: definirFiltrosMock,
  aplicarFiltros: aplicarFiltrosMock,
  limparFiltros: limparFiltrosMock,
}

vi.mock('@/hooks/useGetServidores', () => ({
  useGetServidores: vi.fn(),
}))

vi.mock('@/hooks/useGetCargos', () => ({
  useGetCargos: vi.fn(),
}))

vi.mock('@/hooks/useGetTiposPerfil', () => ({
  useGetTiposPerfil: vi.fn(),
}))

vi.mock('@/stores/useServidoresStore', () => ({
  useServidoresStore: (
    selector: (state: typeof estadoStoreMock) => typeof estadoStoreMock,
  ) => selector(estadoStoreMock),
}))

vi.mock('zustand/react/shallow', () => ({
  useShallow: <T,>(fn: (state: T) => T) => fn,
}))

vi.mock('@/components/CollapsibleFilter', () => ({
  CollapsibleFilter: (props: { title: string; children: ReactNode }) => (
    <div>
      <h2>{props.title}</h2>
      {props.children}
    </div>
  ),
}))

vi.mock('@/components/icons', () => ({
  IconeFiltro: () => <span data-testid="icone-filtro" />,
}))

vi.mock('@/components/CampoFiltroCombobox', () => ({
  CampoFiltroCombobox: (props: {
    id: string
    rotulo: string
    valor: string
    opcoes: Array<{ value: string; label: string }>
    onValorChange: (valor: string) => void
  }) => (
    <div>
      <label htmlFor={props.id}>{props.rotulo}</label>
      <select
        id={props.id}
        value={props.valor}
        onChange={(e) => props.onValorChange(e.target.value)}
      >
        <option value="">Selecione</option>
        {props.opcoes.map((op) => (
          <option key={op.value} value={op.value}>
            {op.label}
          </option>
        ))}
      </select>
    </div>
  ),
}))

vi.mock('@/components/CampoFiltroSelect', () => ({
  CampoFiltroSelect: (props: {
    id: string
    rotulo: string
    valor: string
    children: ReactNode
    onValorChange: (valor: string) => void
  }) => (
    <div>
      <label htmlFor={props.id}>{props.rotulo}</label>
      <select
        id={props.id}
        value={props.valor}
        onChange={(e) => props.onValorChange(e.target.value)}
      >
        <option value="">Selecione</option>
        {props.children}
      </select>
    </div>
  ),
}))

vi.mock('@/components/ui/select', () => ({
  SelectItem: (props: { value: string; children: ReactNode }) => (
    <option value={props.value}>{props.children}</option>
  ),
}))

describe('FiltrosServidores', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    estadoStoreMock = {
      filtros: { ...filtrosIniciaisMock },
      definirFiltros: definirFiltrosMock,
      aplicarFiltros: aplicarFiltrosMock,
      limparFiltros: limparFiltrosMock,
    }

    vi.mocked(useGetServidores).mockReturnValue({
      data: [],
    } as unknown as ReturnType<typeof useGetServidores>)

    vi.mocked(useGetCargos).mockReturnValue({
      data: [
        { codigoCargo: 'CARGO_1', nomeCargo: 'Analista Administrativo' },
        { codigoCargo: 'CARGO_2', nomeCargo: 'Técnico de TI' },
      ],
    } as unknown as ReturnType<typeof useGetCargos>)

    vi.mocked(useGetTiposPerfil).mockReturnValue({
      data: [],
    } as unknown as ReturnType<typeof useGetTiposPerfil>)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('deve renderizar o título, campos de filtro e botões de ação', () => {
    render(<FiltrosServidoresComponent />)

    expect(
      screen.getByRole('heading', { name: 'Filtrar Servidores' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Nome do servidor')).toBeInTheDocument()
    expect(screen.getByLabelText('Registro Funcional')).toBeInTheDocument()
    expect(
      screen.getByLabelText('Unidade de lotação/exercício'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument()
    expect(screen.getByLabelText('Cargo')).toBeInTheDocument()
    expect(screen.getByLabelText('Perfil de acesso')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Limpar Filtros' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filtrar' })).toBeInTheDocument()
  })

  it('deve atualizar nome_completo ao digitar no campo Nome do servidor', () => {
    render(<FiltrosServidoresComponent />)

    const inputNome = screen.getByLabelText('Nome do servidor')
    fireEvent.change(inputNome, { target: { value: 'Maria Silva' } })

    expect(definirFiltrosMock).toHaveBeenCalledTimes(1)
    expect(definirFiltrosMock).toHaveBeenCalledWith({
      ...filtrosIniciaisMock,
      nome_completo: 'Maria Silva',
    })
  })

  it('deve atualizar rf e email ao alterar os respectivos campos', () => {
    render(<FiltrosServidoresComponent />)

    fireEvent.change(screen.getByLabelText('Registro Funcional'), {
      target: { value: '1234567' },
    })
    fireEvent.change(screen.getByLabelText('E-mail'), {
      target: { value: 'maria@exemplo.gov.br' },
    })

    expect(definirFiltrosMock).toHaveBeenNthCalledWith(1, {
      ...filtrosIniciaisMock,
      rf: '1234567',
    })
    expect(definirFiltrosMock).toHaveBeenNthCalledWith(2, {
      ...filtrosIniciaisMock,
      email: 'maria@exemplo.gov.br',
    })
  })

  it('deve atualizar unidade_lotacao ao alterar o campo correspondente', () => {
    render(<FiltrosServidoresComponent />)

    fireEvent.change(screen.getByLabelText('Unidade de lotação/exercício'), {
      target: { value: 'EMEF Exemplo' },
    })

    expect(definirFiltrosMock).toHaveBeenCalledWith({
      ...filtrosIniciaisMock,
      unidade_lotacao: 'EMEF Exemplo',
    })
  })

  it('deve renderizar opções de cargos e atualizar o filtro ao selecionar', () => {
    render(<FiltrosServidoresComponent />)

    const selectCargo = screen.getByLabelText('Cargo')
    expect(
      screen.getByRole('option', { name: 'Analista Administrativo' }),
    ).toBeInTheDocument()

    fireEvent.change(selectCargo, { target: { value: 'CARGO_1' } })

    expect(definirFiltrosMock).toHaveBeenCalledWith({
      ...filtrosIniciaisMock,
      cargo: 'CARGO_1',
    })
  })

  it('deve renderizar opções de perfil de acesso e atualizar ao selecionar', () => {
    vi.mocked(useGetTiposPerfil).mockReturnValue({
      data: [
        {
          id: 1,
          codigo: 'ADMINISTRADOR',
          nome: 'Administrador',
          descricao: 'Acesso administrativo',
          permissoes: [],
        },
      ],
    } as unknown as ReturnType<typeof useGetTiposPerfil>)

    render(<FiltrosServidoresComponent />)

    const selectPerfil = screen.getByLabelText('Perfil de acesso')
    expect(
      within(selectPerfil).getByRole('option', { name: 'Administrador' }),
    ).toBeInTheDocument()

    fireEvent.change(selectPerfil, { target: { value: 'ADMINISTRADOR' } })

    expect(definirFiltrosMock).toHaveBeenCalledWith({
      ...filtrosIniciaisMock,
      perfil_acesso: 'ADMINISTRADOR',
    })
  })

  it('deve exibir opção de carregamento quando não houver cargos', () => {
    vi.mocked(useGetCargos).mockReturnValue({
      data: [],
    } as unknown as ReturnType<typeof useGetCargos>)

    render(<FiltrosServidoresComponent />)

    const selectCargo = screen.getByLabelText('Cargo')
    expect(
      within(selectCargo).getByRole('option', { name: 'Carregando...' }),
    ).toBeInTheDocument()
  })

  it('deve usar listas vazias quando dados de cargos e perfis ainda não estiverem disponíveis', () => {
    vi.mocked(useGetCargos).mockReturnValue({
      data: undefined,
    } as unknown as ReturnType<typeof useGetCargos>)
    vi.mocked(useGetTiposPerfil).mockReturnValue({
      data: undefined,
    } as unknown as ReturnType<typeof useGetTiposPerfil>)

    render(<FiltrosServidoresComponent />)

    expect(
      within(screen.getByLabelText('Cargo')).getByRole('option', {
        name: 'Carregando...',
      }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Perfil de acesso')).toBeInTheDocument()
  })

  it('usa os resultados quando a consulta de servidores retorna dados paginados', () => {
    const servidores = [{ uuid: 'srv-1', nome_completo: 'Ana' }]
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.mocked(useGetServidores).mockReturnValue({
      data: {
        count: 1,
        results: servidores,
      },
    } as unknown as ReturnType<typeof useGetServidores>)

    render(<FiltrosServidoresComponent />)

    expect(logSpy).toHaveBeenCalledWith(servidores)
  })

  it('usa uma lista vazia quando a consulta de servidores ainda não tem dados', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.mocked(useGetServidores).mockReturnValue({
      data: undefined,
    } as unknown as ReturnType<typeof useGetServidores>)

    render(<FiltrosServidoresComponent />)

    expect(logSpy).toHaveBeenCalledWith([])
  })

  it('deve chamar aplicarFiltros ao clicar em Filtrar e limparFiltros ao clicar em Limpar Filtros', () => {
    render(<FiltrosServidoresComponent />)

    fireEvent.click(screen.getByRole('button', { name: 'Filtrar' }))
    expect(aplicarFiltrosMock).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Limpar Filtros' }))
    expect(limparFiltrosMock).toHaveBeenCalledTimes(1)
  })
})
