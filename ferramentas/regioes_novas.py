# Gera www/data/regioes/<id>.js para as novas regiões.
# Marés: ferramentas/mares/<arquivo>.json (gerados por ajustar_mare.py)
import json, os, sys
BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "..", "www", "data", "regioes")
MARES = os.path.join(BASE, "mares")

LIC = {"titulo":"Licença de pescador amador","texto":"Obrigatória. Emitida pelo Ministério da Pesca no gov.br, vale 1 ano no país todo. Desembarcada: R$ 20. Embarcada: R$ 60 (cobre com e sem barco). Há categorias isentas."}
COTA_MAR = {"titulo":"Cota por pescador","texto":"Até 15 kg + 1 exemplar em águas marinhas; até 10 kg + 1 exemplar em águas continentais e estuarinas (rios, mangues, lagoas)."}
COTA_RIO = {"titulo":"Cota por pescador","texto":"Até 10 kg + 1 exemplar em águas continentais, respeitando tamanhos mínimos e espécies em defeso."}
TRANSP = {"titulo":"Transporte do pescado","texto":"Leve o peixe inteiro. Postas, filés ou peixe sem cabeça dificultam a fiscalização e podem gerar autuação."}
VENDA = {"titulo":"Pesca amadora não é comércio","texto":"O que a pesca amadora captura não pode ser vendido. Pesca esportiva = pesque e solte."}
MERO = {"titulo":"Espécies protegidas","texto":"Mero: espécie criticamente ameaçada, com captura proibida no Brasil por moratória desde 2002 — confira a portaria vigente. Várias raias e tubarões também são protegidos: solte com cuidado."}

LINKS_BASE = [
  {"titulo":"Tábuas de maré — Marinha (DHN/CHM)","url":"https://www.marinha.mil.br/chm/tabuas-de-mare","desc":"Previsão oficial dos portos"},
  {"titulo":"Licença de pescador amador","url":"https://www.gov.br/pt-br/servicos/solicitar-licenca-de-pescador-amador-ou-esportivoo","desc":"gov.br — Ministério da Pesca"},
  {"titulo":"Todos os defesos vigentes","url":"https://www.gov.br/mpa/pt-br/assuntos/pesca/periodo-de-defeso-1/acesse-aqui-a-planilha-com-todos-os-defesos-vigentes","desc":"Planilha do MPA"},
  {"titulo":"Cartilha da pesca amadora","url":"https://www.gov.br/mpa/pt-br/assuntos/pesca-amadora-e-esportiva/Cartilhadapescaamadoraeesportiva_online.pdf","desc":"Regras de cota e transporte"},
  {"titulo":"Previsão do tempo — INMET","url":"https://portal.inmet.gov.br/","desc":"Alertas de chuva e vento"},
]
LINKS_RIO = [l for l in LINKS_BASE if "Marinha" not in l["titulo"]]

CHECK_MAR = {
  "Documentos e segurança":["Licença de pesca (digital ou impressa)","Documento com foto","Colete salva-vidas (embarcada)","Celular carregado + saco estanque","Avisar alguém do horário de volta","Tábua de maré conferida","Protetor solar, boné e água"],
  "Equipamento":["Vara e molinete/carretilha","Linha e líder de reserva","Anzóis variados","Chumbos (pirâmide para praia)","Empates de aço","Alicate e boca-de-peixe","Lanterna de cabeça"],
  "Iscas e conservação":["Camarão vivo ou congelado","Sardinha / filé","Artificiais: shad, jig, plug","Caixa térmica com gelo","Balde e puçá","Pano para manusear peixe"]}
CHECK_RIO = {
  "Documentos e segurança":["Licença de pesca (digital ou impressa)","Documento com foto","Colete salva-vidas","Repelente e roupa de manga longa","Kit de primeiros socorros","Avisar alguém do roteiro e da volta","Protetor solar, chapéu e água"],
  "Equipamento":["Vara de ação média/pesada","Carretilha ou molinete com linha multifilamento","Líder de fluorcarbono","Iscas artificiais de superfície (zara, hélice)","Iscas de meia-água (jig, shad)","Alicate de contenção e boca-de-peixe","Balança e fita métrica (pesque e solte)"],
  "Pesque e solte":["Molhar as mãos antes de tocar no peixe","Tirar o anzol rápido (prefira sem farpa)","Foto rápida, peixe na horizontal","Soltar com o peixe recuperado, na água","Caixa térmica só para o que pode ser levado"]}

NE_CARANG = {"nome":"Caranguejo-uçá (andadas)","de":[1,1],"ate":[4,30],"nota":"No Nordeste a captura é proibida em períodos de 6 dias nas andadas (luas nova e cheia). Em 2026 incluiu 18–23/jan, 1–6/fev, 17–22/fev, 3–8/mar e 18–23/mar. As datas mudam todo ano."}
SSE_CARANG = {"nome":"Caranguejo-uçá","de":[10,1],"ate":[12,31],"nota":"Sul/Sudeste: proibida a captura de machos e fêmeas de 1/out a 30/nov e de fêmeas até 31/dez (IN IBAMA nº 105/2006)."}
SSE_CAMARAO = {"nome":"Camarões (rosa, branco, sete-barbas e outros)","de":[1,28],"ate":[4,30],"nota":"Defeso no Sul e Sudeste de 28/jan a 30/abr (Portaria SAP/MAPA nº 656/2022)."}
PARGO = {"nome":"Pargo","de":[12,15],"ate":[4,30],"nota":"Proibida a pesca do pargo de 15/dez a 30/abr (Portaria Interministerial MPA/MMA nº 66/2026)."}
PIRACEMA_SE = {"nome":"Piracema — rios","de":[11,1],"ate":[2,28],"nota":"Nos rios das bacias do Atlântico Sudeste a pesca de espécies nativas é restrita de 1/nov a 28/fev. Vale para rios, não para o mar."}

def mare(arq, fonte, grande, pequena):
    d = json.load(open(os.path.join(MARES, arq + ".json")))
    return {"fonte": d.get("fonte") or fonte, "tabua": d["tabua"], "harmonico": d["harmonico"], "limiteMareGrande": grande, "limiteMarePequena": pequena}

def sp(id, nome, sci, amb, onde, iscas, epoca, dica):
    return {"id":id,"nome":nome,"cientifico":sci,"ambientes":amb,"onde":onde,"iscas":iscas,"epoca":epoca,"dica":dica}
def pt(nome, tipos, acesso, desc, mare_txt):
    return {"nome":nome,"tipos":tipos,"acesso":acesso,"descricao":desc,"mare":mare_txt}
def cal(nome, meses, tipo=None):
    c = {"nome":nome,"meses":meses}
    if tipo: c["tipo"] = tipo
    return c
def al(meses, tag, texto): return {"meses":meses,"tag":tag,"texto":texto}

R = []

# ---------------- SUL ----------------
R.append(dict(
  id="florianopolis", macro="Sul", nome="Florianópolis", estado="Santa Catarina", uf="SC",
  descricao="Ilha de Santa Catarina — baías Norte e Sul, Lagoa da Conceição e mar aberto. Maré pequena; vento e frentes frias mandam no mar.",
  lat=-27.60, lon=-48.55, fusoHoras=-3,
  mare=mare("florianopolis","temperaturadomar.pt (Florianópolis)",0.65,0.36),
  especies=[
    sp("anchova","Anchova","Pomatomus saltatrix",["praia","pedra","embarcada"],"Costões, praias de tombo e mar aberto, quando os cardumes encostam.","Sardinha, colher, jig e plugs de meia-água.","Mais forte no outono e inverno, com as frentes frias.","Dentes afiados: use empate de aço fino."),
    sp("tainha","Tainha","Mugil liza",["praia","estuário"],"Canal da Barra da Lagoa, baías e praias.","Massa, pão e minhoca; vara leve com boia.","Safra no outono e inverno (maio a julho).","Na safra, respeite as áreas de arrasto de praia dos pescadores artesanais."),
    sp("corvina","Corvina","Micropogonias furnieri",["praia","estuário","embarcada"],"Praias de tombo, canais das baías e fundos de lama.","Camarão, corrupto, minhoca-do-mar.","Melhor na primavera e no verão.","Pesca de fundo com chumbo pirâmide; à noite rende mais."),
    sp("papaterra","Papa-terra (betara)","Menticirrhus spp.",["praia"],"Praias de mar aberto (Moçambique, Santinho, Joaquina, Campeche).","Corrupto, tatuí, camarão.","Ano todo; melhor no verão.","Iscas pequenas e anzol pequeno, arremesso no repuxo."),
    sp("pampo","Pampo","Trachinotus spp.",["praia","pedra"],"Praias de tombo e costões com água limpa.","Tatuí, camarão, corrupto; jigs leves.","Verão e outono.","Briga muito para o tamanho; linha fina e fricção leve."),
    sp("robalo","Robalo","Centropomus spp.",["estuário","pedra"],"Lagoa da Conceição, canais, pontes e foz de rios.","Camarão vivo; artificiais junto à estrutura.","Melhor no verão (água quente).","Arremesse colado nos pilares e pedras."),
    sp("bagre","Bagres","Ariidae",["praia","estuário","pedra"],"Baías, pontes e trapiches.","Camarão, filé de peixe, sardinha.","Ano todo.","Cuidado com os ferrões."),
    sp("linguado","Linguado","Paralichthys spp.",["praia","estuário"],"Fundos de areia nas baías e na barra da Lagoa.","Peixinho vivo, shad arrastado no fundo.","Primavera e verão.","Ataca de baixo: recolha devagar rente ao fundo."),
    sp("baiacu","Baiacu","Sphoeroides testudineus, S. greeleyi, Lagocephalus laevigatus (Tetraodontidae)",["praia","estuário","pedra"],"Aparece em quase todo ponto: praias, canais, cais, pedras e mangue, geralmente no fundo.","Pega qualquer isca de fundo, principalmente camarão e filé de peixe.","Ano todo.","NÃO COMA: tem tetrodotoxina, veneno que não sai no cozimento nem no congelamento e não tem antídoto. Solte na água. Se alguém comer e sentir formigamento na boca, tontura ou falta de ar, ligue 192 (SAMU) na hora. Infla quando é tirado da água. Tem dentes fortes que cortam linha e roubam isca: se estiver pegando muito, troque de ponto. Para soltar, use alicate e não ponha o dedo perto da boca."),
  ],
  pontos=[
    pt("Pontes da Baía (Colombo Salles / Pedro Ivo)",["pedra","estuário"],"Desembarcada","Pilares e correnteza entre as baías Norte e Sul. Corvina, bagre, robalo e anchova.","Água em movimento: meio da enchente e da vazante."),
    pt("Barra da Lagoa (canal)",["estuário","praia"],"Desembarcada","Canal que liga a Lagoa da Conceição ao mar. Tainha, robalo, linguado e anchova.","Trocas de maré, quando a água corre no canal."),
    pt("Lagoa da Conceição",["estuário"],"Desembarcada / caiaque","Águas abrigadas com robalo, tainha, carapeva e siri.","Enchente traz água salgada e peixe para dentro."),
    pt("Praia do Moçambique / Santinho",["praia"],"Desembarcada","Praias de mar aberto para arremesso: papa-terra, corvina, pampo e anchova.","Enchente e preamar; mar calmo ou moderado."),
    pt("Costões do sul da ilha (Morro das Pedras, Pântano do Sul)",["pedra"],"Desembarcada","Costões com anchova, sargo e pampo.","Mar calmo; evite com ressaca e vento sul."),
    pt("Ribeirão da Ilha / Baía Sul",["estuário","embarcada"],"Desembarcada / embarcada","Baía rasa e abrigada: corvina, bagre, robalo.","Enchente e preamar."),
    pt("Reserva do Arvoredo — NÃO pescar",["embarcada"],"Proibido","Reserva Biológica Marinha do Arvoredo (ilhas Arvoredo, Deserta, Galé): proteção integral, pesca proibida.","—"),
  ],
  calendario=[cal("Chuva",[1,1,1,0.5,0.5,0.5,0.5,0.5,1,1,1,1],"chuva"),cal("Frentes frias / vento sul",[0,0,0,1,1,1,1,1,1,0,0,0],"vento"),
    cal("Anchova",[1,1,1,2,3,3,3,2,1,1,1,1]),cal("Tainha",[0,0,0,1,3,3,3,1,0,0,0,0]),cal("Corvina",[3,3,2,1,1,1,1,1,2,2,3,3]),
    cal("Papa-terra / pampo",[3,3,3,2,1,1,1,1,2,2,3,3]),cal("Robalo",[3,3,2,2,1,1,1,1,1,2,2,3]),
    cal("Camarão (defeso)",[0.5,1,1,1,0,0,0,0,0,0,0,0],"defeso"),cal("Caranguejo-uçá (defeso)",[0,0,0,0,0,0,0,0,0,1,1,1],"defeso")],
  defesos=[SSE_CAMARAO, SSE_CARANG],
  alertas=[al([4,5,6,7,8,9],"vento","Época de frentes frias: vento sul e ressaca podem chegar rápido. Acompanhe a previsão."),
           al([5,6,7],"tainha","Safra da tainha: respeite as áreas e a vigia da pesca artesanal de arrasto de praia.")],
  regras=[LIC, COTA_MAR, TRANSP, VENDA, MERO,
    {"titulo":"Reserva do Arvoredo","texto":"A Reserva Biológica Marinha do Arvoredo (entre Florianópolis e Bombinhas) é de proteção integral: não pesque lá."},
    {"titulo":"Piracema nos rios de SC","texto":"Na bacia do Rio Uruguai o defeso vai de 1/out a 31/jan. Para rios do litoral, confira a norma estadual vigente."}],
  checklist=CHECK_MAR,
  seguranca="A maré é pequena (menos de 1 m), mas o vento sul e as frentes frias levantam o mar e a água em poucas horas (maré meteorológica). Costões ficam muito escorregadios e as ondas de série pegam desprevenido: nunca pesque de costas para o mar. Em dia de ressaca, evite pedras e molhes.",
  links=LINKS_BASE+[{"titulo":"Tábua de Florianópolis usada no app","url":"https://www.temperaturadomar.pt/america-do-sul/brasil/florianopolis-ilha-de-santa-catarina/tides/month/all/?m=2027-7","desc":"temperaturadomar.pt"}]
))

R.append(dict(
  id="sao-francisco-do-sul", macro="Sul", nome="São Francisco do Sul", estado="Santa Catarina", uf="SC",
  descricao="Baía da Babitonga, praias de mar aberto e costões. Estuário rico em robalo, corvina e pescadas.",
  lat=-26.24, lon=-48.64, fusoHoras=-3,
  mare=mare("sfs","meteoconsult (São Francisco do Sul)",1.51,0.96),
  especies=[
    sp("robalo","Robalo (flecha e peva)","Centropomus spp.",["estuário","pedra","embarcada"],"Mangues, pedras e canais da Baía da Babitonga.","Camarão vivo, artificiais de meia-água e superfície.","Melhor da primavera ao fim do verão.","Pesque colado na estrutura nas viradas da maré."),
    sp("corvina","Corvina","Micropogonias furnieri",["estuário","praia","embarcada"],"Canais e poços da baía, praias de tombo.","Camarão, corrupto, filé de sardinha.","Primavera e verão.","Fundo de lama e cascalho nos canais."),
    sp("miraguaia","Miraguaia","Pogonias cromis",["estuário","embarcada"],"Canais profundos da baía.","Siri, caranguejo, camarão grande.","Inverno e primavera.","Peixe grande: equipamento reforçado."),
    sp("pescada","Pescadas","Cynoscion spp.",["estuário","embarcada"],"Canais e boca da baía.","Camarão, shad e jig.","Ano todo.","Perto do fundo, na correnteza moderada."),
    sp("anchova","Anchova","Pomatomus saltatrix",["praia","pedra","embarcada"],"Praias de mar aberto (Enseada, Ubatuba, Prainha) e costões.","Sardinha, colher, jig.","Outono e inverno.","Use empate de aço."),
    sp("papaterra","Papa-terra (betara)","Menticirrhus spp.",["praia"],"Praias de mar aberto.","Corrupto, tatuí, camarão.","Verão.","Anzol pequeno, arremesso no repuxo."),
    sp("bagre","Bagres","Ariidae",["estuário","praia","pedra"],"Trapiches e beira da baía.","Camarão, filé de peixe.","Ano todo.","Cuidado com os ferrões."),
    sp("tainha","Tainha","Mugil liza",["estuário","praia"],"Baía e praias.","Massa, pão, minhoca.","Maio a julho.","Ótima isca viva para robalo."),
    sp("pampo","Pampo","Trachinotus carolinus, T. goodei e T. marginatus (Carangidae)",["praia","pedra"],"Praias de tombo e de mar aberto, canais da arrebentação e beira de costões com água limpa.","Tatuí, corrupto, camarão; jig e colher pequenos.","Melhor no verão e outono.","Peixe de cardume, rápido e brigador: corre de lado na arrebentação. Linha fina (0,25 a 0,30 mm), anzol pequeno (nº 1 a 4) e fricção leve. Pesque na beira, no primeiro ou segundo canal da onda; não precisa arremessar longe."),
    sp("baiacu","Baiacu","Sphoeroides testudineus, S. greeleyi, Lagocephalus laevigatus (Tetraodontidae)",["praia","estuário","pedra"],"Aparece em quase todo ponto: praias, canais, cais, pedras e mangue, geralmente no fundo.","Pega qualquer isca de fundo, principalmente camarão e filé de peixe.","Ano todo.","NÃO COMA: tem tetrodotoxina, veneno que não sai no cozimento nem no congelamento e não tem antídoto. Solte na água. Se alguém comer e sentir formigamento na boca, tontura ou falta de ar, ligue 192 (SAMU) na hora. Infla quando é tirado da água. Tem dentes fortes que cortam linha e roubam isca: se estiver pegando muito, troque de ponto. Para soltar, use alicate e não ponha o dedo perto da boca."),
  ],
  pontos=[
    pt("Baía da Babitonga (embarcada)",["estuário","embarcada"],"Embarcada (com barqueiro local)","Ilhas, mangues e canais com robalo, corvina, miraguaia e pescadas.","Viradas da maré; cuidado com o canal de navegação dos navios."),
    pt("Prainha / Praia Grande",["praia"],"Desembarcada","Mar aberto para arremesso: papa-terra, pampo, corvina e anchova.","Enchente e preamar."),
    pt("Costões da Enseada",["pedra"],"Desembarcada","Pedras com anchova, sargo e robalo.","Mar calmo; evite ressaca."),
    pt("Canal do Linguado",["estuário"],"Desembarcada","Canal estreito entre a ilha e o continente: robalo, bagre, corvina.","Trocas de maré."),
    pt("Molhes da Barra do Sul (vizinho)",["pedra","praia"],"Desembarcada","Molhes no município vizinho (Balneário Barra do Sul): anchova, robalo, corvina.","Viradas da maré; mar calmo."),
  ],
  calendario=[cal("Chuva",[1,1,1,0.5,0.5,0.5,0.5,0.5,1,1,1,1],"chuva"),cal("Frentes frias / vento sul",[0,0,0,1,1,1,1,1,1,0,0,0],"vento"),
    cal("Robalo",[3,3,3,2,1,1,1,1,2,2,3,3]),cal("Corvina / pescada",[3,3,2,2,1,1,1,2,2,3,3,3]),cal("Anchova",[1,1,1,2,3,3,3,2,1,1,1,1]),
    cal("Tainha",[0,0,0,1,3,3,3,1,0,0,0,0]),cal("Camarão (defeso)",[0.5,1,1,1,0,0,0,0,0,0,0,0],"defeso"),cal("Caranguejo-uçá (defeso)",[0,0,0,0,0,0,0,0,0,1,1,1],"defeso")],
  defesos=[SSE_CAMARAO, SSE_CARANG],
  alertas=[al([4,5,6,7,8,9],"vento","Época de frentes frias: vento sul e ressaca podem chegar rápido.")],
  regras=[LIC, COTA_MAR, TRANSP, VENDA, MERO,
    {"titulo":"Navegação na Babitonga","texto":"A baía tem canal de acesso ao porto com navios grandes. Fique fora do canal balizado e não fundeie nele."}],
  checklist=CHECK_MAR,
  seguranca="Maré de até 1,5–1,8 m, mas o vento muda bastante o nível. Na baía, a correnteza fica forte nas marés grandes e o canal do porto tem tráfego de navios. Nos costões, cuidado com ondas de série e pedras com limo.",
  links=LINKS_BASE+[{"titulo":"Tábua de São Francisco do Sul usada no app","url":"https://marine.meteoconsult.fr/meteo-marine/horaires-des-marees/sao-francisco-do-sul-414/decembre-2026","desc":"meteoconsult"}]
))

# ---------------- SUDESTE ----------------
R.append(dict(
  id="bertioga", macro="Sudeste", nome="Bertioga", estado="São Paulo", uf="SP",
  descricao="Canal de Bertioga, rios Itapanhaú e Itaguaré e longas praias de mar aberto. Capital paulista do robalo de canal.",
  lat=-23.85, lon=-46.14, fusoHoras=-3,
  mare=mare("bertioga","tide-forecast.com (Bertioga)",1.04,0.62),
  especies=[
    sp("robalo","Robalo (flecha e peva)","Centropomus spp.",["estuário","pedra","embarcada"],"Canal de Bertioga, rios Itapanhaú e Itaguaré, mangues e pilares.","Camarão vivo, artificiais de meia-água, shad.","Melhor no verão e outono.","Água em movimento e estrutura: pilares, galhadas, pedras."),
    sp("carapeba","Carapeba","Diapterus/Eugerres spp.",["estuário"],"Canal e margens de mangue.","Camarão pequeno, minhoca.","Ano todo.","Anzol pequeno, perto do fundo."),
    sp("pescada","Pescadas","Cynoscion spp.",["estuário","embarcada"],"Canal e boca da barra.","Camarão, jig, shad.","Ano todo.","Rente ao fundo na correnteza moderada."),
    sp("betara","Betara (papa-terra)","Menticirrhus spp.",["praia"],"Praias da Enseada, Riviera, Boracéia.","Corrupto, tatuí, camarão.","Ano todo; melhor no verão.","Arremesso curto no repuxo."),
    sp("corvina","Corvina","Micropogonias furnieri",["praia","estuário"],"Praias e canal.","Camarão, corrupto.","Primavera e verão.","Noite e enchente rendem."),
    sp("pampo","Pampo","Trachinotus spp.",["praia"],"Praias de tombo.","Tatuí, camarão.","Verão.","Linha fina, fricção leve."),
    sp("bagre","Bagres","Ariidae",["estuário","praia"],"Canal e rios.","Camarão, filé de peixe.","Ano todo.","Cuidado com os ferrões."),
    sp("tainha","Tainha","Mugil spp.",["estuário","praia"],"Canal e praias.","Massa, pão, minhoca.","Outono e inverno.","Boa isca viva para robalo."),
    sp("baiacu","Baiacu","Sphoeroides testudineus, S. greeleyi, Lagocephalus laevigatus (Tetraodontidae)",["praia","estuário","pedra"],"Aparece em quase todo ponto: praias, canais, cais, pedras e mangue, geralmente no fundo.","Pega qualquer isca de fundo, principalmente camarão e filé de peixe.","Ano todo.","NÃO COMA: tem tetrodotoxina, veneno que não sai no cozimento nem no congelamento e não tem antídoto. Solte na água. Se alguém comer e sentir formigamento na boca, tontura ou falta de ar, ligue 192 (SAMU) na hora. Infla quando é tirado da água. Tem dentes fortes que cortam linha e roubam isca: se estiver pegando muito, troque de ponto. Para soltar, use alicate e não ponha o dedo perto da boca."),
  ],
  pontos=[
    pt("Canal de Bertioga",["estuário","embarcada"],"Desembarcada / embarcada","Canal entre Bertioga e Guarujá: robalo, carapeba, pescada e bagre.","Trocas de maré; cuidado com balsa e barcos."),
    pt("Rio Itapanhaú",["estuário","embarcada"],"Embarcada / caiaque","Rio de mangue com robalo e carapeba.","Começo da enchente e virada da preamar."),
    pt("Rio Itaguaré",["estuário"],"Caiaque / desembarcada","Rio preservado na divisa com a Riviera: robalo e carapeba.","Enchente."),
    pt("Praia da Enseada",["praia"],"Desembarcada","Praia longa para arremesso: betara, corvina, pampo.","Enchente e preamar; mar calmo."),
    pt("Forte São João / pedras da barra",["pedra"],"Desembarcada","Pedras na boca do canal: robalo e anchova.","Virada da maré."),
    pt("Boracéia / Riviera de São Lourenço",["praia"],"Desembarcada","Praias de mar aberto: betara, pampo, corvina.","Enchente."),
  ],
  calendario=[cal("Chuva",[1,1,1,0.5,0,0,0,0,0.5,1,1,1],"chuva"),cal("Frentes frias",[0,0,0,0,1,1,1,1,0,0,0,0],"vento"),
    cal("Robalo",[3,3,3,3,2,1,1,1,2,2,3,3]),cal("Betara / pampo",[3,3,3,2,2,1,1,1,2,2,3,3]),cal("Corvina / pescada",[3,3,2,2,2,1,1,2,2,3,3,3]),
    cal("Tainha",[0,0,0,1,2,3,3,1,0,0,0,0]),cal("Piracema rios (defeso)",[1,1,0,0,0,0,0,0,0,0,1,1],"defeso"),
    cal("Camarão (defeso)",[0.5,1,1,1,0,0,0,0,0,0,0,0],"defeso"),cal("Caranguejo-uçá (defeso)",[0,0,0,0,0,0,0,0,0,1,1,1],"defeso")],
  defesos=[SSE_CAMARAO, SSE_CARANG, PIRACEMA_SE],
  alertas=[al([12,1,2,3],"clima","Verão chuvoso: temporais à tarde e água turva nos rios."),
           al([5,6,7,8],"vento","Frentes frias: mar agitado nas praias.")],
  regras=[LIC, COTA_MAR, TRANSP, VENDA, MERO,
    {"titulo":"Áreas protegidas","texto":"O Parque Estadual Restinga de Bertioga e outras unidades de conservação podem ter regras próprias. Informe-se antes."}],
  checklist=CHECK_MAR,
  seguranca="Maré de cerca de 1 m, mas o canal tem correnteza forte e tráfego de balsas, lanchas e barcos de pesca: use colete e fique fora da rota. Nos rios de mangue, leve repelente e evite voltar no escuro. Arraias no raso: arraste os pés.",
  links=LINKS_BASE+[{"titulo":"Tábua de Bertioga usada no app","url":"https://www.tide-forecast.com/tide/Bertioga/tide-times","desc":"tide-forecast.com"}]
))

R.append(dict(
  id="angra-dos-reis", macro="Sudeste", nome="Angra dos Reis", estado="Rio de Janeiro", uf="RJ",
  descricao="Baía da Ilha Grande: centenas de ilhas, costões e foz de rios. Pesca embarcada de primeira — com áreas protegidas.",
  lat=-23.01, lon=-44.32, fusoHoras=-3,
  mare=mare("angra","temperaturadomar.pt (Angra dos Reis)",1.02,0.61),
  especies=[
    sp("robalo","Robalo","Centropomus spp.",["estuário","pedra","embarcada"],"Foz de rios (Bracuí, Mambucaba), mangues e costões.","Camarão vivo, artificiais de meia-água e superfície.","Verão e outono.","Costões com água batida e foz de rio na enchente."),
    sp("olhodeboi","Olho-de-boi","Seriola spp.",["embarcada"],"Lajes e parcéis fora da baía.","Isca viva, jig vertical.","Ano todo; melhor na água limpa.","Briga pesada: equipamento forte."),
    sp("xareu","Xaréu / xerelete","Caranx spp.",["embarcada","pedra"],"Lajes, pontas de ilha e correntezas.","Isca viva, poppers, jigs.","Verão.","Procure pássaros e cardumes de isca."),
    sp("anchova","Anchova","Pomatomus saltatrix",["embarcada","pedra"],"Pontas de ilha e costões.","Sardinha, colher, jig.","Outono e inverno.","Empate de aço."),
    sp("corvina","Corvina","Micropogonias furnieri",["embarcada","estuário"],"Fundos de lama da baía.","Camarão, filé de sardinha.","Primavera e verão.","Pesca de fundo parado."),
    sp("pescada","Pescada","Cynoscion spp.",["embarcada"],"Canais e fundos da baía.","Camarão, shad.","Ano todo.","Perto do fundo."),
    sp("sargo","Sargo / salema","Diplodus/Anisotremus spp.",["pedra"],"Costões das ilhas e do continente.","Camarão, marisco, siri pequeno.","Ano todo.","Anzol pequeno e chumbo leve."),
    sp("lula","Lula","Doryteuthis spp.",["embarcada"],"Baía, à noite com luz.","Zangarilho (jig de lula).","Inverno.","Pesca noturna com luz."),
    sp("pampo","Pampo","Trachinotus carolinus, T. goodei e T. marginatus (Carangidae)",["praia","pedra"],"Praias de tombo e de mar aberto, canais da arrebentação e beira de costões com água limpa.","Tatuí, corrupto, camarão; jig e colher pequenos.","Melhor no verão e outono.","Peixe de cardume, rápido e brigador: corre de lado na arrebentação. Linha fina (0,25 a 0,30 mm), anzol pequeno (nº 1 a 4) e fricção leve. Pesque na beira, no primeiro ou segundo canal da onda; não precisa arremessar longe."),
    sp("baiacu","Baiacu","Sphoeroides testudineus, S. greeleyi, Lagocephalus laevigatus (Tetraodontidae)",["praia","estuário","pedra"],"Aparece em quase todo ponto: praias, canais, cais, pedras e mangue, geralmente no fundo.","Pega qualquer isca de fundo, principalmente camarão e filé de peixe.","Ano todo.","NÃO COMA: tem tetrodotoxina, veneno que não sai no cozimento nem no congelamento e não tem antídoto. Solte na água. Se alguém comer e sentir formigamento na boca, tontura ou falta de ar, ligue 192 (SAMU) na hora. Infla quando é tirado da água. Tem dentes fortes que cortam linha e roubam isca: se estiver pegando muito, troque de ponto. Para soltar, use alicate e não ponha o dedo perto da boca."),
  ],
  pontos=[
    pt("Baía da Ilha Grande (embarcada)",["embarcada"],"Embarcada","Lajes, ilhas e parcéis: olho-de-boi, xaréu, anchova, corvina.","Trocas de maré; confira se a ilha é da ESEC Tamoios."),
    pt("Foz do Rio Bracuí",["estuário"],"Desembarcada / caiaque","Canais e mangue com robalo e carapeba.","Enchente."),
    pt("Foz do Rio Mambucaba",["estuário","praia"],"Desembarcada","Encontro do rio com o mar: robalo, tainha, carapeba.","Enchente e virada da preamar."),
    pt("Costões do continente (Monsuaba, Jacuecanga)",["pedra"],"Desembarcada","Pedras com sargo, salema, robalo e anchova.","Mar calmo; preamar."),
    pt("Ilhas da ESEC Tamoios — NÃO pescar",["embarcada"],"Proibido","29 ilhas, lajes e rochedos da Estação Ecológica de Tamoios: pesca proibida num raio de 1 km.","—"),
  ],
  calendario=[cal("Chuva",[1,1,1,0.5,0,0,0,0,0.5,1,1,1],"chuva"),cal("Frentes frias",[0,0,0,0,1,1,1,1,0,0,0,0],"vento"),
    cal("Robalo",[3,3,3,2,2,1,1,1,2,2,3,3]),cal("Olho-de-boi / xaréu",[3,3,3,2,2,2,2,2,2,3,3,3]),cal("Anchova",[1,1,1,2,3,3,3,2,1,1,1,1]),
    cal("Corvina / pescada",[3,3,2,2,1,1,1,2,2,3,3,3]),cal("Lula",[0,0,0,1,2,3,3,2,1,0,0,0]),
    cal("Piracema rios (defeso)",[1,1,0,0,0,0,0,0,0,0,1,1],"defeso"),cal("Camarão (defeso)",[0.5,1,1,1,0,0,0,0,0,0,0,0],"defeso"),cal("Caranguejo-uçá (defeso)",[0,0,0,0,0,0,0,0,0,1,1,1],"defeso")],
  defesos=[SSE_CAMARAO, SSE_CARANG, PIRACEMA_SE],
  alertas=[al([12,1,2,3],"clima","Verão muito chuvoso na Costa Verde: trombas d'água e água barrenta na foz dos rios."),
           al([1,2,3,4,5,6,7,8,9,10,11,12],"área","Antes de pescar perto de ilhas, confira se fazem parte da ESEC Tamoios (raio de 1 km proibido).")],
  regras=[LIC, COTA_MAR, TRANSP, VENDA, MERO,
    {"titulo":"Estação Ecológica de Tamoios","texto":"29 ilhas, ilhotas, lajes e rochedos entre Angra e Paraty, com entorno marinho de 1 km a partir de cada uma. É unidade de proteção integral: pesca proibida."},
    {"titulo":"Ilha Grande","texto":"Parques e reservas da Ilha Grande têm regras próprias de pesca. Informe-se no INEA antes de pescar perto da ilha."}],
  checklist=CHECK_MAR,
  seguranca="Maré pequena (cerca de 1 m) e baía abrigada, mas o tráfego de lanchas e escunas é intenso: use colete e luz de navegação. Temporais de verão chegam rápido pelas serras. Ao fundear, não ancore sobre corais e costões.",
  links=LINKS_BASE+[{"titulo":"Tabela de defesos do RJ (FIPERJ)","url":"https://www.rj.gov.br/fiperj/sites/default/files/arquivos-paginas/TABELA%20DE%20DEFESO_20250801_123614_0000_0.pdf","desc":"Fundação Instituto de Pesca do RJ"},
                    {"titulo":"Tábua de Angra usada no app","url":"https://www.temperaturadomar.pt/america-do-sul/brasil/angra-dos-reis/tides/month/all/","desc":"temperaturadomar.pt"}]
))

# ---------------- NORDESTE ----------------
R.append(dict(
  id="recife", macro="Nordeste", nome="Recife", estado="Pernambuco", uf="PE",
  descricao="Rios Capibaribe e Beberibe, Bacia do Pina e recifes costeiros. Camurupim no meio da cidade — e área de risco de tubarão no mar.",
  lat=-8.06, lon=-34.87, fusoHoras=-3,
  mare=mare("recife","temperaturadomar.pt (Recife)",2.03,1.38),
  especies=[
    sp("camurupim","Camurupim (tarpon)","Megalops atlanticus",["estuário","embarcada"],"Rios Capibaribe e Beberibe, pontes e cais do centro, Bacia do Pina.","Isca viva (tainha, sardinha); plugs de meia-água e superfície.","Ano todo; mais ativo na água quente.","Pesque e solte recomendado. Boca dura: ferre firme e várias vezes."),
    sp("robalo","Robalo","Centropomus spp.",["estuário","pedra"],"Mangues do Pina, pilares e cais.","Camarão vivo; artificiais.","Ano todo.","Estrutura e água em movimento."),
    sp("carapeba","Carapeba","Diapterus/Eugerres spp.",["estuário"],"Bacia do Pina e mangues.","Camarão, minhoca.","Ano todo.","Anzol pequeno."),
    sp("cioba","Cioba / ariocó / dentão","Lutjanus spp.",["embarcada"],"Recifes e naufrágios ao largo.","Lula, sardinha, isca viva.","Ano todo.","Embarcada com guia; fundo de pedra."),
    sp("guaiuba","Guaiúba","Ocyurus chrysurus",["embarcada"],"Recifes ao largo.","Sardinha, lula, engodo.","Ano todo.","Linha mais fina e engodo na água."),
    sp("cavala","Cavala / serra","Scomberomorus spp.",["embarcada"],"Mar aberto.","Corrico com colher e plug.","Segundo semestre.","Empate de aço."),
    sp("tainha","Tainha","Mugil spp.",["estuário"],"Rios e mangues.","Massa, pão.","Ano todo.","Melhor isca viva para camurupim."),
    sp("pacamao","Pacamão (peixe-sapo)","Batrachoides surinamensis / Amphichthys cryptocentrus (Batrachoididae)",["estuário","pedra"],"Fundos de lama e pedra, tocas em pedras, pilares e escombros perto do mangue e dos recifes.","Camarão, caranguejo, filé de peixe, sardinha.","Ano todo.","Fica parado na toca esperando a presa: isca no fundo, bem perto da pedra. Puxa forte para a toca logo após a ferrada. Boca grande e dentes: use alicate e segure com pano."),
    sp("bagre","Bagres","Ariidae",["estuário","praia"],"Rios, cais e praias.","Camarão, filé de peixe.","Ano todo.","Cuidado com os ferrões."),
    sp("pampo","Pampo","Trachinotus carolinus, T. goodei e T. falcatus (sernambiguara) (Carangidae)",["praia","pedra"],"Arrebentação de praias de areia, canais entre os bancos e beira de arrecifes e pedras com água limpa.","Tatuí, corrupto, camarão; jig e colher pequenos.","Ano todo; melhor com mar calmo e água clara, na enchente.","Peixe de cardume, rápido e brigador: corre de lado na arrebentação. Linha fina (0,25 a 0,30 mm), anzol pequeno (nº 1 a 4) e fricção leve. Pesque na beira, no primeiro ou segundo canal da onda; não precisa arremessar longe."),
    sp("baiacu","Baiacu","Sphoeroides testudineus, Lagocephalus laevigatus e baiacu-de-espinho (Diodontidae)",["praia","estuário","pedra"],"Aparece em quase todo ponto: praias, canais, cais, pedras e mangue, geralmente no fundo.","Pega qualquer isca de fundo, principalmente camarão e filé de peixe.","Ano todo.","NÃO COMA: tem tetrodotoxina, veneno que não sai no cozimento nem no congelamento e não tem antídoto. Solte na água. Se alguém comer e sentir formigamento na boca, tontura ou falta de ar, ligue 192 (SAMU) na hora. Infla quando é tirado da água. Tem dentes fortes que cortam linha e roubam isca: se estiver pegando muito, troque de ponto. Para soltar, use alicate e não ponha o dedo perto da boca."),
  ],
  pontos=[
    pt("Rio Capibaribe — pontes do centro",["estuário"],"Desembarcada","Cais e pontes no centro do Recife: camurupim, robalo e bagre.","Começo da vazante e enchente, com água em movimento."),
    pt("Bacia do Pina",["estuário","embarcada"],"Desembarcada / caiaque","Encontro de rios com mangue: robalo, carapeba, tainha, camurupim.","Trocas de maré."),
    pt("Molhe / Recife Antigo",["pedra"],"Desembarcada","Pedras e muralha do porto: camurupim, xaréu, bagre.","Viradas da maré."),
    pt("Recifes costeiros (embarcada)",["embarcada"],"Embarcada com guia","Recifes e naufrágios: cioba, ariocó, guaiúba, cavala.","Marés de quadratura, mar calmo."),
    pt("Praias de Boa Viagem / Pina — só arremesso",["praia"],"Desembarcada","Arremesso da areia: bagre, carapeba. Área de risco de tubarão: não entre na água.","Preamar; fique na areia."),
  ],
  calendario=[cal("Chuva",[0,0,0.5,1,1,1,1,0.5,0,0,0,0],"chuva"),cal("Vento forte",[0,0,0,0,0,0,0,1,1,1,0,0],"vento"),
    cal("Camurupim",[3,3,3,2,2,2,2,2,2,3,3,3]),cal("Robalo / carapeba",[2,2,2,3,3,3,3,2,2,2,2,2]),cal("Cioba / guaiúba",[2,2,2,1,1,1,1,2,3,3,3,2]),cal("Pacamão",[2,2,2,2,2,2,2,2,2,2,2,2]),
    cal("Cavala / serra",[1,1,1,1,1,1,2,3,3,3,2,1]),cal("Pargo (defeso)",[1,1,1,1,0,0,0,0,0,0,0,0.5],"defeso"),cal("Caranguejo-uçá (defeso)",[1,1,1,1,0,0,0,0,0,0,0,0],"defeso")],
  defesos=[PARGO, NE_CARANG],
  alertas=[al([4,5,6,7],"clima","Período chuvoso: rios mais barrentos; camurupim sobe para a superfície em água turva."),
           al([1,2,3,4,5,6,7,8,9,10,11,12],"tubarão","Grande Recife: área de risco de tubarão entre Olinda e Cabo. Pesque da areia, sem entrar no mar.")],
  regras=[LIC, COTA_MAR, TRANSP, VENDA, MERO,
    {"titulo":"Área de risco de tubarão","texto":"Decreto estadual define cerca de 33 km de litoral de risco no Grande Recife. Em 2,2 km de Piedade (Jaboatão) o banho de mar é proibido. Não limpe peixe nem jogue vísceras na água."}],
  checklist=CHECK_MAR,
  seguranca="Tubarão é risco real no Grande Recife: Boa Viagem e Piedade somam a maioria dos incidentes desde 1992. Pesque da areia ou de estruturas, não entre na água, não descarte vísceras no mar e respeite as placas. Nos rios, cuidado com bordas de cais e tráfego de barcos.",
  links=LINKS_BASE+[{"titulo":"Tábua de Recife usada no app","url":"https://www.temperaturadomar.pt/america-do-sul/brasil/recife/tides/month/all/","desc":"temperaturadomar.pt"}]
))

R.append(dict(
  id="fortaleza", macro="Nordeste", nome="Fortaleza", estado="Ceará", uf="CE",
  descricao="Espigões, porto do Mucuripe, Barra do Ceará e mar aberto com vento forte no segundo semestre.",
  lat=-3.72, lon=-38.52, fusoHoras=-3,
  mare=mare("fortaleza","temperaturadomar.pt (Fortaleza)",2.45,1.62),
  especies=[
    sp("ariaco","Ariacó","Lutjanus synagris",["embarcada","pedra"],"Fundos de pedra e recifes ao largo; espigões.","Lula, sardinha, camarão.","Ano todo.","Fundo de pedra, anzol médio."),
    sp("cavala","Cavala","Scomberomorus cavalla",["embarcada"],"Mar aberto.","Corrico com plug e colher; isca viva.","Segundo semestre.","Empate de aço."),
    sp("serra","Serra","Scomberomorus brasiliensis",["embarcada","pedra"],"Mar aberto e pontas de espigão.","Colher, plug, sardinha.","Segundo semestre.","Recolhimento rápido."),
    sp("guaiuba","Guaiúba","Ocyurus chrysurus",["embarcada"],"Recifes.","Sardinha, lula, engodo.","Ano todo.","Linha mais fina."),
    sp("biquara","Biquara / sapuruna","Haemulon spp.",["pedra","embarcada"],"Espigões e pedras.","Camarão, lula.","Ano todo.","Anzol pequeno."),
    sp("camurupim","Camurupim","Megalops atlanticus",["estuário","pedra"],"Barra do Ceará e Porto do Mucuripe.","Isca viva, plugs.","Ano todo.","Pesque e solte recomendado."),
    sp("robalo","Robalo","Centropomus spp.",["estuário"],"Foz do Rio Ceará e mangues.","Camarão vivo, artificiais.","Período chuvoso.","Enchente na foz."),
    sp("pacamao","Pacamão (peixe-sapo)","Batrachoides surinamensis / Amphichthys cryptocentrus (Batrachoididae)",["estuário","pedra"],"Fundos de lama e pedra, tocas em pedras, pilares e escombros perto do mangue e dos recifes.","Camarão, caranguejo, filé de peixe, sardinha.","Ano todo.","Fica parado na toca esperando a presa: isca no fundo, bem perto da pedra. Puxa forte para a toca logo após a ferrada. Boca grande e dentes: use alicate e segure com pano."),
    sp("bagre","Bagres","Ariidae",["praia","pedra","estuário"],"Praias, espigões e rios.","Camarão, filé.","Ano todo.","Cuidado com os ferrões."),
    sp("pampo","Pampo","Trachinotus carolinus, T. goodei e T. falcatus (sernambiguara) (Carangidae)",["praia","pedra"],"Arrebentação de praias de areia, canais entre os bancos e beira de arrecifes e pedras com água limpa.","Tatuí, corrupto, camarão; jig e colher pequenos.","Ano todo; melhor com mar calmo e água clara, na enchente.","Peixe de cardume, rápido e brigador: corre de lado na arrebentação. Linha fina (0,25 a 0,30 mm), anzol pequeno (nº 1 a 4) e fricção leve. Pesque na beira, no primeiro ou segundo canal da onda; não precisa arremessar longe."),
    sp("baiacu","Baiacu","Sphoeroides testudineus, Lagocephalus laevigatus e baiacu-de-espinho (Diodontidae)",["praia","estuário","pedra"],"Aparece em quase todo ponto: praias, canais, cais, pedras e mangue, geralmente no fundo.","Pega qualquer isca de fundo, principalmente camarão e filé de peixe.","Ano todo.","NÃO COMA: tem tetrodotoxina, veneno que não sai no cozimento nem no congelamento e não tem antídoto. Solte na água. Se alguém comer e sentir formigamento na boca, tontura ou falta de ar, ligue 192 (SAMU) na hora. Infla quando é tirado da água. Tem dentes fortes que cortam linha e roubam isca: se estiver pegando muito, troque de ponto. Para soltar, use alicate e não ponha o dedo perto da boca."),
  ],
  pontos=[
    pt("Espigões da Beira-Mar",["pedra"],"Desembarcada","Espigões de pedra ao longo da orla: biquara, ariacó, serra e bagre.","Preamar e começo da vazante; cuidado com ondas no vento forte."),
    pt("Porto do Mucuripe (molhe)",["pedra"],"Desembarcada (áreas liberadas)","Molhe e entorno do porto: camurupim, xaréu, serra.","Viradas da maré."),
    pt("Barra do Ceará",["estuário","praia"],"Desembarcada","Foz do Rio Ceará: robalo, camurupim, tainha, carapeba.","Enchente."),
    pt("Praia do Futuro",["praia"],"Desembarcada","Praia de mar aberto para arremesso: bagre, pampo, carapeba.","Enchente; vento fraco."),
    pt("Pesqueiros de recife (embarcada)",["embarcada"],"Embarcada com guia","Fundos de pedra ao largo: ariacó, guaiúba, cavala, serra.","Mar calmo (prefira o 1º semestre ou cedo)."),
  ],
  calendario=[cal("Chuva",[0.5,1,1,1,1,0.5,0,0,0,0,0,0],"chuva"),cal("Vento forte",[0,0,0,0,0,0,1,1,1,1,1,0],"vento"),
    cal("Cavala / serra",[1,1,1,1,1,2,3,3,3,3,2,1]),cal("Ariacó / guaiúba",[2,2,2,2,2,2,2,3,3,3,3,2]),cal("Camurupim",[3,3,3,2,2,2,2,2,2,3,3,3]),
    cal("Robalo",[2,3,3,3,3,2,1,1,1,1,1,2]),cal("Pacamão",[2,2,2,2,2,2,2,2,2,2,2,2]),cal("Pargo (defeso)",[1,1,1,1,0,0,0,0,0,0,0,0.5],"defeso"),cal("Caranguejo-uçá (defeso)",[1,1,1,1,0,0,0,0,0,0,0,0],"defeso")],
  defesos=[PARGO, NE_CARANG],
  alertas=[al([2,3,4,5],"clima","Quadra chuvosa: rios mais cheios e água turva na Barra do Ceará."),
           al([7,8,9,10,11],"vento","Temporada de vento forte (alísios): mar mexido. Embarcada de madrugada.")],
  regras=[LIC, COTA_MAR, TRANSP, VENDA, MERO,
    {"titulo":"Áreas do porto","texto":"Respeite as áreas restritas do Porto do Mucuripe e as orientações da Capitania dos Portos."}],
  checklist=CHECK_MAR,
  seguranca="Maré de até 3 m e vento forte de julho a novembro. Nos espigões, ondas podem varrer as pedras na preamar: fique longe da borda e não pesque sozinho. Na embarcada, mar fica grosso à tarde — saia cedo e volte antes do vento apertar.",
  links=LINKS_BASE+[{"titulo":"Tábua de Fortaleza usada no app","url":"https://www.temperaturadomar.pt/america-do-sul/brasil/fortaleza/tides/month/all/?m=2027-7","desc":"temperaturadomar.pt"}]
))

R.append(dict(
  id="canavieiras", macro="Nordeste", nome="Canavieiras", estado="Bahia", uf="BA",
  descricao="Rio Pardo, manguezais da Resex de Canavieiras e mar aberto — destino de robalo e de marlim-azul.",
  lat=-15.67, lon=-38.95, fusoHoras=-3,
  mare=mare("canavieiras","tide-forecast.com (Canavieiras)",1.55,1.07),
  especies=[
    sp("robalo","Robalo-flecha (cambriaçu)","Centropomus undecimalis / parallelus",["estuário","embarcada"],"Rio Pardo, canais e mangues da Resex.","Camarão vivo, artificiais de meia-água e superfície.","Ano todo; respeite o defeso do robalo.","Na Resex: mínimo de 40 cm."),
    sp("barrigamole","Robalo-peva (barriga-mole)","Centropomus pectinatus / ensiferus",["estuário"],"Mangues e gamboas.","Camarão vivo, shad pequeno.","Ano todo; respeite o defeso.","Na Resex: mínimo de 30 cm."),
    sp("camurupim","Camurupim","Megalops atlanticus",["estuário","embarcada"],"Foz do Rio Pardo e canais.","Isca viva, plugs.","Ano todo.","Pesque e solte recomendado."),
    sp("marlim","Marlim-azul","Makaira nigricans",["embarcada"],"Mar aberto, borda da plataforma.","Corrico com iscas de cabeça (lures) e isca natural.","Primavera e verão.","Pesca oceânica com barco preparado; pratique o pesque e solte."),
    sp("caranha","Caranha","Archosargus rhomboidalis",["estuário"],"Mangues e canais.","Camarão, siri pequeno.","Ano todo.","Na Resex: mínimo de 30 cm."),
    sp("vermelho","Vermelhos (ariocó, cioba)","Lutjanus spp.",["embarcada"],"Recifes e pedras ao largo.","Lula, sardinha.","Ano todo.","Fundo de pedra."),
    sp("tainha","Tainha","Mugil spp.",["estuário"],"Rio e mangues.","Massa, pão.","Ano todo.","Isca viva para robalo."),
    sp("pampo","Pampo","Trachinotus carolinus, T. goodei e T. falcatus (sernambiguara) (Carangidae)",["praia","pedra"],"Arrebentação de praias de areia, canais entre os bancos e beira de arrecifes e pedras com água limpa.","Tatuí, corrupto, camarão; jig e colher pequenos.","Ano todo; melhor com mar calmo e água clara, na enchente.","Peixe de cardume, rápido e brigador: corre de lado na arrebentação. Linha fina (0,25 a 0,30 mm), anzol pequeno (nº 1 a 4) e fricção leve. Pesque na beira, no primeiro ou segundo canal da onda; não precisa arremessar longe."),
    sp("baiacu","Baiacu","Sphoeroides testudineus, Lagocephalus laevigatus e baiacu-de-espinho (Diodontidae)",["praia","estuário","pedra"],"Aparece em quase todo ponto: praias, canais, cais, pedras e mangue, geralmente no fundo.","Pega qualquer isca de fundo, principalmente camarão e filé de peixe.","Ano todo.","NÃO COMA: tem tetrodotoxina, veneno que não sai no cozimento nem no congelamento e não tem antídoto. Solte na água. Se alguém comer e sentir formigamento na boca, tontura ou falta de ar, ligue 192 (SAMU) na hora. Infla quando é tirado da água. Tem dentes fortes que cortam linha e roubam isca: se estiver pegando muito, troque de ponto. Para soltar, use alicate e não ponha o dedo perto da boca."),
  ],
  pontos=[
    pt("Rio Pardo e canais (Resex)",["estuário","embarcada"],"Visitante: só com beneficiário da Resex","Rio e mangues com robalo, camurupim e caranha. Visitantes: apenas pesque e solte.","Enchente e virada da preamar."),
    pt("Barra de Canavieiras (foz)",["estuário","praia"],"Desembarcada","Encontro do rio com o mar: robalo, camurupim, tainha.","Enchente; atenção à correnteza na barra."),
    pt("Praias da Ilha de Atalaia",["praia"],"Desembarcada","Praias de mar aberto para arremesso.","Enchente e preamar."),
    pt("Mar aberto — marlim (embarcada)",["embarcada"],"Embarcada oceânica","Pesca de bico (marlim-azul) e grandes pelágicos em barco preparado.","Mar calmo; saída cedo."),
  ],
  calendario=[cal("Chuva",[0.5,0.5,1,1,1,1,0.5,0.5,0.5,0.5,0.5,0.5],"chuva"),
    cal("Robalo",[3,3,2,2,2,2,2,2,3,3,3,3]),cal("Camurupim",[3,3,3,2,2,2,2,2,2,3,3,3]),cal("Marlim-azul",[2,2,1,0,0,0,0,0,1,2,3,3]),
    cal("Vermelhos",[2,2,2,2,2,2,2,2,2,2,2,2]),cal("Caranguejo-uçá (defeso)",[1,1,1,1,0,0,0,0,0,0,0,0],"defeso")],
  defesos=[NE_CARANG],
  alertas=[al([1,2,3,4,5,6,7,8,9,10,11,12],"Resex","Na Resex de Canavieiras, visitante só pesca no pesque e solte, acompanhado de um beneficiário. Confira o defeso do robalo.")],
  regras=[LIC, COTA_MAR, TRANSP, VENDA, MERO,
    {"titulo":"Resex de Canavieiras — visitantes","texto":"Visitantes só podem pescar na modalidade pesque e solte, sem cota de transporte, e acompanhados de um beneficiário da Resex (Acordo de Gestão, Portaria ICMBio nº 1124/2018)."},
    {"titulo":"Resex — tamanhos mínimos","texto":"Robalo-flecha (cambriaçu): 40 cm. Robalo-peva (barriga-mole): 30 cm. Caranha: 30 cm. Caça submarina proibida em toda a Resex. No defeso do robalo, a pesca amadora no estuário é proibida."},
    {"titulo":"Resex — moradores","texto":"Moradores de Canavieiras, Belmonte e Una: até 5 kg + 1 exemplar por embarcação na pesca amadora/subsistência."}],
  checklist=CHECK_MAR,
  seguranca="A barra de Canavieiras tem correnteza e arrebentação fortes: atravesse só com barqueiro experiente e mar calmo. Nos mangues, leve repelente e água. A pesca oceânica exige barco com equipamentos de segurança e rádio.",
  links=LINKS_BASE+[{"titulo":"Acordo de Gestão da Resex de Canavieiras","url":"https://www.gov.br/icmbio/pt-br/acesso-a-informacao/institucional/legislacao/portarias/portarias-2018/portaria_1124_07dezembro2018.pdf","desc":"Portaria ICMBio nº 1124/2018"},
                    {"titulo":"Tábua de Canavieiras usada no app","url":"https://www.tide-forecast.com/tide/Canavieiras-Brazil/tide-times","desc":"tide-forecast.com"}]
))

# ---------------- NORTE (rio) ----------------
AM_DEF = [
  {"nome":"Tambaqui","de":[10,1],"ate":[3,31],"nota":"Defeso na bacia amazônica de 1/out a 31/mar (IN MMA nº 35/2005). Tamanho mínimo: 55 cm."},
  {"nome":"Pirapitinga, mapará, sardinha, pacu, aruanã, matrinxã, caparari e surubim","de":[11,15],"ate":[3,15],"nota":"Defeso no Amazonas de 15/nov a 15/mar. Mínimos: aruanã 50 cm, caparari 80 cm, surubim 80 cm, pacu 15 cm."},
  {"nome":"Pirarucu","de":[1,1],"ate":[12,31],"nota":"No Amazonas, a pesca do pirarucu é proibida o ano todo, exceto em áreas de manejo autorizadas pelo IBAMA."},
]
RIO_INFO = {
  "enchente":{"nome":"Enchente","desc":"O rio sobe e invade a floresta (igapó). O peixe se espalha.","dica":"Pesca mais difícil: procure bocas de lago e igarapé, onde a água nova entra."},
  "cheia":{"nome":"Cheia","desc":"Nível máximo. Floresta alagada e peixe muito espalhado.","dica":"Pior época para tucunaré. Bagres no canal e beiradas de mata."},
  "vazante":{"nome":"Vazante","desc":"O rio desce e o peixe sai da mata para lagos e canais.","dica":"Melhora a cada semana: bocas de lago e pontas de praia."},
  "seca":{"nome":"Seca","desc":"Nível mais baixo. Lagos e praias expostos; peixe concentrado.","dica":"Melhor época para tucunaré e pesca de lago. Cuidado com bancos de areia na navegação."},
}
R.append(dict(
  id="manaus", macro="Norte", nome="Manaus", estado="Amazonas", uf="AM",
  descricao="Rio Negro, Encontro das Águas e lagos de várzea. Sem maré: o que manda é a cheia e a seca do rio.",
  lat=-3.13, lon=-60.02, fusoHoras=-4,
  rio={"nome":"Rio Negro","fases":["enchente","enchente","enchente","enchente","enchente","cheia","cheia","vazante","vazante","seca","seca","enchente"],
       "info":RIO_INFO,"nota":"Em Manaus o pico da cheia costuma ocorrer em junho/julho e o nível mais baixo em outubro/novembro. Varia bastante de ano para ano.",
       "link":{"titulo":"Nível dos rios — SGB (alerta hidrológico)","url":"https://www.sgb.gov.br/sace/"}},
  especies=[
    sp("tucunare","Tucunaré (açu, paca, borboleta)","Cichla spp.",["lago","rio","embarcada"],"Lagos, igapós e beiradas de pedra do Rio Negro e de Balbina.","Iscas artificiais de superfície (zara, hélice) e meia-água (jig).","Melhor na vazante e seca (agosto a março).","Pesque e solte recomendado. Ataque na superfície: espere sentir o peso antes de fisgar."),
    sp("tambaqui","Tambaqui","Colossoma macropomum",["lago","rio"],"Lagos de várzea e beiras alagadas.","Frutas e sementes da beira (seringa, jauari), massa.","Fora do defeso (abr–set).","Defeso 1/out–31/mar; mínimo 55 cm."),
    sp("matrinxa","Matrinxã","Brycon amazonicus",["rio","igarapé"],"Corredeiras, igarapés e beira de mata.","Frutas, massa, iscas pequenas.","Fora do defeso.","Defeso 15/nov–15/mar."),
    sp("jaraqui","Jaraqui","Semaprochilodus spp.",["rio"],"Canais e beiradas.","Massa, iscas pequenas.","Vazante.","Peixe de cardume, muito consumido em Manaus."),
    sp("aruana","Aruanã","Osteoglossum bicirrhosum",["lago","igarapé"],"Beiras de lago e igapó, na superfície.","Iscas de superfície pequenas, mosca.","Fora do defeso.","Defeso 15/nov–15/mar; mínimo 50 cm."),
    sp("pirarara","Pirarara / bagres","Phractocephalus hemioliopterus e outros",["rio","embarcada"],"Poços do canal, Encontro das Águas.","Pedaços de peixe, isca viva.","Ano todo.","Equipamento pesado; surubim e caparari têm defeso e mínimo de 80 cm."),
    sp("piranha","Piranha-preta","Serrasalmus rhombeus",["rio","lago"],"Lagos e canais.","Pedaços de peixe ou carne.","Seca.","Use empate de aço e alicate."),
    sp("pirarucu","Pirarucu (proibido)","Arapaima gigas",["lago"],"Lagos de várzea.","—","Proibido fora de manejo.","Pesca proibida no Amazonas fora de áreas de manejo autorizadas."),
    sp("baiacu","Baiacu-amazônico","Colomesus asellus (Tetraodontidae)",["rio","praia"],"Praias de areia e beiras de rio de água barrenta, em cardumes.","Rouba qualquer isca pequena de fundo: minhoca, massa, pedaço de peixe.","Mais comum na seca, quando as praias aparecem.","NÃO COMA: tem tetrodotoxina, veneno que não sai no cozimento nem no congelamento e não tem antídoto. Solte na água. Se alguém comer e sentir formigamento na boca, tontura ou falta de ar, ligue 192 (SAMU) na hora. Pequeno, rouba a isca e corta a linha com os dentes. Solte com alicate."),
  ],
  pontos=[
    pt("Rio Tarumã-Açu",["rio","embarcada"],"Embarcada","Afluente do Rio Negro perto da cidade: tucunaré, aruanã, piranha.","Seca e vazante."),
    pt("Encontro das Águas",["rio","embarcada"],"Embarcada","Encontro do Negro com o Solimões: bagres grandes no canal.","Ano todo; cuidado com a correnteza."),
    pt("Lago do Janauari",["lago","embarcada"],"Embarcada","Lago de várzea do outro lado do rio: tucunaré, aruanã, tambaqui (fora do defeso).","Vazante e seca."),
    pt("Represa de Balbina (Presidente Figueiredo)",["lago","embarcada"],"Embarcada (cerca de 180 km de Manaus)","Lago de hidrelétrica com muito tucunaré entre paliteiros.","Ano todo; melhor na seca."),
    pt("Igarapés de Presidente Figueiredo",["igarapé"],"Desembarcada","Igarapés e corredeiras: matrinxã e piabas.","Fora do defeso; água baixa."),
  ],
  calendario=[cal("Chuva",[1,1,1,1,1,0.5,0,0,0,0.5,0.5,1],"chuva"),
    cal("Tucunaré",[2,2,1,1,0,0,1,2,3,3,3,2]),cal("Bagres",[2,2,2,2,2,2,2,3,3,3,3,2]),cal("Jaraqui",[1,1,1,1,1,1,2,3,3,2,1,1]),
    cal("Tambaqui (defeso)",[1,1,1,0,0,0,0,0,0,1,1,1],"defeso"),cal("Pacu, matrinxã, aruanã… (defeso)",[1,1,0.5,0,0,0,0,0,0,0,0.5,1],"defeso"),
    cal("Pirarucu (proibido)",[1,1,1,1,1,1,1,1,1,1,1,1],"defeso")],
  defesos=AM_DEF,
  alertas=[al([12,1,2,3,4,5],"clima","Período chuvoso: temporais fortes à tarde e banzeiro no rio."),
           al([9,10,11],"seca","Seca: bancos de areia e troncos expostos — navegue devagar e com piloto local.")],
  regras=[LIC, COTA_RIO, TRANSP, VENDA,
    {"titulo":"Pirarucu","texto":"Proibido pescar pirarucu no Amazonas fora de áreas de manejo autorizadas pelo IBAMA."},
    {"titulo":"Tucunaré no Amazonas","texto":"O PL estadual 249/2023, aprovado na Assembleia, regulamenta a pesca esportiva do tucunaré (proíbe a pesca comercial e libera o consumo próprio). Confira as regras e o zoneamento vigentes."},
    {"titulo":"Unidades de conservação","texto":"Parques e reservas (ex.: Anavilhanas) têm regras próprias. Informe-se antes de pescar dentro deles."}],
  checklist=CHECK_RIO,
  seguranca="Banzeiro (ondas do vento e das embarcações) e temporais de tarde são o maior risco: colete sempre e volte antes do escuro. No Encontro das Águas a correnteza é forte. Na seca, troncos e bancos de areia ficam escondidos. Arraias de água doce nas praias: arraste os pés.",
  links=LINKS_RIO+[{"titulo":"Nível dos rios — SGB (alerta hidrológico)","url":"https://www.sgb.gov.br/sace/","desc":"Serviço Geológico do Brasil"}]
))

R.append(dict(
  id="barcelos", macro="Norte", nome="Barcelos", estado="Amazonas", uf="AM",
  descricao="Médio Rio Negro, Arquipélago de Mariuá e afluentes como Aracá e Demeni. Polo nacional do tucunaré-açu.",
  lat=-0.97, lon=-62.92, fusoHoras=-4,
  rio={"nome":"Rio Negro (médio)","fases":["seca","enchente","enchente","enchente","enchente","cheia","cheia","vazante","vazante","seca","seca","seca"],
       "info":RIO_INFO,"nota":"Temporada de pesca esportiva costuma ir de setembro a março, com o rio baixando. O ritmo varia muito por ano e por afluente.",
       "link":{"titulo":"Nível dos rios — SGB (alerta hidrológico)","url":"https://www.sgb.gov.br/sace/"}},
  especies=[
    sp("tucunareacu","Tucunaré-açu","Cichla temensis",["lago","rio","embarcada"],"Lagoas, bocas de lago, pontas de praia e pedrais.","Zara, hélice, jigs grandes; iscas de superfície barulhentas.","Temporada de setembro a março (rio baixando).","Troféus passam de 10 kg. Pesque e solte é a regra da região."),
    sp("tucunarepaca","Tucunaré-paca e borboleta","Cichla spp.",["lago","rio"],"Lagos e igapós.","Iscas menores de superfície e meia-água.","Setembro a março.","Mais numerosos; ótimos para começar."),
    sp("cachorra","Peixe-cachorro (cachorra)","Hydrolycus scomberoides",["rio"],"Corredeiras e pedrais.","Iscas de meia-água, jigs.","Seca.","Dentes enormes: empate de aço."),
    sp("aruana","Aruanã","Osteoglossum bicirrhosum",["lago","igarapé"],"Beiras de lago na superfície.","Iscas pequenas de superfície, mosca.","Fora do defeso.","Defeso 15/nov–15/mar; mínimo 50 cm."),
    sp("trairao","Trairão","Hoplias aimara",["lago","igarapé"],"Galhadas e remansos.","Iscas de superfície.","Seca.","Mordida forte; alicate sempre."),
    sp("pirarara","Pirarara / bagres","Phractocephalus hemioliopterus e outros",["rio","embarcada"],"Poços do canal principal.","Peixe em pedaço, isca viva.","Ano todo.","Equipamento pesado."),
    sp("piranha","Piranha-preta","Serrasalmus rhombeus",["rio","lago"],"Lagos e canais.","Pedaços de peixe.","Seca.","Empate de aço."),
  ],
  pontos=[
    pt("Arquipélago de Mariuá",["rio","lago","embarcada"],"Embarcada (barco-hotel ou pousada)","Centenas de ilhas no Rio Negro, com lagos internos de tucunaré.","Seca e vazante."),
    pt("Rio Aracá",["rio","embarcada"],"Embarcada com operadora","Afluente de água preta famoso por tucunaré-açu grande.","Temporada set–mar."),
    pt("Rio Demeni",["rio","embarcada"],"Embarcada com operadora","Afluente com lagos e praias: tucunaré, cachorra, bagres.","Temporada set–mar."),
    pt("Lagos e igarapés perto da cidade",["lago","igarapé"],"Embarcada","Lagos de igapó com tucunaré-paca, aruanã e trairão.","Vazante e seca."),
  ],
  calendario=[cal("Chuva",[0.5,1,1,1,1,1,0.5,0.5,0,0,0.5,0.5],"chuva"),
    cal("Temporada tucunaré",[3,2,1,0,0,0,0,1,3,3,3,3]),cal("Peixe-cachorro",[2,1,1,0,0,0,0,1,2,3,3,3]),cal("Bagres",[2,2,2,2,2,2,2,2,2,2,2,2]),
    cal("Pacu, aruanã, matrinxã… (defeso)",[1,1,0.5,0,0,0,0,0,0,0,0.5,1],"defeso"),cal("Pirarucu (proibido)",[1,1,1,1,1,1,1,1,1,1,1,1],"defeso")],
  defesos=AM_DEF,
  alertas=[al([9,10,11,12,1,2,3],"temporada","Temporada de pesca esportiva: reserve com antecedência e pratique o pesque e solte."),
           al([4,5,6,7],"cheia","Cheia: peixe espalhado na floresta alagada. Fora da temporada de tucunaré.")],
  regras=[LIC, COTA_RIO, TRANSP, VENDA,
    {"titulo":"Pesque e solte","texto":"Barcelos vive do turismo de pesca esportiva do tucunaré-açu. A prática padrão é o pesque e solte."},
    {"titulo":"Tucunaré no Amazonas","texto":"O PL estadual 249/2023, aprovado na Assembleia, regulamenta a pesca esportiva do tucunaré (proíbe a pesca comercial e libera o consumo próprio). Confira com a operadora as regras e licenças exigidas."},
    {"titulo":"Pirarucu","texto":"Proibido pescar pirarucu no Amazonas fora de áreas de manejo autorizadas pelo IBAMA."},
    {"titulo":"Terras indígenas e unidades de conservação","texto":"Vários rios da região passam por terras indígenas e áreas protegidas: só pesque onde a operadora tiver autorização."}],
  checklist=CHECK_RIO,
  seguranca="Região remota: vá com operadora ou guia, leve medicamentos e kit de primeiros socorros, e informe o roteiro a alguém. Malária existe na região — consulte um serviço de saúde antes da viagem. Banzeiro e temporais são frequentes; colete sempre. Arraias de água doce nas praias: arraste os pés.",
  links=LINKS_RIO+[{"titulo":"Nível dos rios — SGB (alerta hidrológico)","url":"https://www.sgb.gov.br/sace/","desc":"Serviço Geológico do Brasil"}]
))

for r in R:
    r["versaoDados"] = "2026-11-19"
    path = os.path.join(OUT, r["id"] + ".js")
    with open(path, "w", encoding="utf-8") as f:
        f.write(f"/* Região: {r['nome']} ({r['uf']}) — gerado por ferramentas/regioes_novas.py */\n")
        f.write("PESCA.registrarRegiao(" + json.dumps(r, ensure_ascii=False, indent=1) + ");\n")
    print("ok", r["id"], os.path.getsize(path))
