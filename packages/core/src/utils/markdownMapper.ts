/**
 * markdown 映射表工具
 *
 * 将 markdown 字符串中的"纯文本字符偏移"映射到"markdown 字符偏移"。
 * 遍历 markdown 时跳过语法符号（**、_、#、`、~、[ ]、( ) 等）以及 \n 换行符，
 * 记录每个有效可见字符在原始 markdown 中的位置。
 *
 * 注意：\n 不计入纯文本偏移，与 DOM TreeWalker 遍历文本节点的行为保持一致
 * （\n 在 HTML 渲染后被标签结构吸收，不出现在任何文本节点的 textContent 里）。
 */

/** 需要跳过的 markdown 语法符号模式（按优先级排序，长的在前） */
const SYNTAX_PATTERNS = [
  /^\*\*\*/,   // ***
  /^\*\*/,     // **
  /^__/,       // __
  /^~~~/,      // ~~~
  /^~~/,       // ~~
  /^```/,      // ```
  /^`/,        // `
  /^\*/,       // *（单个星号，斜体）
  /^_/,        // _（单个下划线，斜体）
  /^#{1,6} /,  // # 标题（含后面的空格）
  /^> /,       // > 引用（含后面的空格）
  /^\[/,       // [ 链接/图片开始
  /^\]/,       // ] 链接/图片结束
  /^\(/,       // ( 链接 URL 开始
  /^\)/,       // ) 链接 URL 结束
  /^!\[/,      // ![ 图片
];

/** buildMarkdownMap 的返回值 */
export interface MarkdownMapResult {
  /**
   * 映射数组，索引为纯文本偏移，值为对应的 markdown 偏移
   * @example buildMarkdownMap("**hello**").map => [2, 3, 4, 5, 6]
   */
  map: number[];
  /**
   * 去掉所有语法符号和 \n 后的纯文本字符串
   * 与 DOM TreeWalker 遍历出的文本内容保持一致，可直接用 indexOf 定位选中文字
   */
  plainText: string;
}

/**
 * 构建"纯文本字符偏移 → markdown 字符偏移"映射表
 */
export function buildMarkdownMap(markdown: string): MarkdownMapResult {
  const map: number[] = [];
  let plainText = '';
  let i = 0;

  while (i < markdown.length) {
    if (markdown[i] === '\n') {
      i++;
      continue;
    }

    const remaining = markdown.slice(i);

    let skipped = false;
    for (const pattern of SYNTAX_PATTERNS) {
      const match = remaining.match(pattern);
      if (match) {
        i += match[0].length;
        skipped = true;
        break;
      }
    }

    if (!skipped) {
      map.push(i);
      plainText += markdown[i];
      i++;
    }
  }

  return { map, plainText };
}

/** 多字符语法符号列表（按长度降序） */
const MULTI_CHAR_TOKENS = ['***', '```', '~~~', '**', '__', '~~'];

/**
 * 若 offset 落在某个多字符语法符号的中间，返回该符号结束后的位置；
 * 否则返回 offset 本身。
 */
function skipTrailingSyntaxToken(markdown: string, offset: number): number {
  for (const token of MULTI_CHAR_TOKENS) {
    const len = token.length;
    for (let k = 1; k < len; k++) {
      const tokenStart = offset - k;
      if (tokenStart >= 0 && markdown.slice(tokenStart, tokenStart + len) === token) {
        return tokenStart + len;
      }
    }
  }
  return offset;
}

/**
 * 根据映射表，将纯文本选区的起止偏移转换为 markdown 中的起止偏移
 */
export function textOffsetToMarkdownOffset(
  map: number[],
  markdown: string,
  textStart: number,
  textEnd: number
): { mdStart: number; mdEnd: number } {
  const clampedStart = Math.max(0, Math.min(textStart, map.length - 1));
  const clampedEnd = Math.max(0, Math.min(textEnd, map.length));

  const mdStart = map[clampedStart] ?? 0;
  const rawMdEnd = clampedEnd > 0 && map[clampedEnd - 1] !== undefined
    ? map[clampedEnd - 1] + 1
    : mdStart;

  const mdEnd = skipTrailingSyntaxToken(markdown, rawMdEnd);

  return { mdStart, mdEnd };
}
