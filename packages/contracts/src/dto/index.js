const { z } = require('zod');

const publicUserDto = z.object({
  id: z.string(),
  email: z.string().email(),
  roles: z.array(z.string()),
});

const productSummaryDto = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  slug: z.string(),
  price: z.number().int().nonnegative(),
  currency: z.string().length(3).default('USD'),
});

module.exports = { publicUserDto, productSummaryDto };
