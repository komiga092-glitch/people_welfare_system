import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "people_welfare_db",
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

const roles = [
  {
    name: "SYSTEM_OWNER",
    description: "Hidden emergency recovery account",
    isSystem: true,
  },
  {
    name: "ADMIN",
    description: "Main system administrator",
    isSystem: true,
  },
  {
    name: "SUPER_ADMIN",
    description: "Approves sensitive and high-level operations",
    isSystem: true,
  },
  {
    name: "STAFF",
    description: "Handles welfare operational activities",
    isSystem: true,
  },
  {
    name: "PERSON",
    description: "Welfare beneficiary account",
    isSystem: true,
  },
  {
    name: "DONOR",
    description: "Donor account",
    isSystem: true,
  },
];

const permissions = [
  // User module
  {
    code: "USER_CREATE",
    module: "USER",
    action: "CREATE",
    description: "Create a new user",
  },
  {
    code: "USER_READ",
    module: "USER",
    action: "READ",
    description: "View user information",
  },
  {
    code: "USER_UPDATE",
    module: "USER",
    action: "UPDATE",
    description: "Update user information",
  },
  {
    code: "USER_DISABLE",
    module: "USER",
    action: "DISABLE",
    description: "Disable a user account",
  },
  {
    code: "USER_ENABLE",
    module: "USER",
    action: "ENABLE",
    description: "Enable a disabled user account",
  },
  {
    code: "USER_APPROVE",
    module: "USER",
    action: "APPROVE",
    description: "Approve user registration",
  },

  // Role module
  {
    code: "ROLE_READ",
    module: "ROLE",
    action: "READ",
    description: "View roles",
  },
  {
    code: "ROLE_ASSIGN",
    module: "ROLE",
    action: "ASSIGN",
    description: "Assign roles to users",
  },
  {
    code: "ROLE_CHANGE_APPROVE",
    module: "ROLE",
    action: "APPROVE",
    description: "Approve user role changes",
  },

  // Person module
  {
    code: "PERSON_CREATE",
    module: "PERSON",
    action: "CREATE",
    description: "Register a beneficiary",
  },
  {
    code: "PERSON_READ",
    module: "PERSON",
    action: "READ",
    description: "View beneficiary information",
  },
  {
    code: "PERSON_UPDATE",
    module: "PERSON",
    action: "UPDATE",
    description: "Update beneficiary information",
  },
  {
    code: "PERSON_DISABLE_REQUEST",
    module: "PERSON",
    action: "DISABLE_REQUEST",
    description: "Request beneficiary record disable",
  },

  // Donor module
  {
    code: "DONOR_CREATE",
    module: "DONOR",
    action: "CREATE",
    description: "Register a donor",
  },
  {
    code: "DONOR_READ",
    module: "DONOR",
    action: "READ",
    description: "View donor information",
  },
  {
    code: "DONOR_UPDATE",
    module: "DONOR",
    action: "UPDATE",
    description: "Update donor information",
  },

  // Aid module
  {
    code: "AID_CREATE",
    module: "AID",
    action: "CREATE",
    description: "Create an aid request",
  },
  {
    code: "AID_READ",
    module: "AID",
    action: "READ",
    description: "View aid requests",
  },
  {
    code: "AID_REVIEW",
    module: "AID",
    action: "REVIEW",
    description: "Review an aid request",
  },
  {
    code: "AID_APPROVE",
    module: "AID",
    action: "APPROVE",
    description: "Approve an aid request",
  },
  {
    code: "AID_REJECT",
    module: "AID",
    action: "REJECT",
    description: "Reject an aid request",
  },

  // Loan module
  {
    code: "LOAN_CREATE",
    module: "LOAN",
    action: "CREATE",
    description: "Create a loan application",
  },
  {
    code: "LOAN_READ",
    module: "LOAN",
    action: "READ",
    description: "View loan applications",
  },
  {
    code: "LOAN_REVIEW",
    module: "LOAN",
    action: "REVIEW",
    description: "Review a loan application",
  },
  {
    code: "LOAN_APPROVE",
    module: "LOAN",
    action: "APPROVE",
    description: "Approve a loan application",
  },
  {
    code: "LOAN_PAYMENT_CREATE",
    module: "LOAN_PAYMENT",
    action: "CREATE",
    description: "Record a loan payment",
  },

  // Donation module
  {
    code: "DONATION_CREATE",
    module: "DONATION",
    action: "CREATE",
    description: "Record a donation",
  },
  {
    code: "DONATION_READ",
    module: "DONATION",
    action: "READ",
    description: "View donation records",
  },

  // Approval module
  {
    code: "APPROVAL_READ",
    module: "APPROVAL",
    action: "READ",
    description: "View approval requests",
  },
  {
    code: "APPROVAL_DECIDE",
    module: "APPROVAL",
    action: "DECIDE",
    description: "Approve or reject approval requests",
  },

  // Audit module
  {
    code: "AUDIT_READ",
    module: "AUDIT",
    action: "READ",
    description: "View audit logs",
  },
  {
    code: "AUDIT_EXPORT",
    module: "AUDIT",
    action: "EXPORT",
    description: "Export audit logs",
  },

  // Reports module
  {
    code: "REPORT_READ",
    module: "REPORT",
    action: "READ",
    description: "View system reports",
  },
  {
    code: "REPORT_EXPORT",
    module: "REPORT",
    action: "EXPORT",
    description: "Export system reports",
  },

  // Settings module
  {
    code: "SETTING_READ",
    module: "SETTING",
    action: "READ",
    description: "View system settings",
  },
  {
    code: "SETTING_UPDATE",
    module: "SETTING",
    action: "UPDATE",
    description: "Update system settings",
  },

  // Profile module
  {
    code: "PROFILE_READ_OWN",
    module: "PROFILE",
    action: "READ_OWN",
    description: "View own profile",
  },
  {
    code: "PROFILE_UPDATE_OWN",
    module: "PROFILE",
    action: "UPDATE_OWN",
    description: "Update own profile",
  },

  // Messaging module
  {
    code: "MESSAGE_SEND",
    module: "MESSAGE",
    action: "SEND",
    description: "Send permitted internal messages",
  },
  {
    code: "MESSAGE_READ",
    module: "MESSAGE",
    action: "READ",
    description: "Read permitted internal messages",
  },
];

const rolePermissionMap: Record<string, string[]> = {
  SYSTEM_OWNER: permissions.map((permission) => permission.code),

  ADMIN: [
    "USER_CREATE",
    "USER_READ",
    "USER_UPDATE",
    "USER_DISABLE",
    "USER_ENABLE",
    "USER_APPROVE",
    "ROLE_READ",
    "ROLE_ASSIGN",
    "PERSON_CREATE",
    "PERSON_READ",
    "PERSON_UPDATE",
    "PERSON_DISABLE_REQUEST",
    "DONOR_CREATE",
    "DONOR_READ",
    "DONOR_UPDATE",
    "AID_READ",
    "AID_APPROVE",
    "AID_REJECT",
    "LOAN_READ",
    "LOAN_APPROVE",
    "DONATION_READ",
    "APPROVAL_READ",
    "APPROVAL_DECIDE",
    "AUDIT_READ",
    "AUDIT_EXPORT",
    "REPORT_READ",
    "REPORT_EXPORT",
    "SETTING_READ",
    "SETTING_UPDATE",
    "PROFILE_READ_OWN",
    "PROFILE_UPDATE_OWN",
    "MESSAGE_SEND",
    "MESSAGE_READ",
  ],

  SUPER_ADMIN: [
    "USER_READ",
    "USER_UPDATE",
    "USER_DISABLE",
    "USER_ENABLE",
    "ROLE_READ",
    "ROLE_CHANGE_APPROVE",
    "PERSON_READ",
    "DONOR_READ",
    "AID_READ",
    "AID_APPROVE",
    "AID_REJECT",
    "LOAN_READ",
    "LOAN_APPROVE",
    "DONATION_READ",
    "APPROVAL_READ",
    "APPROVAL_DECIDE",
    "AUDIT_READ",
    "AUDIT_EXPORT",
    "REPORT_READ",
    "REPORT_EXPORT",
    "SETTING_READ",
    "PROFILE_READ_OWN",
    "PROFILE_UPDATE_OWN",
    "MESSAGE_SEND",
    "MESSAGE_READ",
  ],

  STAFF: [
    "USER_READ",
    "PERSON_CREATE",
    "PERSON_READ",
    "PERSON_UPDATE",
    "PERSON_DISABLE_REQUEST",
    "DONOR_CREATE",
    "DONOR_READ",
    "DONOR_UPDATE",
    "AID_CREATE",
    "AID_READ",
    "AID_REVIEW",
    "AID_APPROVE",
    "AID_REJECT",
    "LOAN_CREATE",
    "LOAN_READ",
    "LOAN_REVIEW",
    "LOAN_PAYMENT_CREATE",
    "DONATION_CREATE",
    "DONATION_READ",
    "REPORT_READ",
    "PROFILE_READ_OWN",
    "PROFILE_UPDATE_OWN",
    "MESSAGE_SEND",
    "MESSAGE_READ",
  ],

  PERSON: [
    "AID_CREATE",
    "AID_READ",
    "LOAN_CREATE",
    "LOAN_READ",
    "PROFILE_READ_OWN",
    "PROFILE_UPDATE_OWN",
    "MESSAGE_SEND",
    "MESSAGE_READ",
  ],

  DONOR: [
    "DONATION_CREATE",
    "DONATION_READ",
    "PROFILE_READ_OWN",
    "PROFILE_UPDATE_OWN",
    "MESSAGE_SEND",
    "MESSAGE_READ",
  ],
};

async function seedRoles() {
  console.log("Creating roles...");

  for (const role of roles) {
    await prisma.role.upsert({
      where: {
        name: role.name,
      },
      update: {
        description: role.description,
        isSystem: role.isSystem,
      },
      create: role,
    });
  }

  console.log("Roles created successfully.");
}

async function seedPermissions() {
  console.log("Creating permissions...");

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: {
        code: permission.code,
      },
      update: {
        module: permission.module,
        action: permission.action,
        description: permission.description,
      },
      create: permission,
    });
  }

  console.log("Permissions created successfully.");
}

async function seedRolePermissions() {
  console.log("Assigning permissions to roles...");

  const databaseRoles = await prisma.role.findMany();
  const databasePermissions = await prisma.permission.findMany();

  const roleByName = new Map(
    databaseRoles.map((role) => [role.name, role]),
  );

  const permissionByCode = new Map(
    databasePermissions.map((permission) => [
      permission.code,
      permission,
    ]),
  );

  for (const [roleName, permissionCodes] of Object.entries(
    rolePermissionMap,
  )) {
    const role = roleByName.get(roleName);

    if (!role) {
      throw new Error(`Role not found: ${roleName}`);
    }

    for (const permissionCode of permissionCodes) {
      const permission = permissionByCode.get(permissionCode);

      if (!permission) {
        throw new Error(
          `Permission not found: ${permissionCode}`,
        );
      }

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
    }
  }

  console.log("Role permissions assigned successfully.");
}

async function seedDefaultUsers() {
  console.log("Creating System Owner and Admin...");

  const ownerRole = await prisma.role.findUniqueOrThrow({
    where: {
      name: "SYSTEM_OWNER",
    },
  });

  const adminRole = await prisma.role.findUniqueOrThrow({
    where: {
      name: "ADMIN",
    },
  });

  const ownerEmail =
    process.env.SEED_OWNER_EMAIL ?? "owner@welfare.local";

  const ownerPassword =
    process.env.SEED_OWNER_PASSWORD;

  const adminEmail =
    process.env.SEED_ADMIN_EMAIL ?? "admin@welfare.local";

  const adminPassword =
    process.env.SEED_ADMIN_PASSWORD;

  if (!ownerPassword || !adminPassword) {
    throw new Error(
      "SEED_OWNER_PASSWORD and SEED_ADMIN_PASSWORD must be set in .env",
    );
  }

  const ownerPasswordHash = await bcrypt.hash(
    ownerPassword,
    12,
  );

  const adminPasswordHash = await bcrypt.hash(
    adminPassword,
    12,
  );

  const owner = await prisma.user.upsert({
    where: {
      email: ownerEmail,
    },
    update: {
      fullName: "System Owner",
      roleId: ownerRole.id,
      status: "ACTIVE",
      isActive: true,
    },
    create: {
      userCode: "SYS-OWNER-001",
      fullName: "System Owner",
      email: ownerEmail,
      passwordHash: ownerPasswordHash,
      roleId: ownerRole.id,
      status: "ACTIVE",
      isActive: true,
      approvedAt: new Date(),
      passwordChangedAt: new Date(),
      mustChangePassword: true,
    },
  });

  await prisma.user.upsert({
    where: {
      email: adminEmail,
    },
    update: {
      fullName: "Main Administrator",
      roleId: adminRole.id,
      status: "ACTIVE",
      isActive: true,
      approvedById: owner.id,
    },
    create: {
      userCode: "ADMIN-001",
      fullName: "Main Administrator",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      roleId: adminRole.id,
      status: "ACTIVE",
      isActive: true,
      approvedById: owner.id,
      approvedAt: new Date(),
      joinedAt: new Date(),
      passwordChangedAt: new Date(),
      mustChangePassword: true,
      nextReviewAt: new Date(
        new Date().setFullYear(new Date().getFullYear() + 3),
      ),
    },
  });

  console.log("System Owner and Admin created successfully.");
}

async function seedSystemSettings() {
  console.log("Creating default system settings...");

  const settings = [
    {
      key: "AUTH.MAX_FAILED_ATTEMPTS",
      value: "5",
      valueType: "NUMBER" as const,
      category: "AUTHENTICATION",
      description:
        "Maximum failed login attempts before temporary lock",
      isSensitive: false,
    },
    {
      key: "AUTH.LOCK_DURATION_MINUTES",
      value: "15",
      valueType: "NUMBER" as const,
      category: "AUTHENTICATION",
      description:
        "Temporary account lock duration in minutes",
      isSensitive: false,
    },
    {
      key: "AUTH.ACCESS_TOKEN_MINUTES",
      value: "15",
      valueType: "NUMBER" as const,
      category: "AUTHENTICATION",
      description: "JWT access-token lifetime",
      isSensitive: false,
    },
    {
      key: "AUTH.SESSION_TIMEOUT_MINUTES",
      value: "30",
      valueType: "NUMBER" as const,
      category: "AUTHENTICATION",
      description: "Inactive session timeout",
      isSensitive: false,
    },
    {
      key: "FILE.MAX_SIZE_MB",
      value: "10",
      valueType: "NUMBER" as const,
      category: "FILE_UPLOAD",
      description: "Maximum permitted uploaded file size",
      isSensitive: false,
    },
    {
      key: "EMPLOYMENT.REVIEW_YEARS",
      value: "3",
      valueType: "NUMBER" as const,
      category: "EMPLOYMENT",
      description: "Employment review interval in years",
      isSensitive: false,
    },
  ];

  for (const setting of settings) {
    await prisma.systemSetting.upsert({
      where: {
        key: setting.key,
      },
      update: {
        value: setting.value,
        valueType: setting.valueType,
        category: setting.category,
        description: setting.description,
        isSensitive: setting.isSensitive,
      },
      create: setting,
    });
  }

  console.log("System settings created successfully.");
}

async function main() {
  console.log("-----------------------------------");
  console.log("Starting Welfare System database seed");
  console.log("-----------------------------------");

  await seedRoles();
  await seedPermissions();
  await seedRolePermissions();
  await seedDefaultUsers();
  await seedSystemSettings();

  console.log("-----------------------------------");
  console.log("Database seed completed successfully.");
  console.log("-----------------------------------");
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed:");

    if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error(error);
    }

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });