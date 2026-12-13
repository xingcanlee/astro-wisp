import {
  parse,
  render,
  type FlowchartModel,
  type ClassModel,
  type SequenceModel,
  type MathResolver,
  type RenderResult,
} from 'pele';

const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Values of Pele's erased LINETYPE enum. Do not flatten parallel lanes, lifetimes or unknown signals.
const signals = {
  solid: 0,
  dotted: 1,
  note: 2,
  loop: 10,
  endLoop: 11,
  alt: 12,
  otherwise: 13,
  endAlt: 14,
  opt: 15,
  endOpt: 16,
  asyncDotted: 25,
  number: 26,
};

function messages(model: SequenceModel, zh: boolean) {
  if (model.boxes.length || model.createdActors.size || model.destroyedActors.size) return;
  const actors = new Map<string, string>();
  for (const [id, a] of model.actors) {
    if (a.type !== 'participant' || a.links.size || a.properties.size || a.details) return;
    actors.set(id, escape(a.description || id));
  }
  if (new Set(actors.values()).size !== actors.size) return;
  const s = signals;
  const groups = new Map([
    [s.loop, zh ? '循环' : 'Loop'],
    [s.alt, zh ? '条件' : 'If'],
    [s.opt, zh ? '可选' : 'Optional'],
    [s.otherwise, zh ? '否则' : 'Else'],
  ]);
  const ends = new Map([
    [s.endLoop, s.loop],
    [s.endAlt, s.alt],
    [s.endOpt, s.opt],
  ]);
  const stack: number[] = [];
  let number = 0,
    html = '';
  const manual = model.messages.some(
    (m) => typeof m.message === 'string' && /^\d+[.、] /.test(m.message),
  );
  for (const { type, from, to, message, activate, centralConnection } of model.messages) {
    if (type === undefined || activate || centralConnection) return;
    if (type === s.number) {
      if (
        typeof message === 'string' ||
        !message.visible ||
        message.start != null ||
        message.step != null ||
        number
      )
        return;
      continue;
    }
    if (typeof message !== 'string') return;
    const text = escape(message);
    if (ends.has(type)) {
      if (stack.pop() !== ends.get(type)) return;
      html += '</div>';
    } else if (groups.has(type)) {
      if (type === s.otherwise) {
        if (stack.at(-1) !== s.alt) return;
      } else {
        stack.push(type);
        html += '<div class="wisp-seq-group">';
      }
      html +=
        '<div class="wisp-seq-branch">' + groups.get(type) + (text ? ' · ' + text : '') + '</div>';
    } else {
      const a = from && actors.get(from),
        b = to && actors.get(to);
      if (!a || !b) return;
      if (type === s.note) {
        html +=
          '<div class="wisp-seq-note">' +
          (zh ? '注' : 'Note') +
          ' · ' +
          a +
          (a === b ? '' : (zh ? ' 至 ' : ' to ') + b) +
          '<br>' +
          text +
          '</div>';
        continue;
      }
      if (![s.solid, s.dotted, s.asyncDotted].includes(type)) return;
      const kind = type === s.solid ? 'solid' : type === s.dotted ? 'dotted' : 'async';
      const direction =
        type === s.solid
          ? zh
            ? '发往'
            : 'to'
          : type === s.dotted
            ? zh
              ? '虚线指向'
              : 'dashed to'
            : zh
              ? '异步发往'
              : 'asynchronously to';
      number++;
      html +=
        '<div class="wisp-seq-step"><span class="wisp-seq-index">' +
        (manual ? '' : number) +
        '</span><div class="wisp-seq-route"><span>' +
        a +
        '</span><span class="wisp-seq-arrow" data-line="' +
        kind +
        '"><span class="wisp-sr-only">' +
        direction +
        '</span></span><span>' +
        (a === b ? (zh ? '自身' : 'self') : b) +
        '</span></div>' +
        text +
        '</div>';
    }
  }
  return number && !stack.length ? html : undefined;
}

function classes(model: ClassModel, zh: boolean) {
  if (model.notes.size || model.interfaces.length || model.namespaces.size) return;
  const groups = new Map<string, string[]>();
  for (const e of model.relations) {
    if (e.relationTitle1 !== 'none' || e.relationTitle2 !== 'none') return;
    // Only the explicitly supported UML endpoints can be described unambiguously.
    const { type1, type2, lineType } = e.relation;
    const relation =
      type2 === 'none' && lineType === 0
        ? [
            zh ? '聚合' : 'Aggregates',
            zh ? '继承自' : 'Extends',
            zh ? '组合' : 'Composes',
            zh ? '指向' : 'Points to',
          ][Number(type1)]
        : type1 === 'none' && type2 === 3
          ? lineType === 1
            ? zh
              ? '依赖'
              : 'Depends on'
            : zh
              ? '指向'
              : 'Points to'
          : undefined;
    if (!relation) return;
    const reverse = type1 === 1 || type1 === 3;
    const key = reverse ? e.id2 : e.id1,
      target = reverse ? e.id1 : e.id2;
    const rows = groups.get(key) ?? [];
    rows.push(
      '<div class="wisp-uml-edge"><span>' +
        relation +
        '</span> ' +
        escape(target) +
        (e.title ? '<div>' + escape(e.title) + '</div>' : '') +
        '</div>',
    );
    groups.set(key, rows);
  }
  let html = '';
  for (const [key, rows] of groups)
    html += '<div class="wisp-uml-name">' + escape(key) + '</div>' + rows.join('');
  html +=
    '<div class="wisp-uml-label">' +
    (zh ? '类与成员' : 'Classes and members') +
    ' · ' +
    model.classes.size +
    '</div>';
  for (const c of model.classes.values()) {
    if (c.type || c.parent || c.link || c.haveCallback || c.tooltip || c.label !== c.id) return;
    let content = c.annotations.map((a) => '<div>' + escape(a) + '</div>').join('');
    for (const entry of [...c.members, ...c.methods]) {
      if (entry.classifier) return;
      content +=
        '<div class="wisp-uml-member">' + escape(entry.getDisplayDetails().displayText) + '</div>';
    }
    html += content
      ? '<details><summary>' + escape(c.label) + '</summary>' + content + '</details>'
      : '<div>' + escape(c.label) + '</div>';
  }
  return html;
}

function compact(source: string, original: RenderResult, prefix: string, math?: MathResolver) {
  if (original.width < 360 || original.links.length) return;
  // Prefer a moderate wrap. Bound generation cost and avoid single-glyph lines.
  let best: RenderResult | undefined;
  for (const [wrappingWidth, nodeSpacing] of [
    [142, 16],
    [108, 14],
    [102, 14],
    [149, 16],
    [126, 18],
    [156, 22],
  ] as const) {
    const r = render(source, {
      idPrefix: prefix + 'compact-',
      math,
      maxWidth: 330,
      padding: 6,
      autoDirection: true,
      directionBreakpoint: 390,
      config: {
        flowchart: {
          nodeSpacing,
          rankSpacing: 36,
          wrappingWidth,
          padding: 9,
        },
      },
    });
    if (
      r.width >= original.width ||
      r.width > 436 ||
      r.height > Math.min(original.height * 1.8, 1600) ||
      /<tspan[^>]*>[^<]<\/tspan>/u.test(r.svg)
    )
      continue;
    // Prefer a layout fitting a typical phone. Keep wider candidates for large phones.
    if (r.width * 0.88 <= 329) return r;
    if (!best || r.width < best.width) best = r;
  }
  return best;
}

// A branch reader is opt-in. Reject joins, cycles, subgraphs and unlabeled decisions.
function branches(model: FlowchartModel) {
  if (
    model.subgraphs.length ||
    model.nodes.size > 120 ||
    model.edges.length !== model.nodes.size - 1
  )
    return;
  const children = new Map<string, FlowchartModel['edges']>(),
    incoming = new Set<string>();
  for (const e of model.edges) {
    if (e.type !== 'arrow_point' || e.stroke !== 'normal' || incoming.has(e.end)) return;
    incoming.add(e.end);
    const list = children.get(e.start) ?? [];
    list.push(e);
    children.set(e.start, list);
  }
  const root = [...model.nodes.keys()].find((id) => !incoming.has(id));
  if (!root) return;
  let seen = 0;
  function walk(id: string, depth: number): string {
    const n = model.nodes.get(id),
      edges = children.get(id) ?? [];
    if (
      !n ||
      depth > 10 ||
      !['square', 'diamond'].includes(n.type ?? '') ||
      (edges.length > 1 && edges.some((e) => !e.text))
    )
      return '';
    seen++;
    let html =
      '<div class="wisp-tree-node">' +
      escape((n.text ?? n.id).replace(/<br\s*\/?>/gi, ' ')) +
      '</div>';
    for (const e of edges) {
      const child = walk(e.end, depth + 1);
      if (!e.text) html += child;
      else if (edges.length > 2 && children.has(e.end))
        html += '<details><summary>' + escape(e.text) + '</summary>' + child + '</details>';
      else
        html +=
          '<div class="wisp-tree-edge"><span>' + escape(e.text) + '</span>' + child + '</div>';
    }
    return html;
  }
  const body = walk(root, 0);
  return seen === model.nodes.size ? body : undefined;
}

export function readingView(
  source: string,
  original: RenderResult,
  prefix: string,
  zh: boolean,
  math?: MathResolver,
  tree = false,
) {
  if (original.width < 260 || original.links.length) return;
  let content: string | undefined,
    label: string,
    minimum = 0;
  try {
    if (tree) {
      const model = parse(source);
      if (model.type !== 'flowchart' || source.includes('$$')) return;
      content = branches(model);
      label = zh ? '分支路径' : 'Branches';
    } else if (original.type === 'flowchart') {
      const r = compact(source, original, prefix, math);
      if (!r) return;
      label = zh ? '紧凑图' : 'Compact diagram';
      minimum = Math.ceil(r.width * 0.88);
      content = r.svg;
    } else {
      if (
        !['sequence', 'class'].includes(original.type) ||
        source.includes('$$') ||
        /<br\s*\/?>/i.test(source)
      )
        return;
      const model = parse(source);
      if (model.type === 'sequence') {
        content = messages(model, zh);
        label = zh ? '消息顺序' : 'Messages';
      } else if (model.type === 'class') {
        content = classes(model, zh);
        label = zh ? '类与关系' : 'Relationships';
      } else return;
    }
  } catch {
    // An optional layout must never replace a valid original on a parser/layout failure.
    return;
  }
  if (!content) return;
  return {
    controls:
      '<div class="wisp-pele-options not-prose"><button type="button" aria-pressed="true">' +
      label +
      '</button><button type="button" aria-pressed="false">' +
      (zh ? '原图' : 'Original') +
      '</button></div>',
    body:
      '<div class="wisp-pele-reader not-prose" data-min="' + minimum + '">' + content + '</div>',
  };
}
