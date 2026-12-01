import type { Element, ElementContent, Root } from 'hast';
import type { VFile } from 'vfile';
import { visit } from 'unist-util-visit';
import { iconHast } from '../lib/icons';

export interface RehypeCalloutOptions {
  /** 站点语言（config.site.lang）；文章 frontmatter 的 lang 优先 */
  lang?: string;
}

type CalloutKind = 'note' | 'intuition' | 'warning' | 'takeaway';

interface CalloutMeta {
  kind: CalloutKind;
  icon: string;
  zh: string;
  en: string;
}

const MARKER_MAP: Record<string, CalloutMeta> = {
  NOTE: { kind: 'note', icon: 'info', zh: '注解', en: 'Note' },
  INTUITION: { kind: 'intuition', icon: 'lightbulb', zh: '直觉', en: 'Intuition' },
  TIP: { kind: 'intuition', icon: 'lightbulb', zh: '提示', en: 'Tip' },
  WARNING: { kind: 'warning', icon: 'triangle-exclamation-point', zh: '注意', en: 'Warning' },
  CAUTION: { kind: 'warning', icon: 'triangle-exclamation-point', zh: '注意', en: 'Caution' },
  TAKEAWAY: { kind: 'takeaway', icon: 'circle-check', zh: '结论', en: 'Takeaway' },
};

const MARKER_RE =
  /^[ \t]*\[!(NOTE|INTUITION|TIP|WARNING|CAUTION|TAKEAWAY)\](?:[ \t]+([^\r\n]*))?(?:\r?\n([\s\S]*))?$/i;

function isBlankText(node: ElementContent): boolean {
  return node.type === 'text' && /^[ \t\r\n]*$/.test(node.value);
}

/**
 * 将 Markdown 中以 `[!NOTE]` / `[!INTUITION]` / `[!TIP]` / `[!WARNING]` / `[!CAUTION]` / `[!TAKEAWAY]`
 * 开头的 `<blockquote>` 转换为语义提示块 `<aside class="wisp-callout wisp-callout--<kind>">`。
 * 普通 `<blockquote>` 保持原样（手册要点块）。
 */
export default function rehypeCallout(options: RehypeCalloutOptions = {}) {
  return (tree: Root, file?: VFile) => {
    const fm = (file?.data as { astro?: { frontmatter?: { lang?: unknown } } } | undefined)?.astro
      ?.frontmatter;
    const lang = typeof fm?.lang === 'string' && fm.lang ? fm.lang : (options.lang ?? 'zh-CN');
    const zh = /^zh\b/i.test(lang);

    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'blockquote' || !parent || index === undefined) return;

      const firstIdx = node.children.findIndex((c) => !isBlankText(c));
      if (firstIdx === -1) return;
      const firstEl = node.children[firstIdx];
      if (firstEl.type !== 'element' || firstEl.tagName !== 'p') return;

      const firstChild = firstEl.children[0];
      if (!firstChild || firstChild.type !== 'text') return;

      const match = MARKER_RE.exec(firstChild.value);
      if (!match) return;

      const key = match[1]!.toUpperCase();
      const meta = MARKER_MAP[key];
      if (!meta) return;

      const customTitle = match[2]?.trim();
      const restText = match[3] ?? '';
      const heading = customTitle || (zh ? meta.zh : meta.en);

      // 更新首段：去掉标记行；若标记同行后续还有内联节点（如行内代码），但标记后无换行且无自定义标题才保留，
      // 否则第一行属于标题行，正文从换行或后续段落开始。
      const newFirstChildren = [...firstEl.children];
      if (restText) {
        newFirstChildren[0] = { type: 'text', value: restText };
      } else {
        newFirstChildren.shift();
        while (newFirstChildren.length > 0) {
          const head = newFirstChildren[0]!;
          if (head.type === 'element' && head.tagName === 'br') {
            newFirstChildren.shift();
            break;
          }
          if (isBlankText(head)) {
            newFirstChildren.shift();
            continue;
          }
          break;
        }
      }

      const bodyChildren: ElementContent[] = [];
      for (let i = 0; i < node.children.length; i += 1) {
        if (i < firstIdx) continue;
        if (i === firstIdx) {
          if (newFirstChildren.some((c) => !isBlankText(c))) {
            bodyChildren.push({ ...firstEl, children: newFirstChildren });
          }
          continue;
        }
        bodyChildren.push(node.children[i]!);
      }

      // 去掉正文首尾纯空白文本，避免 MDX/MD 换行差异
      while (bodyChildren.length > 0 && isBlankText(bodyChildren[0]!)) bodyChildren.shift();
      while (bodyChildren.length > 0 && isBlankText(bodyChildren[bodyChildren.length - 1]!)) {
        bodyChildren.pop();
      }

      const aside: Element = {
        type: 'element',
        tagName: 'aside',
        properties: {
          className: ['wisp-callout', `wisp-callout--${meta.kind}`],
        },
        children: [
          {
            type: 'element',
            tagName: 'p',
            properties: { className: ['wisp-callout__title'] },
            children: [
              iconHast(meta.icon),
              {
                type: 'element',
                tagName: 'span',
                properties: {},
                children: [{ type: 'text', value: heading }],
              },
            ],
          },
          {
            type: 'element',
            tagName: 'div',
            properties: { className: ['wisp-callout__body'] },
            children: bodyChildren,
          },
        ],
      };

      parent.children[index] = aside;
    });
  };
}
