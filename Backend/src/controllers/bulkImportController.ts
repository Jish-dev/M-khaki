
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  MAX_IMPORT_BYTES,
  importPreviewRequestSchema,
  importExecuteRequestSchema,
} from "../validators/bulkImportValidator.js";

import {
  previewBulkImport,
  executeBulkImport,
} from "../services/bulkImportService.js";

// ========================================
// REQUEST SIZE CHECK
// ========================================

function isWithinSizeLimit(
  body: unknown
): boolean {
  const serialized =
    JSON.stringify(body);

  if (!serialized) return false;

  return (
    Buffer.byteLength(
      serialized,
      "utf8"
    ) <= MAX_IMPORT_BYTES
  );
}

// ========================================
// DOWNLOAD IMPORT TEMPLATE
// ========================================

export async function getImportTemplate(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const template = {
      version: 1,

      lessons: [
        {
          subjectSlug: "history",

          topicSlug: "history-1",

          content:
            "# പാഠത്തിന്റെ തലക്കെട്ട്\n\n" +
            "പരിശോധിച്ച പഠന ഉള്ളടക്കം ഇവിടെ ചേർക്കുക.",

          shortNotes: [
            "ചുരുക്കക്കുറിപ്പ് ചേർക്കുക.",
          ],

          keyPoints: [
            "പ്രധാന പോയിന്റ് ചേർക്കുക.",
          ],

          importantFacts: [
            "പ്രധാന വസ്തുത ചേർക്കുക.",
          ],

          sources: [
            {
              title:
                "Replace with actual reference title",
            },
          ],

          sourceType: "reference",
        },
      ],
    };

    res.setHeader(
      "Content-Type",
      "application/json; charset=utf-8"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="mission-khaki-import-template.json"'
    );

    res.status(200).send(
      JSON.stringify(
        template,
        null,
        2
      )
    );
  } catch (error) {
    next(error);
  }
}

// ========================================
// PREVIEW IMPORT
// ========================================

export async function previewImport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!isWithinSizeLimit(req.body)) {
      res.status(413).json({
        success: false,

        message:
          "Import request exceeds the 1 MB limit.",
      });

      return;
    }

    const parsed =
      importPreviewRequestSchema.safeParse(
        req.body
      );

    if (!parsed.success) {
      res.status(400).json({
        success: false,

        message:
          "Invalid import document.",

        errors: parsed.error.issues.map(
          (issue) => ({
            field: issue.path.join("."),

            message: issue.message,
          })
        ),
      });

      return;
    }

    const preview =
      await previewBulkImport(
        parsed.data.document
      );

    res.status(200).json({
      success: true,

      message:
        "Import preview generated successfully.",

      data: preview,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// EXECUTE IMPORT
// ========================================

export async function executeImport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!isWithinSizeLimit(req.body)) {
      res.status(413).json({
        success: false,

        message:
          "Import request exceeds the 1 MB limit.",
      });

      return;
    }

    const parsed =
      importExecuteRequestSchema.safeParse(
        req.body
      );

    if (!parsed.success) {
      res.status(400).json({
        success: false,

        message:
          "Invalid import request.",

        errors: parsed.error.issues.map(
          (issue) => ({
            field: issue.path.join("."),

            message: issue.message,
          })
        ),
      });

      return;
    }

    const result =
      await executeBulkImport(
        parsed.data
      );

    res.status(200).json({
      success: true,

      message:
        `${result.summary.imported} lessons imported, ` +
        `${result.summary.skipped} skipped, ` +
        `${result.summary.failed} failed.`,

      data: result,
    });
  } catch (error) {
    next(error);
  }
}
