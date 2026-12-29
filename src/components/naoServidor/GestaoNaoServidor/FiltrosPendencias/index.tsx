import { useState } from 'react'
import { AlertaErroApi } from '@/components/AlertaErroApi'
import { CampoFiltroCombobox } from '@/components/CampoFiltroCombobox'
import { CollapsibleFilter } from '@/components/CollapsibleFilter'
import { IconeFiltro } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useGetDres } from '@/hooks/useGetDres'
import { useGetUnidadesDaDre } from '@/hooks/useGetUnidadesDaDre'
import {
  FILTROS_PENDENCIAS_INICIAIS,
  type FiltrosPendencias as Filtros,
} from '@/services/gestaoNaoServidor/types'

export function FiltrosPendencias({
  onFiltrar,
}: Readonly<{ onFiltrar: (filtros: Filtros) => void }>) {
  const [filtros, setFiltros] = useState(FILTROS_PENDENCIAS_INICIAIS)
  const dres = useGetDres()
  const unidades = useGetUnidadesDaDre(filtros.dre_codigo)

  function limparFiltros() {
    setFiltros(FILTROS_PENDENCIAS_INICIAIS)
    onFiltrar(FILTROS_PENDENCIAS_INICIAIS)
  }

  return (
    <CollapsibleFilter icon={<IconeFiltro />} title="Filtrar Pendências">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filtro-nome" className="font-bold">
              Nome
            </Label>
            <Input
              id="filtro-nome"
              type="search"
              placeholder="Filtre por nome"
              className="h-10! rounded-sm border-input-border-muted"
              value={filtros.nome}
              onChange={(evento) =>
                setFiltros({ ...filtros, nome: evento.target.value })
              }
            />
          </div>
          <CampoFiltroCombobox
            id="filtro-dre"
            rotulo="DRE"
            placeholder="Selecione uma DRE"
            valor={filtros.dre_codigo}
            opcoes={(dres.data ?? []).map((dre) => ({
              value: dre.codigo_dre,
              label: dre.nome_dre,
            }))}
            onValorChange={(valor) =>
              setFiltros({ ...filtros, dre_codigo: valor, unidade_codigo: '' })
            }
          />
          <CampoFiltroCombobox
            id="filtro-unidade"
            disabled={!filtros.dre_codigo}
            rotulo="Unidade de lotação/exercício"
            placeholder={
              filtros.dre_codigo
                ? 'Selecione a unidade'
                : 'Selecione primeiro uma DRE'
            }
            valor={filtros.unidade_codigo}
            opcoes={(unidades.data ?? []).map((unidade) => ({
              value: unidade.codigo_eol,
              label:
                `${unidade.sigla_tipo_escola} ${unidade.nome_escola}`.trim(),
            }))}
            onValorChange={(valor) =>
              setFiltros({ ...filtros, unidade_codigo: valor })
            }
          />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filtro-data" className="font-bold">
              Data da solicitação
            </Label>
            <DatePicker
              id="filtro-data"
              value={filtros.data_solicitacao}
              placeholder="DD/MM/AAAA"
              className="h-10! rounded-sm border-input-border-muted"
              onChange={(valor) =>
                setFiltros({ ...filtros, data_solicitacao: valor })
              }
            />
          </div>
          <div className="flex flex-wrap items-end justify-end gap-2 md:col-span-2 xl:col-span-2">
            <Button type="button" variant="ghost" onClick={limparFiltros}>
              Limpar Filtros
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-sm border-brand-dark text-brand-dark"
              onClick={() =>
                onFiltrar({ ...filtros, nome: filtros.nome.trim() })
              }
            >
              Filtrar Acessos
            </Button>
          </div>
        </div>
        <AlertaErroApi erro={dres.error ?? unidades.error} />
      </div>
    </CollapsibleFilter>
  )
}
