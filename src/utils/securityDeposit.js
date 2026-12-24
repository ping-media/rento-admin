export const resolveSecurityDeposit = (submitted, current) => {
  const currentDeposit = Number(current) || 0;

  if (!`${submitted ?? ""}`.trim()) return { value: currentDeposit };

  const value = Number(submitted);

  if (!Number.isFinite(value) || value < currentDeposit) {
    return { error: `Security deposit cannot be less than ₹${currentDeposit}` };
  }

  return { value };
};
