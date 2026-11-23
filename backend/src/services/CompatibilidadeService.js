
function normalizar(valor) {
    return String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toUpperCase();
}

function codigoCriterio(nome) {
    return normalizar(nome).replace(/[\s-]+/g, "_");
}

const nomesCriterios = {
    TIPO_PESSOA: "tipo de pessoa",
    CLASSIFICACAO: "enquadramento do produtor",
    UF_PROPRIEDADE: "estado da propriedade rural",
    UF_DOMICILIO: "estado de domicílio",
    UF_NECESSIDADE: "estado onde o recurso será utilizado",
    ATIVIDADE_RURAL: "atividade rural",
    CULTURA: "cultura agrícola",
    AREA_TOTAL_HA: "área total da propriedade",
    AREA_EXPLORADA_HA: "área explorada",
    VALOR_PRETENDIDO: "valor solicitado",
    FINALIDADE: "finalidade do financiamento",
    FINALIDADE_CREDITO: "finalidade do financiamento"
};

// O requisito CAF/DAP usa apenas uma declaração temporária.
const criteriosTransitorios = new Set([
    "CAF_DAP_VALIDO"
]);

function obterCamposPerfil(dados) {
    return {
        TIPO_PESSOA: dados.tipoPessoa,
        CLASSIFICACAO: dados.enquadramento,
        UF_PROPRIEDADE: dados.ufPropriedade,
        UF_DOMICILIO: dados.ufDomicilio,
        UF_NECESSIDADE: dados.estado,
        ATIVIDADE_RURAL: dados.atividade || dados.cultura,
        CULTURA: dados.cultura || dados.atividade,
        AREA_TOTAL_HA: dados.areaTotal,
        AREA_EXPLORADA_HA: dados.areaExplorada,
        VALOR_PRETENDIDO: dados.valorPretendido,
        FINALIDADE: dados.finalidade,
        FINALIDADE_CREDITO: dados.finalidade
    };
}

function normalizarClassificacao(valor) {
    const texto = codigoCriterio(valor);

    if ([
        "AGRICULTURA_FAMILIAR",
        "AGRICULTOR_FAMILIAR",
        "FAMILIAR"
    ].includes(texto)) {
        return "FAMILIAR";
    }

    if ([
        "MEDIO_PRODUTOR",
        "MEDIO",
        "MEDIO_PRODUTOR_RURAL"
    ].includes(texto)) {
        return "MEDIO";
    }

    if ([
        "DEMAIS_PRODUTORES",
        "DEMAIS",
        "DEMAIS_PRODUTOR"
    ].includes(texto)) {
        return "DEMAIS";
    }

    return texto;
}

// Avalia a declaração CAF/DAP sem verificar documentos.
function avaliarDeclaracaoCafDap(dados) {
    const resposta =
        dados.enquadramento === "AGRICULTURA_FAMILIAR"
            ? dados.cafDapValido
            : "";

    if (resposta === "SIM") {
        return {
            situacao: "ATENDE",
            observado: "Não armazenado",
            transitoria: true,
            justificativa:
                "O produtor declarou possuir CAF/DAP válido. " +
                "A confirmação cabe à instituição financeira."
        };
    }

    if (resposta === "NAO") {
        return {
            situacao: "NAO_ATENDE",
            observado: "Não armazenado",
            transitoria: true,
            justificativa:
                "A exigência de CAF/DAP não foi atendida " +
                "segundo a declaração do produtor."
        };
    }

    return {
        situacao: "NAO_VERIFICADO",
        observado: "Não armazenado",
        transitoria: true,
        justificativa:
            "Não foi possível determinar se o produtor " +
            "possui CAF/DAP válido."
    };
}

function avaliarRequisito(requisito, dados) {
    const campo = codigoCriterio(requisito.nome_criterio);

    // Tratamento específico do CAF/DAP.
    if (criteriosTransitorios.has(campo)) {
        return avaliarDeclaracaoCafDap(dados);
    }

    const observado = obterCamposPerfil(dados)[campo];
    const descricao = nomesCriterios[campo];
    const exigido = requisito.valor_exigido;
    const operador = normalizar(requisito.operador);

    if (
        observado === undefined ||
        observado === null ||
        observado === ""
    ) {
        return {
            situacao: "NAO_VERIFICADO",
            observado: "Não informado",
            justificativa:
                `Não foi possível verificar ${descricao}, ` +
                "pois a informação não foi fornecida."
        };
    }

    const comparar = campo === "CLASSIFICACAO"
        ? normalizarClassificacao
        : normalizar;

    let atende = null;

    if (["=", "==", "!="].includes(operador)) {
        atende = comparar(observado) === comparar(exigido);

        if (operador === "!=") {
            atende = !atende;
        }

    } else if (operador === "IN") {
        atende = String(exigido)
            .split(/[,;]/)
            .some(valor =>
                comparar(valor) === comparar(observado)
            );

    } else if ([">", ">=", "<", "<="].includes(operador)) {
        const numero = Number(observado);
        const limite = Number(exigido);

        if (
            Number.isFinite(numero) &&
            Number.isFinite(limite)
        ) {
            if (operador === ">") atende = numero > limite;
            if (operador === ">=") atende = numero >= limite;
            if (operador === "<") atende = numero < limite;
            if (operador === "<=") atende = numero <= limite;
        }
    }

    if (atende === null) {
        return {
            situacao: "NAO_VERIFICADO",
            observado: String(observado),
            justificativa:
                `Não foi possível verificar ${descricao} ` +
                "devido à configuração do critério."
        };
    }

    return {
        situacao: atende ? "ATENDE" : "NAO_ATENDE",
        observado: String(observado),
        justificativa: atende
            ? `O critério de ${descricao} foi atendido.`
            : campo === "CLASSIFICACAO"
                ? "O enquadramento declarado não corresponde " +
                  "ao exigido por esta linha de crédito."
                : `A informação sobre ${descricao} não atende ` +
                  "à exigência desta linha de crédito."
    };
}

function analisarOferta(oferta, requisitos, dados) {
    const pendencias = [];
    const impedimentos = [];
    const verificacoes = [];

    let informacoesInsuficientes = false;

    const valor = Number(dados.valorPretendido);
    const prazoMeses = Number(dados.prazoDesejado) * 12;
    const carenciaMeses = Number(dados.carencia) * 12;

    // Avaliação das condições financeiras.
    if (!oferta.id_condicao) {
        informacoesInsuficientes = true;

        pendencias.push(
            "Esta oferta não possui condições financeiras " +
            "cadastradas para avaliação completa."
        );

    } else {
        if (
            oferta.limite_minimo != null &&
            valor < Number(oferta.limite_minimo)
        ) {
            impedimentos.push(
                "Valor inferior ao limite mínimo da oferta."
            );
        }

        if (
            oferta.limite_maximo != null &&
            valor > Number(oferta.limite_maximo)
        ) {
            impedimentos.push(
                "Valor superior ao limite máximo da oferta."
            );
        }

        if (
            oferta.prazo_max_meses != null &&
            prazoMeses > Number(oferta.prazo_max_meses)
        ) {
            impedimentos.push(
                "Prazo solicitado acima do permitido."
            );
        }

        if (
            oferta.carencia_max_meses != null &&
            carenciaMeses > Number(oferta.carencia_max_meses)
        ) {
            impedimentos.push(
                "Carência solicitada acima do permitido."
            );
        }
    }

    // Verificação da vigência.
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    if (
        oferta.vigencia_inicio &&
        new Date(oferta.vigencia_inicio) > hoje
    ) {
        impedimentos.push(
            "A linha ainda não está vigente."
        );
    }

    if (
        oferta.vigencia_fim &&
        new Date(oferta.vigencia_fim) < hoje
    ) {
        impedimentos.push(
            "A vigência da linha terminou."
        );
    }

    if (
        oferta.inicio_vigencia &&
        new Date(oferta.inicio_vigencia) > hoje
    ) {
        impedimentos.push(
            "As condições financeiras ainda não estão vigentes."
        );
    }

    if (
        oferta.fim_vigencia &&
        new Date(oferta.fim_vigencia) < hoje
    ) {
        impedimentos.push(
            "As condições financeiras estão vencidas."
        );
    }

    // Situação da oferta.
    if (
        ["INATIVA", "INATIVO", "SUSPENSA", "SUSPENSO"].includes(
            normalizar(oferta.status_oferta)
        )
    ) {
        impedimentos.push(
            "Oferta indisponível para contratação."
        );
    }

    // Situação da linha de crédito.
    if (
        ["INATIVA", "INATIVO", "SUSPENSA", "SUSPENSO"].includes(
            normalizar(oferta.situacao_linha)
        )
    ) {
        impedimentos.push(
            "Linha de crédito inativa."
        );
    }

    // Seleciona apenas critérios compatíveis com os dados
    // utilizados na análise de perfil.
    const camposPerfil = obterCamposPerfil(dados);

    const requisitosConsiderados = (requisitos || []).filter(
        requisito => {
            const codigo = codigoCriterio(requisito.nome_criterio);

            return (
                Object.prototype.hasOwnProperty.call(
                    camposPerfil,
                    codigo
                ) ||
                (
                    criteriosTransitorios.has(codigo) &&
                    dados.enquadramento === "AGRICULTURA_FAMILIAR"
                )
            );
        }
    );

    if (requisitosConsiderados.length === 0) {
        pendencias.push(
            "Não há critérios de perfil cadastrados para " +
            "esta linha; a avaliação considerou apenas as " +
            "condições financeiras."
        );
    }

    // Avalia os requisitos aplicáveis.
    for (const requisito of requisitosConsiderados) {
        const verificacao = avaliarRequisito(
            requisito,
            dados
        );

        // A declaração CAF/DAP participa da análise,
        // mas não gera registro em verificacao_requisito.
        if (!verificacao.transitoria) {
            verificacoes.push({
                id_requisito: requisito.id_requisito,
                ...verificacao
            });
        }

        if (verificacao.situacao === "NAO_ATENDE") {
            if (requisito.obrigatorio) {
                impedimentos.push(verificacao.justificativa);
            } else {
                pendencias.push(verificacao.justificativa);
            }

        } else if (verificacao.situacao === "NAO_VERIFICADO") {
            pendencias.push(verificacao.justificativa);

            if (requisito.obrigatorio) {
                informacoesInsuficientes = true;
            }
        }
    }

    // Classificação da oferta.
    let classificacao;

    if (impedimentos.length > 0) {
        classificacao = "INCOMPATIVEL";

    } else if (informacoesInsuficientes) {
        classificacao = "DADOS_INSUFICIENTES";

    } else if (pendencias.length > 0) {
        classificacao = "POTENCIALMENTE_COMPATIVEL";

    } else {
        classificacao = "COMPATIVEL";
    }

    const justificativas = {
        INCOMPATIVEL:
            "Esta oferta não atende a uma ou mais condições " +
            "declaradas. Consulte os motivos abaixo.",

        DADOS_INSUFICIENTES:
            "Não foi possível concluir a avaliação com os " +
            "dados informados.",

        POTENCIALMENTE_COMPATIVEL:
            "A oferta pode ser compatível, mas ainda há " +
            "informações declaradas a esclarecer.",

        COMPATIVEL:
            "Os requisitos cadastrados foram atendidos segundo " +
            "as informações declaradas. A aprovação cabe à " +
            "instituição financeira."
    };

    return {
        classificacao,
        pendencias: [...impedimentos, ...pendencias],
        verificacoes,
        justificativa: justificativas[classificacao]
    };
}

// Executa a análise de todas as ofertas.
function analisarOfertas(ofertasComRequisitos, dados) {
    const resultados = ofertasComRequisitos.map(
        ({ oferta, requisitos }) => ({
            oferta,
            avaliacao: analisarOferta(
                oferta,
                requisitos,
                dados
            )
        })
    );

    const resumo = {
        compativeis: 0,
        potenciais: 0,
        incompativeis: 0,
        insuficientes: 0
    };

    for (const { avaliacao } of resultados) {
        if (avaliacao.classificacao === "COMPATIVEL") {
            resumo.compativeis++;

        } else if (
            avaliacao.classificacao === "POTENCIALMENTE_COMPATIVEL"
        ) {
            resumo.potenciais++;

        } else if (
            avaliacao.classificacao === "INCOMPATIVEL"
        ) {
            resumo.incompativeis++;

        } else {
            resumo.insuficientes++;
        }
    }

    return {
        resultados,
        resumo
    };
}

module.exports = {
    analisarOferta,
    analisarOfertas
};
