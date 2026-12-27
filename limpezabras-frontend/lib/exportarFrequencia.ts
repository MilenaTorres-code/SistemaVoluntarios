type FrequenciaExportada = {
  mes: number;
  ano: number;
  totalDiasAtividade: number;
  mediaFrequencia: number;
  frequenciaAlta: number;
  frequenciaMedia: number;
  frequenciaBaixa: number;
  voluntarios: {
    numeroCadastro: string | null;
    nome: string;
    presencas: number;
    percentual: number;
    classificacao: string;
  }[];
};

export async function gerarPdfFrequencia(
  resultado: FrequenciaExportada,
  nomeMes: string
) {
  const { jsPDF } = await import("jspdf");
  const { autoTable } = await import("jspdf-autotable");

  const documento = new jsPDF();

  documento.setFontSize(16);
  documento.text("Limpeza Brás - Frequência dos voluntários", 14, 18);

  documento.setFontSize(11);
  documento.text(`Mês: ${nomeMes}`, 14, 26);
  documento.text(`Dias de atividade: ${resultado.totalDiasAtividade}`, 14, 32);
  documento.text(
    `Frequência média: ${resultado.mediaFrequencia.toLocaleString("pt-BR")}%`,
    14,
    38
  );
  documento.text(
    `Alta: ${resultado.frequenciaAlta}   Média: ${resultado.frequenciaMedia}   Baixa: ${resultado.frequenciaBaixa}`,
    14,
    44
  );

  autoTable(documento, {
    startY: 50,
    head: [["Nº Cadastro", "Nome", "Presenças", "%", "Classificação"]],
    body: resultado.voluntarios.map((voluntario) => [
      voluntario.numeroCadastro ?? "",
      voluntario.nome,
      `${voluntario.presencas} de ${resultado.totalDiasAtividade}`,
      `${voluntario.percentual.toLocaleString("pt-BR")}%`,
      voluntario.classificacao,
    ]),
    headStyles: { fillColor: [16, 185, 129] },
    styles: { fontSize: 9 },
  });

  const mes = String(resultado.mes).padStart(2, "0");
  documento.save(`frequencia-${resultado.ano}-${mes}.pdf`);
}
