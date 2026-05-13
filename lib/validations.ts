import { z } from "zod/v4";

export const questionDifficultySchema = z.enum(["EASY", "MEDIUM", "HARD"]);

// Shared password validation schema
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.email("Invalid email address"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const practiceSubmitSchema = z.object({
  questionId: z.string().min(1),
  selectedOption: z.string().min(1).max(1),
  timeTakenMs: z.number().int().nonnegative(),
});

export const testStartSchema = z.object({
  chapterId: z.string().min(1),
  questionCount: z.number().int().min(1).max(100).optional().default(20),
  difficulty: questionDifficultySchema.optional(),
  timeLimitMs: z
    .number()
    .int()
    .min(60000)
    .optional()
    .default(30 * 60 * 1000),
});

export const testUpdateSchema = z.object({
  questionId: z.string().min(1),
  selectedOption: z.string().max(1).optional(),
  isFlagged: z.boolean().optional(),
});

export const flpStartSchema = z.object({
  bookId: z.string().min(1),
  timeLimitMs: z
    .number()
    .int()
    .min(60 * 60 * 1000)
    .max(5 * 60 * 60 * 1000)
    .optional(),
});

export const flpUpdateSchema = z.object({
  questionId: z.string().min(1),
  selectedOption: z.string().max(1).optional(),
  isFlagged: z.boolean().optional(),
});

export const flpSubmitSchema = z.object({
  sessionId: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PracticeSubmitInput = z.infer<typeof practiceSubmitSchema>;
export type TestStartInput = z.infer<typeof testStartSchema>;
export type FlpStartInput = z.infer<typeof flpStartSchema>;
export const practiceSessionSchema = z.object({
  chapterId: z.string().min(1),
  currentIndex: z.number().int().nonnegative(),
  totalQuestions: z.number().int().min(1),
  correctCount: z.number().int().nonnegative(),
  incorrectCount: z.number().int().nonnegative(),
  skippedCount: z.number().int().nonnegative(),
  elapsedMs: z.number().int().nonnegative(),
  isComplete: z.boolean(),
  results: z.any().optional(),
});

export type TestUpdateInput = z.infer<typeof testUpdateSchema>;
export type FlpUpdateInput = z.infer<typeof flpUpdateSchema>;
export type FlpSubmitInput = z.infer<typeof flpSubmitSchema>;
export type PracticeSessionInput = z.infer<typeof practiceSessionSchema>;

// Admin schemas
export const adminAccessGrantSchema = z.object({
  userId: z.string().min(1),
  bookId: z.string().min(1),
});

export const adminPurchaseActionSchema = z.object({
  purchaseId: z.string().min(1),
  action: z.enum(["approve", "reject"]),
  durationDays: z.number().int().nonnegative().optional(),
  rejectionNote: z.string().max(500).optional(),
});

export const adminUserPatchSchema = z
  .object({
    userId: z.string().min(1),
    isActive: z.boolean().optional(),
    role: z.enum(["ADMIN", "USER"]).optional(),
  })
  .refine((data) => data.isActive !== undefined || data.role !== undefined, {
    message: "At least one of isActive or role must be provided",
  });

export const adminSettingsPatchSchema = z
  .object({
    settings: z.record(z.string(), z.string()).optional(),
    bookPrices: z
      .array(
        z.object({
          id: z.string().min(1),
          price: z.number().nonnegative(),
          isEnabled: z.boolean().optional(),
          isComingSoon: z.boolean().optional(),
          paymentBankName: z.string().optional(),
          paymentAccountTitle: z.string().optional(),
          paymentAccountNumber: z.string().optional(),
        })
      )
      .optional(),
  })
  .refine((data) => data.settings !== undefined || data.bookPrices !== undefined, {
    message: "At least one of settings or bookPrices must be provided",
  });
