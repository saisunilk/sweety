import { Router } from "express";
import { validate } from "../middleware/validate.middleware.ts";
import {registerSchema,loginSchema,} from "../validators/auth.validator.ts";

import {registerUser,loginUser,} from "../services/auth.service.ts";

const router = Router();

// Register
router.post("/register", validate(registerSchema), async (req, res) => {
  const result = await registerUser(req.body);

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: result,
  });
});

// Login
router.post("/login", validate(loginSchema), async (req, res) => {
  const result = await loginUser(req.body);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
});

export default router;