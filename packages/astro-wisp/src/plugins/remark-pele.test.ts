import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import { describe, expect, it, vi } from 'vitest';
import { VFile } from 'vfile';
import { captionOf, remarkPele } from './remark-pele';

const dir = join(__dirname, '../../tests/fixtures/mermaid');

type TreeNode = { type: string; value?: string; lang?: string; children?: TreeNode[] };
type Tree = { children: TreeNode[] };

function child(tree: Tree, index: number): TreeNode {
  const value = tree.children[index];
  if (!value) throw new Error(`missing tree child at ${index}`);
  return value;
}
function valueOf(node: TreeNode): string {
  if (typeof node.value !== 'string') throw new Error('tree node has no value');
  return node.value;
}

function run(md: string, opts = {}, path = 'post.md') {
  const proc = unified().use(remarkParse).use(remarkPele, opts);
  const tree = proc.parse(md);
  return proc.runSync(tree, new VFile({ path, value: md })) as unknown as Tree;
}
const fence = (code: string) => '前言\n\n```mermaid\n' + code + '\n```\n';

describe('remarkPele fixtures', () => {
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.mmd'))) {
    it(`renders ${f}`, async () => {
      const tree = run(fence(readFileSync(join(dir, f), 'utf8').trimEnd()));
      const html = tree.children[1];
      expect(html.type).toBe('html');
      expect(html.value).toMatch(
        /^<figure class="wisp-figure wisp-pele"><div class="wisp-pele-body" tabindex="0" role="img" aria-label="[^"]+" style="--pele-w:\d+px">/,
      );
      expect(html.value).toContain('<svg');
      await expect(html.value).toMatchFileSnapshot(
        `./__snapshots__/${f.replace('.mmd', '')}.svg.html`,
      );
    });
  }
});

describe('aria-label', () => {
  const label = (code: string) =>
    valueOf(child(run(fence(code)), 1)).match(/aria-label="([^"]*)"/)![1];
  it('prefers accTitle', () => {
    expect(label('flowchart LR\n accTitle: 标题\n accDescr: 描述\n A-->B')).toBe('标题');
  });
  it('falls back to accDescr', () => {
    expect(label('flowchart LR\n accDescr: 仅描述\n A-->B')).toBe('仅描述');
  });
  it('falls back to diagram type name', () => {
    expect(label('flowchart LR\n A-->B')).toBe('流程图');
    expect(label('sequenceDiagram\n A->>B: hi')).toBe('时序图');
    expect(label('pie\n "a":1')).toBe('饼图');
  });
  it('escapes quotes', () => {
    expect(label('flowchart LR\n accTitle: say "hi" <b>\n A-->B')).not.toContain('"');
  });
  it('gives unique ids to multiple diagrams', () => {
    const md =
      fence('flowchart LR\n accTitle: a\n A-->B') + fence('flowchart LR\n accTitle: b\n A-->B');
    const t = run(md);
    const ids = t.children
      .filter((c) => c.type === 'html')
      .map((c) => c.value?.match(/<title id="([^"]+)"/)?.[1]);
    expect(new Set(ids).size).toBe(2);
  });
  it('does not nest a second .pele wrapper', () => {
    const v = valueOf(child(run(fence('flowchart LR\n A-->B')), 1));
    expect(v.match(/class="pele[ "]/g)).toHaveLength(1);
  });
});

describe('caption', () => {
  it('reads caption= / title= from the fence meta', () => {
    expect(captionOf('caption="图 3：调度流程"')).toBe('图 3：调度流程');
    expect(captionOf("title='Figure 2. Flow'")).toBe('Figure 2. Flow');
    expect(captionOf('{1,3} caption="a"')).toBe('a');
    expect(captionOf(null)).toBe('');
    expect(captionOf('subcaption="x"')).toBe('');
  });
  it('renders figcaption below the graphic with the figure label split out', () => {
    const md = '前言\n\n```mermaid caption="图 3：调度 <流程>"\nflowchart TD\n  A --> B\n```\n';
    const html = valueOf(child(run(md), 1));
    expect(html).toMatch(
      /<\/div><figcaption><span class="wisp-fig-no">图 3：<\/span>调度 &lt;流程&gt;<\/figcaption><\/figure>$/,
    );
    expect(valueOf(child(run(fence('flowchart TD\n  A --> B')), 1))).not.toContain('figcaption');
  });
});

describe('errors', () => {
  const bad = fence('flowchart LR\n A[[[ -->');
  it('non-strict keeps code block and inserts a note, warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const tree = run(bad);
    expect(tree.children.map((c) => c.type)).toEqual(['paragraph', 'html', 'code']);
    expect(tree.children[1].value).toMatch(
      /^<div class="wisp-pele-error" role="note">Mermaid 渲染失败：/,
    );
    expect(child(tree, 2).lang).toBe('mermaid');
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
  it('strict throws with file path and line', () => {
    expect(() => run(bad, { strict: true }, '/x/post.md')).toThrow(/\/x\/post\.md:5/);
  });
  it('ignores other languages', () => {
    const t = run('```ts\nconst a = 1\n```\n');
    expect(t.children[0].type).toBe('code');
  });
});

describe('math', () => {
  it('renders $$...$$ in node and edge labels as inline SVG by default', () => {
    const md = fence(
      'flowchart TD\n  M["稠密主注意力概率 $$p_t$$"] -->|"开启 Top-2048 稀疏筛选 $$S_t$$"| IDX["闪电索引器 $$I_{t,s}$$"]',
    );
    const html = valueOf(child(run(md), 1));
    expect(html).toContain('class="pele-math"');
    expect(html).toContain('<path');
    expect(html).not.toContain('$$p_t$$');
    expect(html).not.toContain('$$S_t$$');
    expect(html).not.toContain('$$I_{t,s}$$');
    expect(html).not.toContain('<foreignObject');
  });

  it('keeps raw $$...$$ text when math is disabled', () => {
    const md = fence('flowchart TD\n  A["$$p_t$$"] --> B["普通"]');
    const html = valueOf(child(run(md, { math: false }), 1));
    expect(html).not.toContain('pele-math');
    expect(html).toContain('$$p_t$$');
  });

  it('falls back cleanly on invalid TeX inside $$...$$', () => {
    const md = fence('flowchart TD\n  A["$$\\\\undefinedmacro{$$"] --> B["ok"]');
    const html = valueOf(child(run(md), 1));
    expect(html).toContain('<svg');
    expect(html).not.toContain('pele-math');
    expect(html).toContain('\\undefinedmacro{');
  });
});

describe('adaptive Mermaid', () => {
  const output = (src: string, meta = '') =>
    valueOf(
      child(
        run(fence(src).replace('mermaid\n', 'mermaid ' + meta + '\n'), {
          adaptive: true,
          strict: true,
        }),
        1,
      ),
    );
  const seq =
    'sequenceDiagram\n participant A as Frontend\n participant B as Scheduler\n participant C as Worker\n A->>B: schedule inputs\n alt ready\n B-->>C: fetch <script>\n else wait\n Note over B,C: blocked\n end';
  it('keeps the SVG and escapes text, notes and branches', () => {
    const html = output(seq);
    expect(html).toContain('wisp-pele-reader');
    expect(html).toContain('data-line="dotted"');
    expect(html).toContain('wisp-seq-branch');
    expect(html).toContain('wisp-seq-note');
    expect(html).not.toContain('<script>');
    expect(html).toContain('pele-sequence');
    expect(output(seq, 'layout="original"')).not.toContain('wisp-pele-reader');
    expect(
      output(seq.replace('alt ready', 'par ready').replace('else wait', 'and wait')),
    ).not.toContain('wisp-pele-reader');
  });
  it('preserves UML direction, members, and unsupported associations', () => {
    const src =
      'classDiagram\n class RequestHandler {\n +run()\n }\n BaseHandler <|-- RequestHandler\n RequestHandler *-- LongRunningWorker\n RequestHandler ..> AdditionalQueue';
    const html = output(src);
    expect(html).toContain('继承自</span> BaseHandler');
    expect(html).toContain('组合</span> LongRunningWorker');
    expect(html).toContain('wisp-uml-member');
    expect(output(src.replace('*--', '--'))).not.toContain('wisp-pele-reader');
  });
  it('keeps labeled trees but rejects joins and cycles', () => {
    const src =
      'flowchart TB\n A{"Choose strategy"} -->|CPU| B["Local processing"]\n A -->|GPU| C["Device processing"]';
    expect(output(src, 'layout="branches"')).toContain('wisp-tree-node');
    expect(output(src + '\n C --> B', 'layout="branches"')).not.toContain('wisp-tree-node');
    expect(output(src + '\n C --> A', 'layout="branches"')).not.toContain('wisp-tree-node');
  });
});
