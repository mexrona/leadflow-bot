function detectContact(text) {
  const v = String(text || "").trim();
  if (!v) return { type: "", value: "" };
  const phoneDigits = v.replace(/[^\d]/g, "");
  const hasPhone = /^\+?[\d\-\s()]{10,}$/.test(v) && phoneDigits.length >= 10;
  if (hasPhone) return { type: "phone", value: v };
  if (/^@[a-zA-Z0-9_]{5,32}$/.test(v)) return { type: "telegram", value: v };
  return { type: "text", value: v };
}

function isValidContact(contact) {
  if (!contact?.value) return false;
  if (contact.type === "phone") return true;
  if (contact.type === "telegram") return true;
  return false;
}

function classifyIntent(text, services) {
  const t = String(text || "").toLowerCase();
  if (!services?.length) return { serviceCode: "", confidence: 0.2 };

  const match = services.find((s) => {
    const firstWord = (s.title || "").toLowerCase().split(" ").find(Boolean);
    return (
      (firstWord ? t.includes(firstWord) : false) ||
      t.includes(String(s.serviceCode || "").replace("_", " ")) ||
      (s.serviceCode === "web_dev" && (t.includes("сайт") || t.includes("web"))) ||
      (s.serviceCode === "design" && (t.includes("дизайн") || t.includes("ui"))) ||
      (s.serviceCode === "marketing" && (t.includes("реклама") || t.includes("лид")))
    );
  });

  if (match) return { serviceCode: match.serviceCode, confidence: 0.78 };
  return { serviceCode: "", confidence: 0.2 };
}

function parseLlmIntentResponse(raw, services = []) {
  const fallback = {
    serviceCode: "",
    confidence: 0.2,
    assistantReply: "",
  };
  if (!raw) return fallback;

  try {
    const cleaned = String(raw).trim().replace(/^```json/i, "").replace(/^```/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(cleaned);
    const serviceCodes = new Set((services || []).map((s) => s.serviceCode));
    const serviceCode = serviceCodes.has(parsed.serviceCode) ? parsed.serviceCode : "";
    const confidenceNum = Number(parsed.confidence);
    const confidence = Number.isFinite(confidenceNum)
      ? Math.max(0, Math.min(1, confidenceNum))
      : fallback.confidence;
    const assistantReply = String(parsed.assistantReply || "").trim();

    return { serviceCode, confidence, assistantReply };
  } catch (_e) {
    return fallback;
  }
}

function pickMasterIdForService(serviceCode, servicesByCode) {
  const service = servicesByCode[serviceCode];
  return service?.defaultMasterId || null;
}

function buildReviewText(lead, servicesByCode) {
  const service = lead.serviceCode ? servicesByCode[lead.serviceCode] : null;
  const materials = Array.isArray(lead.materialsJson) ? lead.materialsJson : [];

  return [
    "Проверьте заявку перед отправкой:",
    `Услуга: ${service ? service.title : "-"}`,
    `Описание: ${lead.taskDescription || "-"}`,
    `Бюджет: ${lead.budgetText || "-"}`,
    `Сроки: ${lead.deadlineText || "-"}`,
    `Материалы: ${materials.length ? materials.join(", ") : "-"}`,
    `Контакт: ${lead.contactValue || "-"}`,
    `Имя: ${lead.clientName || "-"}`,
  ].join("\n");
}

function buildManagerSummary(lead, servicesByCode, mastersById) {
  const service = lead.serviceCode ? servicesByCode[lead.serviceCode] : null;
  const master = lead.masterId ? mastersById[lead.masterId] : null;
  const materials = Array.isArray(lead.materialsJson) ? lead.materialsJson : [];

  return [
    `Услуга: ${service ? service.title : "Не определена"}`,
    `Клиент: ${lead.clientName || "Не указано"}`,
    `Контакт: ${lead.contactValue || "Не указано"}`,
    `Задача: ${lead.taskDescription || "Не указано"}`,
    `Бюджет: ${lead.budgetText || "Не указан"}`,
    `Сроки: ${lead.deadlineText || "Не указаны"}`,
    `Материалы: ${materials.length ? materials.join(", ") : "Нет"}`,
    `Рекомендованный мастер: ${master ? `${master.name} (${master.skill})` : "Не назначен"}`,
  ].join("\n");
}

function detectLeadTag(lead) {
  const budget = String(lead.budgetText || "").toLowerCase();
  const deadline = String(lead.deadlineText || "").toLowerCase();
  const task = String(lead.taskDescription || "").toLowerCase();

  const urgent = /(срочно|сегодня|завтра|asap|быстро)/.test(deadline + " " + task);
  const highBudget = /\d/.test(budget) && Number((budget.match(/\d+/g) || []).join("")) >= 100000;

  if (urgent || highBudget) return "горячий";
  if (lead.intentConfidence && lead.intentConfidence >= 0.7) return "средний";
  return "холодный";
}

module.exports = {
  detectContact,
  isValidContact,
  classifyIntent,
  parseLlmIntentResponse,
  pickMasterIdForService,
  buildReviewText,
  buildManagerSummary,
  detectLeadTag,
};

