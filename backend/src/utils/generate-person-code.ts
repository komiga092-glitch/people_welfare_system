/**
 * Generates the next person code.
 *
 * Examples:
 * null          -> PERSON-0001
 * PERSON-0001   -> PERSON-0002
 * PERSON-0099   -> PERSON-0100
 */
export const generatePersonCode = (
  latestPersonCode: string | null,
): string => {
  const prefix = "PERSON-";

  if (!latestPersonCode) {
    return `${prefix}0001`;
  }

  const numberPart = latestPersonCode.replace(prefix, "");

  const currentNumber = Number.parseInt(numberPart, 10);

  if (Number.isNaN(currentNumber)) {
    return `${prefix}0001`;
  }

  const nextNumber = currentNumber + 1;

  return `${prefix}${nextNumber.toString().padStart(4, "0")}`;
};