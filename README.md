# AgroData

### Análise de compatibilidade de crédito rural

O **AgroData** é uma aplicação web desenvolvida para facilitar o acesso à informação sobre financiamento rural. Nossa proposta é reunir alternativas de crédito em um só ambiente e ajudar o produtor a identificar quais delas podem ser compatíveis com seu perfil, sua atividade e a necessidade de recursos informada.

A plataforma relaciona linhas de crédito, instituições financeiras, condições de financiamento e requisitos de elegibilidade. A partir dos dados declarados pelo usuário, executamos uma **análise preliminar de compatibilidade** e apresentamos as alternativas encontradas, acompanhadas de sua classificação e das informações disponíveis para consulta.

> **Importante:** o AgroData é uma ferramenta de apoio à decisão. Não realiza contratação, não concede financiamento e não substitui a análise de crédito ou a aprovação da instituição financeira.


## Conteúdo

- [Por que criamos o AgroData?](#por-que-criamos-o-agrodata)
- [O que a plataforma oferece](#o-que-a-plataforma-oferece)
- [Tecnologias e arquitetura](#tecnologias-e-arquitetura)
- [Como funciona a análise de compatibilidade](#como-funciona-a-análise-de-compatibilidade)
- [Pseudocódigo do algoritmo](#pseudocódigo-do-algoritmo)
- [Banco de dados](#banco-de-dados)
- [Indicadores e fontes externas](#indicadores-e-fontes-externas)


## Por que criamos o AgroData?

O crédito rural é um instrumento importante para financiar o custeio da produção, os investimentos na propriedade, a comercialização e a industrialização de produtos agropecuários. Entretanto, encontrar uma alternativa de financiamento pode exigir a consulta a diferentes instituições, programas e regras de enquadramento.

Desenvolvemos o AgroData para **organizar essa busca e tornar a avaliação inicial mais acessível**. Em vez de depender exclusivamente de pesquisas separadas, o produtor pode informar suas características e necessidades e consultar, em um único sistema, as alternativas registradas em nossa base de dados.

O AgroData foi pensado para atender produtores rurais com diferentes perfis, respeitando as particularidades das linhas de crédito oficiais e privadas. Nossa prioridade é apresentar informações rastreáveis e deixar claras as situações em que faltam dados para uma conclusão.

## O que a plataforma oferece

### Análise de compatibilidade de crédito rural

O principal módulo da aplicação é organizado em quatro etapas:

1. **Perfil do produtor:** identificação, enquadramento, propriedade e atividade rural.
2. **Necessidade de financiamento:** finalidade do crédito, valor pretendido, prazo, carência e demais informações solicitadas.
3. **Revisão dos dados:** conferência das informações antes do processamento.
4. **Resultado da análise:** apresentação das ofertas encontradas, classificações, justificativas e condições disponíveis.

As finalidades contempladas no fluxo são **custeio, investimento, comercialização e industrialização**, de acordo com as linhas cadastradas.

### Recursos complementares

| Recurso | Descrição |
| --- | --- |
| **Cadastro e acesso de usuários** | Criação de conta e autenticação para utilizar a plataforma. |
| **Histórico de análises** | Consulta às solicitações anteriores e às alternativas avaliadas em cada uma. |
| **Indicadores econômicos** | Consulta de câmbio, Selic, IPCA, IPCA de alimentos, IGP-M e PIB agropecuário. |
| **Preços de commodities** | Visualização de informações de mercado para produtos como soja, milho e café arábica. |
| **Comércio exterior** | Consulta a indicadores de exportação e importação a partir de dados externos. |

Os painéis econômicos e de mercado são **recursos informativos independentes**. Seus indicadores não são utilizados automaticamente como critérios de aprovação das ofertas no mecanismo de compatibilidade.

## Tecnologias e arquitetura

| Camada | Tecnologias |
| --- | --- |
| Interface | React, JavaScript, HTML, CSS, SVG e Vite |
| Navegação | React Router |
| Requisições HTTP | Axios |
| Visualização de dados | Recharts |
| API | Node.js e Express |
| Banco de dados | MySQL e `mysql2/promise` |
| Autenticação | `bcrypt` para hash e verificação de senhas |

Adotamos uma arquitetura dividida em **frontend**, **backend** e **banco de dados**, mantendo a apresentação das informações separada da execução das regras de negócio.

```mermaid
flowchart TD
    A[Produtor rural] --> B[Interface React]
    B --> C[API REST - Express]
    C --> D[(MySQL)]
    C --> E[CompatibilidadeService]
    D --> E
    E --> C
    C --> B
    B --> F[Resultados e histórico]
    B --> G[APIs externas de mercado e indicadores]
```

### Organização do repositório

```text
agrodata/
├── agrodatabuild/                   # Frontend React + Vite
│   ├── src/
│   │   ├── assets/                  # Estilização e imagens
│   │   ├── components/              # Componentes compartilhados
│   │   ├── pages/                   # Telas da aplicação
│   │   ├── routes/                  # Rotas de navegação
│   │   └── services/Api.js          # Comunicação com APIs
│   ├── package.json
│   └── vite.config.js
├── backend/                         # API Node.js + Express
│   ├── src/
│   │   ├── config/database.js       # Conexão com MySQL
│   │   ├── controllers/             # Requisições e persistência
│   │   ├── routes/                  # Endpoints da API
│   │   └── services/
│   │       └── CompatibilidadeService.js
│   ├── server.js
│   └── package.json
├── database/
│   └── schema_agrodata.sql          
└── README.md
```


## Como funciona a análise de compatibilidade

O mecanismo compara a solicitação informada pelo produtor com as ofertas e os requisitos disponíveis no banco. O processamento é executado pelo backend, principalmente em `AnaliseController.js` e `CompatibilidadeService.js`.

```mermaid
flowchart TD
    A[Dados do produtor e da solicitação] --> B[Validação das informações]
    B --> C[Busca de ofertas pela finalidade]
    C --> D[Consulta dos requisitos vigentes]
    D --> E[Verificação das condições financeiras]
    E --> F[Verificação da vigência e disponibilidade]
    F --> G[Avaliação dos requisitos reconhecidos]
    G --> H{Há impedimentos?}
    H -->|Sim| I[Incompatível]
    H -->|Não| J{Faltam informações obrigatórias?}
    J -->|Sim| K[Dados insuficientes]
    J -->|Não| L{Há pendências?}
    L -->|Sim| M[Potencialmente compatível]
    L -->|Não| N[Compatível]
    I --> O[Registro e apresentação do resultado]
    K --> O
    M --> O
    N --> O
```

### Critérios e requisitos

 **Critério** e **Requisito** não são a mesma coisa:

- **Critério:** representa a informação analisada, como tipo de pessoa, classificação do produtor, atividade rural ou valor pretendido.
- **Requisito:** define a regra exigida por uma linha de crédito para determinado critério. Pode conter um operador (`=`, `!=`, `IN`, `>`, `>=`, `<`, `<=`), um valor exigido, obrigatoriedade e vigência.
- **Fonte de referência:** identifica a origem documental da regra cadastrada.

Por exemplo, um requisito pode determinar que o valor solicitado seja menor ou igual a um limite cadastrado. A verificação compara o valor informado com esse limite e registra o resultado quando aplicável.

As exigências dependem da linha e da instituição envolvida. **Não presumimos que uma regra seja universal para todos os bancos ou modalidades.**

### Classificação das alternativas

| Classificação | Significado |
| --- | --- |
| **Compatível** | Não foram identificados impedimentos ou pendências entre os elementos considerados pelo algoritmo. |
| **Potencialmente compatível** | Não foram identificados impedimentos, mas existem pendências a esclarecer. |
| **Incompatível** | Foi identificada uma condição impeditiva ou um requisito obrigatório não atendido. |
| **Dados insuficientes** | Faltam informações necessárias para concluir parte da avaliação, conforme as verificações executadas. |

Essas classificações indicam **compatibilidade preliminar com as informações disponíveis**, não aprovação do financiamento. Também é importante observar que a versão atual avalia apenas os critérios reconhecidos pelo serviço; a ausência de uma regra reconhecida não comprova elegibilidade.

## Pseudocódigo do algoritmo

O pseudocódigo representa a lógica implementada na versão atual do projeto, desde o registro da solicitação até a classificação das ofertas.

### 1. Execução da análise

```text
ALGORITMO EXECUTAR_ANALISE(usuario, dados)

    VALIDAR usuario e dados obrigatorios

    SE os dados forem invalidos ENTAO
        RETORNAR erro
    FIM SE

    SE o enquadramento for AGRICULTURA_FAMILIAR ENTAO
        VALIDAR declaracao de CAF/DAP (SIM ou NAO)
    FIM SE

    INICIAR transacao no banco de dados

    TENTAR
        VERIFICAR se o usuario existe
        IDENTIFICAR ou CADASTRAR o produtor
        CADASTRAR a propriedade
        IDENTIFICAR ou CADASTRAR a atividade rural
        VINCULAR produtor, propriedade e atividade
        IDENTIFICAR a finalidade do financiamento
        CADASTRAR a solicitacao

        ofertas <- BUSCAR_OFERTAS_PELA_FINALIDADE(dados.finalidade)

        PARA CADA oferta EM ofertas FACA
            requisitos <- BUSCAR_REQUISITOS_VIGENTES(oferta.linha)
            resultado <- ANALISAR_OFERTA(oferta, requisitos, dados)
            SALVAR resultado da oferta
            SALVAR verificacoes nao transitorias
            ADICIONAR resultado a lista de retorno
        FIM PARA

        ATUALIZAR status da solicitacao
        CONFIRMAR transacao

        RETORNAR resumo das classificacoes e resultados

    SE OCORRER ERRO ENTAO
        DESFAZER transacao
        RETORNAR mensagem de erro
    FIM TENTATIVA

FIM ALGORITMO
```

### 2. Compatibilidade de cada oferta

```text
ALGORITMO ANALISAR_OFERTA(oferta, requisitos, dados)

    impedimentos <- lista vazia
    pendencias <- lista vazia
    verificacoes <- lista vazia
    informacoesInsuficientes <- FALSO

    SE a oferta nao possuir registro de condicao financeira ENTAO
        informacoesInsuficientes <- VERDADEIRO
        REGISTRAR pendencia
    SENAO
        COMPARAR valor solicitado com limites cadastrados
        COMPARAR prazo e carencia com maximos cadastrados

        SE alguma condicao conhecida for descumprida ENTAO
            REGISTRAR impedimento
        FIM SE
    FIM SE

    VERIFICAR vigencia da linha e da condicao financeira
    VERIFICAR situacao da linha e da oferta

    SE houver vigencia invalida ou indisponibilidade ENTAO
        REGISTRAR impedimento
    FIM SE

    requisitosConsiderados <- FILTRAR requisitos reconhecidos
        pelo mapeamento do perfil ou pela regra transitoria CAF/DAP

    SE requisitosConsiderados estiver vazio ENTAO
        REGISTRAR pendencia sobre ausencia de requisitos avaliaveis
    FIM SE

    PARA CADA requisito EM requisitosConsiderados FACA
        verificacao <- AVALIAR_REQUISITO(requisito, dados)

        SE a verificacao nao for transitoria ENTAO
            ADICIONAR verificacao ao resultado
        FIM SE

        SE a situacao for NAO_ATENDE ENTAO
            SE o requisito for obrigatorio ENTAO
                REGISTRAR impedimento
            SENAO
                REGISTRAR pendencia
            FIM SE

        SENAO SE a situacao for NAO_VERIFICADO ENTAO
            REGISTRAR pendencia
            SE o requisito for obrigatorio ENTAO
                informacoesInsuficientes <- VERDADEIRO
            FIM SE
        FIM SE
    FIM PARA

    SE existirem impedimentos ENTAO
        classificacao <- INCOMPATIVEL
    SENAO SE informacoesInsuficientes ENTAO
        classificacao <- DADOS_INSUFICIENTES
    SENAO SE existirem pendencias ENTAO
        classificacao <- POTENCIALMENTE_COMPATIVEL
    SENAO
        classificacao <- COMPATIVEL
    FIM SE

    RETORNAR classificacao, justificativa, pendencias, verificacoes

FIM ALGORITMO
```

### 3. Avaliação de um requisito

```text
ALGORITMO AVALIAR_REQUISITO(requisito, dados)

    criterio <- NORMALIZAR(requisito.nome_criterio)

    SE criterio for CAF_DAP_VALIDO ENTAO
        AVALIAR declaracao temporaria do produtor
        RETORNAR ATENDE, NAO_ATENDE ou NAO_VERIFICADO
    FIM SE

    observado <- OBTER_INFORMACAO_DO_PERFIL(criterio, dados)
    exigido <- requisito.valor_exigido
    operador <- requisito.operador

    SE observado nao estiver informado ENTAO
        RETORNAR NAO_VERIFICADO
    FIM SE

    ESCOLHER operador
        CASO "=" OU "==":
            atende <- NORMALIZAR(observado) = NORMALIZAR(exigido)
        CASO "!=":
            atende <- NORMALIZAR(observado) != NORMALIZAR(exigido)
        CASO "IN":
            atende <- observado pertence aos valores aceitos
        CASO ">", ">=", "<", "<=":
            SE observado e exigido forem numeros validos ENTAO
                atende <- COMPARAR_NUMERICAMENTE(observado, exigido)
            SENAO
                RETORNAR NAO_VERIFICADO
            FIM SE
        OUTRO CASO:
            RETORNAR NAO_VERIFICADO
    FIM ESCOLHER

    SE atende ENTAO
        RETORNAR ATENDE
    SENAO
        RETORNAR NAO_ATENDE
    FIM SE

FIM ALGORITMO
```

**Nota de implementação:** o serviço transforma os valores de prazo e carência informados em anos para meses antes de compará-los com os limites cadastrados no MySQL.

## Banco de dados

O AgroData utiliza um banco relacional MySQL com **19 tabelas**, organizadas em conjuntos de informações:

| Área | Tabelas |
| --- | --- |
| Produtor e atividade rural | `produtor`, `propriedade`, `exploracao_rural`, `atividade_rural`, `documento` |
| Usuários e solicitações | `usuario`, `solicitacao`, `finalidade_credito` |
| Catálogo de financiamento | `instituicao`, `programa`, `linha_credito`, `oferta_credito`, `condicao_financeira` |
| Regras e fontes | `criterio`, `requisito_linha`, `fonte_referencia` |
| Resultados | `analise_resultado`, `verificacao_requisito`, `simulacao` |

O catálogo de crédito relaciona uma **linha** a seus requisitos e uma **oferta** à instituição que a disponibiliza. Os resultados de compatibilidade são registrados por oferta e vinculados à solicitação do produtor.

O esquema pode ser importado a partir de `database/schema_agrodata.sql`. **Esse arquivo cria as tabelas, mas não inclui o catálogo de instituições, linhas, ofertas e regras**: esses dados devem ser inseridos separadamente, utilizando fontes confiáveis e informações verificadas.

## Instalação e execução

### Pré-requisitos

- Node.js compatível com a versão do Vite instalada (Node.js **20.19+ ou 22.12+**).
- npm.
- MySQL em funcionamento.
- Git e um editor de código, como o VS Code.

## Indicadores e fontes externas

A interface utiliza integrações externas para disponibilizar informações de apoio ao produtor:

| Informação | Serviço utilizado |
| --- | --- |
| Câmbio | AwesomeAPI |
| Selic, IPCA e IGP-M | Corrigir Valor |
| IPCA de alimentos e PIB agropecuário | SIDRA/IBGE |
| Cotações de commodities | Commodity Origins |
| Exportações e importações | Comex Stat/MDIC |
| Notícias | APITube |

A disponibilidade e a atualização dessas informações dependem dos respectivos provedores. Os dados externos não substituem as regras de elegibilidade cadastradas no banco do AgroData.




