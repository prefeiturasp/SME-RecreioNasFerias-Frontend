import { useEffect, useMemo, useState } from 'react'
import { Modal } from '@/components/Modal'
import { Button } from '@/components/ui/button'
import { DialogDescription } from '@/components/ui/dialog'
import { RadioGroup } from '@/components/ui/radio-group'
import type { EstudanteCpf } from '@/services/inscricao/types'
import { CartaoEstudanteCpf } from './CartaoEstudanteCpf'

type ModalSelecaoEstudanteCpfProps = {
  aberto: boolean
  estudantes: EstudanteCpf[]
  onConfirmar: (codigoEol: string) => void
  onFechar: () => void
}

export function ModalSelecaoEstudanteCpf({
  aberto,
  estudantes,
  onConfirmar,
  onFechar,
}: Readonly<ModalSelecaoEstudanteCpfProps>) {
  const [codigoSelecionado, setCodigoSelecionado] = useState('')
  const estudanteSelecionado = useMemo(
    () =>
      estudantes.find(
        (estudante) => estudante.codigo_eol === codigoSelecionado,
      ),
    [codigoSelecionado, estudantes],
  )
  const podeContinuar = useMemo(
    () => Boolean(estudanteSelecionado?.selecionavel),
    [estudanteSelecionado],
  )

  useEffect(() => {
    if (aberto) {
      setCodigoSelecionado('')
    }
  }, [aberto])

  function confirmar() {
    if (!estudanteSelecionado?.selecionavel) return
    onConfirmar(estudanteSelecionado.codigo_eol)
  }

  return (
    <Modal
      aberto={aberto}
      titulo="Selecione o estudante para inscrição"
      tituloClassName="text-xl font-bold leading-tight font-sans"
      className="sm:max-w-lg"
      exibirBotaoFechar
      fecharAoClicarFora={false}
      onOpenChange={(proximoAberto) => {
        if (!proximoAberto) {
          onFechar()
        }
      }}
      acoes={
        <>
          <Button type="button" variant="outline" onClick={onFechar}>
            Cancelar
          </Button>
          <Button type="button" disabled={!podeContinuar} onClick={confirmar}>
            Continuar Inscrição
          </Button>
        </>
      }
    >
      <>
        <DialogDescription className="space-y-2 text-sm text-foreground">
          <span className="block">
            Identificamos mais de um estudante vinculado ao CPF informado.
          </span>
          <span className="block font-semibold">
            Para qual estudante você deseja realizar a inscrição? Selecione
            abaixo.
          </span>
        </DialogDescription>
        <RadioGroup
          value={codigoSelecionado}
          onValueChange={setCodigoSelecionado}
          className="mt-4 flex max-h-80 flex-col gap-3 overflow-y-auto"
          aria-label="Estudantes vinculados ao CPF do responsável"
        >
          {estudantes.map((estudante) => (
            <CartaoEstudanteCpf
              key={estudante.codigo_eol}
              estudante={estudante}
            />
          ))}
        </RadioGroup>
      </>
    </Modal>
  )
}
