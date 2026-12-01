import prisma from '../db/prisma.js';
import {
  SubmitFeedbackPayload,
  CustomerFeedbackDTO,
  FeedbackSummaryDTO,
} from '../types/analytics.js';
import { broadcastFeedbackCreated } from '../socket/socket.server.js';

export class FeedbackService {
  /**
   * Helper: format database feedback record into DTO
   */
  private static formatDTO(fb: any): CustomerFeedbackDTO {
    return {
      id: fb.id,
      tableId: fb.tableId,
      tableNumber: fb.table ? fb.table.tableNumber : null,
      section: fb.table ? fb.table.section : null,
      orderId: fb.orderId,
      orderNumber: fb.order ? fb.order.orderNumber : null,
      customerName: fb.customerName || null,
      customerPhone: fb.customerPhone || null,
      foodRating: fb.foodRating,
      serviceRating: fb.serviceRating,
      overallRating: fb.overallRating,
      writtenReview: fb.writtenReview || null,
      createdAt: fb.createdAt.toISOString(),
    };
  }

  /**
   * 1. Submit Customer Feedback
   */
  static async submitFeedback(payload: SubmitFeedbackPayload): Promise<CustomerFeedbackDTO> {
    const { foodRating, serviceRating, overallRating, writtenReview, customerName, customerPhone, tableId, orderId } = payload;

    // Validate 1-5 star constraints
    const validateRating = (r: number, name: string) => {
      if (!Number.isInteger(r) || r < 1 || r > 5) {
        throw new Error(`${name} must be an integer between 1 and 5 stars.`);
      }
    };

    validateRating(foodRating, 'foodRating');
    validateRating(serviceRating, 'serviceRating');
    validateRating(overallRating, 'overallRating');

    // Persist to database
    const feedback = await prisma.customerFeedback.create({
      data: {
        tableId: tableId || null,
        orderId: orderId || null,
        customerName: customerName ? customerName.trim() : null,
        customerPhone: customerPhone ? customerPhone.trim() : null,
        foodRating,
        serviceRating,
        overallRating,
        writtenReview: writtenReview ? writtenReview.trim() : null,
      },
      include: {
        table: true,
        order: true,
      },
    });

    const dto = this.formatDTO(feedback);
    broadcastFeedbackCreated(dto);
    return dto;
  }

  /**
   * 2. Calculate Feedback Metrics Summary from actual database records
   */
  static async getFeedbackSummary(startDate?: Date, endDate?: Date): Promise<FeedbackSummaryDTO> {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const reviews = await prisma.customerFeedback.findMany({ where });

    if (reviews.length === 0) {
      return {
        averageOverall: 0,
        averageFood: 0,
        averageService: 0,
        totalReviews: 0,
        distribution: {
          stars5: 0,
          stars4: 0,
          stars3: 0,
          stars2: 0,
          stars1: 0,
        },
      };
    }

    const total = reviews.length;
    const sumOverall = reviews.reduce((sum: number, r: any) => sum + r.overallRating, 0);
    const sumFood = reviews.reduce((sum: number, r: any) => sum + r.foodRating, 0);
    const sumService = reviews.reduce((sum: number, r: any) => sum + r.serviceRating, 0);

    const distribution = {
      stars5: reviews.filter((r: any) => r.overallRating === 5).length,
      stars4: reviews.filter((r: any) => r.overallRating === 4).length,
      stars3: reviews.filter((r: any) => r.overallRating === 3).length,
      stars2: reviews.filter((r: any) => r.overallRating === 2).length,
      stars1: reviews.filter((r: any) => r.overallRating === 1).length,
    };

    return {
      averageOverall: Math.round((sumOverall / total) * 10) / 10,
      averageFood: Math.round((sumFood / total) * 10) / 10,
      averageService: Math.round((sumService / total) * 10) / 10,
      totalReviews: total,
      distribution,
    };
  }

  /**
   * 3. Fetch Recent Customer Reviews
   */
  static async getRecentReviews(limit = 10, startDate?: Date, endDate?: Date): Promise<CustomerFeedbackDTO[]> {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const reviews = await prisma.customerFeedback.findMany({
      where,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        table: true,
        order: true,
      },
    });

    return reviews.map((r: any) => this.formatDTO(r));
  }
}
