/* ============================================================
   SUPABASE — camadas publicadas e login com Google

   As camadas (usina, fazendas, talhões) vêm do Supabase, projeto
   web_portal_database, pela função public.webgis_camada. Quem as
   prepara e publica é o geodb (rotina publicar_webgis); aqui só se lê.

   Login: Google (conta @bambuibioenergia.com), pelo Auth do
   Supabase, sem biblioteca extra. Sem login, tudo aparece menos o
   proprietário da fazenda; com login, o proprietário também.
   A restrição de domínio é garantida no Supabase (gancho de
   cadastro e função webgis_camada), não aqui.

   A chave publicável (publishable key) é pública por natureza:
   só permite o que as regras do banco deixam.
   ============================================================ */

import { SUPABASE } from "../config.js";

const CHAVE_SESSAO = "webgis.sessao";
const MARGEM_RENOVACAO_S = 60;

const agoraS = () => Math.floor(Date.now() / 1000);

const lerSessao = () => {
    try {
        return JSON.parse(window.localStorage.getItem(CHAVE_SESSAO)) || null;
    } catch (error) {
        return null;
    }
};

const gravarSessao = (sessao) => {
    if (sessao) {
        window.localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    } else {
        window.localStorage.removeItem(CHAVE_SESSAO);
    }
};

/* Conteúdo (payload) do token JWT, sem validar: só para mostrar o e-mail. Quem valida é o Supabase. */
const conteudoToken = (token) => {
    try {
        const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const texto = decodeURIComponent(Array.from(window.atob(base64),
            (c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`).join(""));
        return JSON.parse(texto);
    } catch (error) {
        return {};
    }
};


/*
   Volta do login: o Supabase devolve a sessão no fragmento da URL
   (#access_token=...&refresh_token=...&expires_in=...), ou o erro
   (#error_description=...), por exemplo quando o e-mail não é da
   empresa. Guarda a sessão e limpa a URL. Devolve a mensagem de
   erro, se houver.
*/
export function capturarRetornoDoLogin() {
    const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
    if (!hash || !/access_token=|error_description=|error=/.test(hash)) {
        return null;
    }

    const p = new URLSearchParams(hash);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);

    if (p.get("access_token")) {
        const expiraEm = Number(p.get("expires_at")) || agoraS() + (Number(p.get("expires_in")) || 3600);
        gravarSessao({
            access_token: p.get("access_token"),
            refresh_token: p.get("refresh_token"),
            expires_at: expiraEm
        });
        return null;
    }

    return p.get("error_description") || p.get("error") || "Não foi possível entrar.";
}


/* Sessão válida (renovada se estiver perto de expirar) ou null. */
export async function sessaoAtual() {
    const sessao = lerSessao();
    if (!sessao || !sessao.access_token) {
        return null;
    }
    if (sessao.expires_at - MARGEM_RENOVACAO_S > agoraS()) {
        return sessao;
    }
    if (!sessao.refresh_token) {
        gravarSessao(null);
        return null;
    }

    try {
        const resposta = await fetch(`${SUPABASE.url}/auth/v1/token?grant_type=refresh_token`, {
            method: "POST",
            headers: { apikey: SUPABASE.publishableKey, "Content-Type": "application/json" },
            body: JSON.stringify({ refresh_token: sessao.refresh_token })
        });
        if (!resposta.ok) {
            throw new Error(`HTTP ${resposta.status}`);
        }
        const nova = await resposta.json();
        const renovada = {
            access_token: nova.access_token,
            refresh_token: nova.refresh_token,
            expires_at: nova.expires_at || agoraS() + (nova.expires_in || 3600)
        };
        gravarSessao(renovada);
        return renovada;
    } catch (error) {
        /* Sem rede: segue sem login (as camadas vêm sem o proprietário). Token recusado: sai. */
        if (!navigator.onLine) {
            return null;
        }
        gravarSessao(null);
        return null;
    }
}

/* E-mail do usuário logado (do token), ou null. */
export async function usuarioAtual() {
    const sessao = await sessaoAtual();
    return sessao ? (conteudoToken(sessao.access_token).email || "conta Google") : null;
}

export function entrarComGoogle() {
    const volta = window.location.origin + window.location.pathname;
    const url = new URL(`${SUPABASE.url}/auth/v1/authorize`);
    url.searchParams.set("provider", "google");
    url.searchParams.set("redirect_to", volta);
    window.location.assign(url.href);
}

export async function sair() {
    const sessao = lerSessao();
    gravarSessao(null);
    if (sessao && sessao.access_token) {
        try {
            await fetch(`${SUPABASE.url}/auth/v1/logout`, {
                method: "POST",
                headers: { apikey: SUPABASE.publishableKey, Authorization: `Bearer ${sessao.access_token}` }
            });
        } catch (error) {
            /* Sem rede: a sessão local já foi apagada. */
        }
    }
}


/*
   Confirmação do servidor: a primeira camada que chega do Supabase diz
   se o token foi aceito como conta da empresa ("logado"). O cartão
   Conta espera por ela antes de mostrar "Conectado". null = sem resposta.
*/
let confirmar = () => {};
export const loginConfirmado = new Promise((resolve) => {
    confirmar = resolve;
    window.setTimeout(() => resolve(null), 20000);
});
export const registrarConfirmacao = (logado) => confirmar(Boolean(logado));


/* ---------------- camadas ---------------- */

/*
   Resposta HTTP da função webgis_camada (FeatureCollection com
   "publicado_em" e "logado"). Com login, manda o token do usuário.
*/
export async function requisitarCamada(camada, { signal } = {}) {
    const sessao = await sessaoAtual();
    const pedir = (token) => fetch(`${SUPABASE.url}/rest/v1/rpc/webgis_camada`, {
        method: "POST",
        headers: {
            apikey: SUPABASE.publishableKey,
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ camada }),
        signal
    });

    const resposta = await pedir(sessao && sessao.access_token);

    /* Token recusado (revogado, usuário removido): apaga a sessão e segue como visitante. */
    if (sessao && resposta.status === 401) {
        gravarSessao(null);
        return pedir(null);
    }
    return resposta;
}

const numero = (valor, casas) => (valor === null || valor === undefined || valor === ""
    ? null
    : Math.round(Number(valor) * 10 ** casas) / 10 ** casas);

/*
   Atributos do banco (snake_case) -> nomes que o WebGIS mostra.
   O talhão recebe os dados da fazenda (nome, proprietário, origem)
   pela ligação cod_fazenda: no banco eles não se repetem em cada
   talhão; aqui são juntados na memória, para o cartão, a busca e
   os filtros continuarem iguais.
*/
export function adaptarFazendas(colecao) {
    colecao.features.forEach((f) => {
        const p = f.properties || {};
        f.properties = {
            "Fazenda": p.cod_fazenda,
            "Nome": p.nome,
            "Setor": p.setor,
            "Proprietário": p.proprietario,
            "Origem da cana": p.origem_cana,
            "Área de talhões (ha)": numero(p.area_talhao_ha, 2)
        };
    });
    return colecao;
}

export function adaptarTalhoes(colecao, fazendas) {
    const porCodigo = new Map((fazendas ? fazendas.features : [])
        .map((f) => [String(f.properties["Fazenda"]), f.properties]));

    colecao.features.forEach((f) => {
        const p = f.properties || {};
        const fz = porCodigo.get(String(p.cod_fazenda)) || {};
        f.properties = {
            "Fazenda": fz["Nome"] || p.cod_fazenda,
            "Talhão": p.cod_talhao,
            "Variedade": p.variedade,
            "Área (ha.)": numero(p.area_ha, 2),
            "Estágio de corte": p.estagio,
            "Proprietário": fz["Proprietário"] ?? null,
            "Origem da cana": fz["Origem da cana"] ?? null,
            "Setor": fz["Setor"] ?? null,
            "Código da fazenda": p.cod_fazenda
        };
    });
    return colecao;
}

export function adaptarUsinas(colecao) {
    colecao.features.forEach((f) => {
        f.properties = { "nome": (f.properties || {}).nome };
    });
    return colecao;
}

export const ADAPTADORES = { usina: adaptarUsinas, fazenda: adaptarFazendas, talhao: adaptarTalhoes };
