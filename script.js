const formulario = document.querySelector("#form-inscricao");
const mensagemStatus = document.querySelector("#status");

// Cada função recebe o valor digitado e devolve a mensagem de erro
// (ou uma string vazia quando está tudo certo)

function validarTelefone(valor) {
  if (valor === "") {
    return "Informe seu telefone com DDD.";
  }

  if (/[a-zA-ZÀ-ÿ]/.test(valor)) {
    return "O telefone não pode ter letras, use apenas números.";
  }

  const numeros = valor.replace(/\D/g, "");

  if (numeros.length < 10 || numeros.length > 11) {
    return "Insira um número de telefone válido, com DDD (10 ou 11 números).";
  }

  // DDDs no Brasil vão de 11 a 99 e não têm zero
  if (numeros[0] === "0" || numeros[1] === "0") {
    return "O DDD informado não é válido.";
  }

  return "";
}

function validarEmail(valor) {
  if (valor === "") {
    return "Informe seu e-mail.";
  }

  if (!valor.includes("@")) {
    return "O e-mail precisa ter @. Exemplo: nome@email.com";
  }

  const formatoEmail = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
  const terminacao = valor.split(".").pop();

  if (!formatoEmail.test(valor) || terminacao.length < 2) {
    return "Insira um e-mail válido. Exemplo: nome@email.com";
  }

  return "";
}

function cpfTemDigitosValidos(cpf) {
  // CPFs com todos os números iguais passam na conta, mas não existem
  if (/^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  // Calcula os dois dígitos verificadores (posições 10 e 11)
  for (let tamanho = 9; tamanho <= 10; tamanho++) {
    let soma = 0;

    for (let i = 0; i < tamanho; i++) {
      soma += Number(cpf[i]) * (tamanho + 1 - i);
    }

    const digito = ((soma * 10) % 11) % 10;

    if (digito !== Number(cpf[tamanho])) {
      return false;
    }
  }

  return true;
}

function validarCpf(valor) {
  if (valor === "") {
    return "Informe seu CPF.";
  }

  if (/[^\d.\-\s]/.test(valor)) {
    return "O CPF deve ter apenas números.";
  }

  const numeros = valor.replace(/\D/g, "");

  if (numeros.length !== 11) {
    return "O CPF precisa ter 11 números.";
  }

  if (!cpfTemDigitosValidos(numeros)) {
    return "CPF inválido. Confira os números digitados.";
  }

  return "";
}

function validarNascimento(valor) {
  if (valor === "") {
    return "Informe sua data de nascimento.";
  }

  const partes = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!partes) {
    return "Use o formato dd/mm/aaaa. Exemplo: 06/05/2000";
  }

  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);

  if (ano < 1900) {
    return "Insira um ano a partir de 1900.";
  }

  // Se a data não existe (ex.: 31/02), o Date "pula" para o mês seguinte
  const data = new Date(ano, mes - 1, dia);
  const dataExiste =
    data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;

  if (!dataExiste) {
    return "Essa data não existe. Confira o dia e o mês.";
  }

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  if (data > hoje) {
    return "A data de nascimento não pode estar no futuro.";
  }

  return "";
}

const validacoes = {
  nascimento: validarNascimento,
  cpf: validarCpf,
  email: validarEmail,
  telefone: validarTelefone,
};

// Máscaras: vão formatando o valor enquanto a pessoa digita

function mascaraData(valor) {
  const n = valor.replace(/\D/g, "").slice(0, 8);
  if (n.length > 4) return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
  if (n.length > 2) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return n;
}

function mascaraCpf(valor) {
  const n = valor.replace(/\D/g, "").slice(0, 11);
  if (n.length > 9) return `${n.slice(0, 3)}.${n.slice(3, 6)}.${n.slice(6, 9)}-${n.slice(9)}`;
  if (n.length > 6) return `${n.slice(0, 3)}.${n.slice(3, 6)}.${n.slice(6)}`;
  if (n.length > 3) return `${n.slice(0, 3)}.${n.slice(3)}`;
  return n;
}

function mascaraTelefone(valor) {
  // Se tiver letra, deixa como está para a validação avisar
  if (/[^\d()\s-]/.test(valor)) return valor;

  const n = valor.replace(/\D/g, "").slice(0, 11);
  if (n.length <= 2) return n.length ? `(${n}` : "";

  const ddd = n.slice(0, 2);
  const resto = n.slice(2);
  const corte = n.length === 11 ? 5 : 4;

  if (resto.length > corte) return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
  return `(${ddd}) ${resto}`;
}

const mascaras = {
  nascimento: mascaraData,
  cpf: mascaraCpf,
  telefone: mascaraTelefone,
};

Object.entries(mascaras).forEach(([id, mascara]) => {
  const campo = document.querySelector(`#${id}`);

  campo.addEventListener("input", (evento) => {
    // Não reformata quando a pessoa está apagando, senão ela "trava" nos separadores
    if (evento.inputType && evento.inputType.startsWith("delete")) return;
    campo.value = mascara(campo.value);
  });
});

function mostrarErro(campo, mensagem) {
  const erro = document.querySelector(`#${campo.id}-erro`);
  erro.textContent = mensagem;
  campo.classList.add("campo--erro");
  campo.setAttribute("aria-invalid", "true");
}

function limparErro(campo) {
  const erro = document.querySelector(`#${campo.id}-erro`);
  erro.textContent = "";
  campo.classList.remove("campo--erro");
  campo.removeAttribute("aria-invalid");
}

function validarCampo(campo) {
  const mensagem = validacoes[campo.id](campo.value.trim());

  if (mensagem) {
    mostrarErro(campo, mensagem);
    return false;
  }

  limparErro(campo);
  return true;
}

Object.keys(validacoes).forEach((id) => {
  const campo = document.querySelector(`#${id}`);

  // Confere quando a pessoa sai do campo
  campo.addEventListener("blur", () => {
    if (campo.value.trim() !== "" || campo.classList.contains("campo--erro")) {
      validarCampo(campo);
    }
  });

  // Se o campo já está com erro, vai atualizando enquanto digita
  campo.addEventListener("input", () => {
    mensagemStatus.textContent = "";
    if (campo.classList.contains("campo--erro")) {
      validarCampo(campo);
    }
  });
});

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const campos = Object.keys(validacoes).map((id) => document.querySelector(`#${id}`));
  const resultados = campos.map(validarCampo);
  const primeiroInvalido = campos[resultados.indexOf(false)];

  if (primeiroInvalido) {
    mensagemStatus.textContent = "";
    primeiroInvalido.focus();
    return;
  }

  mensagemStatus.textContent = "Tudo certo! Seus dados foram conferidos.";
});

formulario.addEventListener("reset", () => {
  Object.keys(validacoes).forEach((id) => limparErro(document.querySelector(`#${id}`)));
  mensagemStatus.textContent = "";
});
