import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const accounts = sqliteTable('accounts', {id:text('id').primaryKey(),email:text('email').notNull().unique(),hash:text('hash').notNull(),salt:text('salt').notNull(),created:integer('created').notNull()});
export const sessions = sqliteTable('sessions', {token:text('token').primaryKey(),userId:text('user_id').notNull().references(()=>accounts.id),expires:integer('expires').notNull()});
export const journal = sqliteTable('journal', {id:text('id').primaryKey(),userId:text('user_id').notNull().references(()=>accounts.id),question:text('question').notNull(),answer:text('answer').notNull(),context:text('context').notNull(),created:integer('created').notNull()});
export const attempts = sqliteTable('attempts',{key:text('key').primaryKey(),count:integer('count').notNull(),expires:integer('expires').notNull()});
