import {QUESTION_TYPES} from "../types/models";
import {makeSingleChoiceExtension} from "./singleChoice";
import {questionTypeUIRegistry} from "./registry";
/** True/false question type (two-choice single pick). Self-registers on import. */
export const trueFalseExtension = makeSingleChoiceExtension(QUESTION_TYPES.TF, "True / false");
questionTypeUIRegistry.register(trueFalseExtension);
