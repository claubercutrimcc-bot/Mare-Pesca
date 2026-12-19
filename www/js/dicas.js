/* Guia do iniciante — modalidades, material e dicas.
 * "onde": "mar" (regiões com maré), "rio" (regiões de rio) ou ambos.
 * Medidas são referências para começar; ajuste com o vendedor da loja de pesca da sua região. */
(function (P) {
  P.Dicas = {
    basico: [
      { t: "Tire a licença antes", d: "A licença de pescador amador sai no gov.br em poucos minutos. Desembarcada custa R$ 20 por ano." },
      { t: "Comece simples", d: "Um conjunto vara + molinete médio, linha, alguns anzóis, chumbos e isca natural já pegam peixe. Artificiais e equipamentos caros vêm depois." },
      { t: "Pesque com a água mexendo", d: "Use a aba Hoje: as horas perto da troca da maré (ou amanhecer e entardecer, no rio) costumam render mais." },
      { t: "Aprenda dois nós", d: "Palomar e clinch melhorado resolvem quase tudo. Molhe o nó com saliva antes de apertar." },
      { t: "Pergunte na loja e no local", d: "Quem pesca ali todo dia sabe a isca e o ponto da semana. Vale mais que qualquer guia." },
      { t: "Leve só o peixe permitido", d: "Respeite tamanho mínimo, defeso e cota. Na dúvida, solte: molhe as mãos e devolva rápido." },
    ],
    modalidades: [
      {
        id: "boia", nome: "Pesca com boia (a mais fácil)", onde: ["mar", "rio"],
        para: "Iniciantes e crianças. Tainha, carapeba, piabas, pacu e peixes pequenos de beira.",
        kit: ["Vara leve de 2,10 a 3,00 m (ou caniço)", "Molinete pequeno (tamanho 1000–2500)", "Linha monofilamento 0,20–0,25 mm", "Boia pequena e chumbinho", "Anzóis pequenos (nº 10 a 6)", "Isca: massa, pão, minhoca, camarão picado"],
        montagem: "Boia na linha, chumbinho uns 30 cm acima do anzol. Regule a profundidade para a isca ficar perto do fundo ou a meia-água.",
        dicas: ["Quando a boia afundar ou andar de lado, dê um toque firme para fisgar.", "Use pouca isca no anzol: peixe pequeno rouba isca grande.", "Ótima para pegar isca viva para pescarias maiores."],
        erros: ["Anzol grande demais.", "Fisgar ao primeiro toque leve, antes do peixe engolir."]
      },
      {
        id: "surfcast", nome: "Surfcasting (pesca de praia)", onde: ["mar"],
        para: "Praias de mar aberto: betara (papa-terra), corvina, pampo, bagre, anchova.",
        kit: ["Vara de 3,90 a 4,50 m (para chumbos de 100 a 200 g)", "Molinete grande de carretel longo (tamanho 5000–8000)", "Linha mono 0,30–0,35 mm ou multifilamento 20 lb", "Shock leader (linha mais grossa) 0,50–0,60 mm, com cerca de 2 vezes o comprimento da vara", "Chumbo pirâmide ou com garras, 60 a 150 g", "Anzóis 1/0–2/0 (nº 4 a 1 para betara)", "Pé de vara (suporte na areia)", "Isca: camarão, corrupto, tatuí, sardinha, minhoca-do-mar"],
        montagem: "Montagem de fundo com 2 anzóis em pernadas curtas acima do chumbo (paternoster). Shock leader emendado na linha para aguentar o arremesso.",
        dicas: ["Leia a praia: água mais escura e sem espuma marca vala funda — é ali que o peixe come.", "Enchente e preamar costumam ser as melhores horas.", "Arremesse e deixe a linha esticada; o toque aparece na ponta da vara.", "Lave o equipamento com água doce depois."],
        erros: ["Arremessar sem shock leader (a linha estoura e o chumbo vira projétil).", "Iscar demais: o peixe pequeno limpa o anzol."]
      },
      {
        id: "pedra", nome: "Pedra, molhe e espigão", onde: ["mar"],
        para: "Costões, molhes e espigões: robalo, bagre, sargo, biquara, anchova, serra.",
        kit: ["Vara de 2,40 a 3,00 m, ação média-pesada", "Molinete 3000–4000", "Linha mono 0,35–0,40 mm (resiste ao atrito na pedra)", "Chumbo oliva (corre na linha) de 20 a 60 g", "Anzóis 1/0 a 3/0", "Puçá de cabo longo para tirar o peixe", "Calçado antiderrapante e luvas"],
        montagem: "Chumbo corrido (oliva) até um girador, e 50–80 cm de líder até o anzol. Assim o peixe pega a isca sem sentir o peso.",
        dicas: ["Pesque nas viradas da maré.", "Não pesque de costas para o mar e nunca sozinho.", "Leve garateias extras: a pedra prende muito."],
        erros: ["Linha fina demais (corta na pedra).", "Ficar na beirada com mar grosso."]
      },
      {
        id: "estuario", nome: "Estuário, mangue e canal", onde: ["mar"],
        para: "Robalo, carapeba, pescada, corvina, camurupim em rios, canais e mangues.",
        kit: ["Vara de 1,80 a 2,10 m, 10–20 lb", "Molinete 2500–3000 ou carretilha perfil baixo", "Multifilamento 15–20 lb + líder de fluorcarbono 25–40 lb", "Anzol wide gap 1/0 a 3/0", "Chumbo oliva leve ou boia", "Isca: camarão vivo (a melhor), tainha pequena viva"],
        montagem: "Camarão vivo iscado pela cabeça (sem atingir o ponto escuro), com chumbo corrido leve ou boia, perto de pilares, galhadas e beira de mangue.",
        dicas: ["Água em movimento é tudo: começo da enchente e virada da preamar.", "Mantenha o camarão vivo com aerador.", "Puxe o peixe para longe da estrutura logo após fisgar."],
        erros: ["Deixar o peixe correr para dentro do mangue ou pilar.", "Isca morta onde o robalo só come vivo."]
      },
      {
        id: "artificial", nome: "Iscas artificiais", onde: ["mar", "rio"],
        para: "Predadores: robalo, anchova, serra, xaréu, tucunaré, peixe-cachorro.",
        kit: ["Vara de 1,68 a 1,83 m, ação rápida, 10–20 lb (30–50 lb para tucunaré-açu)", "Carretilha perfil baixo ou molinete 2500–3000", "Multifilamento 15–30 lb (até 50 lb no tucunaré-açu)", "Líder de fluorcarbono 25–60 lb; empate de aço para anchova, serra e peixe-cachorro", "Kit de 3 tipos: superfície (zara/stick, hélice), meia-água (plug de barbela/minnow), fundo (shad com jig head, jig)", "Alicate de bico e alicate de contenção"],
        montagem: "Nó direto no líder ou snap pequeno (sem girador pesado, que atrapalha a ação da isca).",
        dicas: ["Água limpa: cores naturais. Água turva: cores escuras ou chamativas.", "Varie o trabalho: toques de ponta, pausas e velocidade.", "Superfície rende no amanhecer e entardecer; meia-água e fundo no resto do dia.", "No tucunaré, espere sentir o peso antes de fisgar na isca de superfície."],
        erros: ["Recolher sempre igual e rápido demais.", "Comprar muitas iscas antes de dominar três."]
      },
      {
        id: "embarcada", nome: "Pesca embarcada (fundo e jig)", onde: ["mar", "rio"],
        para: "Corvina, pescadas, vermelhos, olho-de-boi, bagres grandes, pirarara.",
        kit: ["Vara de 1,80 a 2,10 m, média-pesada", "Molinete 4000–6000 ou carretilha", "Multifilamento 30–50 lb + líder 40–60 lb", "Chumbos de 50 a 200 g (mais pesado com mais correnteza)", "Montagem de fundo com 2 anzóis, ou jigs de 40 a 150 g", "Colete salva-vidas para todos"],
        montagem: "Chumbo na ponta e anzóis em pernadas acima (paternoster), ou jig vertical trabalhado do fundo para cima.",
        dicas: ["Prefira marés pequenas: menos correnteza, chumbo mais leve.", "Saia cedo: o vento costuma apertar à tarde.", "Se enjoa, tome o remédio antes de embarcar e olhe para o horizonte."],
        erros: ["Sair sem conferir vento e previsão.", "Chumbo leve demais: a linha deita e não sente o fundo."]
      },
      {
        id: "rio", nome: "Rio e lago (barranco e voadeira)", onde: ["rio"],
        para: "Tucunaré, tambaqui, pacu, matrinxã, jaraqui, aruanã, bagres.",
        kit: ["Vara de 1,80 m média (ou pesada para bagres)", "Molinete 3000–4000 ou carretilha", "Multifilamento 20–30 lb (50–80 lb para bagres grandes)", "Anzóis 1/0 a 6/0 conforme o peixe", "Isca natural: frutas e sementes da beira (tambaqui/pacu), massa, peixe em pedaço (bagres)", "Artificiais de superfície para tucunaré"],
        montagem: "Para fruta e massa: chumbo leve corrido. Para bagre: chumbo pesado e isca grande no fundo do canal.",
        dicas: ["Na seca, o peixe se concentra nos lagos e bocas de lago.", "Respeite os defesos — vários peixes do Amazonas ficam proibidos de nov a mar.", "Pirarucu: proibido fora do manejo."],
        erros: ["Pescar sem guia em rio desconhecido.", "Esquecer repelente e água."]
      },
      {
        id: "rede", nome: "Rede, tarrafa e espinhel: não use", onde: ["mar", "rio"], alerta: true,
        para: "Essas artes são da pesca profissional. Não estão na lista de equipamentos permitidos ao pescador amador.",
        kit: ["Permitido ao amador: linha de mão, caniço simples, vara com molinete ou carretilha", "Também permitido: espingarda de mergulho ou arbalete (pesca subaquática, onde não for proibida)", "Para isca: bomba de sucção manual (corrupto, camarão de areia)", "Puçá: só para ajudar a tirar da água o peixe já fisgado"],
        montagem: "Precisa de isca viva? Compre na loja ou pesque com vara leve e boia (ótimo para tainha e sardinha).",
        dicas: ["Rede de espera, tarrafa e espinhel na mão de amador podem dar autuação e apreensão do material.", "Regras estaduais e de unidades de conservação podem ser ainda mais restritas."],
        erros: ["Achar que tarrafa para isca é liberada: confira a norma da sua região antes."]
      }
    ],
    nos: [
      { t: "Palomar", d: "O mais forte para anzol, girador e snap, inclusive em multifilamento. Dobre a linha, passe a alça pelo olho, dê um nó simples, passe o anzol pela alça e aperte." },
      { t: "Clinch melhorado", d: "Clássico para monofilamento. Passe a linha no olho, dê 5 a 7 voltas na própria linha, volte pela primeira alça e pela alça grande, molhe e aperte." },
      { t: "Uni-uni (emenda)", d: "Para emendar líder na linha principal ou shock leader. Um nó uni em cada ponta, um sobre o outro, depois puxe até encostarem." }
    ],
    erros: [
      "Equipamento desequilibrado: vara pesada com linha fina (ou o contrário).",
      "Fricção do molinete toda fechada — a linha estoura na primeira corrida.",
      "Esquecer de molhar o nó antes de apertar.",
      "Pescar na hora errada da maré e desistir do ponto.",
      "Deixar lixo, linha e anzol na praia ou no rio."
    ]
  };
})(window.PESCA);
