(function () {
  "use strict";

  // Número de WhatsApp para contato direto (DDI + DDD + número, apenas dígitos)
  const STUDIO_WHATSAPP_NUMBER = "5511952025568";

  const PROJECT_CONFIG = {
    site: {
      label: "Site",
      blueprintTitle: "Site sob medida",
      blueprintDesc:
        "Páginas institucionais, landing pages de captação ou vitrines digitais rápidas e prontas para converter visitantes.",
      placeholder:
        "Ex.: Quero um site para minha clínica odontológica com apresentação dos tratamentos e botão direto para agendamento."
    },
    sistema: {
      label: "Sistema",
      blueprintTitle: "Sistema web operacional",
      blueprintDesc:
        "Painéis administrativos, controle de estoque, agendamentos, CRM ou portais internos feitos para a rotina da sua equipe.",
      placeholder:
        "Ex.: Preciso de um sistema para cadastrar clientes, controlar pedidos em aberto e gerar relatórios financeiros mensais."
    },
    software: {
      label: "Software",
      blueprintTitle: "Software sob medida",
      blueprintDesc:
        "Produtos digitais completos, aplicativos, integrações por API ou automações criadas especificamente para o seu modelo de negócio.",
      placeholder:
        "Ex.: Quero desenvolver um software SaaS para gestão de academias com aplicativo para alunos e cobrança recorrente."
    }
  };

  const form = document.getElementById("projectForm");
  const confirmationView = document.getElementById("confirmationView");
  const typeInputs = Array.from(document.querySelectorAll('input[name="projectType"]'));
  const blueprintCanvas = document.getElementById("blueprintCanvas");
  const blueprintSvgs = {
    site: document.querySelector(".blueprint-site"),
    sistema: document.querySelector(".blueprint-sistema"),
    software: document.querySelector(".blueprint-software")
  };
  const blueprintTitle = document.getElementById("blueprintTitle");
  const blueprintDesc = document.getElementById("blueprintDesc");

  const detailsInput = document.getElementById("projectDetails");
  const charCount = document.getElementById("charCount");
  const nameInput = document.getElementById("clientName");
  const whatsappInput = document.getElementById("clientWhatsapp");

  const errors = {
    projectType: document.getElementById("projectTypeError"),
    projectDetails: document.getElementById("projectDetailsError"),
    clientName: document.getElementById("clientNameError"),
    clientWhatsapp: document.getElementById("clientWhatsappError")
  };

  const summaryType = document.getElementById("summaryType");
  const summaryDetails = document.getElementById("summaryDetails");
  const summaryName = document.getElementById("summaryName");
  const summaryWhatsapp = document.getElementById("summaryWhatsapp");
  const confirmationLead = document.getElementById("confirmationLead");
  const whatsappDirectLink = document.getElementById("whatsappDirectLink");
  const newRequestBtn = document.getElementById("newRequestBtn");

  function getSelectedProjectType() {
    const checked = typeInputs.find((input) => input.checked);
    return checked ? checked.value : "";
  }

  function updateProjectContext(typeKey) {
    const config = PROJECT_CONFIG[typeKey];
    if (!config) return;

    blueprintCanvas.dataset.mode = typeKey;

    Object.entries(blueprintSvgs).forEach(([key, svg]) => {
      if (svg) {
        svg.classList.toggle("is-active", key === typeKey);
      }
    });

    blueprintTitle.textContent = config.blueprintTitle;
    blueprintDesc.textContent = config.blueprintDesc;
    detailsInput.placeholder = config.placeholder;
  }

  function normalizeBrazilianDigits(rawValue) {
    let digits = rawValue.replace(/\D/g, "");
    // Remove prefixo internacional 55 se a pessoa colar +55...
    if (digits.length > 11 && digits.startsWith("55")) {
      digits = digits.slice(2);
    }
    return digits.slice(0, 11);
  }

  function formatBrazilianPhone(digits) {
    if (!digits) return "";
    if (digits.length <= 2) {
      return "(" + digits;
    }
    if (digits.length <= 6) {
      return "(" + digits.slice(0, 2) + ") " + digits.slice(2);
    }
    if (digits.length <= 10) {
      return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 6) + "-" + digits.slice(6);
    }
    return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 7) + "-" + digits.slice(7);
  }

  function showError(fieldKey, inputEl, message) {
    const errorEl = errors[fieldKey];
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
    if (inputEl) {
      inputEl.classList.add("is-invalid");
      inputEl.setAttribute("aria-invalid", "true");
    }
  }

  function clearError(fieldKey, inputEl) {
    const errorEl = errors[fieldKey];
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.hidden = true;
    }
    if (inputEl) {
      inputEl.classList.remove("is-invalid");
      inputEl.removeAttribute("aria-invalid");
    }
  }

  function validateForm() {
    let firstInvalid = null;

    const projectType = getSelectedProjectType();
    if (!projectType || !PROJECT_CONFIG[projectType]) {
      showError("projectType", null, "Escolha se deseja criar um site, sistema ou software.");
      firstInvalid = firstInvalid || typeInputs[0];
    } else {
      clearError("projectType", null);
    }

    const details = detailsInput.value.trim();
    if (details.length < 10) {
      showError(
        "projectDetails",
        detailsInput,
        "Descreva em pelo menos algumas palavras o que você precisa criar."
      );
      firstInvalid = firstInvalid || detailsInput;
    } else {
      clearError("projectDetails", detailsInput);
    }

    const clientName = nameInput.value.trim();
    if (clientName.length < 2) {
      showError(
        "clientName",
        nameInput,
        "Informe seu nome para sabermos como chamar você."
      );
      firstInvalid = firstInvalid || nameInput;
    } else {
      clearError("clientName", nameInput);
    }

    const phoneDigits = normalizeBrazilianDigits(whatsappInput.value);
    const ddd = parseInt(phoneDigits.slice(0, 2), 10);
    const hasValidLength = phoneDigits.length === 10 || phoneDigits.length === 11;
    const hasValidDdd = !Number.isNaN(ddd) && ddd >= 11 && ddd <= 99;
    const isRepeatedDigits = /^(\d)\1+$/.test(phoneDigits);

    if (!hasValidLength || !hasValidDdd || isRepeatedDigits) {
      showError(
        "clientWhatsapp",
        whatsappInput,
        "Digite um número de WhatsApp válido com DDD, como (11) 99999-9999."
      );
      firstInvalid = firstInvalid || whatsappInput;
    } else {
      clearError("clientWhatsapp", whatsappInput);
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    return {
      projectType,
      projectTypeLabel: PROJECT_CONFIG[projectType].label,
      details,
      clientName,
      whatsappFormatted: "+55 " + formatBrazilianPhone(phoneDigits),
      whatsappDigits: "55" + phoneDigits,
      createdAt: new Date().toISOString()
    };
  }

  function buildWhatsAppUrl(payload) {
    const message = [
      "Olá! Acabei de enviar um pedido de projeto pelo formulário:",
      "",
      "Tipo: " + payload.projectTypeLabel,
      "Nome: " + payload.clientName,
      "WhatsApp: " + payload.whatsappFormatted,
      "Detalhes: " + payload.details
    ].join("\n");

    const encoded = encodeURIComponent(message);
    if (STUDIO_WHATSAPP_NUMBER) {
      return "https://wa.me/" + STUDIO_WHATSAPP_NUMBER + "?text=" + encoded;
    }
    return "https://wa.me/?text=" + encoded;
  }

  function saveSubmissionLocally(payload) {
    try {
      const existing = JSON.parse(localStorage.getItem("prumo_solicitacoes") || "[]");
      existing.unshift(payload);
      localStorage.setItem("prumo_solicitacoes", JSON.stringify(existing.slice(0, 20)));
    } catch (_) {
      // Storage indisponível (ex.: modo privado restrito) — segue normalmente
    }
  }

  // Event listeners
  typeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      updateProjectContext(input.value);
      clearError("projectType", null);
    });
  });

  detailsInput.addEventListener("input", () => {
    charCount.textContent = detailsInput.value.length + " / 1000";
    if (detailsInput.value.trim().length >= 10) {
      clearError("projectDetails", detailsInput);
    }
  });

  nameInput.addEventListener("input", () => {
    if (nameInput.value.trim().length >= 2) {
      clearError("clientName", nameInput);
    }
  });

  whatsappInput.addEventListener("input", () => {
    const digits = normalizeBrazilianDigits(whatsappInput.value);
    whatsappInput.value = formatBrazilianPhone(digits);
    if (digits.length >= 10) {
      clearError("clientWhatsapp", whatsappInput);
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const payload = validateForm();
    if (!payload) return;

    saveSubmissionLocally(payload);

    summaryType.textContent = payload.projectTypeLabel;
    summaryDetails.textContent = payload.details;
    summaryName.textContent = payload.clientName;
    summaryWhatsapp.textContent = payload.whatsappFormatted;
    confirmationLead.textContent =
      "Recebemos sua solicitação, " +
      payload.clientName.split(" ")[0] +
      ". Vamos chamar você no WhatsApp " +
      payload.whatsappFormatted +
      " em até 1 dia útil.";

    whatsappDirectLink.href = buildWhatsAppUrl(payload);

    form.hidden = true;
    confirmationView.hidden = false;
    confirmationView.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  newRequestBtn.addEventListener("click", () => {
    form.reset();
    charCount.textContent = "0 / 1000";
    updateProjectContext("site");
    clearError("projectType", null);
    clearError("projectDetails", detailsInput);
    clearError("clientName", nameInput);
    clearError("clientWhatsapp", whatsappInput);

    confirmationView.hidden = true;
    form.hidden = false;
    detailsInput.focus();
  });

  // Inicializa contexto do tipo selecionado por padrão
  updateProjectContext(getSelectedProjectType() || "site");
})();
