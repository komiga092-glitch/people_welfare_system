export const generateDonorCode = (
  latestCode?: string | null,
): string => {
  if (!latestCode) {
    return "DONOR-0001";
  }

  const codeNumber = Number(
    latestCode.replace("DONOR-", ""),
  );

  const nextNumber = codeNumber + 1;

  return `DONOR-${nextNumber
    .toString()
    .padStart(4, "0")}`;
};