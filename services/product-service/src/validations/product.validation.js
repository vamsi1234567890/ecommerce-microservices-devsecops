const { z } = require('@ecommerce/shared');

const productInput = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().max(5000).optional(),
  brand: z.string().optional(),
  categoryId: z.string().optional(),
  price: z.number().int().nonnegative(),
  currency: z.string().length(3).default('USD'),
  imageMetadata: z.array(z.object({ url: z.string().url(), alt: z.string().optional() })).default([]),
  active: z.boolean().default(true),
});

const productPatchInput = productInput.partial().refine((value) => Object.keys(value).length > 0, {
  message: 'At least one field is required',
});
const categoryInput = z.object({ name: z.string().min(1), slug: z.string().min(1) });
module.exports = { productInput, productPatchInput, categoryInput };
