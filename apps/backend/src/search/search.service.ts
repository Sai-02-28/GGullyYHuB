import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  /**
   * Comprehensive Marketplace Search
   */
  async search(query: string, location?: string, limit: number = 20) {
    if (!query || query.length < 2) {
      return { manufacturers: [], capabilities: [], categories: [], rfqs: [] };
    }

    const q = query.trim();
    const results: any = {};

    // 1. Manufacturers (Discovery)
    results.manufacturers = await this.prisma.manufacturer.findMany({
      where: {
        status: 'APPROVED',
        AND: [
          {
            OR: [
              { companyName: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              { capabilities: { some: { capability: { name: { contains: q, mode: 'insensitive' } } } } },
              { category: { name: { contains: q, mode: 'insensitive' } } },
            ],
          },
          location ? {
            OR: [
              { city: { contains: location, mode: 'insensitive' } },
              { state: { contains: location, mode: 'insensitive' } },
              { location: { contains: location, mode: 'insensitive' } },
            ]
          } : {},
        ]
      },
      include: {
        capabilities: { include: { capability: true }, take: 5 },
        category: true,
      },
      orderBy: { rating: 'desc' },
      take: limit,
    });

    // 2. Capabilities
    results.capabilities = await this.prisma.capability.findMany({
      where: { name: { contains: q, mode: 'insensitive' } },
      include: { category: { include: { industry: true } } },
      take: 10,
    });

    // 3. Categories
    results.categories = await this.prisma.category.findMany({
      where: { name: { contains: q, mode: 'insensitive' } },
      include: { industry: true },
      take: 10,
    });

    // 4. Industries
    results.industries = await this.prisma.industry.findMany({
      where: { name: { contains: q, mode: 'insensitive' } },
      take: 5,
    });

    // 5. RFQs (Enquiries)
    results.rfqs = await this.prisma.enquiry.findMany({
      where: {
        status: { in: ['NEW', 'MATCHED', 'IN_PROGRESS'] },
        OR: [
          { requirement: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { category: { name: { contains: q, mode: 'insensitive' } } },
        ],
      },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    // 6. Logistics Services
    results.logistics = await this.prisma.logisticsProvider.findMany({
      where: {
        status: 'APPROVED',
        OR: [
          { companyName: { contains: q, mode: 'insensitive' } },
          { companyDescription: { contains: q, mode: 'insensitive' } },
        ]
      },
      take: limit,
    });

    return results;
  }

  /**
   * Instant Suggestions for Dropdown
   */
  async getSuggestions(query: string) {
    if (!query || query.length < 2) return [];
    const q = query.trim();

    const [industries, categories, capabilities, manufacturers, enquiries, logistics] = await Promise.all([
      this.prisma.industry.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 2 }),
      this.prisma.category.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 3 }),
      this.prisma.capability.findMany({ where: { name: { contains: q, mode: 'insensitive' } }, take: 5 }),
      this.prisma.manufacturer.findMany({ where: { companyName: { contains: q, mode: 'insensitive' }, status: 'APPROVED' }, take: 3 }),
      this.prisma.enquiry.findMany({ where: { requirement: { contains: q, mode: 'insensitive' }, status: 'NEW' }, take: 2 }),
      this.prisma.logisticsProvider.findMany({ where: { companyName: { contains: q, mode: 'insensitive' }, status: 'APPROVED' }, take: 2 }),
    ]);

    const suggestions = [
      ...industries.map(i => ({ type: 'industry', id: i.id, name: i.name, slug: i.slug })),
      ...categories.map(c => ({ type: 'category', id: c.id, name: c.name, slug: c.slug })),
      ...capabilities.map(cap => ({ type: 'capability', id: cap.id, name: cap.name, slug: cap.slug })),
      ...manufacturers.map(m => ({ type: 'manufacturer', id: m.id, name: m.companyName })),
      ...enquiries.map(e => ({ type: 'rfq', id: e.id, name: e.requirement })),
      ...logistics.map(l => ({ type: 'logistics', id: l.id, name: l.companyName })),
    ];

    return suggestions;
  }
}
