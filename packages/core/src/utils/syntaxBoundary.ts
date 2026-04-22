/**
 * 语法边界收缩保护工具
 *
 * 检查 markdown 中的起止偏移量是否切断了成对的语法符号（如 **、_、` 等），
 * 若切断则将语法符号排除在替换范围之外（收缩策略），保证替换只作用于纯文本部分。
 */

/** 成对语法符号定义（按长度降序，避免短符号误匹配长符号） */
const SYNTAX_TOKENS = ['***', '**', '__', '~~', '```', '`', '*', '_'];

/**
 * 检查给定偏移量是否落在某个语法符号的内部
 * 返回被切断的 token 的起始偏移；若未切断则返回 null
 */
function findCutTokenStart(markdown: string, offset: number): { tokenStart: number; token: string } | null {
  for (const token of SYNTAX_TOKENS) {
    const len = token.length;
    if (len <= 1) continue;

    for (let k = 1; k < len; k++) {
      const tokenStart = offset - k;
      if (tokenStart >= 0 && markdown.slice(tokenStart, tokenStart + len) === token) {
        return { tokenStart, token };
      }
    }
  }
  return null;
}

/**
 * 对 markdown 起止偏移量进行语法边界收缩保护
 */
export function expandToSyntaxBoundary(
  markdown: string,
  mdStart: number,
  mdEnd: number
): { mdStart: number; mdEnd: number } {
  let start = mdStart;
  let end = mdEnd;

  const cutAtStart = findCutTokenStart(markdown, start);
  if (cutAtStart !== null) {
    start = cutAtStart.tokenStart + cutAtStart.token.length;
  }

  const cutAtEnd = findCutTokenStart(markdown, end);
  if (cutAtEnd !== null) {
    end = cutAtEnd.tokenStart;
  }

  if (start >= end) {
    return { mdStart, mdEnd };
  }

  return { mdStart: start, mdEnd: end };
}
