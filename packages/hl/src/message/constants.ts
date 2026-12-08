export const SPACE = /\s*/y
export const WORD = /[^\s{},]*/y
export const PLAIN_TEXT = /[^{}#']+|#/y
export const QUOTE = /'(?:'|([{}](?:[^']|'')*)'?)?/y
