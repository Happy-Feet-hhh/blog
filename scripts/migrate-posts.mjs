/**
 * 一次性迁移脚本：把旧 Fuwari 博客的文章迁到新项目。
 * 用法：node scripts/migrate-posts.mjs
 * 迁移后本脚本可删除。
 */
import fs from 'node:fs';
import path from 'node:path';

const SOURCE = 'D:/Software/Obsidian/MyNotes/HappyFeet-Blog/src/content/posts';
const DEST = 'src/content/blog';
const ASSETS = 'src/assets/posts';

/** 要迁移的 12 篇真实文章（目录名）；模板演示文不迁 */
const TARGETS = [
  '1.WebGPU概念与环境搭建',
  '1.计算机图形学导论',
  '2. 渲染器初始化与WebGPU基本对象',
  '2.线性代数复习及其本质',
  '3.Hello Triangle & 渲染管线',
  '3.渲染管线',
  '4.创建GPU缓冲区',
  '5.纹理采样及绑定组',
  '6.索引缓冲区',
  '7.变幻和Uniform',
  'Git&Vue简要笔记',
  '第一次博客踩坑',
];

/** URL/文件名安全化：空格→-，去掉 & 等符号，保留中文/数字/点 */
function sanitize(name) {
  return name
    .replace(/[&]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[-]+/g, '-');
}

/** 解析简单 YAML frontmatter（仅需这几个平铺字段） */
function parseFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: md };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, raw] = kv;
    if (key === 'tags') {
      const inner = raw.replace(/^\[|\]$/g, '');
      data[key] = inner ? inner.split(',').map((t) => t.trim().replace(/^['"]|['"]$/g, '')) : [];
    } else if (key === 'draft') {
      data[key] = /true/i.test(raw);
    } else {
      data[key] = raw.replace(/^['"]|['"]$/g, '');
    }
  }
  return { data, body: md.slice(m[0].length) };
}

/** 把多行 $$ 块规整为段内单行写法（跳过 ``` 代码围栏） */
function normalizeMath(body) {
  const parts = body.split(/(```)/);
  let inFence = false;
  return parts
    .map((part) => {
      if (part === '```') {
        inFence = !inFence;
        return part;
      }
      if (inFence) return part;
      return part.replace(/\$\$[\ \t]*\r?\n([\s\S]*?)\r?\n[\ \t]*\$\$/g, (_m, tex) => `$$${tex.replace(/\s*\r?\n\s*/g, ' ')}$$`);
    })
    .join('');
}

/** 改写图片引用 → src/assets/posts/<slug>/ 下的相对路径 */
function rewriteImages(body, imageNameMap) {
  // Obsidian wiki 形式 ![[xxx.png]]
  body = body.replace(/!\[\[([^\]]+)\]\]/g, (_m, name) => {
    const mapped = imageNameMap.get(decodeURIComponent(name.trim()));
    return mapped ? `![](${mapped})` : _m;
  });
  // 标准形式 ![](...)（可能 URL 编码）
  body = body.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (m, alt, src) => {
    if (/^(https?:|\/\/)/.test(src)) return m;
    const decoded = decodeURIComponent(src.split('/').pop().trim());
    const mapped = imageNameMap.get(decoded);
    return mapped ? `![${alt}](${mapped})` : m;
  });
  return body;
}

fs.mkdirSync(DEST, { recursive: true });
fs.mkdirSync(ASSETS, { recursive: true });

let migrated = 0;
for (const dir of TARGETS) {
  const srcDir = path.join(SOURCE, dir);
  if (!fs.existsSync(srcDir)) {
    console.warn(`⚠ 跳过（目录不存在）: ${dir}`);
    continue;
  }
  const slug = sanitize(dir);
  const files = fs.readdirSync(srcDir);
  const mdName = files.find((f) => f.toLowerCase().endsWith('.md'));
  if (!mdName) {
    console.warn(`⚠ 跳过（无 md）: ${dir}`);
    continue;
  }

  // 1. 图片：非 md 文件拷到 src/assets/posts/<slug>/，建立改名映射
  const assetDir = path.join(ASSETS, slug);
  fs.mkdirSync(assetDir, { recursive: true });
  const imageNameMap = new Map();
  let imgIndex = 0;
  for (const file of files) {
    if (file.toLowerCase().endsWith('.md')) continue;
    const ext = path.extname(file) || '.png';
    const newName = `img-${++imgIndex}${ext}`;
    fs.copyFileSync(path.join(srcDir, file), path.join(assetDir, newName));
    imageNameMap.set(file, newName);
    // Obsidian 常把空格编码成 %20 出现在引用里
    imageNameMap.set(encodeURI(file), newName);
  }

  // 2. 读 md，转换 frontmatter 与正文
  const raw = fs.readFileSync(path.join(srcDir, mdName), 'utf8');
  const { data, body } = parseFrontmatter(raw);

  let bodyRewritten = rewriteImages(body, imageNameMap);
  bodyRewritten = normalizeMath(bodyRewritten);

  const relAssetPath = `../../assets/posts/${slug}/`;
  // 图片相对路径已在上一步映射成纯文件名，这里补全为 assets 相对路径
  bodyRewritten = bodyRewritten.replace(/!\[([^\]]*)\]\((?!https?:|\/\/)([^)]+)\)/g, (m, alt, src) => {
    if (src.startsWith('../../assets/')) return m;
    return `![${alt}](${relAssetPath}${src})`;
  });

  const esc = (s) => (s ?? '').replace(/'/g, "\\'");
  const frontmatter = [
    '---',
    `title: '${esc(data.title ?? dir)}'`,
    `description: '${esc(data.description ?? '')}'`,
    `date: ${data.published ?? '2026-01-01'}`,
    data.updated ? `updated: ${data.updated}` : null,
    `category: '${esc(data.category || '未分类')}'`,
    `tags: [${(data.tags ?? []).map((t) => `'${esc(t)}'`).join(', ')}]`,
    data.image ? `cover: '${data.image}'` : null,
    data.draft ? "visibility: 'hidden'" : null,
    '---',
    '',
  ]
    .filter((line) => line !== null)
    .join('\n');

  fs.writeFileSync(path.join(DEST, `${slug}.md`), `${frontmatter}\n${bodyRewritten.trim()}\n`);
  migrated += 1;
  console.log(`✓ ${dir} → ${slug}.md（图片 ${imageNameMap.size / 2} 张）`);
}

console.log(`\n迁移完成：${migrated} 篇`);
