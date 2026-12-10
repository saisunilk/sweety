import { Router } from "express";

import {
  authenticate,
  getAuthenticatedUserId,
} from "../middleware/auth.middleware.ts";
import {
  validate,
  validateParams,
  validateQuery,
} from "../middleware/validate.middleware.ts";
import {
  createReading,
  deleteReading,
  getReadingById,
  getReadings,
  updateReading,
} from "../services/reading.service.ts";
import {
  createReadingSchema,
  readingIdParamSchema,
  readingQuerySchema,
  updateReadingSchema,
  type ReadingQueryInput,
} from "../validators/reading.validator.ts";

const router = Router();

router.use(authenticate);

// Create reading
router.post("/", validate(createReadingSchema), async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const reading = await createReading(userId, req.body);

  res.status(201).json({
    success: true,
    message: "Reading created successfully",
    data: reading,
  });
});

// List authenticated user's readings with pagination
router.get("/", validateQuery(readingQuerySchema), async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const query = res.locals.query as ReadingQueryInput;
  const result = await getReadings(userId, query);

  res.status(200).json({
    success: true,
    message: "Readings retrieved successfully",
    data: result,
  });
});

// Get single reading by ID
router.get("/:id", validateParams(readingIdParamSchema), async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const reading = await getReadingById(userId, String(req.params.id));

  res.status(200).json({
    success: true,
    message: "Reading retrieved successfully",
    data: reading,
  });
});

// Update reading by ID
router.patch(
  "/:id",
  validateParams(readingIdParamSchema),
  validate(updateReadingSchema),
  async (req, res) => {
    const userId = getAuthenticatedUserId(req);
    const reading = await updateReading(
      userId,
      String(req.params.id),
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Reading updated successfully",
      data: reading,
    });
  }
);

// Delete reading by ID
router.delete("/:id", validateParams(readingIdParamSchema), async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  await deleteReading(userId, String(req.params.id));

  res.status(200).json({
    success: true,
    message: "Reading deleted successfully",
    data: null,
  });
});

export default router;
