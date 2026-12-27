const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://localhost:7020/api";

function obterSessao() {
  try {
    const salvo = localStorage.getItem("usuario");
    return salvo ? JSON.parse(salvo) : null;
  } catch {
    return null;
  }
}

async function requisicao(url: string, opcoes: RequestInit = {}) {
  const sessao = obterSessao();
  const headers = new Headers(opcoes.headers);

  if (sessao?.token) {
    headers.set("Authorization", `Bearer ${sessao.token}`);
  }

  const resposta = await fetch(url, { ...opcoes, headers });

  if (resposta.status === 401 && sessao) {
    try {
      localStorage.removeItem("usuario");
    } catch {}

    window.location.href = "/";
  }

  return resposta;
}

export async function buscarPresencas(data: string) {
  const resposta = await requisicao(
    `${API_URL}/Presencas?data=${data}`,
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar presenças.");
  }

  return resposta.json();
}

export async function buscarResumo(data: string) {
  const resposta = await requisicao(
    `${API_URL}/Presencas/resumo?data=${data}`,
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar resumo.");
  }

  return resposta.json();
}

export async function buscarVoluntarios() {
  const resposta = await requisicao(
    `${API_URL}/Voluntarios`,
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar voluntários.");
  }

  return resposta.json();
}

export async function buscarVoluntario(id: number) {
  const resposta = await requisicao(
    `${API_URL}/Voluntarios/${id}`,
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar voluntário.");
  }

  return resposta.json();
}

export async function cadastrarVoluntario(dados: {
  numeroCadastro: string | null;
  nome: string;
  cpf: string | null;
  celular: string;
  endereco: string;
  comumCongregacao?: string;
  dataNascimento: string | null;
  sexo: string;
}) {
  const resposta = await requisicao(
    `${API_URL}/Voluntarios`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dados),
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(
      texto || "Erro ao cadastrar voluntário."
    );
  }

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

export async function atualizarVoluntario(
  id: number,
  dados: {
    numeroCadastro: string | null;
    nome: string;
    cpf: string | null;
    celular: string;
    endereco: string;
    comumCongregacao?: string;
    dataNascimento: string | null;
    sexo: string;
  }
) {
  const resposta = await requisicao(
    `${API_URL}/Voluntarios/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dados),
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(
      texto || "Erro ao atualizar voluntário."
    );
  }

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

export async function ativarVoluntario(id: number) {
  const resposta = await requisicao(
    `${API_URL}/Voluntarios/${id}/ativar`,
    {
      method: "PATCH",
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(
      texto || "Erro ao ativar voluntário."
    );
  }

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

export async function inativarVoluntario(id: number) {
  const resposta = await requisicao(
    `${API_URL}/Voluntarios/${id}/inativar`,
    {
      method: "PATCH",
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(
      texto || "Erro ao inativar voluntário."
    );
  }

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

export async function registrarPresenca(
  voluntarioId: number,
  data: string
) {
  const resposta = await requisicao(
    `${API_URL}/Presencas`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        voluntarioId,
        data,
      }),
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(
      texto || "Erro ao registrar presença."
    );
  }

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

export async function removerPresenca(id: number) {
  const resposta = await requisicao(
    `${API_URL}/Presencas/${id}`,
    {
      method: "DELETE",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao remover presença.");
  }

  return resposta.json();

}


export async function buscarVoluntariosPorNome(nome: string) {
  const resposta = await requisicao(
    `${API_URL}/Voluntarios/buscar?nome=${encodeURIComponent(nome)}`,
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar voluntários.");
  }

  return resposta.json();
}

export async function atualizarPresenca(
  id: number,
  voluntarioId: number,
  data: string
) {
  const resposta = await requisicao(
    `${API_URL}/Presencas/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        voluntarioId,
        data,
      }),
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(
      texto || "Erro ao alterar presença."
    );
  }

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

export async function buscarPresencasDoVoluntario(voluntarioId: number) {
  const resposta = await requisicao(
    `${API_URL}/Presencas/voluntario/${voluntarioId}`,
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar presenças do voluntário.");
  }

  return resposta.json();
}

export async function excluirVoluntario(id: number) {
  const resposta = await requisicao(
    `${API_URL}/Voluntarios/${id}`,
    {
      method: "DELETE",
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(
      texto || "Erro ao excluir voluntário."
    );
  }

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

export async function login(email: string, senha: string) {
  const resposta = await requisicao(
    `${API_URL}/Auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        senha,
      }),
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(
      texto || "Erro ao realizar login."
    );
  }

  return JSON.parse(texto);
}

export async function buscarAniversariantes(mes: number) {
  const resposta = await requisicao(
    `${API_URL}/Voluntarios/aniversariantes?mes=${mes}`,
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar aniversariantes.");
  }

  return resposta.json();
}

export async function cadastrarUsuario(
  nome: string,
  email: string,
  senha: string
) {
  const resposta = await requisicao(
    `${API_URL}/Auth/cadastrar`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nome,
        email,
        senha,
      }),
    }
  );

  const texto = await resposta.text();

  if (!resposta.ok) {
    throw new Error(
      texto || "Erro ao criar conta."
    );
  }

  return JSON.parse(texto);
}

export async function buscarFrequencia(mes: number, ano: number) {
  const resposta = await requisicao(
    `${API_URL}/Presencas/frequencia?mes=${mes}&ano=${ano}`,
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar a frequência dos voluntários.");
  }

  return resposta.json();
}

export async function buscarUsuarios() {
  const resposta = await requisicao(
    `${API_URL}/Usuarios`,
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar usuários.");
  }

  return resposta.json();
}

export async function excluirUsuario(id: number) {
  const resposta = await requisicao(
    `${API_URL}/Usuarios/${id}`,
    {
      method: "DELETE",
    }
  );

  if (!resposta.ok) {
    const texto = await resposta.text();

    throw new Error(
      texto || "Erro ao excluir usuário."
    );
  }
}

export function acordarServidor() {
  fetch(`${API_URL}/Voluntarios`, { cache: "no-store" }).catch(() => {});
}
