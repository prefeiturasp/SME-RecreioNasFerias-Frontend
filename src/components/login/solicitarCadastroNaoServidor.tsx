import { Link } from 'react-router-dom'

export default function SolicitarCadastroNaoServidor() {
  return (
    <div className="my-4 text-center w-full max-w-sm">
      <p>Trabalha no polo, não é servidor e ainda não possui cadastro?</p>
      <Link
        to="/solicitar-cadastro-nao-servidor"
        className="text-primary font-semibold mt-4 inline-block w-full border border-primary py-2 text-center rounded-sm hover:bg-primary/10 hover:text-primary"
      >
        Cadastrar-se
      </Link>
    </div>
  )
}
