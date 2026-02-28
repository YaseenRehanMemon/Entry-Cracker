import { z } from "zod/v4";

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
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

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PracticeSubmitInput = z.infer<typeof practiceSubmitSchema>;
export type TestStartInput = z.infer<typeof testStartSchema>;
export const practiceSessionSchema = z.object({
  chapterId: z.string().min(1),
  currentIndex: z.number().int().nonnegative(),
  totalQuestions: z.number().int().min(1),
  correctCount: z.number().int().nonnegative(),
  incorrectCount: z.number().int().nonnegative(),
  skippedCount: z.number().int().nonnegative(),
  elapsedMs: z.number().int().nonnegative(),
  isComplete: z.boolean(),
});

export type TestUpdateInput = z.infer<typeof testUpdateSchema>;
export type PracticeSessionInput = z.infer<typeof practiceSessionSchema>;
