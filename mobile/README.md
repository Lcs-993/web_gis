# WebGIS Campo (mobile)

Navegador de campo instalável para celular: mapa com as camadas do WebGIS,
GPS, navegação até um destino, medição, pontos e trilhas. Funciona offline
depois da primeira abertura conectada. A interface fica em `mobile/`; a versão
desktop na raiz não é alterada.

## Ferramentas

No topo, a **barra de pesquisa** e o **menu** (☰). Barra inferior: **Camadas ·
Medir**. A navegação não tem aba própria: começa no botão *Navegar* de um talhão, de um ponto salvo ou de
uma coordenada buscada, e a faixa azul no topo volta a ela.

**Detalhes do talhão**: ao tocar num talhão, a folha abre recolhida (nome,
área, perímetro, distância e ações) e o mapa não muda de zoom, só desliza se o
talhão ficar escondido. *Ver atributos* (ou arrastar a folha para cima) mostra
todos os campos; arrastar para baixo recolhe e, recolhida, fecha. Pela busca,
o talhão é enquadrado na parte do mapa que a folha não cobre. Em tela larga
(tablet ou celular deitado), as folhas ficam à esquerda e o mapa à direita.

- **GPS** (botão de localização à direita): toque para ligar e seguir sua
  posição; arrastar o mapa para de seguir; toque de novo para voltar. O painel
  no topo mostra precisão (verde ≤ 10 m, amarelo ≤ 30 m), velocidade, rumo,
  altitude e **em qual talhão/fazenda você está**. Toque nele para ver as
  coordenadas da sua posição.
- **Pesquisa** (barra do topo): por qualquer atributo (talhão, fazenda, variedade, coleta…). Com
  GPS ligado, os resultados vêm do mais próximo para o mais distante, e a busca
  vazia lista o que está perto de você. Também aceita coordenadas: o resultado
  abre o ponto, com *Navegar*.
- **Medir**, com quatro abas:
  - **Distância** e **Área** (ha, m² e perímetro), com o comprimento de cada
    trecho no mapa. Os pontos entram por toque no mapa, pela **mira** central,
    pela **posição GPS** ou em modo **Caminhar** (um ponto a cada 5 m andando —
    útil para medir o contorno de um talhão a pé). Dá para copiar o resultado
    ou salvá-lo como trilha.
  - **Ponto**: toque no mapa, marque sua posição ou o centro da mira, dê nome e
    observação, e navegue até ele depois. Lista os pontos salvos.
  - **Trilha**: grava o caminho percorrido e lista as trilhas salvas. Com uma
    trilha em andamento, o ícone de Medir ganha um ponto vermelho e o selo
    "Gravando" no topo abre esta aba.
- **Navegar**: até uma feição (botão *Navegar até* nos detalhes), um ponto
  salvo ou uma coordenada buscada. Mostra distância, azimute, tempo estimado e
  uma seta que aponta para o destino em relação à sua frente (bússola do
  aparelho ou direção do movimento). Vibra ao chegar. *Rota por estradas* abre
  o Google Maps.
- **Toque e segure no mapa** para ver as coordenadas de qualquer lugar (decimal,
  GMS e UTM, local e distância até você).
- **Menu lateral** (☰): ir para uma coordenada, coordenadas da sua posição,
  exportar pontos e trilhas em **GPX** (GPS, QGIS, Google Earth) ou **GeoJSON**
  (WebGIS desktop, QGIS), tema claro (mais legível sob sol forte), *Manter a
  tela ligada*, versão do app e instalação.
- **Camadas**: liga e desliga camadas, estilo de cada uma (símbolo único,
  categorias ou graduado) e mapa-base (Satélite, Ruas, Nenhum).

Coordenadas aceitas na busca:

| Formato | Exemplo |
| --- | --- |
| Graus decimais | `-20.0868, -46.0424` ou `-20,0868 -46,0424` |
| Graus, minutos e segundos | `20°05'12"S 46°02'33"O` |
| UTM (zona + banda) | `23K 391015 7778573` (`23S` também vale como sul) |

UTM e GMS são calculados no WGS84; a diferença para o SIRGAS 2000 é menor que
1 m.

## Servidor do app de campo

Se houver servidor configurado (mesma regra do desktop: `?campo=<url>` na URL,
Configurações do desktop neste navegador ou `CAMPO_API.url` em
`js/config.js`), as coletas reais entram na lista de camadas. As demais camadas
do servidor aparecem em Camadas e só são baixadas ao serem ativadas. A última
cópia de cada uma fica guardada para uso offline.

## Dados no aparelho

Pontos, trilhas, estilos, tema, mapa-base e a última vista do mapa ficam no
`localStorage` deste navegador. Não são enviados a nenhum servidor — exporte
os arquivos para guardá-los ou levá-los ao desktop. Limpar os dados do site
apaga tudo.

Uma trilha em gravação é salva a cada 15 s e ao sair do app; se o app fechar,
ela volta pausada na próxima abertura.

## Limitações do navegador

- O GPS só é lido com o app aberto e a tela ligada. A opção *Manter a tela
  ligada* (menu lateral) impede o bloqueio automático enquanto o GPS estiver ativo.
- A bússola depende do sensor do aparelho. No iPhone, o navegador pede
  permissão no primeiro uso. Sem bússola, a seta usa a direção do movimento
  (ande alguns metros) ou o norte do mapa.
- O mapa-base (Esri) não é guardado offline. Sem conexão, as camadas, a busca,
  o GPS, a medição e os pontos continuam funcionando sobre fundo neutro.
- Localização exige contexto seguro (HTTPS ou `localhost`).

## Executar e instalar

Na raiz do repositório, inicie um servidor HTTP:

```bash
python -m http.server 8899
```

Abra `http://127.0.0.1:8899/mobile/`. Para instalar no celular, publique o
site em HTTPS (o GitHub Pages publica a pasta `mobile/`), abra essa rota no
navegador do celular e use a opção de instalação. A primeira abertura deve
ocorrer conectada para preencher o cache offline.

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `index.html` | Estrutura da interface |
| `mobile.js` | Mapa, camadas, GPS, navegação, medição, pontos, busca |
| `geo.js` | Cálculos puros: distância, azimute, área, ponto em polígono, UTM, leitura de coordenadas, GPX/GeoJSON |
| `field-store.js` | Pontos e trilhas no `localStorage` |
| `symbology.js` | Folha de estilo das camadas |
| `sw.js` | Cache offline (escopo `/mobile/`) |

O service worker abre o app a partir do cache e busca as versões
novas em segundo plano. **Ao publicar mudanças no mobile, aumente `VERSION` em
`sw.js`**: todos os arquivos são baixados de novo juntos e o app mostra o aviso
"Nova versão disponível", com o botão Atualizar. A versão em uso aparece no
menu lateral, junto do botão "Verificar atualização". Ao adicionar um arquivo JS importado
pelo mobile, inclua-o em `SHELL`.
