import { Completion, CompletionSource } from "@codemirror/autocomplete"
import { LanguageSupport, LRLanguage } from "@codemirror/language"

export const wrenLanguage: LRLanguage
export function wren(config?: {}): LanguageSupport
export const snippets: Completion[]
export const localCompletionSource: CompletionSource
export const memberCompletionSource: CompletionSource
export const globalCompletionSource: CompletionSource
