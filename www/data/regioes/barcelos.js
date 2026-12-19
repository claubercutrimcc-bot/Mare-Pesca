/* Região: Barcelos (AM) — gerado por ferramentas/regioes_novas.py */
PESCA.registrarRegiao({
 "id": "barcelos",
 "macro": "Norte",
 "nome": "Barcelos",
 "estado": "Amazonas",
 "uf": "AM",
 "descricao": "Médio Rio Negro, Arquipélago de Mariuá e afluentes como Aracá e Demeni. Polo nacional do tucunaré-açu.",
 "lat": -0.97,
 "lon": -62.92,
 "fusoHoras": -4,
 "rio": {
  "nome": "Rio Negro (médio)",
  "fases": [
   "seca",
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
   "seca"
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
  "nota": "Temporada de pesca esportiva costuma ir de setembro a março, com o rio baixando. O ritmo varia muito por ano e por afluente.",
  "link": {
   "titulo": "Nível dos rios — SGB (alerta hidrológico)",
   "url": "https://www.sgb.gov.br/sace/"
  }
 },
 "especies": [
  {
   "id": "tucunareacu",
   "nome": "Tucunaré-açu",
   "cientifico": "Cichla temensis",
   "ambientes": [
    "lago",
    "rio",
    "embarcada"
   ],
   "onde": "Lagoas, bocas de lago, pontas de praia e pedrais.",
   "iscas": "Zara, hélice, jigs grandes; iscas de superfície barulhentas.",
   "epoca": "Temporada de setembro a março (rio baixando).",
   "dica": "Troféus passam de 10 kg. Pesque e solte é a regra da região."
  },
  {
   "id": "tucunarepaca",
   "nome": "Tucunaré-paca e borboleta",
   "cientifico": "Cichla spp.",
   "ambientes": [
    "lago",
    "rio"
   ],
   "onde": "Lagos e igapós.",
   "iscas": "Iscas menores de superfície e meia-água.",
   "epoca": "Setembro a março.",
   "dica": "Mais numerosos; ótimos para começar."
  },
  {
   "id": "cachorra",
   "nome": "Peixe-cachorro (cachorra)",
   "cientifico": "Hydrolycus scomberoides",
   "ambientes": [
    "rio"
   ],
   "onde": "Corredeiras e pedrais.",
   "iscas": "Iscas de meia-água, jigs.",
   "epoca": "Seca.",
   "dica": "Dentes enormes: empate de aço."
  },
  {
   "id": "aruana",
   "nome": "Aruanã",
   "cientifico": "Osteoglossum bicirrhosum",
   "ambientes": [
    "lago",
    "igarapé"
   ],
   "onde": "Beiras de lago na superfície.",
   "iscas": "Iscas pequenas de superfície, mosca.",
   "epoca": "Fora do defeso.",
   "dica": "Defeso 15/nov–15/mar; mínimo 50 cm."
  },
  {
   "id": "trairao",
   "nome": "Trairão",
   "cientifico": "Hoplias aimara",
   "ambientes": [
    "lago",
    "igarapé"
   ],
   "onde": "Galhadas e remansos.",
   "iscas": "Iscas de superfície.",
   "epoca": "Seca.",
   "dica": "Mordida forte; alicate sempre."
  },
  {
   "id": "pirarara",
   "nome": "Pirarara / bagres",
   "cientifico": "Phractocephalus hemioliopterus e outros",
   "ambientes": [
    "rio",
    "embarcada"
   ],
   "onde": "Poços do canal principal.",
   "iscas": "Peixe em pedaço, isca viva.",
   "epoca": "Ano todo.",
   "dica": "Equipamento pesado."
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
   "iscas": "Pedaços de peixe.",
   "epoca": "Seca.",
   "dica": "Empate de aço."
  }
 ],
 "pontos": [
  {
   "nome": "Arquipélago de Mariuá",
   "tipos": [
    "rio",
    "lago",
    "embarcada"
   ],
   "acesso": "Embarcada (barco-hotel ou pousada)",
   "descricao": "Centenas de ilhas no Rio Negro, com lagos internos de tucunaré.",
   "mare": "Seca e vazante."
  },
  {
   "nome": "Rio Aracá",
   "tipos": [
    "rio",
    "embarcada"
   ],
   "acesso": "Embarcada com operadora",
   "descricao": "Afluente de água preta famoso por tucunaré-açu grande.",
   "mare": "Temporada set–mar."
  },
  {
   "nome": "Rio Demeni",
   "tipos": [
    "rio",
    "embarcada"
   ],
   "acesso": "Embarcada com operadora",
   "descricao": "Afluente com lagos e praias: tucunaré, cachorra, bagres.",
   "mare": "Temporada set–mar."
  },
  {
   "nome": "Lagos e igarapés perto da cidade",
   "tipos": [
    "lago",
    "igarapé"
   ],
   "acesso": "Embarcada",
   "descricao": "Lagos de igapó com tucunaré-paca, aruanã e trairão.",
   "mare": "Vazante e seca."
  }
 ],
 "calendario": [
  {
   "nome": "Chuva",
   "meses": [
    0.5,
    1,
    1,
    1,
    1,
    1,
    0.5,
    0.5,
    0,
    0,
    0.5,
    0.5
   ],
   "tipo": "chuva"
  },
  {
   "nome": "Temporada tucunaré",
   "meses": [
    3,
    2,
    1,
    0,
    0,
    0,
    0,
    1,
    3,
    3,
    3,
    3
   ]
  },
  {
   "nome": "Peixe-cachorro",
   "meses": [
    2,
    1,
    1,
    0,
    0,
    0,
    0,
    1,
    2,
    3,
    3,
    3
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
    2,
    2,
    2,
    2,
    2
   ]
  },
  {
   "nome": "Pacu, aruanã, matrinxã… (defeso)",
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
    9,
    10,
    11,
    12,
    1,
    2,
    3
   ],
   "tag": "temporada",
   "texto": "Temporada de pesca esportiva: reserve com antecedência e pratique o pesque e solte."
  },
  {
   "meses": [
    4,
    5,
    6,
    7
   ],
   "tag": "cheia",
   "texto": "Cheia: peixe espalhado na floresta alagada. Fora da temporada de tucunaré."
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
   "titulo": "Pesque e solte",
   "texto": "Barcelos vive do turismo de pesca esportiva do tucunaré-açu. A prática padrão é o pesque e solte."
  },
  {
   "titulo": "Tucunaré no Amazonas",
   "texto": "O PL estadual 249/2023, aprovado na Assembleia, regulamenta a pesca esportiva do tucunaré (proíbe a pesca comercial e libera o consumo próprio). Confira com a operadora as regras e licenças exigidas."
  },
  {
   "titulo": "Pirarucu",
   "texto": "Proibido pescar pirarucu no Amazonas fora de áreas de manejo autorizadas pelo IBAMA."
  },
  {
   "titulo": "Terras indígenas e unidades de conservação",
   "texto": "Vários rios da região passam por terras indígenas e áreas protegidas: só pesque onde a operadora tiver autorização."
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
 "seguranca": "Região remota: vá com operadora ou guia, leve medicamentos e kit de primeiros socorros, e informe o roteiro a alguém. Malária existe na região — consulte um serviço de saúde antes da viagem. Banzeiro e temporais são frequentes; colete sempre. Arraias de água doce nas praias: arraste os pés.",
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
