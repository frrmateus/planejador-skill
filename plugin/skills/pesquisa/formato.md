# Formato da pesquisa (documento `pesquisas/{handle}`)

Os valores abaixo são exemplos de forma, não dados reais. Campos marcados como opcionais podem ficar de fora; os outros são obrigatórios. Imagens são sempre `/_blob/<id>` (enviadas antes com o `Artifact` tool, `asset:true`).

```jsonc
{
  "coletado": "dd/mm/aaaa",                       // data da coleta
  "amostra": "Quais posts foram vistos, de que data a que data, e o tamanho do perfil (seguidores e posts).",
  "achados": ["3 a 5 frases, cada uma com um número da pesquisa"],

  "cliente": {
    "logo": "/_blob/<id>",                          // opcional
    "postBase": "/_blob/<id>",                      // opcional: post típico do cliente
    "marcaNoPost": true,                            // opcional: o post-base já tem a logo (a página desenha só a caixa-guia)
    "margem": 8,                                    // opcional: % da margem-guia
    "caixa": "left:40%;top:7%;height:10%",          // opcional: posição CSS da caixa da logo no post-base
    "marca": {
      "origem": "Estimado de um post do próprio perfil (dd/mm/aaaa)",   // obrigatório
      "pos": "Inferior direito",                    // Superior|Inferior + esquerdo|centro|direito
      "logo": 16,                                   // % da largura da arte
      "fTit": "Nome da fonte (Google Fonts)", "sTit": 64,   // px numa arte de 1080 de largura
      "fTxt": "Nome da fonte", "sTxt": 38,
      "cor1": "#rrggbb", "cor2": "#rrggbb",
      "video": "como é a edição e a trilha",
      "legenda": "como são as legendas",
      "estudo": "até 4 frases sobre logo, hierarquia e respiro"
    }
  },

  "posts": [{                                       // 1 ou mais; os 8 melhores por curtidas + comentários
    "titulo": "Assunto do post", "dono": "perfil",
    "formato": "Reels",                             // Reels | Carrossel | Post estático
    "data": "dd/mm", "curtidas": 0, "comentarios": 0,
    "views": 0,                                     // opcional, só se for público
    "url": "https://www.instagram.com/...",
    "img": "/_blob/<id>",
    "aproveitar": "o que repetir neste tipo de post"
  }],

  "concorrentes": [{                                // opcional
    "nome": "Nome", "perfil": "perfil", "avatar": "/_blob/<id>", "seguidores": 0,
    "local": "Onde fica / por que é concorrente",
    "url": "https://www.instagram.com/perfil/",
    "funciona": "...", "brecha": "...", "usar": "...",
    "posts": [{ "img": "/_blob/<id>", "url": "https://...", "legenda": "números do post", "porque": "por que funcionou" }]
  }],

  "mercado": {                                      // opcional; a tabela comparativa é o ponto mais importante
    "nota": "Fontes e data da consulta.",
    "colunas": ["", "Cliente", "Concorrente A", "Concorrente B"],
    "linhas": [
      ["Onde fica", "...", "...", "..."],
      ["Distância do cliente", "—", "...", "..."],
      ["Nota no Google", "4,8 (300 avaliações)", "...", "..."],
      ["Preço por pessoa", "..."], ["Atendimento", "..."], ["Horário visto", "..."],
      ["Seguidores", "..."], ["Mais citado nas avaliações", "tema 57, tema 24, ..."]
    ],
    "mapas": [["Cliente", "https://www.google.com/maps/search/..."]],
    "duelos": [{
      "nome": "Concorrente A", "resumo": "Principal disputa: ...",
      "nossas": ["vantagem com número"], "deles": ["onde se destacam"], "acoes": ["o que fazer"]
    }]
  },

  "temas": {                                        // opcional: substitui os temas padrão do calendário
    "Reels": ["tema", "..."], "Carrossel": ["tema", "..."], "Post estático": ["tema", "..."]
  },

  "modelos": {                                      // opcional: uma entrada por tema (texto idêntico ao de "temas") + "data"
    "<tema>": {
      "ref": "chave-em-refs",
      "base": { "visual": "...", "roteiro": "Cena 1 (0–2 s): ...", "tela": "...", "copy": "...", "trilha": "..." }
    },
    "data": { "ref": "data", "base": { "visual": "... use {data} e {sabor} onde couber" } }
  },

  "sabores": ["produto 1", "produto 2"],            // opcional: produtos do cliente; giram nas peças em {sabor}

  "refs": {                                         // opcional: 3 imagens do Pinterest por tema
    "chave-em-refs": {
      "imgs": ["/_blob/<id>", "/_blob/<id>", "/_blob/<id>"],
      "pinterest": "https://br.pinterest.com/search/pins/?q=...",
      "videos": [["Título do vídeo", "https://..."]]
    }
  },

  "stories": ["Segunda: ...", "Terça: ..."]          // opcional: rotina semanal
}
```

Regras: toda URL começa com `https://`; números são número, nunca texto; o que não foi visto fica como "não pesquisado" ou "não disponível"; onde faltar dado do cliente, `[confirmar]`.
