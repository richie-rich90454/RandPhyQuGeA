import {QUESTION_TYPES} from "../types/models";
import {makeSingleChoiceExtension} from "./singleChoice";
import {questionTypeUIRegistry} from "./registry";
/** Multiple-choice question type (single pick). Self-registers on import. */
export const multipleChoiceExtension = makeSingleChoiceExtension(QUESTION_TYPES.MC, "Multiple choice");
questionTypeUIRegistry.register(multipleChoiceExtension);
