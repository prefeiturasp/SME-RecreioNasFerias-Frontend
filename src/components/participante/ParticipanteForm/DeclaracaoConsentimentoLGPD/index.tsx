import { Label } from '@/components/ui/label'
import { type FormValues } from '../schema'
import { type Control, type UseFormSetValue, Controller } from 'react-hook-form'
import { Checkbox } from '@/components/ui/checkbox'

type DeclaracaoConsentimentoLGPDProps = {
  control: Control<FormValues>
  setValue: UseFormSetValue<FormValues>
}

export function DeclaracaoConsentimentoLGPD({
  control,
}: DeclaracaoConsentimentoLGPDProps) {
  return (
    <>
      <div className="">
        <p>
          Declaro que estou realizando este cadastro em nome do participante e
          do responsável identificados nesse formulário e que as <br />
          informações fornecidas são verdadeiras e foram prestadas para a
          finalidade informada.
        </p>
        <br />
        <p>
          Os dados serão utilizados durante todas as atividades do programa
          Recreio nas Férias.
        </p>
        <br />
        <p>
          Estou ciente de que os dados pessoais informados serão tratados pelo
          órgão responsável, de acordo com a legislação aplicável, <br />
          incluindo a Lei nº 13.709/2018 (LGPD), para as finalidades
          apresentadas neste formulário.
        </p>

        <div className="flex items-center gap-2 mt-6">
          <Controller
            control={control}
            name="aceitouTermoLgpd"
            render={({ field }) => (
              <Checkbox id="aceitouTermoLgpd" checked={field.value} disabled />
            )}
          />
          <Label htmlFor="aceitouTermoLgpd">
            Li e estou ciente da declaração acima.
          </Label>
        </div>
      </div>
    </>
  )
}
