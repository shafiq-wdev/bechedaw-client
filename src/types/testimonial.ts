/** Public customer testimonial returned by `GET /testimonials`. */
export interface TestimonialDto {
  readonly id: string;
  readonly authorName: string;
  readonly authorRole?: string;
  readonly content: string;
  readonly rating?: number;
  readonly createdAt: string;
  readonly listingTitle?: string;
  readonly listingImage?: string;
}
