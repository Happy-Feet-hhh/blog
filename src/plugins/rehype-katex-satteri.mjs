import katex from 'katex';

/**
 * Sätteri hast 插件：把 markdown 里的 math 节点（code.language-math.math-inline）
 * 在构建期渲染为 KaTeX HTML，等价于旧管线的 rehype-katex，零客户端 JS。
 *
 * Sätteri 的输出规则（实测）：
 * - 行内 `$...$` 与段内单行 `$$...$$` → code.language-math.math-inline
 * - 若公式所在 <p> 只包含公式本身，视为独立公式块，用 displayMode 渲染居中
 * - 迁移脚本已把多行 $$ 块规整为段内单行写法
 */
export function rehypeKatexSatteri() {
  return {
    name: 'happyfeet-katex-render',
    element: {
      filter: ['code'],
      visit(node, ctx) {
        const className = node.properties?.className;
        if (!Array.isArray(className) || !className.includes('math-inline')) return;

        const tex = ctx.textContent(node).trim();
        const parent = ctx.parent(node);
        const siblings = (parent?.children ?? []).filter(
          (c) => c !== node && (c.type === 'element' || (c.type === 'text' && (c.value ?? '').trim() !== '')),
        );
        const isBlock = parent?.tagName === 'p' && siblings.length === 0;

        let html;
        try {
          html = katex.renderToString(tex, {
            displayMode: isBlock,
            throwOnError: false,
            output: 'htmlAndMathml',
          });
        } catch {
          return; // 渲染失败保留原始 LaTeX 文本
        }

        return {
          type: 'element',
          tagName: isBlock ? 'div' : 'span',
          properties: { className: [isBlock ? 'katex-display-wrapper' : 'katex-inline'] },
          children: [{ type: 'raw', value: html }],
        };
      },
    },
  };
}
