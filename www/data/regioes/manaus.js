/* Região: Manaus (AM) — gerado por ferramentas/regioes_novas.py */
PESCA.registrarRegiao({
 "id": "manaus",
 "macro": "Norte",
 "nome": "Manaus",
 "estado": "Amazonas",
 "uf": "AM",
 "descricao": "Rio Negro, Encontro das Águas e lagos de várzea. Sem maré: o que manda é a cheia e a seca do rio.",
 "lat": -3.13,
 "lon": -60.02,
 "fusoHoras": -4,
 "rio": {
  "nome": "Rio Negro",
  "fases": [
   "enchente",
   "enchente",
   "enchente",
   "enchente",
   "enchente",
   "cheia",
   "cheia",
   "vazante",
   "vazante",
   "seca",
   "seca",
   "enchente"
  ],
  "info": {
   "enchente": {
    "nome": "Enchente",
    "desc": "O rio sobe e invade a floresta (igapó). O peixe se espalha.",
    "dica": "Pesca mais difícil: procure bocas de lago e igarapé, onde a água nova entra."
   },
   "cheia": {
    "nome": "Cheia",
    "desc": "Nível máximo. Floresta alagada e peixe muito espalhado.",
    "dica": "Pior época para tucunaré. Bagres no canal e beiradas de mata."
   },
   "vazante": {
    "nome": "Vazante",
    "desc": "O rio desce e o peixe sai da mata para lagos e canais.",
    "dica": "Melhora a cada semana: bocas de lago e pontas de praia."
   },
   "seca": {
    "nome": "Seca",
    "desc": "Nível mais baixo. Lagos e praias expostos; peixe concentrado.",
    "dica": "Melhor época para tucunaré e pesca de lago. Cuidado com bancos de areia na navegação."
   }
  },
  "nota": "Em Manaus o pico da cheia costuma ocorrer em junho/julho e o nível mais baixo em outubro/novembro. Varia bastante de ano para ano.",
  "link": {
   "titulo": "Nível dos rios — SGB (alerta hidrológico)",
   "url": "https://www.sgb.gov.br/sace/"
  }
 },
 "especies": [
  {
   "id": "tucunare",
   "nome": "Tucunaré (açu, paca, borboleta)",
   "cientifico": "Cichla spp.",
   "ambientes": [
    "lago",
    "rio",
    "embarcada"
   ],
   "onde": "Lagos, igapós e beiradas de pedra do Rio Negro e de Balbina.",
   "iscas": "Iscas artificiais de superfície (zara, hélice) e meia-água (jig).",
   "epoca": "Melhor na vazante e seca (agosto a março).",
   "dica": "Pesque e solte recomendado. Ataque na superfície: espere sentir o peso antes de fisgar."
  },
  {
   "id": "tambaqui",
   "nome": "Tambaqui",
   "cientifico": "Colossoma macropomum",
   "ambientes": [
    "lago",
    "rio"
   ],
   "onde": "Lagos de várzea e beiras alagadas.",
   "iscas": "Frutas e sementes da beira (seringa, jauari), massa.",
   "epoca": "Fora do defeso (abr–set).",
   "dica": "Defeso 1/out–31/mar; mínimo 55 cm."
  },
  {
   "id": "matrinxa",
   "nome": "Matrinxã",
   "cientifico": "Brycon amazonicus",
   "ambientes": [
    "rio",
    "igarapé"
   ],
   "onde": "Corredeiras, igarapés e beira de mata.",
   "iscas": "Frutas, massa, iscas pequenas.",
   "epoca": "Fora do defeso.",
   "dica": "Defeso 15/nov–15/mar."
  },
  {
   "id": "jaraqui",
   "nome": "Jaraqui",
   "cientifico": "Semaprochilodus spp.",
   "ambientes": [
    "rio"
   ],
   "onde": "Canais e beiradas.",
   "iscas": "Massa, iscas pequenas.",
   "epoca": "Vazante.",
   "dica": "Peixe de cardume, muito consumido em Manaus."
  },
  {
   "id": "aruana",
   "nome": "Aruanã",
   "cientifico": "Osteoglossum bicirrhosum",
   "ambientes": [
    "lago",
    "igarapé"
   ],
   "onde": "Beiras de lago e igapó, na superfície.",
   "iscas": "Iscas de superfície pequenas, mosca.",
   "epoca": "Fora do defeso.",
   "dica": "Defeso 15/nov–15/mar; mínimo 50 cm."
  },
  {
   "id": "pirarara",
   "nome": "Pirarara / bagres",
   "cientifico": "Phractocephalus hemioliopterus e outros",
   "ambientes": [
    "rio",
    "embarcada"
   ],
   "onde": "Poços do canal, Encontro das Águas.",
   "iscas": "Pedaços de peixe, isca viva.",
   "epoca": "Ano todo.",
   "dica": "Equipamento pesado; surubim e caparari têm defeso e mínimo de 80 cm."
  },
  {
   "id": "piranha",
   "nome": "Piranha-preta",
   "cientifico": "Serrasalmus rhombeus",
   "ambientes": [
    "rio",
    "lago"
   ],
   "onde": "Lagos e canais.",
   "iscas": "Pedaços de peixe ou carne.",
   "epoca": "Seca.",
   "dica": "Use empate de aço e alicate."
  },
  {
   "id": "pirarucu",
   "nome": "Pirarucu (proibido)",
   "cientifico": "Arapaima gigas",
   "ambientes": [
    "lago"
   ],
   "onde": "Lagos de várzea.",
   "iscas": "—",
   "epoca": "Proibido fora de manejo.",
   "dica": "Pesca proibida no Amazonas fora de áreas de manejo autorizadas."
  },
  {
   "id": "baiacu",
   "nome": "Baiacu-amazônico",
   "cientifico": "Colomesus asellus (Tetraodontidae)",
   "ambientes": [
    "rio",
    "praia"
   ],
   "onde": "Praias de areia e beiras de rio de água barrenta, em cardumes.",
   "iscas": "Rouba qualquer isca pequena de fundo: minhoca, massa, pedaço de peixe.",
   "epoca": "Mais comum na seca, quando as praias aparecem.",
   "dica": "NÃO COMA: tem tetrodotoxina, veneno que não sai no cozimento nem no congelamento e não tem antídoto. Solte na água. Se alguém comer e sentir formigamento na boca, tontura ou falta de ar, ligue 192 (SAMU) na hora. Pequeno, rouba a isca e corta a linha com os dentes. Solte com alicate."
  }
 ],
 "pontos": [
  {
   "nome": "Rio Tarumã-Açu",
   "tipos": [
    "rio",
    "embarcada"
   ],
   "acesso": "Embarcada",
   "descricao": "Afluente do Rio Negro perto da cidade: tucunaré, aruanã, piranha.",
   "mare": "Seca e vazante."
  },
  {
   "nome": "Encontro das Águas",
   "tipos": [
    "rio",
    "embarcada"
   ],
   "acesso": "Embarcada",
   "descricao": "Encontro do Negro com o Solimões: bagres grandes no canal.",
   "mare": "Ano todo; cuidado com a correnteza."
  },
  {
   "nome": "Lago do Janauari",
   "tipos": [
    "lago",
    "embarcada"
   ],
   "acesso": "Embarcada",
   "descricao": "Lago de várzea do outro lado do rio: tucunaré, aruanã, tambaqui (fora do defeso).",
   "mare": "Vazante e seca."
  },
  {
   "nome": "Represa de Balbina (Presidente Figueiredo)",
   "tipos": [
    "lago",
    "embarcada"
   ],
   "acesso": "Embarcada (cerca de 180 km de Manaus)",
   "descricao": "Lago de hidrelétrica com muito tucunaré entre paliteiros.",
   "mare": "Ano todo; melhor na seca."
  },
  {
   "nome": "Igarapés de Presidente Figueiredo",
   "tipos": [
    "igarapé"
   ],
   "acesso": "Desembarcada",
   "descricao": "Igarapés e corredeiras: matrinxã e piabas.",
   "mare": "Fora do defeso; água baixa."
  }
 ],
 "calendario": [
  {
   "nome": "Chuva",
   "meses": [
    1,
    1,
    1,
    1,
    1,
    0.5,
    0,
    0,
    0,
    0.5,
    0.5,
    1
   ],
   "tipo": "chuva"
  },
  {
   "nome": "Tucunaré",
   "meses": [
    2,
    2,
    1,
    1,
    0,
    0,
    1,
    2,
    3,
    3,
    3,
    2
   ]
  },
  {
   "nome": "Bagres",
   "meses": [
    2,
    2,
    2,
    2,
    2,
    2,
    2,
    3,
    3,
    3,
    3,
    2
   ]
  },
  {
   "nome": "Jaraqui",
   "meses": [
    1,
    1,
    1,
    1,
    1,
    1,
    2,
    3,
    3,
    2,
    1,
    1
   ]
  },
  {
   "nome": "Tambaqui (defeso)",
   "meses": [
    1,
    1,
    1,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1
   ],
   "tipo": "defeso"
  },
  {
   "nome": "Pacu, matrinxã, aruanã… (defeso)",
   "meses": [
    1,
    1,
    0.5,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0.5,
    1
   ],
   "tipo": "defeso"
  },
  {
   "nome": "Pirarucu (proibido)",
   "meses": [
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1
   ],
   "tipo": "defeso"
  }
 ],
 "defesos": [
  {
   "nome": "Tambaqui",
   "de": [
    10,
    1
   ],
   "ate": [
    3,
    31
   ],
   "nota": "Defeso na bacia amazônica de 1/out a 31/mar (IN MMA nº 35/2005). Tamanho mínimo: 55 cm."
  },
  {
   "nome": "Pirapitinga, mapará, sardinha, pacu, aruanã, matrinxã, caparari e surubim",
   "de": [
    11,
    15
   ],
   "ate": [
    3,
    15
   ],
   "nota": "Defeso no Amazonas de 15/nov a 15/mar. Mínimos: aruanã 50 cm, caparari 80 cm, surubim 80 cm, pacu 15 cm."
  },
  {
   "nome": "Pirarucu",
   "de": [
    1,
    1
   ],
   "ate": [
    12,
    31
   ],
   "nota": "No Amazonas, a pesca do pirarucu é proibida o ano todo, exceto em áreas de manejo autorizadas pelo IBAMA."
  }
 ],
 "alertas": [
  {
   "meses": [
    12,
    1,
    2,
    3,
    4,
    5
   ],
   "tag": "clima",
   "texto": "Período chuvoso: temporais fortes à tarde e banzeiro no rio."
  },
  {
   "meses": [
    9,
    10,
    11
   ],
   "tag": "seca",
   "texto": "Seca: bancos de areia e troncos expostos — navegue devagar e com piloto local."
  }
 ],
 "regras": [
  {
   "titulo": "Licença de pescador amador",
   "texto": "Obrigatória. Emitida pelo Ministério da Pesca no gov.br, vale 1 ano no país todo. Desembarcada: R$ 20. Embarcada: R$ 60 (cobre com e sem barco). Há categorias isentas."
  },
  {
   "titulo": "Cota por pescador",
   "texto": "Até 10 kg + 1 exemplar em águas continentais, respeitando tamanhos mínimos e espécies em defeso."
  },
  {
   "titulo": "Transporte do pescado",
   "texto": "Leve o peixe inteiro. Postas, filés ou peixe sem cabeça dificultam a fiscalização e podem gerar autuação."
  },
  {
   "titulo": "Pesca amadora não é comércio",
   "texto": "O que a pesca amadora captura não pode ser vendido. Pesca esportiva = pesque e solte."
  },
  {
   "titulo": "Pirarucu",
   "texto": "Proibido pescar pirarucu no Amazonas fora de áreas de manejo autorizadas pelo IBAMA."
  },
  {
   "titulo": "Tucunaré no Amazonas",
   "texto": "O PL estadual 249/2023, aprovado na Assembleia, regulamenta a pesca esportiva do tucunaré (proíbe a pesca comercial e libera o consumo próprio). Confira as regras e o zoneamento vigentes."
  },
  {
   "titulo": "Unidades de conservação",
   "texto": "Parques e reservas (ex.: Anavilhanas) têm regras próprias. Informe-se antes de pescar dentro deles."
  }
 ],
 "checklist": {
  "Documentos e segurança": [
   "Licença de pesca (digital ou impressa)",
   "Documento com foto",
   "Colete salva-vidas",
   "Repelente e roupa de manga longa",
   "Kit de primeiros socorros",
   "Avisar alguém do roteiro e da volta",
   "Protetor solar, chapéu e água"
  ],
  "Equipamento": [
   "Vara de ação média/pesada",
   "Carretilha ou molinete com linha multifilamento",
   "Líder de fluorcarbono",
   "Iscas artificiais de superfície (zara, hélice)",
   "Iscas de meia-água (jig, shad)",
   "Alicate de contenção e boca-de-peixe",
   "Balança e fita métrica (pesque e solte)"
  ],
  "Pesque e solte": [
   "Molhar as mãos antes de tocar no peixe",
   "Tirar o anzol rápido (prefira sem farpa)",
   "Foto rápida, peixe na horizontal",
   "Soltar com o peixe recuperado, na água",
   "Caixa térmica só para o que pode ser levado"
  ]
 },
 "seguranca": "Banzeiro (ondas do vento e das embarcações) e temporais de tarde são o maior risco: colete sempre e volte antes do escuro. No Encontro das Águas a correnteza é forte. Na seca, troncos e bancos de areia ficam escondidos. Arraias de água doce nas praias: arraste os pés.",
 "links": [
  {
   "titulo": "Licença de pescador amador",
   "url": "https://www.gov.br/pt-br/servicos/solicitar-licenca-de-pescador-amador-ou-esportivoo",
   "desc": "gov.br — Ministério da Pesca"
  },
  {
   "titulo": "Todos os defesos vigentes",
   "url": "https://www.gov.br/mpa/pt-br/assuntos/pesca/periodo-de-defeso-1/acesse-aqui-a-planilha-com-todos-os-defesos-vigentes",
   "desc": "Planilha do MPA"
  },
  {
   "titulo": "Cartilha da pesca amadora",
   "url": "https://www.gov.br/mpa/pt-br/assuntos/pesca-amadora-e-esportiva/Cartilhadapescaamadoraeesportiva_online.pdf",
   "desc": "Regras de cota e transporte"
  },
  {
   "titulo": "Previsão do tempo — INMET",
   "url": "https://portal.inmet.gov.br/",
   "desc": "Alertas de chuva e vento"
  },
  {
   "titulo": "Nível dos rios — SGB (alerta hidrológico)",
   "url": "https://www.sgb.gov.br/sace/",
   "desc": "Serviço Geológico do Brasil"
  }
 ],
 "versaoDados": "2026-11-19"
});
