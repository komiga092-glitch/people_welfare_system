export type CreatableUserRole =
  | "STAFF"
  | "SUPER_ADMIN";

const ROLE_PREFIX: Record<
  CreatableUserRole,
  string
> = {
  STAFF: "STAFF",
  SUPER_ADMIN: "SUPERADMIN",
};

/**
 * Examples:
 *
 * latestUserCode = null
 * result = STAFF-0001
 *
 * latestUserCode = STAFF-0009
 * result = STAFF-0010
 */
export function generateNextUserCode(
  roleName: CreatableUserRole,
  latestUserCode?: string | null,
): string {
  const prefix = ROLE_PREFIX[roleName];

  if (!latestUserCode) {
    return `${prefix}-0001`;
  }

  const expectedPrefix = `${prefix}-`;

  if (!latestUserCode.startsWith(expectedPrefix)) {
    return `${prefix}-0001`;
  }

  const numberPart = latestUserCode.slice(
    expectedPrefix.length,
  );

  const currentNumber = Number.parseInt(
    numberPart,
    10,
  );

  if (
    Number.isNaN(currentNumber) ||
    currentNumber < 1
  ) {
    return `${prefix}-0001`;
  }

  const nextNumber = currentNumber + 1;

  return `${prefix}-${String(nextNumber).padStart(
    4,
    "0",
  )}`;
}