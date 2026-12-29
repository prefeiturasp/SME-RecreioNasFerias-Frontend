import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/ui/button'
import { Modal } from './index'

const { preventDefaultMock } = vi.hoisted(() => ({
  preventDefaultMock: vi.fn(),
}))

vi.mock('@/components/ui/dialog', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/components/ui/dialog')>()

  return {
    ...actual,
    DialogContent: ({
      children,
      onInteractOutside,
      ...props
    }: ComponentProps<typeof actual.DialogContent>) => (
      <actual.DialogContent {...props} onInteractOutside={onInteractOutside}>
        {children}
        {onInteractOutside && (
          <button
            type="button"
            onClick={() => {
              const evento = new CustomEvent<{
                originalEvent: FocusEvent
              }>('focusoutside', {
                detail: { originalEvent: new FocusEvent('focus') },
              })
              Object.defineProperty(evento, 'preventDefault', {
                value: preventDefaultMock,
              })
              onInteractOutside(evento)
            }}
          >
            Simular interação fora
          </button>
        )}
      </actual.DialogContent>
    ),
  }
})

describe('Modal', () => {
  it('não exibe o diálogo quando está fechado', () => {
    render(
      <Modal aberto={false} titulo="Título" onOpenChange={vi.fn()}>
        Conteúdo
      </Modal>,
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('exibe título, conteúdo e ações', async () => {
    const usuario = userEvent.setup({ delay: null })
    const onConfirmar = vi.fn()

    render(
      <Modal
        aberto
        titulo="Salvar alterações"
        onOpenChange={vi.fn()}
        acoes={
          <Button type="button" onClick={onConfirmar}>
            Salvar
          </Button>
        }
      >
        Deseja salvar as alterações?
      </Modal>,
    )

    const modal = await screen.findByRole('dialog')
    expect(modal).toHaveTextContent('Salvar alterações')
    expect(modal).toHaveTextContent('Deseja salvar as alterações?')

    await usuario.click(screen.getByRole('button', { name: /^salvar$/i }))

    expect(onConfirmar).toHaveBeenCalledTimes(1)
  })

  it('chama onOpenChange(false) ao cancelar', async () => {
    const usuario = userEvent.setup({ delay: null })
    const onOpenChange = vi.fn()

    render(
      <Modal
        aberto
        titulo="Confirmar ação"
        onOpenChange={onOpenChange}
        acoes={
          <Button type="button" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
        }
      >
        Deseja continuar?
      </Modal>,
    )

    await usuario.click(screen.getByRole('button', { name: /^cancelar$/i }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('renderiza conteúdo JSX, classes personalizadas e omite ações não informadas', async () => {
    render(
      <Modal
        aberto
        titulo="Declaração"
        tituloClassName="titulo-personalizado"
        cabecalhoClassName="cabecalho-personalizado"
        className="modal-personalizado"
        onOpenChange={vi.fn()}
      >
        <span>Conteúdo em elemento</span>
      </Modal>,
    )

    const dialogo = await screen.findByRole('dialog')
    expect(dialogo).toHaveClass('modal-personalizado')
    expect(screen.getByRole('heading', { name: 'Declaração' })).toHaveClass(
      'titulo-personalizado',
    )
    expect(
      screen
        .getByRole('heading', { name: 'Declaração' })
        .closest('[data-slot="dialog-header"]'),
    ).toHaveClass('cabecalho-personalizado')
    expect(screen.getByText('Conteúdo em elemento')).toBeInTheDocument()
    expect(dialogo.querySelector('[data-slot="dialog-footer"]')).toBeNull()
  })

  it('exibe o botão de fechar quando solicitado e informa o fechamento', async () => {
    const usuario = userEvent.setup({ delay: null })
    const onOpenChange = vi.fn()

    render(
      <Modal
        aberto
        titulo="Título"
        exibirBotaoFechar
        onOpenChange={onOpenChange}
      >
        Conteúdo
      </Modal>,
    )

    await usuario.click(await screen.findByRole('button', { name: /close/i }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('previne interação fora quando fecharAoClicarFora é false', async () => {
    const usuario = userEvent.setup({ delay: null })

    render(
      <Modal
        aberto
        titulo="Título"
        fecharAoClicarFora={false}
        onOpenChange={vi.fn()}
      >
        Conteúdo
      </Modal>,
    )

    await usuario.click(
      screen.getByRole('button', { name: 'Simular interação fora' }),
    )

    expect(preventDefaultMock).toHaveBeenCalledOnce()
  })
})
