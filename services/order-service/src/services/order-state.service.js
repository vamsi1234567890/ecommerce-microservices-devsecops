const allowed = {
  pending: ['pending_payment', 'failed', 'cancelled'],
  pending_payment: ['confirmed', 'failed', 'cancelled'],
  confirmed: [],
  failed: [],
  cancelled: [],
};

function canTransition(from, to) {
  return allowed[from]?.includes(to) || from === to;
}

module.exports = { allowed, canTransition };
