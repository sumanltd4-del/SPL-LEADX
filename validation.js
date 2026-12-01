import { z } from 'zod'

const mobile = z.string().trim().regex(/^\+?[1-9]\d{9,14}$/, 'Enter a valid mobile number with country code if needed')
const email = z.string().trim().email('Enter a valid email address')
const password = z.string().min(8, 'Use at least 8 characters').regex(/[A-Z]/, 'Add an uppercase letter').regex(/[a-z]/, 'Add a lowercase letter').regex(/\d/, 'Add a number')

export const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required') })
export const registrationSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(100),
  email, mobile, password,
  confirmPassword: z.string(),
  referralCode: z.string().trim().max(20).optional(),
  terms: z.literal(true, { errorMap: () => ({ message: 'Accept the terms to continue' }) })
}).refine((data) => data.password === data.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' })

export const leadSchema = z.object({
  customer_name: z.string().trim().min(2, 'Enter the customer name').max(120),
  customer_mobile: mobile,
  customer_email: email
})

export const withdrawalSchema = z.object({
  amount: z.coerce.number().positive('Enter a valid amount'),
  method: z.enum(['upi', 'bank']),
  payment_account_id: z.string().uuid('Select a saved payment account')
})

export const bankSchema = z.object({
  account_holder_name: z.string().trim().min(2).max(120),
  bank_name: z.string().trim().min(2).max(120),
  account_number: z.string().trim().regex(/^\d{6,20}$/, 'Enter a valid account number'),
  confirm_account_number: z.string(),
  ifsc: z.string().trim().toUpperCase().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Enter a valid IFSC'),
  branch_name: z.string().trim().max(120).optional()
}).refine((data) => data.account_number === data.confirm_account_number, { path: ['confirm_account_number'], message: 'Account numbers do not match' })

export const upiSchema = z.object({
  account_holder_name: z.string().trim().min(2).max(120),
  upi_id: z.string().trim().regex(/^[\w.-]{2,256}@[A-Za-z]{2,64}$/, 'Enter a valid UPI ID')
})

export function validationErrors(result) {
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
}

export { mobile as mobileSchema, email as emailSchema, password as passwordSchema }
