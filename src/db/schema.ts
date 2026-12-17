import { pgTable, serial, text, integer, timestamp, boolean, doublePrecision } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull().default('Farmer / ರೈತರು'),
  role: text('role').notNull().default('farmer'),
  phone: text('phone').default(''),
  district: text('district').default('kolar'),
  taluk: text('taluk').default(''),
  village: text('village').default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const marketplaceLots = pgTable('marketplace_lots', {
  id: serial('id').primaryKey(),
  lotRef: text('lot_ref').notNull().unique(),
  farmerUid: text('farmer_uid').references(() => users.uid).notNull(),
  farmerName: text('farmer_name').notNull(),
  farmerPhone: text('farmer_phone').notNull(),
  cropId: text('crop_id').notNull(),
  cropName: text('crop_name').notNull(),
  districtId: text('district_id').notNull(),
  placeName: text('place_name').notNull(),
  qtyKg: integer('qty_kg').notNull(),
  askingPricePerKg: doublePrecision('asking_price_per_kg').notNull(),
  isOrganic: boolean('is_organic').default(false),
  notes: text('notes').default(''),
  status: text('status').notNull().default('available'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const priceAlerts = pgTable('price_alerts', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').references(() => users.uid).notNull(),
  cropId: text('crop_id').notNull(),
  mandiId: text('mandi_id').notNull(),
  targetPrice: doublePrecision('target_price').notNull(),
  condition: text('condition').notNull().default('above'),
  isActive: boolean('is_active').default(true),
  lastTriggeredAt: timestamp('last_triggered_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').references(() => users.uid).notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  groundingSources: text('grounding_sources'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const wasteLogs = pgTable('waste_logs', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').references(() => users.uid).notNull(),
  farmerName: text('farmer_name').notNull().default('Farmer'),
  wasteType: text('waste_type').notNull(),
  disposalMethod: text('disposal_method').notNull(),
  quantityKg: doublePrecision('quantity_kg').notNull(),
  carbonSavedKg: doublePrecision('carbon_saved_kg').notNull(),
  pointsEarned: integer('points_earned').notNull(),
  notes: text('notes').default(''),
  verified: boolean('verified').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  lots: many(marketplaceLots),
  alerts: many(priceAlerts),
  messages: many(chatMessages),
  wasteLogs: many(wasteLogs),
}));

export const marketplaceLotsRelations = relations(marketplaceLots, ({ one }) => ({
  farmer: one(users, {
    fields: [marketplaceLots.farmerUid],
    references: [users.uid],
  }),
}));

export const priceAlertsRelations = relations(priceAlerts, ({ one }) => ({
  user: one(users, {
    fields: [priceAlerts.userUid],
    references: [users.uid],
  }),
}));

export const wasteLogsRelations = relations(wasteLogs, ({ one }) => ({
  user: one(users, {
    fields: [wasteLogs.userUid],
    references: [users.uid],
  }),
}));
