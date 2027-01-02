const { z } = require('zod');
const mongoose = require('mongoose');

// Non-backtracking linear-time email regex (RFC 5321 length capped at 254)
const EMAIL_REGEX = /^[^\s@]{1,64}@[^\s@.]+(?:\.[^\s@.]+)+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const isValidWebsiteUrl = (value) => {
  if (value === '') return true;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value) && !/^https?:\/\//i.test(value)) {
    return false;
  }
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(candidate);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
};

const emailSchema = z
  .string({ required_error: 'Invalid email', invalid_type_error: 'Invalid email' })
  .trim()
  .toLowerCase()
  .max(254, 'Invalid email')
  .regex(EMAIL_REGEX, 'Invalid email');

const registerSchema = z.object({
  username: z
    .string({
      required_error: 'Username is required and must be at least 3 characters',
      invalid_type_error: 'Username is required and must be at least 3 characters',
    })
    .trim()
    .min(3, 'Username is required and must be at least 3 characters')
    .max(50, 'Username must be 50 characters or less'),
  email: emailSchema,
  password: z
    .string({
      required_error:
        'Password must be at least 8 characters and include uppercase, lowercase, and a number',
      invalid_type_error:
        'Password must be at least 8 characters and include uppercase, lowercase, and a number',
    })
    .regex(
      PASSWORD_REGEX,
      'Password must be at least 8 characters and include uppercase, lowercase, and a number'
    ),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({
      required_error: 'Password is required',
      invalid_type_error: 'Password is required',
    })
    .min(1, 'Password is required'),
});

const tagsArraySchema = z
  .array(z.string({ invalid_type_error: 'Tags must be an array of strings' }), {
    invalid_type_error: 'Tags must be an array of strings',
  })
  .transform((tags) => tags.map((tag) => tag.trim()).filter(Boolean));

const createSnippetSchema = z.object({
  title: z
    .string({
      required_error: 'Title is required and must be 100 characters or less',
      invalid_type_error: 'Title is required and must be 100 characters or less',
    })
    .trim()
    .min(1, 'Title is required and must be 100 characters or less')
    .max(100, 'Title is required and must be 100 characters or less'),
  code: z
    .string({
      required_error: 'Code is required',
      invalid_type_error: 'Code is required',
    })
    .refine((val) => val.trim().length > 0, 'Code is required'),
  language: z
    .string({
      required_error: 'Language is required',
      invalid_type_error: 'Language is required',
    })
    .trim()
    .min(1, 'Language is required'),
  tags: tagsArraySchema.optional().default([]),
  description: z
    .string({ invalid_type_error: 'Description must be a string of 500 characters or less' })
    .max(500, 'Description must be a string of 500 characters or less')
    .optional()
    .default(''),
  isPublic: z
    .boolean({ invalid_type_error: 'isPublic must be a boolean' })
    .optional()
    .default(false),
});

const updateSnippetSchema = z.object({
  title: z
    .string({ invalid_type_error: 'Title cannot be empty and must be 100 characters or less' })
    .trim()
    .min(1, 'Title cannot be empty and must be 100 characters or less')
    .max(100, 'Title cannot be empty and must be 100 characters or less')
    .optional(),
  code: z
    .string({ invalid_type_error: 'Code cannot be empty' })
    .refine((val) => val.trim().length > 0, 'Code cannot be empty')
    .optional(),
  language: z
    .string({ invalid_type_error: 'Language cannot be empty' })
    .trim()
    .min(1, 'Language cannot be empty')
    .optional(),
  tags: tagsArraySchema.optional(),
  description: z
    .string({ invalid_type_error: 'Description must be a string of 500 characters or less' })
    .max(500, 'Description must be a string of 500 characters or less')
    .optional(),
  isPublic: z.boolean({ invalid_type_error: 'isPublic must be a boolean' }).optional(),
});

const boundedString = (field, max) =>
  z
    .string({ invalid_type_error: `${field} must be a string` })
    .trim()
    .max(max, `${field} must be ${max} characters or less`)
    .optional();

const updateProfileSchema = z.object({
  profile: z.object(
    {
      name: boundedString('name', 50),
      favoriteLanguage: boundedString('favoriteLanguage', 50),
      bio: boundedString('bio', 500),
      location: boundedString('location', 100),
      website: boundedString('website', 200).refine(
        (val) => val === undefined || isValidWebsiteUrl(val),
        'Invalid website URL (only http/https URLs are allowed)'
      ),
      github: boundedString('github', 100),
      twitter: boundedString('twitter', 100),
      linkedin: boundedString('linkedin', 100),
    },
    {
      required_error: 'Profile data must be a valid object',
      invalid_type_error: 'Profile data must be a valid object',
    }
  ),
});

const objectIdParamSchema = z.object({
  id: z
    .string({
      required_error: 'Invalid snippet ID format',
      invalid_type_error: 'Invalid snippet ID format',
    })
    .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid snippet ID format'),
});

const optionalPositiveInt = (max) =>
  z
    .string()
    .trim()
    .optional()
    .transform((val) => {
      if (!val) return undefined;
      const parsed = Number.parseInt(val, 10);
      return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, max) : undefined;
    });

const listSnippetsQuerySchema = z.object({
  q: z.string().trim().max(100, 'Search query must be 100 characters or less').optional(),
  language: z.string().trim().max(40, 'Language filter is too long').optional(),
  tags: z
    .string()
    .trim()
    .optional()
    .transform((raw) => {
      if (!raw) return undefined;
      const parsed = raw.split(',').map((tag) => tag.trim()).filter(Boolean);
      return parsed.length > 0 ? parsed : undefined;
    }),
  sort: z
    .enum(['newest', 'oldest', 'title_asc', 'title_desc', 'relevance'])
    .optional()
    .default('newest'),
  page: optionalPositiveInt(10000),
  limit: optionalPositiveInt(100),
  meta: z.enum(['true', 'false']).optional(),
});

const SHARE_TOKEN_REGEX = /^[a-f0-9]{48}$/;

const createShareLinkSchema = z.object({
  expiresInHours: z
    .number({ invalid_type_error: 'expiresInHours must be a number' })
    .int('expiresInHours must be a whole number')
    .min(1, 'Expiration must be at least 1 hour')
    .max(720, 'Expiration cannot exceed 720 hours (30 days)')
    .optional()
    .default(24),
});

const shareTokenParamSchema = z.object({
  token: z
    .string({
      required_error: 'Invalid share token',
      invalid_type_error: 'Invalid share token',
    })
    .regex(SHARE_TOKEN_REGEX, 'Invalid share token'),
});

const revokeShareLinkParamSchema = z.object({
  id: z
    .string({
      required_error: 'Invalid snippet ID format',
      invalid_type_error: 'Invalid snippet ID format',
    })
    .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid snippet ID format'),
  token: z
    .string({
      required_error: 'Invalid share token',
      invalid_type_error: 'Invalid share token',
    })
    .regex(SHARE_TOKEN_REGEX, 'Invalid share token'),
});

module.exports = {
  EMAIL_REGEX,
  PASSWORD_REGEX,
  SHARE_TOKEN_REGEX,
  isValidWebsiteUrl,
  registerSchema,
  loginSchema,
  createSnippetSchema,
  updateSnippetSchema,
  updateProfileSchema,
  objectIdParamSchema,
  listSnippetsQuerySchema,
  createShareLinkSchema,
  shareTokenParamSchema,
  revokeShareLinkParamSchema,
};
