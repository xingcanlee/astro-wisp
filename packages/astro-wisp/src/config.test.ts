import { describe, expect, it } from 'vitest';
import { defineWispConfig } from './config';

describe('defineWispConfig', () => {
  it('空输入得到默认值', () => {
    const c = defineWispConfig();
    expect(c.home.pageSize).toBe(10);
    expect(c.features.math).toBe(true);
    expect(c.features.search).toBe(true);
    expect(c.routes.search).toBe(true);
    expect(c.taxonomy.slugMap).toEqual({});
  });
  it('深度合并：只覆盖给出的字段', () => {
    const c = defineWispConfig({ home: { pageSize: 5 }, features: { math: false } });
    expect(c.home).toEqual({ featuredCount: 3, pageSize: 5 });
    expect(c.features.math).toBe(false);
    expect(c.features.mermaid).toBe(true);
    expect(c.site.lang).toBe('zh-CN');
    expect(c.site.authorGithub).toBeUndefined();
  });
  it('支持 home.lead 与 home.colophonExtra', () => {
    const c = defineWispConfig({
      home: {
        lead: '自定义导语',
        colophonExtra: [{ value: '105', label: ' 幅图解' }, '双端对照'],
      },
    });
    expect(c.home.lead).toBe('自定义导语');
    expect(c.home.colophonExtra).toEqual([{ value: '105', label: ' 幅图解' }, '双端对照']);
  });
  it('accepts an author GitHub URL', () => {
    expect(
      defineWispConfig({ site: { authorGithub: 'https://github.com/xingcanlee' } }).site
        .authorGithub,
    ).toBe('https://github.com/xingcanlee');
    expect(() => defineWispConfig({ site: { authorGithub: 'xingcanlee' } })).toThrow(
      /site\.authorGithub/,
    );
  });
  it('非法值抛错并带路径', () => {
    expect(() => defineWispConfig({ home: { pageSize: 0 } })).toThrow(/home\.pageSize/);
  });
  it('codeFold 默认值与部分覆盖', () => {
    expect(defineWispConfig().features.codeFold).toEqual({
      enabled: true,
      maxLines: 24,
      previewLines: 12,
    });
    const c = defineWispConfig({ features: { codeFold: { maxLines: 40 } } });
    expect(c.features.codeFold).toEqual({ enabled: true, maxLines: 40, previewLines: 12 });
  });
  it('codeWrap 默认关闭，可开启', () => {
    expect(defineWispConfig().features.codeWrap).toBe(false);
    expect(defineWispConfig({ features: { codeWrap: true } }).features.codeWrap).toBe(true);
    expect(() => defineWispConfig({ features: { codeWrap: 'yes' as unknown as boolean } })).toThrow(
      /features\.codeWrap/,
    );
  });
  it('codeFold 非法值抛错', () => {
    expect(() => defineWispConfig({ features: { codeFold: { previewLines: 0 } } })).toThrow(
      /codeFold\.previewLines/,
    );
  });
  it('fonts.cjkDisplay 默认 swap，支持 swap / fallback / optional', () => {
    expect(defineWispConfig().fonts).toEqual({ cjkDisplay: 'swap' });
    expect(defineWispConfig({ fonts: {} }).fonts).toEqual({ cjkDisplay: 'swap' });
    expect(defineWispConfig({ fonts: { cjkDisplay: 'optional' } }).fonts.cjkDisplay).toBe(
      'optional',
    );
    expect(defineWispConfig({ fonts: { cjkDisplay: 'fallback' } }).fonts.cjkDisplay).toBe(
      'fallback',
    );
    expect(() => defineWispConfig({ fonts: { cjkDisplay: 'block' as never } })).toThrow(
      /fonts\.cjkDisplay/,
    );
  });
  it('search 功能与路由开关默认开启，支持关闭与类型校验', () => {
    expect(defineWispConfig().features.search).toBe(true);
    expect(defineWispConfig().routes.search).toBe(true);
    const off = defineWispConfig({ features: { search: false }, routes: { search: false } });
    expect(off.features.search).toBe(false);
    expect(off.routes.search).toBe(false);
    expect(() => defineWispConfig({ features: { search: 'yes' as never } })).toThrow(
      /features\.search/,
    );
    expect(() => defineWispConfig({ routes: { search: 'no' as never } })).toThrow(/routes\.search/);
  });
});
