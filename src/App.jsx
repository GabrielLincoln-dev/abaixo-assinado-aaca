
import SignatureForm from './components/SignatureForm'
import Admin from './components/Admin'
import './App.css'

import logo from './assets/logo-aaca.jpeg'
import local from './assets/localFundacao.png'
import febem from './assets/Febem.png'
import parque from './assets/parque.jpeg'

function App() {

  // Abre o painel administrativo na rota /admin
  if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
    return <Admin />
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-content">
          <img src={logo} alt="Logo AACA" className="logo" />

          <nav>
            <a href="#inicio">Início</a>
            <a href="#projeto">O projeto</a>
            <a href="#propostas">Propostas</a>
            <a href="#participar">Participar</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="container hero-content">
            <div className="hero-text">
              <span className="eyebrow">UMA INICIATIVA DA AACA</span>

              <h1>
                Vamos recuperar espaços importantes para Arujá?
              </h1>

              <p>
                Apoie a revitalização do Parque Ecológico Esther Ramos
                Cantizani São Bento e a destinação pública da área
                atualmente desativada da Fundação Casa.
              </p>

              <a href="#participar" className="button-primary">
                Quero apoiar essa iniciativa
              </a>
            </div>

            <div className="image-placeholder hero-image">
              <img
                src={local}
                alt="Área da antiga Fundação Casa"
              />
            </div>
          </div>
        </section>

        <section className="section" id="projeto">
          <div className="container">
            <span className="eyebrow">ENTENDA A INICIATIVA</span>

            <h2>Uma proposta em benefício de toda a comunidade</h2>

            <p className="section-intro">
              A Associação de Amigos do Bairro Caputera e Adjacentes
              (AACA) representa esta mobilização dos moradores de Arujá.
              A iniciativa solicita às autoridades competentes medidas
              para recuperar e dar finalidade pública a dois espaços
              importantes para o município.
            </p>

            <div className="info-grid">
              <article className="info-card">
                <div className="image-placeholder">
                  <img
                    src={parque}
                    alt="Parque Ecológico Esther Ramos Cantizani São Bento"
                  />
                </div>

                <h3>Parque Ecológico</h3>

                <p>
                  Reativação, revitalização e recuperação das estruturas
                  para atividades de lazer, esporte, educação e convivência.
                </p>
              </article>

              <article className="info-card">
                <div className="image-placeholder">
                  <img
                    src={febem}
                    alt="Antiga unidade da Fundação Casa"
                  />
                </div>

                <h3>Área da antiga Fundação Casa</h3>

                <p>
                  Solicitação de transferência ou municipalização da área
                  e avaliação de novas possibilidades de utilização pública.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section proposals" id="propostas">
          <div className="container">
            <span className="eyebrow">O QUE A COMUNIDADE PROPÕE</span>

            <h2>Espaços para cuidar, aprender e conviver</h2>

            <div className="proposal-grid">
              <article>
                <span>01</span>
                <h3>Proteção animal</h3>
                <p>
                  Centro de atendimento e reabilitação de animais
                  silvestres e possibilidade de canil em parceria com ONG.
                </p>
              </article>

              <article>
                <span>02</span>
                <h3>Educação ambiental</h3>
                <p>
                  Espaço para educação, conscientização e preservação
                  ambiental.
                </p>
              </article>

              <article>
                <span>03</span>
                <h3>Esporte e lazer</h3>
                <p>
                  Quadras esportivas, áreas de recreação e convivência
                  para todas as idades.
                </p>
              </article>

              <article>
                <span>04</span>
                <h3>Recuperação ambiental</h3>
                <p>
                  Manutenção das áreas verdes e melhoria das estruturas
                  existentes no parque.
                </p>
              </article>
            </div>

            <p className="proposal-note">
              As propostas representam sugestões da comunidade e
              dependem de estudos, avaliações e providências dos órgãos
              competentes.
            </p>
          </div>
        </section>

        <section className="section protocol">
          <div className="container protocol-content">
            <div>
              <span className="eyebrow">MOBILIZAÇÃO DA COMUNIDADE</span>

              <h2>Uma solicitação já apresentada à Prefeitura</h2>

              <p>
                O requerimento da AACA foi protocolado na Prefeitura
                Municipal de Arujá em 23 de novembro de 2026 e segue
                para tramitação.
              </p>
            </div>

            <div className="protocol-number">
              <span>PROTOCOLO MUNICIPAL</span>
              <strong>8.562/2026</strong>
            </div>
          </div>
        </section>

        <section className="section participation" id="participar">
          <div className="container participation-content">
            <span className="eyebrow">FAÇA PARTE</span>

            <h2>Manifeste seu apoio</h2>

            <p>
              Preencha seus dados e registre sua manifestação de apoio
              à iniciativa apresentada pela AACA.
            </p>

            <div className="form-container">
              <SignatureForm />
            </div>

            <small>
              Os dados serão utilizados para a finalidade desta
              iniciativa, conforme a política de privacidade da AACA.
            </small>
          </div>
        </section>
      </main>


<section className="section privacy-policy" id="privacidade">
  <div className="container">
    <span className="eyebrow">TRANSPARÊNCIA E PROTEÇÃO DE DADOS</span>

    <h2>Política de Privacidade</h2>

    <p>
      A Associação de Amigos do Bairro Caputera e Adjacentes (AACA)
      respeita sua privacidade e se compromete a proteger os dados
      pessoais fornecidos por meio deste formulário.
    </p>

    <div className="privacy-content">

      <article>
        <h3>1. Dados coletados</h3>
        <p>
          Coletamos nome completo, CPF, bairro, data e horário do
          envio e confirmação da declaração de veracidade e apoio.
        </p>
      </article>

      <article>
        <h3>2. Finalidade da coleta</h3>
        <p>
          Os dados são utilizados para registrar e organizar as
          manifestações de apoio à iniciativa da AACA, identificar
          cadastros duplicados e demonstrar o apoio da comunidade
          à solicitação apresentada à Prefeitura Municipal de Arujá.
        </p>
      </article>

      <article>
        <h3>3. Acesso às informações</h3>
        <p>
          Os dados são armazenados em ambiente digital com acesso
          restrito aos administradores autorizados pela AACA.
          O CPF não será divulgado publicamente nem disponibilizado
          aos demais participantes.
        </p>
      </article>

      <article>
        <h3>4. Segurança dos dados</h3>
        <p>
          Adotamos medidas de segurança para reduzir o risco de
          acesso não autorizado, divulgação indevida, alteração
          ou perda das informações, incluindo controle de acesso
          ao painel administrativo e autenticação em duas etapas.
        </p>
      </article>

      <article>
        <h3>5. Armazenamento</h3>
        <p>
          Os dados serão mantidos pelo período necessário à
          organização, comprovação e acompanhamento da iniciativa,
          observadas as obrigações legais aplicáveis. Quando não
          forem mais necessários, poderão ser eliminados ou
          anonimizados, conforme permitido pela legislação.
        </p>
      </article>

      <article>
        <h3>6. Seus direitos</h3>
        <p>
          Nos termos da Lei Geral de Proteção de Dados (Lei
          nº 13.709/2018), você pode solicitar informações sobre
          o tratamento de seus dados, sua consulta, correção e,
          quando aplicável, eliminação.
        </p>
      </article>

      <article>
        <h3>7. Contato</h3>
        <p>
          Para dúvidas, solicitações ou informações sobre o
          tratamento de dados pessoais, entre em contato com
          a AACA pelo e-mail:
        </p>

        <a href="mailto:patricia.associacao@gmail.com">
          patricia.associacao@gmail.com
        </a>
      </article>

    </div>

    <p className="privacy-update">
      Política de Privacidade da AACA.
    </p>
  </div>
</section>


      <footer className="site-footer">
        <div className="container footer-content">
          <img src={logo} alt="AACA" />

          <p>
            Associação de Amigos do Bairro Caputera e Adjacentes
          </p>

          <p>© AACA - Todos os direitos reservados.</p>
        </div>
      </footer>
    </>
  )
}

export default App
