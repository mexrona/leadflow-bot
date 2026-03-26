const prisma = require("../db/prismaClient");

const LEAD_STATUS = {
  draft: "draft",
  submitted: "submitted",
  archived: "archived",
};

async function createDraftLead(userId) {
  return prisma.lead.create({
    data: {
      userId,
      status: LEAD_STATUS.draft,
      serviceCode: null,
      taskDescription: null,
      qualificationAnswersJson: [],
      budgetText: null,
      deadlineText: null,
      materialsJson: [],
      contactValue: null,
      contactType: null,
      clientName: null,
      aiSummary: null,
      intentConfidence: null,
      masterId: null,
    },
  });
}

async function getLeadById(leadId) {
  if (!leadId) return null;
  return prisma.lead.findUnique({ where: { leadId } });
}

async function updateLeadFields(leadId, data) {
  return prisma.lead.update({
    where: { leadId },
    data,
  });
}

async function markLeadSubmitted(leadId, { aiSummary, intentConfidence } = {}) {
  return prisma.lead.update({
    where: { leadId },
    data: {
      status: LEAD_STATUS.submitted,
      submittedAt: new Date(),
      aiSummary: aiSummary ?? undefined,
      intentConfidence: typeof intentConfidence === "number" ? intentConfidence : undefined,
    },
  });
}

async function setLeadStatus(leadId, status) {
  return prisma.lead.update({
    where: { leadId },
    data: { status },
  });
}

async function getAnalytics() {
  const [total, submitted, drafts] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: LEAD_STATUS.submitted } }),
    prisma.lead.count({ where: { status: LEAD_STATUS.draft } }),
  ]);

  const eventRows = await prisma.leadEvent.groupBy({
    by: ["eventType"],
    _count: { _all: true },
  });

  const events = Object.fromEntries(eventRows.map((r) => [r.eventType, r._count._all]));
  return { total, submitted, drafts, events };
}

async function logLeadEvent(leadId, eventType, payloadJson = null, tx = null) {
  const client = tx || prisma;
  return client.leadEvent.create({
    data: {
      leadId,
      eventType,
      payloadJson,
    },
  });
}

module.exports = {
  LEAD_STATUS,
  createDraftLead,
  getLeadById,
  updateLeadFields,
  markLeadSubmitted,
  setLeadStatus,
  getAnalytics,
  logLeadEvent,
};

