import Banner from '@/components/Banner'
import { SolicitacaoCadastroNaoServidorForm } from '@/components/naoServidor/SolicitacaoCadastroNaoServidor/SolicitacaoCadastroNaoServidorForm'
import Saudacao from '@/components/Saudacao'

export default function PaginaSolicitarCadastroNaoServidor() {
  return (
    <main className="flex h-full min-h-0 w-full flex-col overflow-x-hidden overflow-y-auto md:flex-row md:overflow-hidden">
      <div className="h-56 w-full shrink-0 sm:h-72 md:h-full md:w-[60%]">
        <Banner />
      </div>
      <section className="flex w-full flex-1 flex-col items-center bg-white px-4 pb-8 sm:px-8 md:h-full md:min-h-0 md:w-[40%] md:overflow-y-auto md:px-8 lg:px-12 xl:px-16">
        <div className="flex w-full max-w-xl flex-col items-center justify-center">
          <Saudacao exibeBemVindo={false} />

          <div className="w-full">
            <SolicitacaoCadastroNaoServidorForm />
          </div>
        </div>
      </section>
    </main>
  )
}
