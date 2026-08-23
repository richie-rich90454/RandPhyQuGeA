import {QUESTION_TYPES} from "../types/models";
import {makeTextExtension} from "./singleChoice";
import {questionTypeUIRegistry} from "./registry";
/** Short-answer question type. Self-registers on import. */
export const shortAnswerExtension = makeTextExtension(QUESTION_TYPES.SA, "Short answer");
questionTypeUIRegistry.register(shortAnswerExtension);
