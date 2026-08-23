import {QUESTION_TYPES} from "../types/models";
import {makeTextExtension} from "./singleChoice";
import {questionTypeUIRegistry} from "./registry";
/** Numeric-entry question type. Self-registers on import. */
export const numericEntryExtension = makeTextExtension(QUESTION_TYPES.NE, "Numeric entry");
questionTypeUIRegistry.register(numericEntryExtension);
