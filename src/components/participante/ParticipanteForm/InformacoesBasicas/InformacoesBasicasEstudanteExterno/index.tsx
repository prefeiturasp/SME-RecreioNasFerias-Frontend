import { FormFieldEol } from '@/components/ui/form-field-eol'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useGetDuplicidadeCPFInscricaoExterna } from '@/hooks/useGetDuplicidadeCPFInscricaoExterna'
import {
  aplicarMascaraCpf,
  aplicarMascaraData,
  cpfsSaoIguais,
  validarCpf,
} from '@/utils/mascarasEntrada'
import { calcularIdadeDetalhada } from '@/utils/calcularIdadeDetalhada'
import { useEffect, useMemo } from 'react'
import {
  Controller,
  useWatch,
  type Control,
  type UseFormSetValue,
} from 'react-hook-form'
import { formatarDataBr } from '@/lib/formatarPeriodo'
import {
  IDADE_MINIMA_INVALIDA,
  MENSAGEM_DUPLICIDADE_CPF_PARTICIPANTE,
  MENSAGEM_CPFS_IGUAIS,
  MENSAGEM_IDADE_FORA_DA_FAIXA,
} from '../../constantes'
import { useToast } from '@/hooks/useToast'
import type { FormValues } from '../../schema'

type InformacoesBasicasEstudanteExternoProps = {
  control: Control<FormValues>
}

type CPFParticipanteEstudanteExternoProps =
  InformacoesBasicasEstudanteExternoProps & {
    setValue: UseFormSetValue<FormValues>
    cpfDaInscricao?: string
  }

export const CPFParticipanteEstudanteExterno = ({
  control,
  setValue,
  cpfDaInscricao,
}: Readonly<CPFParticipanteEstudanteExternoProps>) => {
  const cpf = useWatch({ control, name: 'cpf_participante' })
  const consultaHabilitada = useMemo(
    () => cpfDaInscricao === undefined || cpf !== cpfDaInscricao,
    [cpf, cpfDaInscricao],
  )
  const consultaDuplicidade = useGetDuplicidadeCPFInscricaoExterna(
    cpf,
    consultaHabilitada,
  )
  const { dismissToast, showToast } = useToast()

  useEffect(() => {
    if (!consultaHabilitada || !consultaDuplicidade.data) return

    const possuiInscricao = consultaDuplicidade.data.possui_inscricao === true
    setValue('possuiInscricaoCpfParticipante', possuiInscricao, {
      shouldValidate: false,
    })

    if (possuiInscricao) {
      showToast({
        id: 'duplicidade-cpf-participante',
        title: 'Inscrição existente',
        description: MENSAGEM_DUPLICIDADE_CPF_PARTICIPANTE,
        variant: 'destructive',
      })
    }
  }, [consultaDuplicidade.data, consultaHabilitada, setValue, showToast])

  return (
    <FormFieldEol
      control={control}
      name="cpf_participante"
      onChange={(valor) => {
        setValue('possuiInscricaoCpfParticipante', false, {
          shouldValidate: false,
        })
        dismissToast('duplicidade-cpf-participante')

        if (valor.length === 11 && !validarCpf(valor)) {
          showToast({
            id: 'cpf-participante-invalido',
            variant: 'destructive',
            title: 'CPF inválido',
            description: 'Verifique os dígitos verificadores do CPF informado.',
          })
        } else {
          dismissToast('cpf-participante-invalido')
        }
      }}
      label={
        <>
          <span className="text-destructive">*</span> CPF do(a) participante
        </>
      }
      placeholder="Digite o CPF do(a) participante"
      maxLength={11}
      maxLengthExibicao={14}
      formatarExibicao={aplicarMascaraCpf}
    />
  )
}

export const DataNascimentoEstudanteExterno = ({
  control,
}: Readonly<InformacoesBasicasEstudanteExternoProps>) => {
  const { dismissToast, showToast } = useToast()

  return (
    <Controller
      control={control}
      name="dataNascimento"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel
            id="dataNascimento-rotulo"
            htmlFor="dataNascimento"
            className="font-bold"
          >
            <span className="text-destructive">*</span> Data de nascimento do(a)
            participante
          </FieldLabel>
          <Input
            ref={field.ref}
            name={field.name}
            onBlur={field.onBlur}
            id="dataNascimento"
            type="text"
            inputMode="numeric"
            maxLength={10}
            placeholder="DD/MM/AAAA"
            className="h-10 rounded-sm border-input-border-muted"
            value={paraExibicao(field.value)}
            onChange={(evento) => {
              const valor = paraValorDoFormulario(evento.target.value)
              field.onChange(valor)

              const idade = calcularIdadeDetalhada(valor)
              if (idade && idade.anos >= IDADE_MINIMA_INVALIDA) {
                showToast({
                  id: 'idade-fora-da-faixa',
                  variant: 'destructive',
                  description: MENSAGEM_IDADE_FORA_DA_FAIXA,
                })
              } else {
                dismissToast('idade-fora-da-faixa')
              }
            }}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}

// O formulário guarda AAAA-MM-DD quando a data está completa e válida;
// enquanto o usuário digita, guarda o texto mascarado parcial.
function paraExibicao(valor: string): string {
  return /^\d{4}-\d{2}-\d{2}/.test(valor) ? formatarDataBr(valor) : valor
}

function paraValorDoFormulario(texto: string): string {
  const mascarado = aplicarMascaraData(texto)
  if (mascarado.length < 10) return mascarado

  const [dia, mes, ano] = mascarado.split('/').map(Number)
  const data = new Date(ano, mes - 1, dia)
  const valida =
    ano >= 1000 &&
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  if (!valida) return mascarado

  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

export const CPFResponsavelEstudanteExterno = ({
  control,
}: Readonly<InformacoesBasicasEstudanteExternoProps>) => {
  const { dismissToast, showToast } = useToast()
  const [cpf, cpfParticipante] = useWatch({
    control,
    name: ['cpf', 'cpf_participante'],
  })
  const cpfsIguais = cpfsSaoIguais(cpf, cpfParticipante)

  useEffect(() => {
    if (!cpfsIguais) return

    showToast({
      id: 'cpfs-iguais',
      variant: 'destructive',
      description: MENSAGEM_CPFS_IGUAIS,
    })
    return () => dismissToast('cpfs-iguais')
  }, [cpfsIguais, dismissToast, showToast])

  return (
    <FormFieldEol
      control={control}
      name="cpf"
      label={
        <>
          <span className="text-destructive">*</span> CPF do(a) responsável legal
        </>
      }
      placeholder="Digite o CPF do(a) responsável legal"
      maxLength={11}
      maxLengthExibicao={14}
      formatarExibicao={aplicarMascaraCpf}
      onChange={(valor) => {
        if (valor.length === 11 && !validarCpf(valor)) {
          showToast({
            id: 'cpf-participante-invalido',
            variant: 'destructive',
            title: 'CPF inválido',
            description: 'Verifique os dígitos verificadores do CPF informado.',
          })
        } else {
          dismissToast('cpf-participante-invalido')
        }
      }}
    />
  )
}
