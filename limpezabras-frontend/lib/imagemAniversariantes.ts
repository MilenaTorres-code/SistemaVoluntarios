type AniversarianteImagem = {
  nome: string;
  dia: number;
};

const largura = 1080;
const preposicoes = ["da", "de", "do", "das", "dos", "e"];

function nomeFormatado(nome: string) {
  return nome
    .replace(/\(.*?\)/g, "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((parte, indice) =>
      indice > 0 && preposicoes.includes(parte)
        ? parte
        : parte.charAt(0).toUpperCase() + parte.slice(1)
    )
    .join(" ");
}

function carregarImagem(endereco: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const imagem = new Image();
    imagem.onload = () => resolve(imagem);
    imagem.onerror = reject;
    imagem.src = endereco;
  });
}

function retangulo(
  contexto: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  raio: number
) {
  contexto.beginPath();
  contexto.roundRect(x, y, w, h, raio);
}

function textoQueCabe(
  contexto: CanvasRenderingContext2D,
  texto: string,
  larguraMaxima: number,
  tamanho: number,
  fonte: string
) {
  let atual = tamanho;

  while (atual > 26) {
    contexto.font = `700 ${atual}px ${fonte}`;

    if (contexto.measureText(texto).width <= larguraMaxima) {
      return texto;
    }

    atual -= 2;
  }

  let cortado = texto;

  while (cortado.length > 3 && contexto.measureText(`${cortado}…`).width > larguraMaxima) {
    cortado = cortado.slice(0, -1);
  }

  return `${cortado.trim()}…`;
}

export async function gerarImagemAniversariantes(
  aniversariantes: AniversarianteImagem[],
  nomeMes: string
) {
  const fonte = "Arial, Helvetica, sans-serif";
  const mes = nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1);
  const abreviacao = nomeMes.slice(0, 3).toUpperCase();

  const quantidade = aniversariantes.length;
  const linhas = Math.max(quantidade, 1);
  const alturaLinha = quantidade <= 10 ? 104 : quantidade <= 20 ? 86 : 72;
  const tamanhoNome = quantidade <= 10 ? 38 : quantidade <= 20 ? 32 : 28;

  const topoLista = 760;
  const alturaLista = linhas * alturaLinha + 60;
  const altura = Math.max(1350, topoLista + alturaLista + 200);

  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;

  const contexto = canvas.getContext("2d")!;

  const fundo = contexto.createLinearGradient(0, 0, largura, altura);
  fundo.addColorStop(0, "#1e3a8a");
  fundo.addColorStop(0.55, "#3b5bdb");
  fundo.addColorStop(1, "#60a5fa");
  contexto.fillStyle = fundo;
  contexto.fillRect(0, 0, largura, altura);

  const bolhas = [
    [80, 120, 150, 0.08],
    [1000, 260, 220, 0.07],
    [940, altura - 140, 260, 0.08],
    [60, altura - 300, 180, 0.06],
  ];

  for (const [x, y, r, opacidade] of bolhas) {
    contexto.fillStyle = `rgba(255,255,255,${opacidade})`;
    contexto.beginPath();
    contexto.arc(x, y, r, 0, Math.PI * 2);
    contexto.fill();
  }

  const confetes = ["#fde68a", "#f9a8d4", "#a7f3d0", "#ffffff", "#c4b5fd"];

  for (let i = 0; i < 46; i++) {
    const x = (i * 197) % largura;
    const y = (i * 131) % 450;
    contexto.save();
    contexto.translate(x, y);
    contexto.rotate((i * 37 * Math.PI) / 180);
    contexto.fillStyle = confetes[i % confetes.length];
    contexto.globalAlpha = 0.75;
    contexto.fillRect(-7, -3, 14, 6);
    contexto.restore();
  }

  try {
    const banner = await carregarImagem("/aniversario.jpg");
    contexto.save();
    retangulo(contexto, 90, 70, 900, 360, 40);
    contexto.clip();
    const escala = 900 / banner.width;
    const alturaBanner = banner.height * escala;
    contexto.drawImage(banner, 90, 70, 900, alturaBanner);
    contexto.restore();
  } catch {}

  contexto.textAlign = "center";
  contexto.fillStyle = "rgba(255,255,255,0.85)";
  contexto.font = `700 30px ${fonte}`;
  contexto.fillText("L I M P E Z A   B R Á S", largura / 2, 500);

  contexto.fillStyle = "#ffffff";
  contexto.font = `800 82px ${fonte}`;
  contexto.fillText("Aniversariantes", largura / 2, 590);

  contexto.fillStyle = "#fde68a";
  contexto.font = `800 64px ${fonte}`;
  contexto.fillText(`de ${mes}`, largura / 2, 668);

  retangulo(contexto, 60, topoLista, largura - 120, alturaLista, 44);
  contexto.fillStyle = "#ffffff";
  contexto.shadowColor = "rgba(15, 23, 42, 0.25)";
  contexto.shadowBlur = 30;
  contexto.shadowOffsetY = 10;
  contexto.fill();
  contexto.shadowColor = "transparent";

  const larguraColuna = largura - 160;

  if (aniversariantes.length === 0) {
    contexto.fillStyle = "#64748b";
    contexto.font = `700 36px ${fonte}`;
    contexto.fillText("Nenhum aniversariante neste mês", largura / 2, topoLista + 85);
  }

  aniversariantes.forEach((aniversariante, indice) => {
    const x = 80;
    const y = topoLista + 30 + indice * alturaLinha;
    const tamanhoSelo = alturaLinha - 22;

    const selo = contexto.createLinearGradient(x, y, x + tamanhoSelo, y + tamanhoSelo);
    selo.addColorStop(0, "#3b5bdb");
    selo.addColorStop(1, "#60a5fa");
    retangulo(contexto, x, y + 6, tamanhoSelo, tamanhoSelo, 20);
    contexto.fillStyle = selo;
    contexto.fill();

    contexto.textAlign = "center";
    contexto.fillStyle = "#ffffff";
    contexto.font = `800 ${tamanhoNome - 4}px ${fonte}`;
    contexto.fillText(
      String(aniversariante.dia).padStart(2, "0"),
      x + tamanhoSelo / 2,
      y + 6 + tamanhoSelo / 2 + tamanhoNome * 0.1
    );
    contexto.font = `700 ${Math.round(tamanhoNome / 2.2)}px ${fonte}`;
    contexto.fillText(
      abreviacao,
      x + tamanhoSelo / 2,
      y + 6 + tamanhoSelo / 2 + tamanhoNome * 0.68
    );

    const xNome = x + tamanhoSelo + 22;
    const larguraNome = larguraColuna - tamanhoSelo - 40;
    const nome = textoQueCabe(
      contexto,
      nomeFormatado(aniversariante.nome),
      larguraNome,
      tamanhoNome,
      fonte
    );

    contexto.textAlign = "left";
    contexto.fillStyle = "#1e293b";
    contexto.fillText(nome, xNome, y + 6 + tamanhoSelo / 2 + 12);
  });

  contexto.textAlign = "center";
  contexto.fillStyle = "#ffffff";
  contexto.font = `800 44px ${fonte}`;
  contexto.fillText("Parabéns! 🎉", largura / 2, altura - 100);

  contexto.fillStyle = "rgba(255,255,255,0.85)";
  contexto.font = `500 30px ${fonte}`;
  contexto.fillText("Muitas felicidades e bênçãos para todos!", largura / 2, altura - 52);

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar a imagem."))),
      "image/png"
    )
  );
}
