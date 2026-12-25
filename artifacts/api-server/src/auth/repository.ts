import { and, eq, gt } from "drizzle-orm";
import { getDb, requireDb } from "@workspace/db";
import { orders } from "@workspace/db/schema";
import { sessions, users } from "@workspace/db/schema";
import { userAddresses } from "@workspace/db/schema";

export type UserRole = "customer" | "admin";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  dob: string | null;
  gender: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type SafeUser = Omit<UserRecord, "passwordHash">;
export type NewProfile = Partial<Pick<UserRecord, "name" | "email" | "phone" | "dob" | "gender">>;
export interface NewSessionRecord {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  userAgent: string | null;
  ipAddress: string | null;
}

export interface AuthRepository {
  findUserByEmail(email: string): Promise<UserRecord | null>;
  createCustomerWithSession(input: {
    name: string;
    email: string;
    phone: string;
    passwordHash: string;
    session: Omit<NewSessionRecord, "userId">;
  }): Promise<UserRecord>;
  createSession(session: NewSessionRecord, replaceTokenHash?: string): Promise<void>;
  resolveSession(tokenHash: string, now: Date): Promise<SafeUser | null>;
  deleteSession(tokenHash: string): Promise<void>;
  updateProfile(userId: string, values: NewProfile): Promise<SafeUser | null>;
  changePasswordAndRotateSession(input: {
    userId: string;
    passwordHash: string;
    session: NewSessionRecord;
  }): Promise<void>;
  listUsers(): Promise<SafeUser[]>;
}

export interface OrderRepository {
  getMyOrders(userId: string): Promise<Array<Record<string, unknown>>>;
  getAdminOrders(): Promise<Array<Record<string, unknown>>>;
  getAdminOverview(): Promise<{
    totalOrders: number;
    pendingOrders: number;
    deliveredOrders: number;
    totalRevenuePaise: number;
    customerCount: number;
    recentOrders: Array<Record<string, unknown>>;
  }>;
  updateOrderStatus(id: string, status: string): Promise<Record<string, unknown> | null>;
}

export interface AddressInput {
  label: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export interface AddressRepository {
  listAddresses(userId: string): Promise<Array<Record<string, unknown>>>;
  createAddress(userId: string, input: AddressInput): Promise<Record<string, unknown>>;
  updateAddress(userId: string, id: string, input: Partial<AddressInput>): Promise<Record<string, unknown> | null>;
  deleteAddress(userId: string, id: string): Promise<boolean>;
}

function safeUser(row: UserRecord): SafeUser {
  const { passwordHash: _passwordHash, ...user } = row;
  return user;
}

export const authRepository: AuthRepository = {
  async findUserByEmail(email) {
    const [row] = await requireDb().select().from(users).where(eq(users.email, email)).limit(1);
    return (row as UserRecord | undefined) ?? null;
  },
  async createCustomerWithSession(input) {
    return requireDb().transaction(async (tx) => {
      const [created] = await tx.insert(users).values({
        name: input.name,
        email: input.email,
        phone: input.phone,
        passwordHash: input.passwordHash,
        role: "customer",
      }).returning();
      if (!created) throw new Error("Account creation failed");
      await tx.insert(sessions).values({ ...input.session, userId: created.id });
      return created as UserRecord;
    });
  },
  async createSession(session, replaceTokenHash) {
    await requireDb().transaction(async (tx) => {
      if (replaceTokenHash) {
        await tx.delete(sessions).where(eq(sessions.tokenHash, replaceTokenHash));
      }
      await tx.insert(sessions).values(session);
    });
  },
  async resolveSession(tokenHash, now) {
    const db = getDb();
    if (!db) return null;
    const [row] = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      role: users.role,
      isActive: users.isActive,
      dob: users.dob,
      gender: users.gender,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    }).from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now), eq(users.isActive, true)))
      .limit(1);
    return (row as SafeUser | undefined) ?? null;
  },
  async deleteSession(tokenHash) {
    const db = getDb();
    if (db) await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  },
  async updateProfile(userId, values) {
    const [row] = await requireDb().update(users).set({ ...values, updatedAt: new Date() })
      .where(eq(users.id, userId)).returning({
        id: users.id, name: users.name, email: users.email, phone: users.phone,
        role: users.role, isActive: users.isActive, dob: users.dob, gender: users.gender,
        createdAt: users.createdAt, updatedAt: users.updatedAt,
      });
    return (row as SafeUser | undefined) ?? null;
  },
  async changePasswordAndRotateSession({ userId, passwordHash, session }) {
    await requireDb().transaction(async (tx) => {
      await tx.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, userId));
      await tx.delete(sessions).where(eq(sessions.userId, userId));
      await tx.insert(sessions).values(session);
    });
  },
  async listUsers() {
    const rows = await requireDb().select({
      id: users.id, name: users.name, email: users.email, phone: users.phone,
      role: users.role, isActive: users.isActive, dob: users.dob, gender: users.gender,
      createdAt: users.createdAt, updatedAt: users.updatedAt,
    }).from(users).orderBy(users.createdAt);
    return rows;
  },
};

export const addressRepository: AddressRepository = {
  async listAddresses(userId) {
    const rows = await requireDb().select().from(userAddresses).where(eq(userAddresses.userId, userId)).orderBy(userAddresses.createdAt);
    return rows;
  },
  async createAddress(userId, input) {
    const [row] = await requireDb().insert(userAddresses).values({ ...input, userId }).returning();
    if (!row) throw new Error("Address could not be saved");
    return row;
  },
  async updateAddress(userId, id, input) {
    const [row] = await requireDb().update(userAddresses)
      .set({ ...input, updatedAt: new Date() })
      .where(and(eq(userAddresses.id, id), eq(userAddresses.userId, userId)))
      .returning();
    return row ?? null;
  },
  async deleteAddress(userId, id) {
    const rows = await requireDb().delete(userAddresses)
      .where(and(eq(userAddresses.id, id), eq(userAddresses.userId, userId)))
      .returning({ id: userAddresses.id });
    return rows.length > 0;
  },
};

function orderFields(row: typeof orders.$inferSelect): Record<string, unknown> {
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    userId: row.userId,
    currentStep: row.currentStep,
    currency: row.currency,
    subtotalPaise: row.subtotalPaise,
    gstPaise: row.gstPaise,
    deliveryPaise: row.deliveryPaise,
    discountPaise: row.discountPaise,
    totalPaise: row.totalPaise,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    customerEmail: row.customerEmail,
    deliveryAddress: row.deliveryAddress,
    timeline: row.timeline,
    designSnapshot: row.designSnapshot,
    createdAt: row.createdAt.toISOString(),
  };
}

export const orderRepository: OrderRepository = {
  async getMyOrders(userId) {
    const rows = await requireDb().select().from(orders).where(eq(orders.userId, userId)).orderBy(orders.createdAt);
    return rows.map(orderFields).reverse();
  },
  async getAdminOrders() {
    const rows = await requireDb().select().from(orders).orderBy(orders.createdAt);
    return rows.map(orderFields).reverse();
  },
  async getAdminOverview() {
    const db = requireDb();
    const allOrders = await db.select().from(orders).orderBy(orders.createdAt);
    const customerRows = await db.select({ value: users.id }).from(users).where(eq(users.role, "customer"));
    const totalRevenuePaise = allOrders.reduce((sum, row) => sum + row.totalPaise, 0);
    return {
      totalOrders: allOrders.length,
      pendingOrders: allOrders.filter((row) => row.currentStep !== "delivered" && row.currentStep !== "cancelled").length,
      deliveredOrders: allOrders.filter((row) => row.currentStep === "delivered").length,
      totalRevenuePaise,
      customerCount: customerRows.length,
      recentOrders: allOrders.slice(-8).reverse().map(orderFields),
    };
  },
  async updateOrderStatus(id, status) {
    const [row] = await requireDb().update(orders).set({ currentStep: status as typeof orders.$inferInsert.currentStep, updatedAt: new Date() })
      .where(eq(orders.id, id)).returning();
    return row ? orderFields(row) : null;
  },
};
