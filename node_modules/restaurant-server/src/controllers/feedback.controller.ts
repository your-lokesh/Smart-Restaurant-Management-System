import { Request, Response } from 'express';
import { FeedbackService } from '../services/feedback.service.js';

export class FeedbackController {
  /**
   * POST /api/v1/customer/feedback
   * Public endpoint for diners to submit ratings and written reviews
   */
  static async submitFeedback(req: Request, res: Response): Promise<void> {
    try {
      const { tableId, orderId, customerName, customerPhone, foodRating, serviceRating, overallRating, writtenReview } = req.body;

      if (!foodRating || !serviceRating || !overallRating) {
        res.status(400).json({
          success: false,
          message: 'foodRating, serviceRating, and overallRating (1-5) are all required.',
        });
        return;
      }

      const feedback = await FeedbackService.submitFeedback({
        tableId,
        orderId,
        customerName,
        customerPhone,
        foodRating: Number(foodRating),
        serviceRating: Number(serviceRating),
        overallRating: Number(overallRating),
        writtenReview,
      });

      res.status(201).json({
        success: true,
        message: 'Thank you for your valuable feedback!',
        data: feedback,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to submit feedback.';
      res.status(400).json({ success: false, message });
    }
  }

  /**
   * GET /api/v1/customer/feedback/stats
   */
  static async getFeedbackStats(_req: Request, res: Response): Promise<void> {
    try {
      const summary = await FeedbackService.getFeedbackSummary();
      const recent = await FeedbackService.getRecentReviews(10);
      res.status(200).json({
        success: true,
        data: {
          summary,
          recent,
        },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch feedback statistics.';
      res.status(500).json({ success: false, message });
    }
  }
}
