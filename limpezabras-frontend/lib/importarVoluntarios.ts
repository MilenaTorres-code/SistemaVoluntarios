export type VoluntarioImportado = {
  numeroCadastro: string | null;
  nome: string;
  cpf: string | null;
  celular: string;
  endereco: string;
  comumCongregacao: string;
  dataNascimento: string | null;
  sexo: string;
};

const colunas: Record<keyof VoluntarioImportado, string[]> = {
  numeroCadastro: ["n cadastro", "numero de cadastro", "numero cadastro", "n livro adesao", "numero"],
  nome: ["nome", "nome completo"],
  cpf: ["cpf"],
  celular: ["celular", "telefone"],
  endereco: ["endereco"],
  comumCongregacao: ["comum congregacao", "comum"],
  dataNascimento: ["data de nascimento", "nascimento"],
  sexo: ["sexo"],
};

function normalizar(texto: unknown) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[º°.]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function texto(valor: unknown) {
  if (valor === null || valor === undefined) {
    return "";
  }

  return String(valor).replace(/\s+/g, " ").trim();
}

function data(valor: unknown) {
  if (valor instanceof Date && !isNaN(valor.getTime())) {
    return valor.toISOString().slice(0, 10);
  }

  const partes = texto(valor).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  return partes ? `${partes[3]}-${partes[2]}-${partes[1]}` : null;
}

function sexo(valor: unknown) {
  const letra = normalizar(valor).charAt(0);

  if (letra === "f") {
    return "FEMININO";
  }

  if (letra === "m") {
    return "MASCULINO";
  }

  return "";
}

export async function lerPlanilhaVoluntarios(arquivo: File) {
  const { readSheet } = await import("read-excel-file/browser");

  const linhas = await readSheet(arquivo);

  if (linhas.length < 2) {
    throw new Error("A planilha está vazia.");
  }

  const cabecalho = linhas[0].map(normalizar);

  const indice = (campo: keyof VoluntarioImportado) =>
    cabecalho.findIndex((titulo) => colunas[campo].includes(titulo));

  const posicoes = {
    numeroCadastro: indice("numeroCadastro"),
    nome: indice("nome"),
    cpf: indice("cpf"),
    celular: indice("celular"),
    endereco: indice("endereco"),
    comumCongregacao: indice("comumCongregacao"),
    dataNascimento: indice("dataNascimento"),
    sexo: indice("sexo"),
  };

  if (posicoes.nome === -1) {
    throw new Error("A planilha precisa ter uma coluna chamada Nome.");
  }

  const valor = (linha: unknown[], posicao: number) =>
    posicao === -1 ? null : linha[posicao];

  return linhas
    .slice(1)
    .filter((linha) => texto(valor(linha, posicoes.nome)))
    .map<VoluntarioImportado>((linha) => ({
      numeroCadastro: texto(valor(linha, posicoes.numeroCadastro)) || null,
      nome: texto(valor(linha, posicoes.nome)),
      cpf: texto(valor(linha, posicoes.cpf)) || null,
      celular: texto(valor(linha, posicoes.celular)),
      endereco: texto(valor(linha, posicoes.endereco)),
      comumCongregacao: texto(valor(linha, posicoes.comumCongregacao)),
      dataNascimento: data(valor(linha, posicoes.dataNascimento)),
      sexo: sexo(valor(linha, posicoes.sexo)),
    }));
}
