import z from "zod";
import { T } from "@/types/global";
import { isValidPassword } from "@/lib/password";

// A new password: 8+ characters, as the API asks. `t` is the form's
// namespace. The strength meter under the field only advises
export const strongPasswordSchema = (t: T) =>
  z
    .string()
    .min(1, t("fields.password.required"))
    .refine(isValidPassword, t("fields.password.weak"));
