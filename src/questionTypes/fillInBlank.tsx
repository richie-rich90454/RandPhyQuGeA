import {QUESTION_TYPES} from "../types/models";
import {makeTextExtension} from "./singleChoice";
import {questionTypeUIRegistry} from "./registry";
/** Fill-in-the-blank question type. Self-registers on import. */
export const fillInBlankExtension = makeTextExtension(QUESTION_TYPES.FB, "Fill in the blank");
questionTypeUIRegistry.register(fillInBlankExtension);
