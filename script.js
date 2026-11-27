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

const validacoes = {
  telefone: validarTelefone,
  email: validarEmail,
};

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
