const prisma = require("../db/prismaClient");
const { createDraftLead, getLeadById, LEAD_STATUS, updateLeadFields } = require("./leadRepository");

async function getSessionWithLeadByUserId(userId) {
  return prisma.session.findUnique({
    where: { userId },
    include: { currentLead: true },
  });
}

async function getOrCreateSessionWithDraftLead(userId, { initialFsmState }) {
  // Session.userId is UNIQUE, so we can rely on findUnique.
  const existing = await getSessionWithLeadByUserId(userId);
  if (!existing) {
    const lead = await createDraftLead(userId);
    const session = await prisma.session.create({
      data: {
        userId,
        fsmState: initialFsmState,
        currentLeadId: lead.leadId,
        contextJson: {},
        expiresAt: null,
      },
    });
    return { session, lead };
  }

  const lead = existing.currentLead;
  if (!lead || lead.status !== LEAD_STATUS.draft) {
    // If the user has an unfinished session that points to non-draft lead,
    // create a new draft and move the session to it.
    const newLead = await createDraftLead(userId);
    const session = await prisma.session.update({
      where: { userId },
      data: { fsmState: initialFsmState, currentLeadId: newLead.leadId, contextJson: {} },
    });
    return { session, lead: newLead };
  }

  return { session: existing, lead };
}

async function setSessionStateAndLeadByUserId(userId, { fsmState, currentLeadId, contextJson }) {
  return prisma.session.update({
    where: { userId },
    data: {
      fsmState,
      currentLeadId,
      contextJson: typeof contextJson !== "undefined" ? contextJson : undefined,
    },
  });
}

async function updateSessionContextByUserId(userId, contextJson) {
  return prisma.session.update({
    where: { userId },
    data: {
      contextJson,
    },
  });
}

async function setSessionChooseMode(userId, { resetContext = true } = {}) {
  return prisma.session.update({
    where: { userId },
    data: {
      fsmState: "choose_mode",
      contextJson: resetContext ? {} : undefined,
    },
  });
}

module.exports = {
  getSessionWithLeadByUserId,
  getOrCreateSessionWithDraftLead,
  setSessionStateAndLeadByUserId,
  updateSessionContextByUserId,
  setSessionChooseMode,
};

