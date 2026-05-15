import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from '../common/utils';

@Injectable()
export class IndustriesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.industry.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { categories: true } } } });
  }

  async findOne(id: string) {
    const i = await this.prisma.industry.findUnique({ where: { id }, include: { categories: { include: { capabilities: true } } } });
    if (!i) throw new NotFoundException('Industry not found');
    return i;
  }

  async create(name: string) {
    const slug = slugify(name);
    const exists = await this.prisma.industry.findFirst({ where: { OR: [{ name }, { slug }] } });
    if (exists) throw new ConflictException('Industry name or slug already exists');
    return this.prisma.industry.create({ data: { name, slug } });
  }

  async update(id: string, name: string) {
    await this.findOne(id);
    const slug = slugify(name);
    const dup = await this.prisma.industry.findFirst({ where: { OR: [{ name }, { slug }], NOT: { id } } });
    if (dup) throw new ConflictException('Industry name or slug already exists');
    return this.prisma.industry.update({ where: { id }, data: { name, slug } });
  }

  async remove(id: string) {
    await this.findOne(id);
    // Check if any enquiry categories belong to this industry
    const enquiryCount = await this.prisma.enquiry.count({ where: { category: { industryId: id } } });
    if (enquiryCount > 0) {
      throw new BadRequestException(
        'Cannot delete: enquiries exist under categories in this industry. Close them first.'
      );
    }
    return this.prisma.industry.delete({ where: { id } }); // Cascade deletes categories + capabilities
  }

  async getSuggestedParents(industryId: string): Promise<string[]> {
    const industry = await this.findOne(industryId);
    // First check if industry already has categories — return those
    const existing = await this.prisma.category.findMany({
      where: { industryId },
      orderBy: { name: 'asc' },
    });
    if (existing.length > 0) return existing.map((c: any) => c.name);
    // Otherwise return R&D suggested parent categories
    const SUGGESTED: Record<string, string[]> = {
      "Automotive Manufacturing": ["Body & Exterior Parts", "Engine & Powertrain", "Electrical & Electronics", "Interior Components", "Chassis & Suspension", "Braking Systems", "Transmission & Drivetrain", "HVAC Systems", "Seating & Upholstery", "Lighting Systems"],
      "Aerospace & Defence": ["Airframe Structures", "Propulsion Systems", "Avionics & Electronics", "Landing Gear", "Hydraulic Systems", "Composite Materials", "Fasteners & Fittings", "Cabin Interiors", "Ground Support Equipment", "Defence Ordnance"],
      "Electronics & Semiconductors": ["PCB Manufacturing", "Semiconductor Devices", "Passive Components", "Power Electronics", "Connectors & Cables", "Display Modules", "Sensors & Actuators", "Embedded Systems", "RF & Microwave", "LED & Lighting"],
      "Pharmaceutical & Healthcare": ["Active Pharmaceutical Ingredients", "Drug Formulation & Packaging", "Medical Devices", "Surgical Instruments", "Diagnostic Equipment", "Hospital Furniture", "Prosthetics & Implants", "Lab Equipment", "Personal Care Products", "Nutraceuticals"],
      "Food & Beverage": ["Food Processing Equipment", "Packaging & Containers", "Bakery & Confectionery", "Dairy Products", "Beverages & Drinks", "Frozen Foods", "Spices & Condiments", "Grain Processing", "Snacks & Ready-to-Eat", "Food Safety Testing"],
      "Textile & Apparel": ["Yarn & Fibre", "Woven Fabrics", "Knitted Fabrics", "Garments & Apparel", "Technical Textiles", "Denim & Workwear", "Embroidery & Embellishments", "Dyeing & Printing", "Leather & Footwear", "Home Textiles"],
      "Construction & Infrastructure": ["Structural Steel", "Cement & Concrete", "Bricks & Blocks", "Plumbing & Sanitary", "Electrical Fittings", "Roofing Materials", "Doors & Windows", "Flooring", "Paints & Coatings", "Interior Fit-out"],
      "Chemical & Petrochemical": ["Industrial Chemicals", "Specialty Chemicals", "Agrochemicals", "Lubricants & Oils", "Paints & Adhesives", "Plastics & Polymers", "Rubber Products", "Dyes & Pigments", "Explosives & Propellants", "Water Treatment Chemicals"],
      "Metal Fabrication & Machining": ["Sheet Metal Fabrication", "CNC Machining", "Casting & Forging", "Welding & Joining", "Surface Finishing", "Precision Turned Parts", "Springs & Fasteners", "Pipes & Tubes", "Wire & Cable", "Stampings & Pressings"],
      "Plastics & Rubber": ["Injection Moulding", "Blow Moulding", "Extrusion", "Compression Moulding", "Thermoforming", "Rotational Moulding", "Silicone Products", "Gaskets & Seals", "Hoses & Tubing", "Foam Products"],
    };
    return SUGGESTED[industry.name] ?? [
      'Raw Materials', 'Components', 'Sub-assemblies',
      'Finished Products', 'Services', 'Tools & Equipment',
      'Safety & Compliance', 'Testing & Quality', 'Packaging', 'Others',
    ];
  }
}
