
const db = require("../config/database");
const { analisarOfertas } = require("../services/CompatibilidadeService");

function obterFontes(requisitos) {
    const fontes = new Map();

    for (const requisito of requisitos || []) {
        if (requisito.id_fonte) {
            fontes.set(Number(requisito.id_fonte), {
                id_fonte: requisito.id_fonte,
                titulo: requisito.titulo_fonte,
                entidade_emissora: requisito.entidade_emissora,
                tipo_fonte: requisito.tipo_fonte,
                url_referencia: requisito.url_referencia,
                data_publicacao: requisito.data_publicacao
            });
        }
    }

    return [...fontes.values()];
}


async function getAnalises(req, res) {
    const idUsuario = Number(req.query.id_usuario);

    if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) {
        return res.status(400).json({
            mensagem: "ID de usuário inválido"
        });
    }

    try {
        const [registros] = await db.execute(
            `SELECT
                s.id_solicitacao,
                s.data_solicitacao,
                s.status_solicitacao,
                s.valor_pretendido,
                p.nome_razao_social AS produtor,
                ar.id_analise,
                ar.data_analise,
                ar.data_resultado,
                ar.classificacao,
                ar.status_analise,
                ar.justificativa,
                ar.pendencias,
                o.id_oferta,
                o.canal_contratacao,
                l.nome_linha,
                l.vigencia_inicio,
                l.vigencia_fim,
                i.id_instituicao,
                i.nome_instituicao,
                cf.taxa_juros_aa,
                cf.limite_minimo,
                cf.limite_maximo,
                cf.prazo_max_meses,
                cf.carencia_max_meses,
                cf.inicio_vigencia,
                cf.fim_vigencia
             FROM analise_resultado ar
             INNER JOIN solicitacao s
                ON s.id_solicitacao =
                   ar.fk_solicitacao_id_solicitacao
             INNER JOIN produtor p
                ON p.id_produtor = s.fk_produtor_id_produtor
             INNER JOIN oferta_credito o
                ON o.id_oferta = ar.fk_oferta_credito_id_oferta
             INNER JOIN linha_credito l
                ON l.id_linha = o.fk_linha_credito_id_linha
             INNER JOIN instituicao i
                ON i.id_instituicao =
                   o.fk_instituicao_id_instituicao
                 LEFT JOIN condicao_financeira cf
                     ON cf.id_condicao =
                         o.fk_condicao_financeira_id_condicao
             WHERE ar.fk_usuario_id_usuario = ?
             ORDER BY
                s.data_solicitacao DESC,
                s.id_solicitacao DESC,
                ar.id_analise ASC`,
            [idUsuario]
        );

        const analisesPorSolicitacao = new Map();
        const resultadosPorAnalise = new Map();

        for (const registro of registros) {
            let analise = analisesPorSolicitacao.get(
                registro.id_solicitacao
            );

            if (!analise) {
                analise = {
                    id_solicitacao: registro.id_solicitacao,
                    data_analise: registro.data_analise,
                    status_solicitacao: registro.status_solicitacao,
                    produtor: registro.produtor,
                    valor_pretendido: registro.valor_pretendido,
                    resumo: {
                        compativeis: 0,
                        potenciais: 0,
                        incompativeis: 0,
                        insuficientes: 0
                    },
                    resultados: []
                };

                analisesPorSolicitacao.set(
                    registro.id_solicitacao,
                    analise
                );
            }

            const resultado = {
                id_analise: registro.id_analise,
                id_oferta: registro.id_oferta,
                id_instituicao: registro.id_instituicao,
                nome_instituicao: registro.nome_instituicao,
                nome_linha: registro.nome_linha,
                canal_contratacao: registro.canal_contratacao,
                vigencia_inicio: registro.vigencia_inicio,
                vigencia_fim: registro.vigencia_fim,
                taxa_juros_aa: registro.taxa_juros_aa,
                limite_minimo: registro.limite_minimo,
                limite_maximo: registro.limite_maximo,
                prazo_max_meses: registro.prazo_max_meses,
                carencia_max_meses: registro.carencia_max_meses,
                inicio_vigencia: registro.inicio_vigencia,
                fim_vigencia: registro.fim_vigencia,
                dados_cadastro_atual: true,
                data_resultado: registro.data_resultado,
                classificacao: registro.classificacao,
                status_analise: registro.status_analise,
                justificativa: registro.justificativa,
                pendencias: registro.pendencias,
                fontes: [],
                verificacoes: []
            };

            analise.resultados.push(resultado);
            resultadosPorAnalise.set(Number(registro.id_analise), resultado);

            if (registro.classificacao === "COMPATIVEL") {
                analise.resumo.compativeis++;
            } else if (
                registro.classificacao === "POTENCIALMENTE_COMPATIVEL"
            ) {
                analise.resumo.potenciais++;
            } else if (
                registro.classificacao === "INCOMPATIVEL"
            ) {
                analise.resumo.incompativeis++;
            } else {
                analise.resumo.insuficientes++;
            }
        }

        const idsAnalises = registros.map(registro =>
            Number(registro.id_analise)
        );

        if (idsAnalises.length > 0) {
            const parametros = idsAnalises.map(() => "?").join(", ");
            const [fontesHistorico] = await db.execute(
                `SELECT
                    ar.id_analise,
                    fr.id_fonte,
                    fr.titulo AS titulo_fonte,
                    fr.entidade_emissora,
                    fr.tipo_fonte,
                    fr.url_referencia,
                    fr.data_publicacao
                 FROM analise_resultado ar
                 INNER JOIN oferta_credito o
                    ON o.id_oferta = ar.fk_oferta_credito_id_oferta
                 INNER JOIN requisito_linha r
                    ON r.fk_linha_credito_id_linha =
                       o.fk_linha_credito_id_linha
                 INNER JOIN fonte_referencia fr
                    ON fr.id_fonte = r.fk_fonte_referencia_id_fonte
                 WHERE ar.id_analise IN (${parametros})`,
                idsAnalises
            );

            for (const fonte of fontesHistorico) {
                const resultado = resultadosPorAnalise.get(
                    Number(fonte.id_analise)
                );

                if (
                    resultado &&
                    !resultado.fontes.some(item =>
                        Number(item.id_fonte) === Number(fonte.id_fonte)
                    )
                ) {
                    resultado.fontes.push({
                        id_fonte: fonte.id_fonte,
                        titulo: fonte.titulo_fonte,
                        entidade_emissora: fonte.entidade_emissora,
                        tipo_fonte: fonte.tipo_fonte,
                        url_referencia: fonte.url_referencia,
                        data_publicacao: fonte.data_publicacao
                    });
                }
            }

            const [verificacoes] = await db.execute(
                `SELECT
                    vr.fk_analise_resultado_id_analise AS id_analise,
                    vr.valor_observado,
                    vr.situacao_atendimento,
                    vr.justificativa,
                    r.operador,
                    r.valor_exigido,
                    r.obrigatorio,
                    c.nome_criterio
                 FROM verificacao_requisito vr
                 INNER JOIN requisito_linha r
                    ON r.id_requisito =
                       vr.fk_requisito_linha_id_requisito
                 INNER JOIN criterio c
                    ON c.id_criterio = r.fk_criterio_id_criterio
                 WHERE vr.fk_analise_resultado_id_analise IN (${parametros})
                 ORDER BY vr.fk_analise_resultado_id_analise,
                    r.id_requisito`,
                idsAnalises
            );

            for (const verificacao of verificacoes) {
                const resultado = resultadosPorAnalise.get(
                    Number(verificacao.id_analise)
                );

                if (resultado) {
                    resultado.verificacoes.push({
                        nome_criterio: verificacao.nome_criterio,
                        situacao: verificacao.situacao_atendimento,
                        observado: verificacao.valor_observado,
                        operador: verificacao.operador,
                        valor_exigido: verificacao.valor_exigido,
                        obrigatorio: verificacao.obrigatorio,
                        justificativa: verificacao.justificativa
                    });
                }
            }
        }

        return res.status(200).json([
            ...analisesPorSolicitacao.values()
        ]);

    } catch (erro) {
        console.error("Erro ao buscar análises:", erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar análises"
        });
    }
}


async function executarAnalise(req, res) {
    const { id_usuario, dados } = req.body || {};

    if (!id_usuario || !dados || typeof dados !== "object") {
        return res.status(400).json({
            mensagem: "Usuário ou dados da análise não informados."
        });
    }

    if (
        !dados.nome ||
        !dados.cpfCnpj ||
        !dados.tipoPessoa ||
        !dados.propriedade ||
        !dados.municipio ||
        !dados.ufPropriedade ||
        !(dados.atividade || dados.cultura) ||
        !dados.finalidade ||
        !dados.valorPretendido ||
        !dados.prazoDesejado ||
        dados.carencia === "" ||
        dados.carencia == null
    ) {
        return res.status(400).json({
            mensagem: "Preencha os dados obrigatórios das etapas anteriores."
        });
    }

    const finalidadesPermitidas = [
        "CUSTEIO",
        "INVESTIMENTO",
        "COMERCIALIZACAO",
        "INDUSTRIALIZACAO"
    ];

    if (
        !finalidadesPermitidas.includes(dados.finalidade) ||
        !Number.isFinite(Number(dados.valorPretendido)) ||
        Number(dados.valorPretendido) <= 0 ||
        !Number.isInteger(Number(dados.prazoDesejado)) ||
        Number(dados.prazoDesejado) <= 0 ||
        !Number.isInteger(Number(dados.carencia)) ||
        Number(dados.carencia) < 0
    ) {
        return res.status(400).json({
            mensagem: "Finalidade ou condições solicitadas inválidas."
        });
    }

   
    const enquadramento = String(
        dados.enquadramento || ""
    ).trim().toUpperCase();

    const agricultorFamiliar = [
        "AGRICULTURA_FAMILIAR",
        "FAMILIAR"
    ].includes(enquadramento);

    const cafDapValido = agricultorFamiliar
        ? String(dados.cafDapValido ?? "").trim().toUpperCase()
        : "";


    if (
        agricultorFamiliar &&
        !["SIM", "NAO"].includes(cafDapValido)
    ) {
        return res.status(400).json({
            mensagem:
                "Informe se possui CAF/DAP válido antes de executar a análise."
        });
    }

    const conexao = await db.getConnection();

    try {
        await conexao.beginTransaction();


        const [usuarios] = await conexao.execute(
            "SELECT id_usuario FROM usuario WHERE id_usuario = ?",
            [id_usuario]
        );

        if (usuarios.length === 0) {
            throw new Error("Usuário não encontrado.");
        }

        const classificacoes = {
            AGRICULTURA_FAMILIAR: "FAMILIAR",
            MEDIO_PRODUTOR: "MEDIO",
            DEMAIS_PRODUTORES: "DEMAIS"
        };

        const classificacaoProdutor =
            classificacoes[enquadramento] ||
            (agricultorFamiliar ? "FAMILIAR" : null);

       
        let idProdutor;

        const [produtores] = await conexao.execute(
            `SELECT id_produtor
             FROM produtor
             WHERE cpf_cnpj = ?`,
            [dados.cpfCnpj]
        );

        if (produtores.length > 0) {
            idProdutor = produtores[0].id_produtor;
        } else {
            const [resultado] = await conexao.execute(
                `INSERT INTO produtor
                    (nome_razao_social, cpf_cnpj,
                     tipo_pessoa, classificacao)
                 VALUES (?, ?, ?, ?)`,
                [
                    dados.nome,
                    dados.cpfCnpj,
                    dados.tipoPessoa,
                    classificacaoProdutor
                ]
            );

            idProdutor = resultado.insertId;
        }

    
        const [resultadoPropriedade] = await conexao.execute(
            `INSERT INTO propriedade
                (denominacao, municipio, uf,
                 area_total_ha, situacao_posse)
             VALUES (?, ?, ?, ?, ?)`,
            [
                dados.propriedade,
                dados.municipio,
                dados.ufPropriedade,
                dados.areaTotal === ""
                    ? null
                    : Number(dados.areaTotal),
                dados.situacaoPosse || null
            ]
        );

        const idPropriedade = resultadoPropriedade.insertId;

   
        const nomeAtividade = dados.atividade || dados.cultura;

        let idAtividade;

        const [atividades] = await conexao.execute(
            `SELECT id_atividade
             FROM atividade_rural
             WHERE nome_atividade = ?
             LIMIT 1`,
            [nomeAtividade]
        );

        if (atividades.length > 0) {
            idAtividade = atividades[0].id_atividade;
        } else {
            const [resultado] = await conexao.execute(
                `INSERT INTO atividade_rural
                    (nome_atividade)
                 VALUES (?)`,
                [nomeAtividade]
            );

            idAtividade = resultado.insertId;
        }

  
        const [exploracoes] = await conexao.execute(
            `SELECT id_exploracao
             FROM exploracao_rural
             WHERE fk_produtor_id_produtor = ?
               AND fk_propriedade_id_propriedade = ?
               AND fk_atividade_rural_id_atividade = ?`,
            [
                idProdutor,
                idPropriedade,
                idAtividade
            ]
        );

        if (exploracoes.length === 0) {
            await conexao.execute(
                `INSERT INTO exploracao_rural
                    (fk_produtor_id_produtor,
                     fk_propriedade_id_propriedade,
                     fk_atividade_rural_id_atividade)
                 VALUES (?, ?, ?)`,
                [
                    idProdutor,
                    idPropriedade,
                    idAtividade
                ]
            );
        }


        let idFinalidade;

        const [finalidades] = await conexao.execute(
            `SELECT id_finalidade
             FROM finalidade_credito
             WHERE UPPER(nome_finalidade) = ?
             LIMIT 1`,
            [dados.finalidade]
        );

        if (finalidades.length > 0) {
            idFinalidade = finalidades[0].id_finalidade;
        } else {
            const [resultado] = await conexao.execute(
                `INSERT INTO finalidade_credito
                    (nome_finalidade)
                 VALUES (?)`,
                [dados.finalidade]
            );

            idFinalidade = resultado.insertId;
        }

 
        const [resultadoSolicitacao] = await conexao.execute(
            `INSERT INTO solicitacao
                (valor_pretendido,
                 objetivo_informado,
                 status_solicitacao,
                 fk_produtor_id_produtor,
                 fk_finalidade_credito_id_finalidade)
             VALUES (?, ?, ?, ?, ?)`,
            [
                Number(dados.valorPretendido),
                dados.objetivo || null,
                "EM_ANALISE",
                idProdutor,
                idFinalidade
            ]
        );

        const idSolicitacao = resultadoSolicitacao.insertId;

      
        const [ofertas] = await conexao.execute(
            `SELECT
                o.id_oferta,
                o.status_oferta,
                o.canal_contratacao,
                l.id_linha,
                l.nome_linha,
                l.situacao AS situacao_linha,
                l.vigencia_inicio,
                l.vigencia_fim,
                i.nome_instituicao,
                cf.id_condicao,
                cf.taxa_juros_aa,
                cf.limite_minimo,
                cf.limite_maximo,
                cf.prazo_max_meses,
                cf.carencia_max_meses,
                cf.inicio_vigencia,
                cf.fim_vigencia
             FROM oferta_credito o
             INNER JOIN linha_credito l
                ON l.id_linha =
                   o.fk_linha_credito_id_linha
             INNER JOIN finalidade_credito f
                ON f.id_finalidade =
                   l.fk_finalidade_credito_id_finalidade
             INNER JOIN instituicao i
                ON i.id_instituicao =
                   o.fk_instituicao_id_instituicao
             LEFT JOIN condicao_financeira cf
                ON cf.id_condicao =
                   o.fk_condicao_financeira_id_condicao
             WHERE UPPER(f.nome_finalidade) = ?
             ORDER BY l.nome_linha`,
            [dados.finalidade]
        );

       
        const ofertasComRequisitos = [];

      
        const idsRequisitosCafDap = new Set();

        for (const oferta of ofertas) {
            const [requisitos] = await conexao.execute(
                `SELECT
                    r.id_requisito,
                    r.operador,
                    r.valor_exigido,
                    r.obrigatorio,
                          r.orientacao,
                          r.inicio_vigencia,
                          r.fim_vigencia,
                          c.nome_criterio,
                          fr.id_fonte,
                          fr.titulo AS titulo_fonte,
                          fr.entidade_emissora,
                          fr.tipo_fonte,
                          fr.url_referencia,
                          fr.data_publicacao
                 FROM requisito_linha r
                 INNER JOIN criterio c
                    ON c.id_criterio =
                       r.fk_criterio_id_criterio
                      LEFT JOIN fonte_referencia fr
                          ON fr.id_fonte =
                              r.fk_fonte_referencia_id_fonte
                 WHERE r.fk_linha_credito_id_linha = ?
                   AND (
                       r.inicio_vigencia IS NULL
                       OR r.inicio_vigencia <= CURDATE()
                   )
                   AND (
                       r.fim_vigencia IS NULL
                       OR r.fim_vigencia >= CURDATE()
                   )`,
                [oferta.id_linha]
            );

            for (const requisito of requisitos) {
                const codigo = String(
                    requisito.nome_criterio || ""
                )
                    .trim()
                    .toUpperCase()
                    .replace(/[\s-]+/g, "_");

                if (codigo === "CAF_DAP_VALIDO") {
                    idsRequisitosCafDap.add(
                        Number(requisito.id_requisito)
                    );
                }
            }

            ofertasComRequisitos.push({
                oferta,
                requisitos
            });
        }


        const { resultados: avaliacoes, resumo } = analisarOfertas(
            ofertasComRequisitos,
            {
                ...dados,
                enquadramento: agricultorFamiliar
                    ? "AGRICULTURA_FAMILIAR"
                    : enquadramento,
                cafDapValido
            }
        );

        const resultados = [];

  
        for (const { oferta, avaliacao } of avaliacoes) {

    
            const pendenciasPersistidas = avaliacao.pendencias
                .filter(mensagem =>
                    !/\bCAF\b|\bDAP\b|CAF_DAP/i.test(
                        String(mensagem)
                    )
                )
                .join("; ")
                .slice(0, 255);

            const [resultadoAnalise] = await conexao.execute(
                `INSERT INTO analise_resultado
                    (data_analise,
                     versao_regras,
                     status_analise,
                     fk_solicitacao_id_solicitacao,
                     classificacao,
                     justificativa,
                     pendencias,
                     data_resultado,
                     fk_oferta_credito_id_oferta,
                     fk_usuario_id_usuario)
                 VALUES
                    (CURDATE(), ?, ?, ?, ?, ?, ?,
                     CURDATE(), ?, ?)`,
                [
                    "AGRODATA_MVP_1",
                    "CONCLUIDA",
                    idSolicitacao,
                    avaliacao.classificacao,
                    avaliacao.justificativa,
                    pendenciasPersistidas,
                    oferta.id_oferta,
                    id_usuario
                ]
            );

 
            for (const verificacao of avaliacao.verificacoes) {

                if (
                    verificacao.transitoria ||
                    idsRequisitosCafDap.has(
                        Number(verificacao.id_requisito)
                    )
                ) {
                    continue;
                }

                await conexao.execute(
                    `INSERT INTO verificacao_requisito
                        (valor_observado,
                         situacao_atendimento,
                         justificativa,
                         fk_analise_resultado_id_analise,
                         fk_requisito_linha_id_requisito)
                     VALUES (?, ?, ?, ?, ?)`,
                    [
                        String(verificacao.observado).slice(0, 255),
                        verificacao.situacao,
                        String(verificacao.justificativa).slice(0, 255),
                        resultadoAnalise.insertId,
                        verificacao.id_requisito
                    ]
                );
            }

           
            resultados.push({
                id_analise: resultadoAnalise.insertId,
                id_oferta: oferta.id_oferta,
                nome_linha: oferta.nome_linha,
                nome_instituicao: oferta.nome_instituicao,
                canal_contratacao: oferta.canal_contratacao,
                vigencia_inicio: oferta.vigencia_inicio,
                vigencia_fim: oferta.vigencia_fim,
                taxa_juros_aa: oferta.taxa_juros_aa,
                limite_minimo: oferta.limite_minimo,
                limite_maximo: oferta.limite_maximo,
                prazo_max_meses: oferta.prazo_max_meses,
                carencia_max_meses: oferta.carencia_max_meses,
                inicio_vigencia: oferta.inicio_vigencia,
                fim_vigencia: oferta.fim_vigencia,
                classificacao: avaliacao.classificacao,
                justificativa: avaliacao.justificativa,
                pendencias: avaliacao.pendencias,
                fontes: obterFontes(requisitos),
                verificacoes: avaliacao.verificacoes
            });
        }

  
        await conexao.execute(
            `UPDATE solicitacao
             SET status_solicitacao = ?
             WHERE id_solicitacao = ?`,
            [
                ofertas.length > 0 ? "ANALISADA" : "SEM_OFERTAS",
                idSolicitacao
            ]
        );

        await conexao.commit();

        return res.status(201).json({
            mensagem: "Análise registrada e processada.",
            id_solicitacao: idSolicitacao,
            resumo,
            resultados
        });

    } catch (erro) {
        await conexao.rollback();

        console.error("Erro ao executar análise:", erro);

        return res.status(500).json({
            mensagem: "Não foi possível salvar e processar a análise."
        });

    } finally {
        conexao.release();
    }
}

module.exports = {
    getAnalises,
    executarAnalise
};
