/* ============================================================
   CONFIGURAÇÃO DA APLICAÇÃO

   Único lugar com referências a dados concretos. O código da
   aplicação não conhece nenhum atributo: tudo o que aparece em
   popup, busca, filtros, dashboard e tabela é descoberto no
   schema de cada camada em tempo de execução.
   ============================================================ */

import { especificacaoIcone } from "./map/marker-icons.js";

export const MAP_OPTIONS = {
    center: [-20.0868, -46.0424],
    zoom: 17,
    minZoom: 4,
    maxZoom: 18,
    fitMaxZoom: 16,
    /* Início: abertura e botão Início centralizam as camadas neste zoom. */
    homeZoom: 11,
    /* Ponto de coleta clicado: centraliza nele neste zoom. */
    pointZoom: 17
};

/* Os dois serviços usam Web Mercator e não aceitam subdomínios. */
export const BASEMAPS = [
    {
        id: "satelite",
        name: "Satélite",
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        attribution:
            'Imagery &copy; <a href="https://www.esri.com/">Esri</a> &mdash; ' +
            "Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community"
    },
    {
        id: "ruas",
        name: "Ruas",
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
        attribution:
            'Mapa &copy; <a href="https://www.esri.com/">Esri</a> &mdash; ' +
            "Source: Esri, HERE, Garmin, USGS, and the GIS User Community"
    }
];

/*
   Mapa base de cada tema: trocar o tema (claro/escuro) troca o
   fundo junto. Ruas combina com o claro; satélite, com o escuro.
   Depois disso o usuário pode escolher outro em Mapa base.
*/
export const THEME_BASEMAPS = {
    light: "ruas",
    dark: "satelite"
};

/*
   Catálogo de camadas carregadas na abertura.

   - url: GeoJSON FeatureCollection em WGS84 (CRS84 / EPSG:4326).
     Prefira arquivos da pasta geojson/ (servidos pelo próprio site,
     com compressão) ou URLs remotas fixadas em um commit ou tag: uma
     branch muda sem aviso.
   - name: opcional; sem ele vale o "name" do próprio GeoJSON.
   - color: cor base da simbologia.
   - visible: estado inicial.
   - active: opcional; camada ativa na abertura (a que alimenta busca,
     filtros e dashboard). Sem ela, vale a primeira da lista.
   - style: opcional; "outline" desenha só o contorno, sem
     preenchimento (camadas de referência). Padrão: "fill".
   - interactive: opcional; false faz a camada ignorar cliques
     (sem popup nem seleção), para não roubar o clique das outras.
   - labels: opcional; rótulos na abertura:
       { visible: true, fields: ["atributo", "outro"], minZoom: 13 }
     fields: um atributo por linha do rótulo, na ordem.
     minZoom: rótulos só a partir desse zoom. Campo inexistente no
     arquivo cai no primeiro atributo com valores.
   - keepLast: opcional; fixa a camada no fim da lista do painel,
     mesmo com camadas adicionadas depois.
   - partFields: opcional; atributos que identificam uma mesma
     unidade dividida em várias feições (ex.: talhão em várias
     partes). Com busca ativa, clicar numa parte seleciona todas as
     partes com os mesmos valores nesses atributos.
   - popup: opcional; organização do cartão da feição (o pop-up):
       { badge: "atributo", updated: "AAAA-MM-DD",
         sections: [{ title, fields: [...], style }] }
     badge: atributo mostrado como selo ao lado do título.
     subtitle: atributo mostrado logo abaixo do título.
     kicker: false tira a linha "CAMADA · ATRIBUTO" do topo.
     areaField: atributo com a área em ha (produção simulada).
     ndvi / production / history: "simulado" liga seções com dados
     fictícios (selo "Simulado"); provisório, até haver dado real.
     updated: data dos dados, no rodapé do cartão.
     sections: seções na ordem (cada uma vira uma aba); style é
     "grid" (duas colunas, padrão), "metrics" (números em cartão)
     ou "timeline" (datas em linha do tempo). Atributos fora da
     lista entram nas seções padrão pelo tipo (Informações,
     Medidas, Histórico). Sem popup, só as seções padrão.
     Com template: "coleta", o cartão é o de registro de campo
     (js/ui/popup-collection.js): fields diz qual atributo faz cada
     papel (code, type, target, level, result, status, date, by,
     notes, photos — URLs separadas por ";" —, farm, plot, campaign,
     updated, updatedBy) e related: { layer, fields } liga o ponto
     ao polígono com os mesmos valores nesses atributos.
   - selectionGroup: opcional, só para polígonos; atributo que
     agrupa feições (ex.: "Fazenda"). Ao selecionar uma feição,
     todas as do mesmo grupo ganham elevação no mapa: preenchimento
     mais firme e sombra projetada, como um bloco acima do solo.
   - theme: opcional; { field: "atributo" } liga o tema (cores por
     valor) desse atributo na abertura.
   - icon: opcional, só para pontos. Desenha cada ponto com uma
     imagem em vez de um círculo. Para os marcadores ilustrados
     (usina, daninhas, pragas, fogo, chuva, vento):
       especificacaoIcone("nome", alturaEmPx)
     ou, para outra imagem: { url, size: [largura, altura], anchor: [x, y] }
     anchor é o pixel da imagem (já no tamanho exibido) que fica
     sobre a coordenada — a ponta, num ícone de alfinete.

   A ordem da lista é a ordem no painel Camadas (de cima para baixo).
   O usuário também pode abrir arquivos locais pelo painel
   Camadas, sem alterar esta lista.
*/
/*
   Supabase (projeto web_portal_database): camadas publicadas pelo
   geodb (rotina publicar_webgis) e login com Google. A chave
   publicável é pública por natureza; o que cada um vê é decidido
   no banco (sem login, o proprietário da fazenda vem vazio).
   Ver js/data/supabase.js.
*/
export const SUPABASE = {
    url: "https://eizbyimaxgzazbfkaonj.supabase.co",
    publishableKey: "sb_publishable_bodxmc8-TFfS4xq-lScb1g_vCVb_OZe"
};

export const LAYERS = [
    {
        id: "usina",
        name: "Unidade Industrial",
        /* Publicada pelo geodb no Supabase (webgis_camada "usina"). */
        supabase: "usina",
        color: "#3cb44b",
        visible: true,
        /* Marcador ilustrado (js/map/marker-icons.js) com 56 px de altura; a ponta do alfinete fica sobre o ponto. */
        icon: especificacaoIcone("usina", 56)
    },
    {
        id: "pol_fazendas",
        name: "Fazendas",
        /*
           Só referência visual dos limites das fazendas: contorno branco
           sobre halo escuro, sem preenchimento, sem clique e sempre por
           cima dos talhões. Publicada pelo geodb no Supabase (webgis_camada
           "fazenda"): uma feição por fazenda, contorno simplificado no geodb
           (2 m) sem frestas entre vizinhas. Os dados da fazenda (nome,
           proprietário, origem da cana) também vão para o cartão do talhão.
        */
        supabase: "fazenda",
        color: "#ffffff",
        visible: true,
        style: "outline",
        interactive: false,
        /* Número da fazenda como rótulo, ligado na abertura, só de perto (zoom ≥ 13). */
        labels: { visible: true, fields: ["Fazenda"], minZoom: 13 }
    },
    {
        /*
           DEMONSTRAÇÃO: 45 coletas FICTÍCIAS (pragas, doenças, daninhas,
           qualidade e condição da lavoura) dentro de talhões reais, com
           fotos ilustrativas em assets/coletas_demo/. Só para avaliar o
           pop-up de coleta; remover quando houver a camada real.
        */
        id: "coletas_demo",
        name: "Coletas de campo (demonstração)",
        url: "geojson/coletas_demo.geojson",
        color: "#f2c14e",
        visible: true,
        /* Pontos coloridos pelo tipo de coleta já na abertura. */
        theme: { field: "Tipo" },
        popup: {
            template: "coleta",
            /* Papel de cada atributo no pop-up (nome do atributo no arquivo). */
            fields: {
                code: "Código",
                type: "Tipo",
                target: "Alvo",
                level: "Nível",
                result: "Resultado",
                status: "Status",
                date: "Data da coleta",
                by: "Responsável",
                notes: "Observações",
                photos: "Fotos",
                farm: "Fazenda",
                plot: "Talhão",
                campaign: "Campanha",
                updated: "Atualizado em",
                updatedBy: "Atualizado por"
            },
            /* Polígono relacionado: o talhão com a mesma Fazenda + Talhão. */
            related: { layer: "pol_talhoes", fields: ["Fazenda", "Talhão"] }
        }
    },
    {
        id: "pol_talhoes",
        name: "Talhões",
        /*
           Publicada pelo geodb no Supabase (webgis_camada "talhao"): só os
           dados do talhão (variedade, área líquida, estágio de corte do ERP);
           fazenda, proprietário e origem da cana vêm da camada de fazendas
           pelo código da fazenda (js/data/supabase.js). Geometria
           simplificada no geodb (1 m). ~6 MB (1,4 MB comprimidos na rede).
           O proprietário só aparece com login (conta @bambuibioenergia.com).
        */
        supabase: "talhao",
        attribution: "Dados: geodb (Bambuí Bioenergia)",
        /* Palha de cana: tom terroso que se destaca do verde das lavouras no satélite. */
        color: "#d9b56b",
        visible: true,
        /* Camada ativa na abertura (busca, filtros e dashboard). */
        active: true,
        /* Sempre a última da lista, mesmo com arquivos adicionados depois. */
        keepLast: true,
        /* Um talhão pode vir em várias feições: Fazenda + Talhão identificam o talhão inteiro. */
        partFields: ["Fazenda", "Talhão"],
        /* Talhão selecionado: a fazenda inteira "sobe" com sombra projetada. */
        selectionGroup: "Fazenda",
        /* Cartão da feição: estágio como selo; produção e histórico em seções próprias. */
        popup: {
            /* Sem "TALHÕES · FAZENDA" no topo: a fazenda é o título e o talhão, o subtítulo. */
            kicker: false,
            subtitle: "Talhão",
            badge: "Estágio de corte",
            /* "Dados atualizados em": preenchido com a data da publicação no Supabase (js/main.js). */
            updated: null,
            areaField: "Área (ha.)",
            /* PROVISÓRIO: produção e operações da safra fictícias (js/data/season-mock.js), enquanto os atributos estão vazios. */
            production: "simulado",
            history: "simulado",
            /* PROVISÓRIO: série NDVI fictícia só para avaliar o frontend (js/data/ndvi-mock.js). Apagar quando houver dado real. */
            ndvi: "simulado",
            sections: [
                { title: "Informações", fields: ["Proprietário", "Talhão", "Origem da cana", "Variedade", "Área (ha.)", "Classificação", "Distância (Km)"] },
                { title: "Produção", style: "metrics", fields: ["Estágio de corte", "Produção (t.)", "TCH"] },
                { title: "Histórico", style: "timeline", fields: ["Data de plantio"] }
            ]
        }
    }
];

/*
   APP DE CAMPO (repositório -app-campo-agronomico, pasta backend/)

   O servidor do app de campo publica as fichas coletadas como
   camadas GeoJSON. Com um servidor definido, as camadas abaixo
   entram no lugar da demonstração "coletas_demo" (mesma posição
   na lista). O endereço vem, nesta ordem, de ?campo=<url> na URL,
   de Configurações → App de campo (guardado no navegador) ou de
   CAMPO_API.url. Sem endereço, nada muda. Ver js/data/campo-api.js.

   - CAMPO_API.url: endereço oficial do servidor (HTTPS), quando
     estiver publicado. Ex.: "https://campo.suaempresa.com.br".
   - CAMPO_API.chave: chave de leitura do servidor, se ele exigir
     (CHAVE_LEITURA no backend). Fica visível no código do site.
   - CAMPO_LAYERS: mesmas opções de LAYERS, com "camada" (nome da
     camada no servidor, GET /api/v1/camadas) no lugar de "url".
     Os atributos chegam com nomes legíveis (rotulos=pt).
*/
export const CAMPO_API = {
    url: "",
    chave: ""
};

export const CAMPO_LAYERS = [
    {
        /* Uma feição por ficha, no formato do cartão de coleta (mesmos atributos da demonstração). */
        id: "campo_coletas",
        camada: "coletas",
        name: "Coletas do app de campo",
        color: "#f2c14e",
        visible: true,
        theme: { field: "Tipo" },
        popup: {
            template: "coleta",
            fields: {
                code: "Código",
                type: "Tipo",
                target: "Alvo",
                level: "Nível",
                result: "Resultado",
                status: "Status",
                date: "Data da coleta",
                by: "Responsável",
                notes: "Observações",
                photos: "Fotos",
                farm: "Fazenda",
                plot: "Talhão",
                campaign: "Campanha",
                updated: "Atualizado em",
                updatedBy: "Atualizado por"
            },
            related: { layer: "pol_talhoes", fields: ["Fazenda", "Talhão"] }
        }
    },
    {
        /* Talhões pela última ficha de CQ: II e liberação de corte. */
        id: "campo_talhoes_cq",
        camada: "talhoes_cq_broca",
        name: "CQ · Liberação de corte (talhões)",
        color: "#c0504d",
        visible: false,
        theme: { field: "Liberação de corte" },
        popup: { subtitle: "Talhão", badge: "Liberação de corte" }
    },
    {
        id: "campo_talhoes_cigarrinha",
        camada: "talhoes_cigarrinha",
        name: "Cigarrinha · Ninfas/m (talhões)",
        color: "#4f86b8",
        visible: false,
        theme: { field: "Acima do NDE" },
        popup: { subtitle: "Talhão", badge: "Acima do NDE" }
    },
    {
        id: "campo_talhoes_pragas_solo",
        camada: "talhoes_pragas_solo",
        name: "Pragas do solo (talhões)",
        color: "#9a3b5c",
        visible: false,
        theme: { field: "Alerta de praga crítica" },
        popup: { subtitle: "Talhão", badge: "Alerta de praga crítica" }
    },
    {
        /* Pontos e amostras de cada ficha, com as contagens. */
        id: "campo_pontos_pragas_solo",
        camada: "pontos_pragas_solo",
        name: "Pontos · Pragas do solo",
        color: "#d9693f",
        visible: false
    },
    {
        id: "campo_pontos_cigarrinha",
        camada: "pontos_cigarrinha",
        name: "Pontos · Cigarrinha-da-raiz",
        color: "#5e9e4a",
        visible: false
    },
    {
        id: "campo_amostras_cq",
        camada: "amostras_cq_broca",
        name: "Amostras · CQ da broca",
        color: "#c784a8",
        visible: false
    }
];

/* Paleta usada para camadas sem cor definida (arquivos locais). */
export const LAYER_PALETTE = [
    "#d9693f", "#4f86b8", "#5e9e4a", "#c784a8", "#f2c14e", "#9a3b5c"
];

/*
   Tema do mapa (painel Estilos): valores iniciais de cada tipo.
   As rampas são as de assets/rampas_de_cores/rampas.js (o id é a
   chave do arquivo, ex.: "arcmap-41-raster"); null = paleta padrão
   de alto contraste.
   - category: atributos de categoria (uma cor por valor).
   - numeric: atributos numéricos (faixas de valor). method:
     "jenks" | "quantis" | "intervalos-iguais" | "manual"; classes:
     1 a 32 (o usuário digita no painel). "manual" usa limits,
     pares [mín, máx] digitados no painel (não precisa vir aqui).
     A rampa 41 invertida vai do vermelho (menor) ao verde (maior),
     a leitura usual de produtividade e vigor.
*/
export const THEME_DEFAULTS = {
    category: { ramp: null, invert: false },
    numeric: { ramp: "arcmap-41-raster", invert: true, method: "jenks", classes: 5, limits: null, limitsField: null }
};

export const TABLE_PAGE_SIZE = 50;
export const SEARCH_DEBOUNCE_MS = 160;


/*
   MENUS DA BARRA SUPERIOR (estilo macOS Big Sur, js/ui/menu.js)

   Um item é:
     { id, label, description?, action?, shortcut?, checked?, items? }
   - action: identificador tratado em main.js (MODULE_ACTIONS). Com
     parâmetro: "tema:claro" chama a ação "tema" com "claro". Item
     sem action nem items aparece como "Em breve" (desabilitado).
   - checked: chave de estado resolvida em main.js na hora de abrir
     o menu (ex.: "tema:escuro"); mostra ✓ quando verdadeira.
   - shortcut: atalho exibido em cinza (só atalhos que funcionam).
   - items: submenu em cascata. "basemaps" é preenchido em main.js
     com os mapas de BASEMAPS.
   - { separator: true }: filete entre grupos.
   - description: dica ao passar o mouse.
   Para ligar um módulo novo: implementar em js/modules/, tratar a
   action em main.js e acrescentar a action ao item aqui.
*/
export const MODULE_MENUS = [
    {
        id: "monitoramento",
        label: "Monitoramento",
        items: [
            { id: "queimadas", label: "Queimadas", description: "Focos de calor do INPE próximos aos talhões e à usina" },
            { id: "clima", label: "Clima", description: "Previsão, chuva acumulada e dias sem chuva" },
            { id: "pragas", label: "Pragas", description: "Armadilhas e ocorrências por talhão" },
            { id: "ndvi", label: "Vigor da vegetação", description: "NDVI do Sentinel-2: falhas e estresse no canavial" }
        ]
    },
    {
        id: "operacao",
        label: "Operação",
        items: [
            { id: "safra", label: "Safra e colheita", description: "Estágio de corte, idade do canavial e frentes" },
            { id: "plantio", label: "Plantio e reforma", description: "Áreas previstas e realizadas" },
            { id: "aplicacoes", label: "Aplicações", description: "Vinhaça, defensivos e adubação por talhão" },
            { id: "logistica", label: "Logística", description: "Frota do transporte de cana em tempo real" }
        ]
    },
    {
        id: "analises",
        label: "Análises",
        items: [
            { id: "tabela", label: "Tabela de atributos", description: "Analytics: tabela da camada ativa", action: "analytics:table", checked: "analytics:table" },
            { id: "graficos", label: "Resumo e gráficos", description: "Analytics: agrupamentos e gráfico da camada ativa", action: "analytics:summary", checked: "analytics:summary" },
            { separator: true },
            { id: "produtividade", label: "Produtividade", description: "TCH e ATR por talhão e comparação entre safras" },
            { id: "raio", label: "Raio de abrangência", description: "Feições a até X km de um ponto" },
            { id: "analise", label: "Análise espacial", description: "Sobreposição, área de influência e estatísticas por região" }
        ]
    },
    {
        id: "ferramentas",
        label: "Ferramentas",
        items: [
            { id: "buscar", label: "Buscar", description: "Leva à caixa de busca do mapa", action: "search", shortcut: "Ctrl K" },
            { id: "pesquisa-avancada", label: "Pesquisa avançada…", description: "Campos, correspondência e E/OU da busca", action: "open-search" },
            { separator: true },
            { id: "propriedades", label: "Propriedades da camada…", description: "Informação, estilos, rótulos e campos da camada ativa", action: "propriedades:info" },
            { id: "estilos", label: "Estilos…", description: "Símbolo, categorias ou faixas de valor da camada ativa", action: "propriedades:symbology" },
            { id: "rotulos", label: "Rótulos…", description: "Textos da camada ativa sobre o mapa", action: "propriedades:labels" },
            { separator: true },
            { id: "medir", label: "Medir", description: "Distância e área no mapa" },
            { id: "desenho", label: "Desenho", description: "Pontos, linhas, polígonos e textos sobre o mapa" },
            { id: "caixa-ferramentas", label: "Outras ferramentas", description: "Recortar, unir, dissolver e converter camadas" },
            { separator: true },
            { id: "configuracoes", label: "Configurações…", description: "Tema, transparência e atalhos", action: "open-settings" }
        ]
    },
    {
        /* O que se faz com o mapa inteiro: guardar, exportar, imprimir, compartilhar. */
        id: "mapa",
        label: "Mapa",
        items: [
            { id: "adicionar-camada", label: "Adicionar camada…", description: "GeoJSON, KML ou KMZ do computador", action: "open-file" },
            { separator: true },
            { id: "salvar", label: "Salvar mapa", description: "Camadas, filtros, estilos e enquadramento atuais" },
            { id: "favoritos", label: "Favoritos", description: "Enquadramentos, camadas e filtros salvos" },
            { separator: true },
            { id: "exportar-kml", label: "Exportar KML", description: "Camada ativa como está no mapa (filtros e cores) para o Google Earth", action: "export-kml" },
            { id: "imprimir", label: "Imprimir mapa", description: "PDF ou imagem com legenda" },
            { separator: true },
            { id: "compartilhar", label: "Compartilhar", description: "Link do mapa como está (camadas, filtros e enquadramento)" },
            { id: "incorporar", label: "Incorporar", description: "Código para colocar o mapa em outro site" },
            { id: "aplicativos", label: "Aplicativos", description: "Painéis e apps feitos a partir deste mapa" }
        ]
    },
    {
        /* Como a tela se apresenta (o "Visualizar" dos apps do macOS). */
        id: "exibir",
        label: "Exibir",
        items: [
            { id: "mapa-base", label: "Mapa base", items: "basemaps" },
            {
                id: "aparencia",
                label: "Aparência",
                items: [
                    { id: "tema-escuro", label: "Escuro", action: "tema:dark", checked: "tema:dark" },
                    { id: "tema-claro", label: "Claro", action: "tema:light", checked: "tema:light" },
                    { separator: true },
                    { id: "sem-blur", label: "Reduzir transparência", action: "sem-blur", checked: "sem-blur" }
                ]
            },
            { separator: true },
            { id: "barra", label: "Barra lateral expandida", action: "toolbar", checked: "toolbar", shortcut: "[" },
            { id: "apresentar", label: "Apresentar", description: "Tela cheia para apresentações", action: "fullscreen", checked: "fullscreen", shortcut: "F" }
        ]
    },
    {
        id: "ajuda",
        label: "Ajuda",
        items: [
            { id: "guia", label: "Guia do usuário", description: "Como usar camadas, busca, filtros e Analytics (abre em nova aba)", action: "open-help" },
            { id: "atalhos", label: "Atalhos de teclado", description: "Teclas para barras, painéis e menus", action: "open-shortcuts" },
            { separator: true },
            { id: "sobre", label: "Sobre o WebGIS", description: "Fontes dos dados e créditos", action: "open-about" }
        ]
    }
];
