# Guia de Implantação — Força em Jogo (PWA)

Este guia explica como conectar o aplicativo à sua planilha real do Google Sheets e publicá-lo gratuitamente no **Cloudflare Pages**.

## 1. Configurar o Backend no Google Sheets (`backend/Code.gs`)

1. Crie uma nova planilha no [Google Sheets](https://sheets.google.com) chamada **Força em Jogo — Base Oficial**.
2. No menu superior da planilha, clique em **Extensões → Apps Script**.
3. Apague o conteúdo inicial e cole todo o código de [`backend/Code.gs`](backend/Code.gs).
4. Salve (`Ctrl + S`) e execute uma vez a função **`setupForcaEmJogoSheets`** pelo botão **Executar** (autorize as permissões solicitadas). Isso criará (ou atualizará de forma retrocompatível) as 8 abas com todos os cabeçalhos:
   - `Alunos` (incluindo as 2 colunas finais `emergencyContactName` e `emergencyContactPhone`), `Sessoes`, `CartasRelampago`, `Recuperacoes`, `Prescricoes`, `AlertasContato`, `DesafiosTreinador`, `MutationsLog`.
5. Clique em **Implantar → Nova implantação**:
   - Tipo: **App da Web**
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
6. Copie a **URL do App da Web** gerada (termina em `/exec`).

## 2. Conectar o Front-end ao Apps Script

Abra [`js/config.js`](js/config.js) e ajuste duas linhas:

```js
MOCK_MODE: false,
APPS_SCRIPT_URL: 'https://script.google.com/macros/s/SUA_URL_AQUI/exec',
```

> **Dica para a banca do TCC:** mantenha `MOCK_MODE: true` sempre que quiser demonstrar os 24 alunos, alertas de evasão, PAR-Q pendente e evolução Sem 1 → Sem 12 sem depender de internet.

## 3. Publicar no Cloudflare Pages

1. Suba este repositório para o GitHub.
2. No painel da **Cloudflare → Workers & Pages → Create → Pages → Connect to Git**, selecione o repositório.
3. Configurações de build:
   - **Framework preset:** `None`
   - **Build command:** *(deixe vazio)*
   - **Build output directory:** `/` (raiz do projeto)
4. Clique em **Save and Deploy**. O Cloudflare Pages disponibilizará HTTPS automático (requisito obrigatório para o Service Worker e instalação PWA).

## 4. Etiquetas QR Code na Academia

1. Entre como Professor (`PIN 2026` padrão — altere em `js/config.js` se desejar antes de ir a campo) e acesse a aba **QR Codes**.
2. Copie os links das 4 estações de rodízio em trio (`?checkin=1&estacao=agachar`, `dobradica_quadril`, `empurrar`, `puxar`) e gere os QR Codes para imprimir e plastificar na Academia Bluefit Ceilândia.
