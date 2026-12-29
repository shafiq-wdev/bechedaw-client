import { publicApiGet } from '@/lib/api/server';
import type { TestimonialDto } from '@/types/testimonial';

/** Number of customer testimonials requested for the homepage section. */
export const HOME_TESTIMONIALS_LIMIT = 3;

interface TestimonialListPayload {
  readonly testimonials: TestimonialDto[];
}

/** Active customer testimonials for the homepage (HOME-11). */
export async function getHomeTestimonials(): Promise<TestimonialDto[]> {
  const response = await publicApiGet<TestimonialListPayload>('/testimonials', {
    query: { page: 1, limit: HOME_TESTIMONIALS_LIMIT },
    revalidate: 300,
    tags: ['testimonials'],
  });

  return Array.isArray(response.data?.testimonials) ? response.data.testimonials : [];
}
