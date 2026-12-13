import { describe, expect, it } from 'vitest';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeA11y from './rehype-a11y';

async function render(md: string, lang?: string): Promise<string> {
  const p = await createMarkdownProcessor({
    syntaxHighlight: false,
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex, lang ? [rehypeA11y, { lang }] : rehypeA11y],
  });
  return (await p.render(md)).code;
}

describe('rehype-a11y', () => {
  it('仅标记含长标识符的中文段落，涵盖嵌套链接', async () => {
    expect(await render('普通中文段落和 GPU。')).not.toContain('data-wisp-long-word');
    expect(await render('查看 [PagedAttention](#pa) 的定义。')).toContain('data-wisp-long-word');
    expect(await render('PagedAttention terminology.', 'en')).not.toContain('data-wisp-long-word');
  });
  it('让段末的连续脚注与标点同排，不拆散脚注组', async () => {
    const html = await render('出处[^a][^b]。\n\n[^a]: 甲\n[^b]: 乙');
    expect(html).toMatch(/wisp-keep"><sup>.*<\/sup><sup>.*<\/sup>。<\/span>/);
  });

  it('表格包进 div.wisp-table；表头单元格带 scope；tabindex 带 data-wisp-tab（无 JS 回落，有 JS 时只有溢出的保留）', async () => {
    const html = await render('| a | b |\n| - | - |\n| 1 | 2 |');
    expect(html).toMatch(/^<div class="wisp-table" tabindex="0" data-wisp-tab="">\s*<table>/);
    expect(html).toContain('<th scope="col">a</th>');
    expect(html).toContain('<th scope="col">b</th>');
  });

  it('块级公式：role=group、名称「公式」，tabindex 同样交给溢出脚本管理', async () => {
    const html = await render('$$\nx=1\n$$');
    expect(html).toContain(
      'class="katex-display" tabindex="0" data-wisp-tab="" role="group" aria-label="公式"',
    );
  });

  it('单元格里的行内代码：按空格切成 nowrap 记号，只在空格处换行', async () => {
    const html = await render('| 式 |\n| - |\n| `f(a, b) / g-h` |\n| `src/x.ts:234-358` |');
    expect(html).toContain(
      '<code><span class="wisp-tok">f(a,</span> <span class="wisp-tok">b)</span> <span class="wisp-tok">/</span> <span class="wisp-tok">g-h</span></code>',
    );
    expect(html).toContain('<code><span class="wisp-tok">src/x.ts:234-358</span></code>');
  });

  it('正文里的行内代码不受影响', async () => {
    expect(await render('看 `a b-c`。')).toContain('<code>a b-c</code>');
  });

  it('任务列表的 checkbox 用列表项文字作名称', async () => {
    expect(await render('- [x] 写测试')).toContain('aria-label="写测试"');
  });

  it('纯西文强调自动标 lang="en"，含中日韩文字的强调保持原语种（着重号）', async () => {
    const html = await render(
      '中文 _强调_ 与 _非阻塞 H2D_ 用着重号；英文 _Conditional Memory: O(1) Lookup_ 与 *et al.* 保持斜体，<em lang="de">Eigenwert</em> 不覆盖。',
    );
    expect(html).toContain('<em>强调</em>');
    expect(html).toContain('<em>非阻塞 H2D</em>');
    expect(html).toContain('<em lang="en">Conditional Memory: O(1) Lookup</em>');
    expect(html).toContain('<em lang="en">et al.</em>');
    expect(html).toContain('<em lang="de">Eigenwert</em>');
  });

  it('长描述单元格自动标记 data-wisp-prose，中等/公式列标 data-wisp-mid，短数字与短词单元格不标记', async () => {
    const html = await render(
      '| 模型 | MMLU | 符号 | 稀疏配置 |\n| - | - | - | - |\n| MoE-27B | 57.4 | $c_j^{KV} \\in \\mathbb{R}^{d_c},\\; k_j^R$ | 55 路由 + 2 共享 + 5.7B Engram（第 2, 15 层） |\n| 投机 Draft 与全局 KV | 12.3 | $\\mathbf{X}_l$ | 短说明 |',
    );
    expect(html).toContain('<td>MoE-27B</td>');
    expect(html).toContain('<td>57.4</td>');
    expect(html).toContain('<td data-wisp-mid=""><span class="katex"');
    expect(html).toContain('<td data-wisp-mid="">投机 Draft 与全局 KV</td>');
    expect(html).toContain('<td data-wisp-prose="">55 路由');
  });

  it('短 KaTeX 公式单元格不误标 data-wisp-prose，长描述与长公式单元格正确标记', async () => {
    const html = await render(
      [
        '| 符号 | 含义 | 张量形状 / 取值域 |',
        '| - | - | - |',
        '| $B,\\; T,\\; d$ | 批大小 | 正整数 |',
        '| $p_{n,j},\\; o_{n,j},\\; \\mathbf{S}$ | 素数桶长 | 标量 |',
        '| $E$ | 扁平大表、单位置及整批拼接向量 | $E \\in \\mathbb{R}^{N_{\\text{rows}}\\times d_h}$；$\\mathbf{E} \\in \\mathbb{R}^{B\\times T\\times d_{\\text{eng}}}$ |',
      ].join('\n'),
    );
    const cells = [...html.matchAll(/<td([^>]*)>([\s\S]*?)<\/td>/g)];
    expect(cells).toHaveLength(9);
    // 短公式列（第 1 列的第 1、2 行）不应被误标 data-wisp-prose
    expect(cells[0]![1]).not.toContain('data-wisp-prose');
    expect(cells[3]![1]).not.toContain('data-wisp-prose');
    // 真正长的中文描述与长公式列应标记 data-wisp-prose
    expect(cells[7]![1]).toContain('data-wisp-prose');
    expect(cells[8]![1]).toContain('data-wisp-prose');
  });

  it('标题及标题内行内代码注入 <wbr> 子词断点与 tabindex="-1"，且不破坏正文代码与 KaTeX 公式', async () => {
    const html = await render(
      '## `BatchExecutionDescriptor` 与 NVLink/NCCL\n\n### 用 `moe_align_block_size` 优化 $O(N_{\\text{tok}})$ 路径\n\n正文 `BatchExecutionDescriptor` 不拆。',
    );
    expect(html).toMatch(
      /<h2 tabindex="-1"[^>]*>.*<code>Batch<wbr>Execution<wbr>Descriptor<\/code> 与 NVLink\/<wbr>NCCL<\/h2>/,
    );
    expect(html).toMatch(
      /<h3 tabindex="-1"[^>]*>.*<code>moe_<wbr>align_<wbr>block_<wbr>size<\/code>/,
    );
    const katexSegment = html.match(/<span class="katex">[\s\S]*?<\/span> 路径/)?.[0] ?? '';
    expect(katexSegment).toContain('class="katex"');
    expect(katexSegment).not.toContain('<wbr>');
    expect(html).toContain('<p>正文 <code>BatchExecutionDescriptor</code> 不拆。</p>');
  });

  it('保持中文段尾及短公式后的句号同排，不改复制文本', async () => {
    const html = await render('这里需要比较计算量。\n\n结果为 $x+1$。');
    expect(html).toContain('<span class="wisp-keep">计算量。</span>');
    expect(html).toMatch(/class="wisp-keep"><span class="katex"[^>]*>[\s\S]+。<\/span>/);
  });
  it('非中文站点块级公式使用 Formula，行内公式紧跟标点标 data-wisp-kinsoku', async () => {
    const enHtml = await render('$$\nx=1\n$$', 'en');
    expect(enHtml).toContain('aria-label="Formula"');

    const kinsoku = await render('由 $x$，可得 $y$。以及 $z$ 后文。');
    expect(kinsoku).toMatch(/class="katex" data-wisp-kinsoku="">[\s\S]*?，可得/);
    expect(kinsoku).toMatch(/class="katex" data-wisp-kinsoku="">[\s\S]*?。以及/);
    expect(kinsoku).toContain('以及 <span class="katex"><span class="katex-mathml">');
  });

  it('中文正文中紧邻汉字的英文/数字链接标 data-cjk-start / data-cjk-end（排除脚注链接）', async () => {
    const html = await render(
      '参考[FlashAttention](https://example.com)论文，以及 [Space](https://example.com) 和[纯中文](https://example.com)说明[^1]。\n\n[^1]: note',
    );
    expect(html).toContain(
      '<a href="https://example.com" data-cjk-start="" data-cjk-end="">FlashAttention</a>',
    );
    expect(html).toContain('<a href="https://example.com">Space</a>');
    expect(html).toContain('<a href="https://example.com">纯中文</a>');
    expect(html).not.toMatch(/data-footnote-ref[^>]*data-cjk-/);
    expect(html).not.toMatch(/data-footnote-backref[^>]*data-cjk-/);
  });

  it('表格内的短带单位数字标 data-wisp-num，长表头标 data-wisp-wrap，多符号公式仅在逗号处按段折行', async () => {
    const html = await render(
      '| 符号与结构 | 模型规模与注意力（DeepSeek-V2 附录 D 表 9） | 每层字节 |\n| - | - | - |\n| $W^{DQ},\\; W^{DKV},\\; W^{KR}$ | 2.5B / 15.8B | 65,536 B |',
    );
    expect(html).toContain('<th data-wisp-wrap="" scope="col">模型规模与注意力');
    expect(html).toContain('<td data-wisp-num="">2.5B / 15.8B</td>');
    expect(html).toContain('<td data-wisp-num="">65,536 B</td>');
    expect(html).toMatch(
      /<span class="wisp-math-seg">[\s\S]*?<span class="mpunct">,<\/span>[\s\S]*?<\/span><wbr><span class="wisp-math-seg">/,
    );
  });

  it('表格单元格保留 KaTeX kinsoku/math-short、单式不拆段且纯西文 em 标 lang="en"', async () => {
    const html = await render(
      '| 符号 | 取值与说明 |\n| - | - |\n| $\\mathbf{X}_l \\in \\mathbb{R}^{4 \\times d}$ | 3 层 SWA DSpark（$r=256$）；全局 890 B，见 _FlashMLA_ |',
    );
    expect(html).not.toContain('wisp-math-seg');
    expect(html).toContain('data-wisp-kinsoku=""');
    expect(html).toContain('data-wisp-math-short=""');
    expect(html).toContain('<em lang="en">FlashMLA</em>');
  });

  it('正文短关系行内公式标 data-wisp-math-short 防止 B = 断行', async () => {
    const html = await render('取 $B = 1$ 时，$x$ 保持不变。');
    expect(html).toMatch(/class="katex" data-wisp-math-short="">/);
    expect(html).toContain('时，<span class="katex"><span class="katex-mathml">');
  });
});
