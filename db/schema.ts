import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
export const entries = sqliteTable('entries', {
 id: integer('id').primaryKey({autoIncrement:true}), title: text('title').notNull(), description: text('description').notNull(), kind: text('kind').notNull(), status: text('status').notNull(), priority: text('priority').notNull(), target: text('target').notNull(), created: text('created').notNull()
});
export const settings = sqliteTable('settings', { key: text('key').primaryKey(), value: text('value').notNull() });
