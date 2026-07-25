export const generateAidRequestCode = (latestCode?: string | null): string => {
  if (!latestCode) {
    return "AID-0001";
  }

  const codeNumber = Number(latestCode.replace("AID-", ""));

  const nextNumber = codeNumber + 1;

  return `AID-${nextNumber.toString().padStart(4, "0")}`;
};
