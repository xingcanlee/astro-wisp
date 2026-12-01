import { describe, expect, it } from 'vitest';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import rehypeCallout from './rehype-callout';

async function render(md: string, lang?: string): Promise<string> {
  const p = await createMarkdownProcessor({
    syntaxHighlight: false,
    rehypePlugins: [lang ? [rehypeCallout, { lang }] : rehypeCallout],
  });
  return (await p.render(md)).code;
}

describe('rehype-callout', () => {
  it('转换三档语义提示块与注解块，并保留默认语言标题', async () => {
    const html = await render(
      [
        '> [!INTUITION]',
        '> 直觉内容 `x`。',
        '',
        '> [!WARNING]',
        '> 注意事项。',
        '',
        '> [!TAKEAWAY]',
        '> 核心结论。',
        '',
        '> [!NOTE]',
        '> 补充注解。',
      ].join('\n'),
    );
    expect(html).toContain('<aside class="wisp-callout wisp-callout--intuition">');
    expect(html).toContain('<span>直觉</span>');
    expect(html).toContain('<code>x</code>');
    expect(html).toContain('<aside class="wisp-callout wisp-callout--warning">');
    expect(html).toContain('<span>注意</span>');
    expect(html).toContain('<aside class="wisp-callout wisp-callout--takeaway">');
    expect(html).toContain('<span>结论</span>');
    expect(html).toContain('<aside class="wisp-callout wisp-callout--note">');
    expect(html).toContain('<span>注解</span>');
  });

  it('支持自定义标题、[!TIP]/[!CAUTION] 别名与英文默认标题', async () => {
    const zhHtml = await render('> [!INTUITION] 为什么压缩有效\n>\n> 第二行内容。');
    expect(zhHtml).toContain('<span>为什么压缩有效</span>');
    expect(zhHtml).toContain('<div class="wisp-callout__body"><p>第二行内容。</p></div>');

    const enHtml = await render('> [!TIP]\n> Hint.\n\n> [!CAUTION]\n> Care.', 'en');
    expect(enHtml).toContain('<aside class="wisp-callout wisp-callout--intuition">');
    expect(enHtml).toContain('<span>Tip</span>');
    expect(enHtml).toContain('<aside class="wisp-callout wisp-callout--warning">');
    expect(enHtml).toContain('<span>Caution</span>');
  });

  it('普通 blockquote 保持原样不转换', async () => {
    const html = await render('> 普通引用段落。');
    expect(html).toContain('<blockquote>');
    expect(html).not.toContain('wisp-callout');
  });
});
