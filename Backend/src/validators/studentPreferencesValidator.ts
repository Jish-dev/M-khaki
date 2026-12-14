
import { z } from "zod";

import {
  learningPreferencesSchema,
} from "./learningSettingsValidator.js";

// ========================================
// UPDATE PREFERENCES VALIDATION
// ========================================

export const updateStudentPreferencesSchema =
  z
    .object({
      expectedVersion: z
        .number()
        .int()
        .min(1)
        .max(Number.MAX_SAFE_INTEGER),

      preferences:
        learningPreferencesSchema,
    })
    .strict();

// ========================================
// INFERRED TYPE
// ========================================

export type UpdateStudentPreferencesInput =
  z.infer<
    typeof updateStudentPreferencesSchema
  >;
