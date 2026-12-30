import { CollapsibleFilter } from '@/components/CollapsibleFilter'
import { IconeFiltro } from '@/components/icons'
import { CampoFiltroSelect } from '@/components/CampoFiltroSelect'
import { CampoFiltroCombobox } from '@/components/CampoFiltroCombobox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useServidoresStore } from '@/stores/useServidoresStore'
import { useShallow } from 'zustand/react/shallow'
import type { FiltrosServidores } from '@/services/servidor/types'
import { SelectItem } from '@/components/ui/select'
import { useGetServidores } from '@/hooks/useGetServidores'
import { useGetCargos } from '@/hooks/useGetCargos'
import { useGetTiposPerfil } from '@/hooks/useGetTiposPerfil'

export function FiltrosServidores() {
  const servidoresQuery = useGetServidores()
  const resposta = servidoresQuery.data
  const servidores = Array.isArray(resposta)
    ? resposta
    : (resposta?.results ?? [])
  console.log(servidores)

  const cargosQuery = useGetCargos()
  const cargos = cargosQuery.data ?? []

  const tiposPerfilQuery = useGetTiposPerfil()
  const tiposPerfil = tiposPerfilQuery.data ?? []

  const { filtros, definirFiltros, aplicarFiltros, limparFiltros } =
    useServidoresStore(
      useShallow((estado) => ({
        filtros: estado.filtros,
        definirFiltros: estado.definirFiltros,
        aplicarFiltros: estado.aplicarFiltros,
        limparFiltros: estado.limparFiltros,
      })),
    )

  function atualizarCampo(campo: keyof FiltrosServidores, valor: string) {
    definirFiltros({ ...filtros, [campo]: valor })
  }

  return (
    <CollapsibleFilter icon={<IconeFiltro />} title="Filtrar Servidores">
      <div aria-label="Filtrar servidores" className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="filtro-nome-servidor" className="font-bold">
              Nome do servidor
            </Label>
            <Input
              id="filtro-nome-servidor"
              type="search"
              placeholder="Filtre por nome do servidor"
              className="h-10! rounded-sm border-input-border-muted"
              value={filtros.nome_completo}
              onChange={(evento) =>
                atualizarCampo('nome_completo', evento.target.value)
              }
            />
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="filtro-rf" className="font-bold">
              Registro Funcional
            </Label>
            <Input
              id="filtro-rf"
              type="search"
              inputMode="numeric"
              maxLength={7}
              placeholder="Filtre por Registro Funcional"
              className="h-10! rounded-sm border-input-border-muted"
              value={filtros.rf}
              onChange={(evento) => atualizarCampo('rf', evento.target.value)}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="filtro-unidade-lotacao" className="font-bold">
              Unidade de lotação/exercício
            </Label>
            <Input
              id="filtro-unidade-lotacao"
              type="search"
              placeholder="Filtre por Unidade de lotação/exercício"
              className="h-10! rounded-sm border-input-border-muted"
              value={filtros.unidade_lotacao}
              onChange={(evento) =>
                atualizarCampo('unidade_lotacao', evento.target.value)
              }
            />
          </div>

          <CampoFiltroCombobox
            id="filtro-cargo"
            rotulo="Cargo"
            placeholder="Selecione um Cargo"
            valor={filtros.cargo}
            opcoes={
              cargos.length === 0
                ? [{ value: 'loading', label: 'Carregando...' }]
                : cargos.map((cargo) => ({
                    value: cargo.codigoCargo,
                    label: cargo.nomeCargo,
                  }))
            }
            onValorChange={(valor) => atualizarCampo('cargo', valor)}
          />

          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="filtro-email-servidor" className="font-bold">
              E-mail
            </Label>
            <Input
              id="filtro-email-servidor"
              type="search"
              placeholder="Filtre por e-mail do servidor"
              className="h-10! rounded-sm border-input-border-muted"
              value={filtros.email}
              onChange={(evento) =>
                atualizarCampo('email', evento.target.value)
              }
            />
          </div>

          <CampoFiltroSelect
            id="filtro-grupo"
            rotulo="Perfil de acesso"
            placeholder="Selecione um perfil de acesso"
            valor={filtros.perfil_acesso}
            onValorChange={(valor) => atualizarCampo('perfil_acesso', valor)}
          >
            {tiposPerfil.map((tipo) => (
              <SelectItem key={tipo.id} value={tipo.codigo}>
                {tipo.nome}
              </SelectItem>
            ))}
          </CampoFiltroSelect>

          <CampoFiltroSelect
            id="filtro-status"
            rotulo="Status"
            placeholder="Selecione um status"
            valor={filtros.status}
            onValorChange={(valor) => atualizarCampo('status', valor)}
          >
            <SelectItem value="ativo">Ativo</SelectItem>
            <SelectItem value="inativo">Inativo</SelectItem>
          </CampoFiltroSelect>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={limparFiltros}>
            Limpar Filtros
          </Button>
          <Button type="button" onClick={aplicarFiltros}>
            Filtrar
          </Button>
        </div>
      </div>
    </CollapsibleFilter>
  )
}
