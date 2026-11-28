/* ============================================================
   CONTA — login com Google (conta @bambuibioenergia.com)

   Linha do cartão "Conta" (barra esquerda, no pé). Sem login:
   botão "Entrar com Google". Com login confirmado pelo Supabase:
   e-mail e "Sair". Entrar e sair recarregam a página, para as
   camadas virem de novo já com (ou sem) o proprietário das fazendas.
   ============================================================ */

import { entrarComGoogle, loginConfirmado, sair, usuarioAtual } from "../data/supabase.js";

const el = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
        if (key === "text") node.textContent = value;
        else if (key === "class") node.className = value;
        else node.setAttribute(key, value);
    });
    node.append(...children);
    return node;
};

const texto = (titulo, descricao) => el("span", { class: "coming-soon-text" }, [
    el("span", { class: "coming-soon-title", text: titulo }),
    el("span", { class: "coming-soon-description", text: descricao })
]);

/* erroLogin: mensagem devolvida pelo Supabase na volta do login (ex.: e-mail de fora da empresa). */
export async function createAccount({ erroLogin = null, notify = () => {} } = {}) {
    const row = document.getElementById("account-login");
    if (!row) {
        return;
    }

    const mostrarEntrar = () => {
        const botao = el("button", { type: "button", class: "button button-primary account-action", text: "Entrar com Google" });
        botao.addEventListener("click", () => {
            botao.disabled = true;
            entrarComGoogle();
        });
        const descricao = erroLogin
            ? `Não foi possível entrar: ${erroLogin}`
            : "Com a conta Google da empresa, o cartão do talhão mostra também o proprietário.";
        row.classList.toggle("is-error", Boolean(erroLogin));
        row.replaceChildren(texto("Entrar", descricao), botao);
    };

    const mostrarConectado = (email, descricao) => {
        const botao = el("button", { type: "button", class: "button button-ghost account-action", text: "Sair" });
        botao.addEventListener("click", async () => {
            botao.disabled = true;
            await sair();
            window.location.reload();
        });
        row.replaceChildren(texto(email, descricao), botao);
    };

    if (erroLogin) {
        notify(`Login recusado: ${erroLogin}`, "error");
    }

    if (!(await usuarioAtual())) {
        mostrarEntrar();
        return;
    }

    /* Há sessão no navegador: espera o Supabase confirmar (o token pode ter sido recusado). */
    row.replaceChildren(texto("Entrar", "Verificando a conta…"));
    const confirmado = await loginConfirmado;
    const email = await usuarioAtual();

    if (!email) {
        mostrarEntrar();                                   /* token recusado: a sessão foi apagada */
    } else if (confirmado === true) {
        mostrarConectado(email, "Conectado: o cartão do talhão mostra também o proprietário da fazenda.");
    } else if (confirmado === false) {
        mostrarConectado(email, "Esta conta não tem acesso aos dados restritos (use a conta da empresa).");
    } else {
        mostrarConectado(email, "Conectado, mas o servidor não respondeu: o proprietário pode não aparecer.");
    }
}
