# Aquarela 60+

Página do Programa Aquarela 60+, do Núcleo de Arte e Cultura (NAC) da Universidade Metodista de São Paulo.
Oficinas para pessoas com 60 anos ou mais, no campus Rudge Ramos, em São Bernardo do Campo.

No ar em: https://viniminesabota.github.io/projeto-aquarela/

## Estrutura

```
projeto-aquarela/
├── index.html          estrutura da página + bloco de conteúdo editável (JSON)
├── css/
│   └── style.css       visual: cores, tipografia, layout para celular e computador
├── js/
│   └── app.js          monta as listas, filtro de oficinas, formulários, menu, "Ouvir resumo"
├── .vscode/
│   └── extensions.json recomenda a extensão Live Server
└── README.md
```

Feito só com HTML, CSS e JavaScript, sem frameworks e sem servidor.

## Como abrir no VS Code

1. Abra o VS Code e vá em **File > Open Folder** (Arquivo > Abrir Pasta).
2. Escolha a pasta `projeto-aquarela`.
3. O VS Code vai sugerir a extensão **Live Server**. Instale.
4. Clique com o botão direito no `index.html` e escolha **Open with Live Server**.
   A página abre no navegador e se atualiza sozinha a cada vez que você salva um arquivo.

Também funciona abrindo o `index.html` direto no navegador, com dois cliques.

## Como mudar o conteúdo

Oficinas, notícias, projetos, fotos e contato ficam no bloco
`<script type="application/json" id="conteudo">`, no fim do `index.html`.

- **Oficina:** `nome`, `categoria` (`idiomas`, `corpo`, `musica`, `artes`, `tec` ou `cultura`), `descricao`, `horario` (`null` mostra "a confirmar").
- **Notícia:** `data` (AAAA-MM-DD, para ordenar), `dataTexto` (como aparece na página), `titulo`, `resumo`.
- **Foto:** `legenda`, `descricao` (texto para quem usa leitor de tela), `arquivo` (caminho da imagem; `null` mostra o espaço reservado), `categoria`.
- **Contato:** `whatsapp` (só números, com 55 na frente) e `resumoFalado` (o texto lido no botão "Ouvir resumo").

Para fotos, crie uma pasta `img/` e use, por exemplo, `"arquivo": "img/coral.jpg"`.

**Ainda falta confirmar com a coordenação:** datas de inscrição de 2027, valor da taxa, dias e horários das oficinas e documentos.

## Como publicar uma nova versão

O site está no GitHub Pages, no repositório `ViniMINEsabota/projeto-aquarela`.
Depois de mudar os arquivos, envie para o GitHub (pelo painel **Source Control** do VS Code: escreva uma mensagem, **Commit** e depois **Sync/Push**). O site se atualiza em um ou dois minutos.

## Próximos passos

- Conteúdo real: taxa, datas, horários, fotos (com autorização) e depoimentos.
- Gerenciador em PHP com banco de dados, para guardar as inscrições e editar o conteúdo sem mexer no código. O GitHub Pages não roda PHP, então essa parte vai precisar de outra hospedagem.
