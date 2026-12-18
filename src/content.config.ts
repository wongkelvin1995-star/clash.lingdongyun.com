import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/articles' }),
  schema: z.object({
    /** 文章 H1 */
    title: z.string(),
    /** SEO Title，需与 H1 不同，全站唯一 */
    seoTitle: z.string(),
    description: z.string().min(60).max(170),
    /** 列表排序，1–15 */
    order: z.number().int(),
    category: z.enum(['Clash 基础', '机场选购', '灵动云订阅', '客户端', '网络知识', '系统兼容']),
    /** 本文主关键词，全站唯一 */
    keyword: z.string(),
    published: z.string(),
    updated: z.string(),
    /** 预计阅读分钟数 */
    minutes: z.number().int(),
    /** 相关内容：站内路径 */
    related: z.array(z.object({ href: z.string(), label: z.string() })).min(2),
    /** 资料来源（可为空） */
    sources: z.array(z.object({ href: z.string().url(), label: z.string() })).default([]),
  }),
});

export const collections = { articles };
