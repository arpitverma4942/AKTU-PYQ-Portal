import { z } from 'zod';

export const strongPassword = (p) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/.test(p || '');

const text = (message) => z.string(message).trim().min(1, message).max(120, message);
const email = z.string('Please provide a valid email address').trim().pipe(z.email('Please provide a valid email address'));
const weak = 'Password must be at least 8 characters long with uppercase, lowercase, number and symbol';

const register = z
  .object({
    name: z.string('Please provide a valid full name').regex(/^[A-Za-z ]{2,60}$/, 'Name must contain only alphabets and spaces'),
    email,
    mobile: z.string().optional(),
    password: z.string(weak).refine(strongPassword, weak),
    confirmPassword: z.string('Please confirm your password'),
    collegeName: z.string().optional(),
    courseId: z.string().optional(),
    branchId: z.string().optional(),
    semesterId: z.string().optional(),
    acceptTerms: z.literal(true, 'You must accept the terms and conditions'),
  })
  .refine((b) => b.password === b.confirmPassword, 'Passwords do not match');

const contact = z.object({
  name: text('Please enter your name'),
  email,
  message: z.string('Please enter your message').trim().min(10, 'Message must be at least 10 characters long').max(2000, 'Message is too long'),
});

const firstError = (schema, body) => schema.safeParse(body).error?.issues[0].message || null;
export const registerError = (body) => firstError(register, body);
export const contactError = (body) => firstError(contact, body);
