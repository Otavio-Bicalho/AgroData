# AgroData
Trabalho referente ao segundo semestre - Puc Minas



#Banco de dados

use agrodata;



-- 1. ATIVIDADE RURAL
CREATE TABLE atividade_rural (
    id_atividade BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome_atividade VARCHAR(255) NOT NULL,
    segmento VARCHAR(255)
) ENGINE=InnoDB;

-- 2. PROPRIEDADE
CREATE TABLE propriedade (
    id_propriedade BIGINT AUTO_INCREMENT PRIMARY KEY,
    denominacao VARCHAR(255) NOT NULL,
    municipio VARCHAR(255) NOT NULL,
    uf CHAR(2) NOT NULL,
    area_total_ha DECIMAL(14,4),
    situacao_posse VARCHAR(255)
) ENGINE=InnoDB;

-- 3. PRODUTOR
CREATE TABLE produtor (
    id_produtor BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome_razao_social VARCHAR(255) NOT NULL,
    cpf_cnpj VARCHAR(18) NOT NULL,
    tipo_pessoa VARCHAR(255) NOT NULL,
    classificacao VARCHAR(18),

    CONSTRAINT uq_produtor_cpf_cnpj
        UNIQUE (cpf_cnpj)
) ENGINE=InnoDB;

-- 4. EXPLORACAO RURAL
CREATE TABLE exploracao_rural (
    id_exploracao BIGINT AUTO_INCREMENT PRIMARY KEY,
    fk_produtor_id_produtor BIGINT NOT NULL,
    fk_propriedade_id_propriedade BIGINT NOT NULL,
    fk_atividade_rural_id_atividade BIGINT NOT NULL,

    CONSTRAINT uq_exploracao_rural
        UNIQUE (
            fk_produtor_id_produtor,
            fk_propriedade_id_propriedade,
            fk_atividade_rural_id_atividade
        ),

    CONSTRAINT fk_exploracao_produtor
        FOREIGN KEY (fk_produtor_id_produtor)
        REFERENCES produtor (id_produtor)
        ON DELETE RESTRICT,

    CONSTRAINT fk_exploracao_propriedade
        FOREIGN KEY (fk_propriedade_id_propriedade)
        REFERENCES propriedade (id_propriedade)
        ON DELETE RESTRICT,

    CONSTRAINT fk_exploracao_atividade
        FOREIGN KEY (fk_atividade_rural_id_atividade)
        REFERENCES atividade_rural (id_atividade)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. DOCUMENTO
CREATE TABLE documento (
    id_documento BIGINT AUTO_INCREMENT PRIMARY KEY,
    tipo_documento VARCHAR(255) NOT NULL,
    numero_referencia VARCHAR(255),
    data_validade DATE,
    situacao VARCHAR(255),
    arquivo_referencia TEXT,
    fk_produtor_id_produtor BIGINT NOT NULL,

    CONSTRAINT fk_documento_produtor
        FOREIGN KEY (fk_produtor_id_produtor)
        REFERENCES produtor (id_produtor)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 6. FINALIDADE DE CREDITO
CREATE TABLE finalidade_credito (
    id_finalidade BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome_finalidade VARCHAR(255) NOT NULL,
    descricao TEXT
) ENGINE=InnoDB;

-- 7. SOLICITACAO
CREATE TABLE solicitacao (
    id_solicitacao BIGINT AUTO_INCREMENT PRIMARY KEY,
    valor_pretendido DECIMAL(18,2) NOT NULL,
    objetivo_informado VARCHAR(255),
    data_solicitacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status_solicitacao VARCHAR(255) NOT NULL,
    fk_produtor_id_produtor BIGINT NOT NULL,
    fk_finalidade_credito_id_finalidade BIGINT NOT NULL,

    CONSTRAINT fk_solicitacao_produtor
        FOREIGN KEY (fk_produtor_id_produtor)
        REFERENCES produtor (id_produtor)
        ON DELETE RESTRICT,

    CONSTRAINT fk_solicitacao_finalidade
        FOREIGN KEY (fk_finalidade_credito_id_finalidade)
        REFERENCES finalidade_credito (id_finalidade)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 8. INSTITUICAO
CREATE TABLE instituicao (
    id_instituicao BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome_instituicao VARCHAR(255) NOT NULL,
    tipo_instituicao VARCHAR(255),
    cnpj VARCHAR(18),
    site_oficial VARCHAR(255),

    CONSTRAINT uq_instituicao_cnpj
        UNIQUE (cnpj)
) ENGINE=InnoDB;

-- 9. PROGRAMA
CREATE TABLE programa (
    id_programa BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome_programa VARCHAR(255) NOT NULL,
    esfera VARCHAR(255),
    descricao TEXT
) ENGINE=InnoDB;

-- 10. LINHA DE CREDITO
CREATE TABLE linha_credito (
    id_linha BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome_linha VARCHAR(255) NOT NULL,
    natureza_credito VARCHAR(255),
    publico_alvo VARCHAR(255),
    situacao VARCHAR(255),
    vigencia_inicio DATE,
    vigencia_fim DATE,
    fk_finalidade_credito_id_finalidade BIGINT NOT NULL,
    fk_programa_id_programa BIGINT,

    CONSTRAINT fk_linha_finalidade
        FOREIGN KEY (fk_finalidade_credito_id_finalidade)
        REFERENCES finalidade_credito (id_finalidade)
        ON DELETE RESTRICT,

    CONSTRAINT fk_linha_programa
        FOREIGN KEY (fk_programa_id_programa)
        REFERENCES programa (id_programa)
        ON DELETE SET NULL
) ENGINE=InnoDB;

-- 11. CONDICAO FINANCEIRA
CREATE TABLE condicao_financeira (
    id_condicao BIGINT AUTO_INCREMENT PRIMARY KEY,
    taxa_juros_aa DECIMAL(9,4),
    limite_minimo DECIMAL(18,2),
    limite_maximo DECIMAL(18,2),
    prazo_max_meses INT,
    carencia_max_meses INT,
    inicio_vigencia DATE,
    fim_vigencia DATE
) ENGINE=InnoDB;

-- 12. OFERTA DE CREDITO
CREATE TABLE oferta_credito (
    id_oferta BIGINT AUTO_INCREMENT PRIMARY KEY,
    canal_contratacao VARCHAR(255),
    status_oferta VARCHAR(255),
    data_atualizacao DATE,
    fk_linha_credito_id_linha BIGINT NOT NULL,
    fk_instituicao_id_instituicao BIGINT NOT NULL,
    fk_condicao_financeira_id_condicao BIGINT,

    CONSTRAINT fk_oferta_linha
        FOREIGN KEY (fk_linha_credito_id_linha)
        REFERENCES linha_credito (id_linha)
        ON DELETE RESTRICT,

    CONSTRAINT fk_oferta_instituicao
        FOREIGN KEY (fk_instituicao_id_instituicao)
        REFERENCES instituicao (id_instituicao)
        ON DELETE RESTRICT,

    CONSTRAINT fk_oferta_condicao
        FOREIGN KEY (fk_condicao_financeira_id_condicao)
        REFERENCES condicao_financeira (id_condicao)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 13. CRITERIO
CREATE TABLE criterio (
    id_criterio BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome_criterio VARCHAR(255) NOT NULL,
    tipo_dado VARCHAR(255) NOT NULL,
    unidade_medida VARCHAR(255)
) ENGINE=InnoDB;

-- 14. FONTE DE REFERENCIA
CREATE TABLE fonte_referencia (
    id_fonte BIGINT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    entidade_emissora VARCHAR(255),
    tipo_fonte VARCHAR(255),
    url_referencia TEXT,
    data_publicacao DATE
) ENGINE=InnoDB;

-- 15. REQUISITO DA LINHA
CREATE TABLE requisito_linha (
    id_requisito BIGINT AUTO_INCREMENT PRIMARY KEY,
    operador VARCHAR(255),
    valor_exigido VARCHAR(255),
    obrigatorio BOOLEAN NOT NULL DEFAULT TRUE,
    orientacao TEXT,
    inicio_vigencia DATE,
    fim_vigencia DATE,
    fk_linha_credito_id_linha BIGINT NOT NULL,
    fk_criterio_id_criterio BIGINT NOT NULL,
    fk_fonte_referencia_id_fonte BIGINT,

    CONSTRAINT fk_requisito_linha
        FOREIGN KEY (fk_linha_credito_id_linha)
        REFERENCES linha_credito (id_linha)
        ON DELETE RESTRICT,

    CONSTRAINT fk_requisito_criterio
        FOREIGN KEY (fk_criterio_id_criterio)
        REFERENCES criterio (id_criterio)
        ON DELETE RESTRICT,

    CONSTRAINT fk_requisito_fonte
        FOREIGN KEY (fk_fonte_referencia_id_fonte)
        REFERENCES fonte_referencia (id_fonte)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 16. USUARIO
CREATE TABLE usuario (
    id_usuario BIGINT AUTO_INCREMENT PRIMARY KEY,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    senha_hash VARCHAR(255) NOT NULL,
    nome VARCHAR(255) NOT NULL,
    status_conta VARCHAR(20) NOT NULL DEFAULT 'ATIVA',
    email VARCHAR(255) NOT NULL,

    CONSTRAINT uq_usuario_email
        UNIQUE (email)
) ENGINE=InnoDB;

-- 17. ANALISE RESULTADO
CREATE TABLE analise_resultado (
    id_analise BIGINT AUTO_INCREMENT PRIMARY KEY,
    data_analise DATE NOT NULL,
    versao_regras TEXT,
    status_analise VARCHAR(255),
    fk_solicitacao_id_solicitacao BIGINT NOT NULL,
    classificacao VARCHAR(255),
    justificativa TEXT,
    pendencias VARCHAR(255),
    data_resultado DATE,
    fk_oferta_credito_id_oferta BIGINT NOT NULL,
    fk_usuario_id_usuario BIGINT,

    CONSTRAINT fk_analise_solicitacao
        FOREIGN KEY (fk_solicitacao_id_solicitacao)
        REFERENCES solicitacao (id_solicitacao)
        ON DELETE RESTRICT,

    CONSTRAINT fk_analise_oferta
        FOREIGN KEY (fk_oferta_credito_id_oferta)
        REFERENCES oferta_credito (id_oferta)
        ON DELETE RESTRICT,

    CONSTRAINT fk_analise_usuario
        FOREIGN KEY (fk_usuario_id_usuario)
        REFERENCES usuario (id_usuario)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 18. VERIFICACAO REQUISITO
CREATE TABLE verificacao_requisito (
    id_verificacao BIGINT AUTO_INCREMENT PRIMARY KEY,
    valor_observado VARCHAR(255),
    situacao_atendimento VARCHAR(255),
    justificativa VARCHAR(255),
    fk_analise_resultado_id_analise BIGINT NOT NULL,
    fk_requisito_linha_id_requisito BIGINT NOT NULL,

    CONSTRAINT uq_verificacao_analise_requisito
        UNIQUE (
            fk_analise_resultado_id_analise,
            fk_requisito_linha_id_requisito
        ),

    CONSTRAINT fk_verificacao_analise
        FOREIGN KEY (fk_analise_resultado_id_analise)
        REFERENCES analise_resultado (id_analise)
        ON DELETE RESTRICT,

    CONSTRAINT fk_verificacao_requisito
        FOREIGN KEY (fk_requisito_linha_id_requisito)
        REFERENCES requisito_linha (id_requisito)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 19. SIMULACAO
CREATE TABLE simulacao (
    id_simulacao BIGINT AUTO_INCREMENT PRIMARY KEY,
    valor_financiado DECIMAL(18,2) NOT NULL,
    taxa_adotada DECIMAL(9,4) NOT NULL,
    prazo_meses INT NOT NULL,
    carencia_meses INT NOT NULL DEFAULT 0,
    valor_estimado DECIMAL(18,2),
    fk_analise_resultado_id_analise BIGINT NOT NULL,

    CONSTRAINT fk_simulacao_analise
        FOREIGN KEY (fk_analise_resultado_id_analise)
        REFERENCES analise_resultado (id_analise)
        ON DELETE RESTRICT
) ENGINE=InnoDB;
