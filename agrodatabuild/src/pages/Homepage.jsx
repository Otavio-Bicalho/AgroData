import logo from '../assets/img/logo_agrodata.png'
import { Link } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import "../assets/css/Index.css";
import "../assets/css/Homepage.css";


function Homepage() {
  return (
    <div className="agro-home">
      <header>
        <div>
          <nav>
            <div className='flex'>
              <img src={logo} alt="" />
            </div>
            <div className='flex comun_font'>
              <li>
                <ul>Iníco</ul>
                <ul>sobre Nós</ul>
                <ul className='color_orange'> <Link to="/login">Login</Link></ul>
                <ul className='color_orange'> <Link to="/cadastrar">Cadastrar</Link></ul>
              </li>
            </div>
          </nav>
        </div>
      </header>

      <main>
        <section className=''>
          <div className='text-left'>
            <h1 className='title'>Encontre o crédito rural ideal para sua operação</h1>
            <h3>Conectamos agricultores às melhores linhas de financiamento através de uma análise inteligente de perfil e compatibilidade.</h3>
            <button> <Link to="/login">Fazer Análise</Link></button>
          </div>
          <div className='img-left'>
            <img src="https://img.magnific.com/free-vector/tiny-male-character-dollar-coins-arrows-percentage-background-money-value-level-recession-price-increase-process-flat-vector-illustration-economy-general-inflation-market-risk-concept_74855-20999.jpg?semt=ais_hybrid&w=740&q=80" alt="" />
          </div>
        </section>
        <section className=''>
          <div>
            <h6>COMO FUNCIONA?</h6>
            <h1 className='title'>Uma jornada sequencial para encontrar o crédito certo</h1>
            <h3>A plataforma organiza o cadastro, cruza as necessidades do produtor com fontes de financiamento e apresenta resultados indicativos para facilitar a escolha</h3>
          </div>

          <div className='space-arroud'>
            <div className='card'>
              <div className='icone_redondo'>
                <h4>1</h4>
              </div>
              <div className='text-card'>
                <h3>Cadastro detalhado</h3>
                <p>Informe finalidade, valor, prazo, tipo de investimento e perfil da propriedade para alimentar a análise.</p>
              </div>
            </div>
            <div className='card'>
              <div className='icone_redondo'>
                <h4>2</h4>
              </div>
              <div className='text-card'>
                <h3>Cruzamento de fontes</h3>
                <p>A plataforma cruza as necessidades do produtor com linhas de bancos, cooperativas, programas governamentais e BNDES.</p>
              </div>
            </div>
            <div className='card'>
              <div className='icone_redondo'>
                <h4>3</h4>
              </div>
              <div className='text-card'>
                <h3>Análise de compatibilidade</h3>
                <p>Comparamos o perfil familiar ou empresarial do produtor com os requisitos de cada linha para indicar opções compatíveis.</p>
              </div>
            </div>
            <div className='card'>
              <div className='icone_redondo'>
                <h4>4</h4>
              </div>
              <div className='text-card'>
                <h3>Resultados completos</h3>
                <p>Veja taxas, prazos e condições em uma visão comparativa para tomar decisões mais informadas.</p>
              </div>
            </div>
            <div className='card'>
              <div className='icone_redondo'>
                <h4>5</h4>
              </div>
              <div className='text-card'>
                <h3>Encaminhamento e histórico</h3>
                <p>Escolha a instituição e acesse o próximo passo; o histórico das simulações fica armazenado para acompanhamento.</p>
              </div>
            </div>
            <div className='card'>
              <div className='icone_redondo'>
                <h4>6</h4>
              </div>
              <div className='text-card'>
                <h3>Aprovação final na instituição</h3>
                <p>A compatibilidade indicativa é um apoio à escolha; a aprovação depende da análise final da instituição financeira</p>
              </div>
            </div>
          </div>

          <section></section>

        </section>
      </main>
      <footer>
       
      </footer>
    </div>
  )
}

export default Homepage;