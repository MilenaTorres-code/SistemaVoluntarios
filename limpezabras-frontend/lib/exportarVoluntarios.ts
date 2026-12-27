type VoluntarioExportado = {
  numeroCadastro: string | null;
  nome: string;
  cpf: string | null;
  celular: string;
  endereco: string;
  dataNascimento: string | null;
  sexo: string;
  comumCongregacao?: string | null;
  ativo: boolean;
};

const titulos = [
  "Nº Cadastro",
  "Nome",
  "CPF",
  "Celular",
  "Endereço",
  "Nascimento",
  "Sexo",
  "Comum Congregação",
  "Status",
];

function dataBrasil(data: string | null) {
  if (!data || data.startsWith("0001")) {
    return "";
  }

  const [ano, mes, dia] = data.slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

function sexoTexto(sexo: string) {
  if (sexo === "MASCULINO") {
    return "Masculino";
  }

  if (sexo === "FEMININO") {
    return "Feminino";
  }

  return sexo;
}

function linha(voluntario: VoluntarioExportado) {
  return [
    voluntario.numeroCadastro ?? "",
    voluntario.nome,
    voluntario.cpf ?? "",
    voluntario.celular ?? "",
    voluntario.endereco ?? "",
    dataBrasil(voluntario.dataNascimento),
    sexoTexto(voluntario.sexo),
    voluntario.comumCongregacao ?? "",
    voluntario.ativo ? "Ativo" : "Inativo",
  ];
}

function hoje() {
  return new Date().toLocaleDateString("pt-BR");
}

function nomeArquivo(extensao: string) {
  const data = new Date();
  const texto = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}`;

  return `voluntarios-${texto}.${extensao}`;
}

export async function gerarPdfVoluntarios(voluntarios: VoluntarioExportado[]) {
  const { jsPDF } = await import("jspdf");
  const { autoTable } = await import("jspdf-autotable");

  const documento = new jsPDF({ orientation: "landscape" });

  documento.setFontSize(16);
  documento.text("Limpeza Brás - Voluntários cadastrados", 14, 16);

  documento.setFontSize(10);
  documento.text(`Gerado em: ${hoje()}`, 14, 23);
  documento.text(`Total: ${voluntarios.length}`, 14, 28);

  autoTable(documento, {
    startY: 33,
    head: [titulos],
    body: voluntarios.map(linha),
    headStyles: { fillColor: [16, 185, 129] },
    styles: { fontSize: 8, cellPadding: 1.5 },
  });

  documento.save(nomeArquivo("pdf"));
}

export async function gerarExcelVoluntarios(voluntarios: VoluntarioExportado[]) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");

  const cabecalho = titulos.map((titulo) => ({
    value: titulo,
    fontWeight: "bold" as const,
  }));

  const linhas = voluntarios.map((voluntario) =>
    linha(voluntario).map((valor) => ({ value: valor, type: String }))
  );

  await writeXlsxFile([cabecalho, ...linhas], {
    sheet: "Voluntários",
    columns: [
      { width: 13 },
      { width: 40 },
      { width: 17 },
      { width: 18 },
      { width: 30 },
      { width: 13 },
      { width: 12 },
      { width: 28 },
      { width: 10 },
    ],
    stickyRowsCount: 1,
  }).toFile(nomeArquivo("xlsx"));
}
