import { useMemo } from 'react'
import { useWatch, type Control } from 'react-hook-form'
import type { FormValues } from '../schema'
import { TIPO_ESTUDANTE_EXTERNO } from '../constantes'

import { FormField } from '@/components/ui/form-field'
import { FormFieldLeitura } from '@/components/ui/form-field-leitura'
import { Field, FieldLabel } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import type { OpcaoChoice } from '@/services/inscricao/types'
import { formatarIdadePorExtenso } from '@/utils/calcularIdadeDetalhada'

type InformacoesPorGrupoProps = {
  control: Control<FormValues>
  grupos: OpcaoChoice[]
  tipoEstudante: string
  idadeDetalhada?: string | null
  dataNascimentoInicial?: string
}

export function InformacoesPorGrupo({
  control,
  grupos,
  tipoEstudante,
  idadeDetalhada,
  dataNascimentoInicial,
}: Readonly<InformacoesPorGrupoProps>) {
  const [dataNascimento, nomeTurma, ano, podeIrEmboraSozinho] = useWatch({
    control,
    name: ['dataNascimento', 'nomeTurma', 'ano', 'podeIrEmboraSozinho'],
  })
  const estudanteExterno = tipoEstudante === TIPO_ESTUDANTE_EXTERNO
  const exibeIdadeDaApi = useMemo(
    () =>
      idadeDetalhada !== undefined &&
      dataNascimentoInicial !== undefined &&
      dataNascimento === dataNascimentoInicial,
    [dataNascimento, dataNascimentoInicial, idadeDetalhada],
  )
  const textoIdade = useMemo(() => {
    if (exibeIdadeDaApi) return idadeDetalhada ?? ''
    return formatarIdadePorExtenso(dataNascimento)
  }, [dataNascimento, exibeIdadeDaApi, idadeDetalhada])
  const turmaAno = useMemo(
    () => [nomeTurma, ano].filter((parte) => parte.trim()).join(' / '),
    [nomeTurma, ano],
  )

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <FormFieldLeitura
          id="idade"
          label={
            <>
              <span className="text-destructive">*</span> Idade
            </>
          }
          value={textoIdade}
        />
        <FormField
          control={control}
          name="grupo"
          id="grupoDoParticipante"
          label={
            estudanteExterno ? (
              <>
                <span className="text-destructive">*</span> Agrupamento do
                Participante
              </>
            ) : (
              <>
                <span className="text-destructive">*</span> Grupo do
                Participante
              </>
            )
          }
          type="select"
          options={grupos}
          disabled
        />
      </div>

      {estudanteExterno ? (
        <div className="mt-4 grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          <FormField
            control={control}
            name="tipoEscola"
            label={
              <>
                <span className="text-destructive">*</span> Tipo de Escola
              </>
            }
            type="radio"
            options={[
              { value: 'ESTADUAL', label: 'Estadual' },
              { value: 'PARTICULAR', label: 'Particular' },
            ]}
          />
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel id="alunoRedeMunicipal-rotulo" className="font-bold">
              <span className="text-destructive">*</span> É aluno da Rede
              Municipal?
            </FieldLabel>
            <RadioGroup
              aria-labelledby="alunoRedeMunicipal-rotulo"
              value="sim"
              disabled
              className="flex flex-wrap gap-4"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="sim" id="alunoRedeMunicipal-sim" />
                <FieldLabel
                  htmlFor="alunoRedeMunicipal-sim"
                  className="font-normal"
                >
                  Sim
                </FieldLabel>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="nao" id="alunoRedeMunicipal-nao" />
                <FieldLabel
                  htmlFor="alunoRedeMunicipal-nao"
                  className="font-normal"
                >
                  Não
                </FieldLabel>
              </div>
            </RadioGroup>
          </Field>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        {estudanteExterno ? (
          <>
            <FormField
              control={control}
              name="unidadeEducacional"
              label={
                <>
                  <span className="text-destructive">*</span> Unidade
                  Educacional do participante
                </>
              }
              placeholder="Unidade Educacional"
              maxLength={255}
            />
            <FormField
              control={control}
              name="nomeTurma"
              label={
                <>
                  <span className="text-destructive">*</span> Turma / Ano
                </>
              }
              placeholder="Turma"
              maxLength={100}
            />
            <FormField
              control={control}
              name="ano"
              label={
                <>
                  <span className="text-destructive">*</span> Ano
                </>
              }
              placeholder="Ano"
              maxLength={50}
            />
          </>
        ) : (
          <>
            <FormField
              control={control}
              name="unidadeEducacional"
              label={
                <>
                  <span className="text-destructive">*</span> Unidade
                  Educacional do participante
                </>
              }
              readOnly
              placeholder="Unidade Educacional"
            />
            <FormFieldLeitura
              id="turmaAno"
              label={
                <>
                  <span className="text-destructive">*</span> Turma / Ano
                </>
              }
              value={turmaAno}
            />
          </>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <FormField
          control={control}
          name="podeIrEmboraSozinho"
          label={
            <>
              <span className="text-destructive">*</span> Pode ir embora
              sozinho?
            </>
          }
          type="radio"
          options={[
            { value: 'sim', label: 'Sim' },
            { value: 'nao', label: 'Não' },
          ]}
        />

        {podeIrEmboraSozinho === 'nao' && (
          <FormField
            control={control}
            name="responsavelRetirada"
            label={
              <>
                <span className="pr-1 text-destructive">*</span>Responsável por
                retirar na saída
              </>
            }
            placeholder="Informe o responsável por retirar na saída"
          />
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <FormField
          control={control}
          name="autorizaUsoPiscina"
          label={
            <>
              <span className="text-destructive">*</span> Autoriza uso da
              piscina?
            </>
          }
          type="radio"
          options={[
            { value: 'sim', label: 'Sim' },
            { value: 'nao', label: 'Não' },
          ]}
        />
      </div>
    </>
  )
}
