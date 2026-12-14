import { FormFieldEol } from '@/components/ui/form-field-eol'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useGetDuplicidadeCPFInscricaoExterna } from '@/hooks/useGetDuplicidadeCPFInscricaoExterna'
import {
  aplicarMascaraCpf,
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
import {
  IDADE_MINIMA_INVALIDA,
  MENSAGEM_DUPLICIDADE_CPF_PARTICIPANTE,
  MENSAGEM_CPFS_IGUAIS,
  MENSAGEM_IDADE_FORA_DA_FAIXA,
} from '../../constantes'
import { useToast } from '@/hooks/useToast'
import type { FormValues } from '../../schema'
import {
  formataDataParaExibicao,
  formataDataParaValorDoFormulario,
} from '@/utils/formataDataNascimentoEstudanteExterno'

type InformacoesBasicasEstudanteExternoProps = {
  control: Control<FormValues>
}

type CPFParticipanteEstudanteExternoProps =
  InformacoesBasicasEstudanteExternoProps & {
    setValue: UseFormSetValue<FormValues>
    cpfDaInscricao?: string
    readOnly?: boolean
  }

export const CPFParticipanteEstudanteExterno = ({
  control,
  setValue,
  cpfDaInscricao,
  readOnly = false,
}: Readonly<CPFParticipanteEstudanteExternoProps>) => {
  const cpf = useWatch({ control, name: 'cpf_participante' })
  const consultaHabilitada = useMemo(
    () => !readOnly && (cpfDaInscricao === undefined || cpf !== cpfDaInscricao),
    [cpf, cpfDaInscricao, readOnly],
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
      readOnly={readOnly}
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
            value={formataDataParaExibicao(field.value)}
            onChange={(evento) => {
              const valor = formataDataParaValorDoFormulario(
                evento.target.value,
              )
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

export const CPFResponsavelEstudanteExterno = ({
  control,
}: Readonly<InformacoesBasicasEstudanteExternoProps>) => {
  const { dismissToast, showToast } = useToast()
  const [cpf, cpfParticipante, cpfDeQuemInscreve, responsavelLegalInscreve] =
    useWatch({
      control,
      name: [
        'cpf',
        'cpf_participante',
        'responsavelPelaInscricaoCpf',
        'responsavelLegalRealizaInscricao',
      ],
    })
  const cpfsIguais = cpfsSaoIguais(cpf, cpfParticipante)
  const cpfDeQuemInscreveRepetido =
    responsavelLegalInscreve === 'nao' &&
    (cpfsSaoIguais(cpfDeQuemInscreve, cpf) ||
      cpfsSaoIguais(cpfDeQuemInscreve, cpfParticipante))

  useEffect(() => {
    if (!cpfsIguais && !cpfDeQuemInscreveRepetido) return

    showToast({
      id: 'cpfs-iguais',
      variant: 'destructive',
      description: cpfDeQuemInscreveRepetido
        ? 'O CPF de quem inscreve deve ser diferente do CPF do participante e do responsável legal.'
        : MENSAGEM_CPFS_IGUAIS,
    })
    return () => dismissToast('cpfs-iguais')
  }, [cpfsIguais, cpfDeQuemInscreveRepetido, dismissToast, showToast])

  return (
    <FormFieldEol
      control={control}
      name="cpf"
      label={
        <>
          <span className="text-destructive">*</span> CPF do(a) responsável
          legal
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
