type PresencaExportada = {
  nome: string;
  numeroCadastro: string | null;
};

function nomeArquivo(dataApi: string, extensao: string) {
  return `presencas-${dataApi}.${extensao}`;
}

export async function gerarPdfPresencas(
  presencas: PresencaExportada[],
  dataTexto: string,
  dataApi: string
) {
  const { jsPDF } = await import("jspdf");
  const { autoTable } = await import("jspdf-autotable");

  const documento = new jsPDF();

  documento.setFontSize(16);
  documento.text("Limpeza Brás - Presenças do dia", 14, 18);

  documento.setFontSize(11);
  documento.text(`Data: ${dataTexto}`, 14, 26);
  documento.text(`Total de presentes: ${presencas.length}`, 14, 32);

  autoTable(documento, {
    startY: 38,
    head: [["Nº Cadastro", "Nome", "Data"]],
    body: presencas.map((presenca) => [
      presenca.numeroCadastro ?? "",
      presenca.nome,
      dataTexto,
    ]),
    headStyles: { fillColor: [16, 185, 129] },
    styles: { fontSize: 10 },
  });

  documento.save(nomeArquivo(dataApi, "pdf"));
}

export async function gerarExcelPresencas(
  presencas: PresencaExportada[],
  dataTexto: string,
  dataApi: string
) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");

  const cabecalho = ["Nº Cadastro", "Nome", "Data"].map((titulo) => ({
    value: titulo,
    fontWeight: "bold" as const,
  }));

  const linhas = presencas.map((presenca) => [
    { value: presenca.numeroCadastro ?? "", type: String },
    { value: presenca.nome, type: String },
    { value: dataTexto, type: String },
  ]);

  await writeXlsxFile([cabecalho, ...linhas], {
    sheet: "Presenças",
    columns: [{ width: 14 }, { width: 40 }, { width: 14 }],
    stickyRowsCount: 1,
  }).toFile(nomeArquivo(dataApi, "xlsx"));
}
